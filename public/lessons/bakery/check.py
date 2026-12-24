import csv
import sys
from datetime import date

from model import DAYS

def problems(days, at_least=600):
    """everything that's wrong, one line for each"""
    if len(days) < at_least:
        yield f"only {len(days)} days, expected {at_least} or more"
    before = date(2000, 1, 1)
    for row, day in enumerate(days, start=2):  # row 1 is the headings
        today = date.fromisoformat(day["date"])
        if today <= before:
            yield f"row {row}: {today} comes after {before}"
        before = today
        if day["day"] not in DAYS:
            yield f"row {row}: no day is called {day['day']!r}"
        if not -25 <= float(day["temperature"]) <= 42:
            yield f"row {row}: {day['temperature']} degrees"
        if not 20 <= float(day["sold"]) <= 400:
            yield f"row {row}: {day['sold']} loaves sold"
        for name in ("rain", "feast"):
            if day[name] not in ("yes", "no"):
                yield f"row {row}: {name} is {day[name]!r}"

if __name__ == "__main__":
    with open("bakery.csv") as file:
        found = list(problems(list(csv.DictReader(file))))
    if found:
        sys.exit("\n".join(found[:8] + [f"{len(found)} problems"]))
    print("fine")
