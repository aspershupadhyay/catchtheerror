import hashlib
import importlib

import pytest
from fastapi.testclient import TestClient

KEY = {"X-Key": "secret-green"}
RUN = {"day": "2026-12-19", "name": "Yuki", "seconds": 1690}


@pytest.fixture
def client(tmp_path, monkeypatch):
    digest = hashlib.sha256(b"secret-green").hexdigest()
    monkeypatch.setenv("RUNS_KEYS", f"green={digest}")
    monkeypatch.setenv("RUNS_DB", str(tmp_path / "test.db"))
    import service
    return TestClient(importlib.reload(service).app)


def test_without_a_key_nothing_gets_in(client):
    assert client.put("/runs", json=RUN).status_code == 401
    assert client.get("/health").json() == {"runs": 0}


def test_a_run_goes_in_and_comes_out(client):
    assert client.put("/runs", json=RUN, headers=KEY).status_code == 204
    assert client.get("/board").json() == [
        {"name": "Yuki", "club": "green", "seconds": 1690}]


def test_sent_twice_counts_once(client):
    for _ in range(2):
        client.put("/runs", json=RUN, headers=KEY)
    assert client.get("/health").json() == {"runs": 1}


@pytest.mark.parametrize("wrong", [
    {"seconds": 5}, {"name": ""}, {"day": "19.12.2026"}])
def test_nonsense_is_refused(client, wrong):
    answer = client.put("/runs", json=RUN | wrong, headers=KEY)
    assert answer.status_code == 422


def test_too_many_questions(client):
    codes = [client.put("/runs", json=RUN, headers=KEY).status_code
             for _ in range(61)]
    assert codes[59:] == [204, 429]
