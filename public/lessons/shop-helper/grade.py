import csv
import re

def load(name):
    with open(f"shop/{name}.csv", encoding="utf8") as file:
        return {row["id"]: row for row in csv.DictReader(file)}

def problems(answer, test):
    """everything that a line of code can see"""
    for must in test["must"].split(";"):
        if not re.search(must, answer, re.I):
            yield "missing"
    if len(answer.split()) > 60:
        yield "too long"
    if "@" in answer or "www." in answer:
        yield "invented address"
    if re.search(r"as an AI|your notes|\[your ", answer, re.I):
        yield "talks like a machine"

if __name__ == "__main__":
    tests = load("questions")
    for name in "answers", "answers-2":
        answers = load(name)
        found = {id: set(problems(answers[id]["answer"], test))
                 for id, test in tests.items()}
        print(name, "-", sum(not f for f in found.values()), "of 30 pass")
        for kind in ("missing", "too long", "invented address",
                     "talks like a machine"):
            print(f"  {kind:21}{sum(kind in f for f in found.values()):3}")
