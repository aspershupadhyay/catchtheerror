"""Keeps the times of your runs."""
import argparse
import sqlite3
import sys
from contextlib import closing
from datetime import date
from pathlib import Path

HOME = Path.home() / ".runlog.db"


def to_seconds(text: str) -> int:
    minutes, colon, seconds = text.partition(":")
    if not (colon and minutes.isdigit() and seconds.isdigit()
            and len(seconds) == 2 and int(seconds) < 60):
        raise argparse.ArgumentTypeError(f"{text!r} isn't a time like 28:40")
    return int(minutes) * 60 + int(seconds)


def clock(seconds: float) -> str:
    return f"{int(seconds) // 60}:{int(seconds) % 60:02}"


def connect(path: Path) -> sqlite3.Connection:
    db = sqlite3.connect(path, autocommit=False)
    with db:
        db.execute("""create table if not exists run (
            day text not null, name text not null, seconds integer not null,
            primary key (day, name))""")
    return db


def add(db, name: str, seconds: int, day: date) -> str:
    [best] = db.execute("select min(seconds) from run where name = ?",
                        [name]).fetchone()
    with db:
        db.execute("insert or replace into run values (?, ?, ?)",
                   [day.isoformat(), name, seconds])
    star = best is not None and seconds < best
    return f"{name} {clock(seconds)}" + (f", {best - seconds} s faster than "
                                         "ever!" if star else "")


def board(db, top: int) -> list[str]:
    rows = db.execute("""select name, min(seconds), count(*) from run
        group by name order by 2, 1 limit ?""", [top])
    return [f"{place}. {name:10}{clock(best):>6}  ({runs})"
            for place, (name, best, runs) in enumerate(rows, start=1)]


def main(arguments: list[str] | None = None, path: Path = HOME) -> int:
    parser = argparse.ArgumentParser(prog="runlog", description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    new = commands.add_parser("add", help="write down a run")
    new.add_argument("name")
    new.add_argument("time", type=to_seconds, help="like 28:40")
    new.add_argument("--day", type=date.fromisoformat, default=None,
                     help="like 2026-12-19, today if you leave it out")
    show = commands.add_parser("board", help="everybody's best time")
    show.add_argument("--top", type=int, default=10)
    wish = parser.parse_args(arguments)

    with closing(connect(path)) as db:
        if wish.command == "add":
            print(add(db, wish.name.strip(), wish.time,
                      wish.day or date.today()))
        else:
            print("\n".join(board(db, wish.top)) or "nobody has run yet")
    return 0


if __name__ == "__main__":
    sys.exit(main())
