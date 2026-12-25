"""Takes in the runs of every club, and answers with a board."""
import hashlib
import hmac
import logging
import os
import sqlite3
import time
from collections import defaultdict, deque
from datetime import date
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException, Query
from pydantic import BaseModel, Field

log = logging.getLogger("service")
app = FastAPI(title="Saturday runs")
FILE = os.environ.get("RUNS_DB", "runs.db")
# club: the SHA-256 of its key, for example "green=ab12…,zurich=cd34…"
KEYS = dict(pair.split("=") for pair in os.environ["RUNS_KEYS"].split(","))
LIMIT, WINDOW = 60, 60.0      # so many questions in so many seconds
asked: dict[str, deque[float]] = defaultdict(deque)


def database():
    db = sqlite3.connect(FILE, timeout=5, check_same_thread=False)
    db.execute("pragma journal_mode = wal")
    db.execute("""create table if not exists run (
        club text, day text, name text, seconds integer,
        primary key (club, day, name)) without rowid""")
    try:
        yield db
    finally:
        db.close()


def club(x_key: Annotated[str, Header()] = "") -> str:
    digest = hashlib.sha256(x_key.encode()).hexdigest()
    found = [name for name, known in KEYS.items()
             if hmac.compare_digest(digest, known)]
    if not found:
        raise HTTPException(401, "this key isn't known")
    [name] = found
    times, now = asked[name], time.monotonic()
    while times and now - times[0] > WINDOW:
        times.popleft()
    if len(times) >= LIMIT:
        raise HTTPException(429, "too many questions, try again in a minute",
                            {"Retry-After": str(int(WINDOW))})
    times.append(now)
    return name


Db = Annotated[sqlite3.Connection, Depends(database)]
Club = Annotated[str, Depends(club)]


class Run(BaseModel):
    day: date
    name: str = Field(min_length=1, max_length=60)
    seconds: int = Field(ge=600, le=7200)


@app.put("/runs", status_code=204)
def put_run(run: Run, club: Club, db: Db) -> None:
    with db:
        db.execute("insert or replace into run values (?, ?, ?, ?)",
                   [club, run.day.isoformat(), run.name, run.seconds])
    log.info("run stored", extra={"club": club, "day": str(run.day)})


@app.get("/board")
def board(db: Db, top: Annotated[int, Query(ge=1, le=100)] = 10):
    rows = db.execute("""select name, club, min(seconds) from run
        group by club, name order by 3, 1 limit ?""", [top])
    return [{"name": n, "club": c, "seconds": s} for n, c, s in rows]


@app.get("/health")
def health(db: Db):
    return {"runs": db.execute("select count(*) from run").fetchone()[0]}
