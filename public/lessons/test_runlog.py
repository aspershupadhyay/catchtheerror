import argparse
from datetime import date

import pytest

from runlog import add, board, clock, connect, main, to_seconds


@pytest.fixture
def db(tmp_path):
    db = connect(tmp_path / "test.db")
    yield db
    db.close()


@pytest.mark.parametrize("text", ["28", "28:4", "28:60", "x:10", "", "2:5:10"])
def test_refuses_nonsense(text):
    with pytest.raises(argparse.ArgumentTypeError):
        to_seconds(text)


def test_there_and_back():
    assert clock(to_seconds("28:05")) == "28:05"


def test_a_star_only_for_a_better_time(db):
    assert "faster" not in add(db, "Yuki", 1720, date(2026, 12, 12))
    assert "30 s faster" in add(db, "Yuki", 1690, date(2026, 12, 19))
    assert "faster" not in add(db, "Yuki", 1690, date(2026, 12, 26))


def test_same_day_twice_counts_once(db):
    add(db, "Emre", 1600, date(2026, 12, 12))
    add(db, "Emre", 1565, date(2026, 12, 12))
    assert board(db, 10) == ["1. Emre       26:05  (1)"]


def test_the_whole_command(tmp_path, capsys):
    file = tmp_path / "club.db"
    main(["add", "Ana", "33:00", "--day", "2026-12-19"], file)
    main(["board"], file)
    assert capsys.readouterr().out == "Ana 33:00\n1. Ana        33:00  (1)\n"
