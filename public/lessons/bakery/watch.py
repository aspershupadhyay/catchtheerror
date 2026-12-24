import csv
import json
import random

from model import predict

def read(name):
    with open(name) as file:
        return list(csv.DictReader(file))

with open("model.json") as file:
    model = json.load(file)

def misses(days):  # above 0: too many loaves
    return [predict(model, day) - float(day["sold"]) for day in days]

def average(numbers):
    return sum(numbers) / len(numbers)

# how far off is a week when nothing's wrong?
random.seed(1)
usual = misses(read("bakery.csv")[-90:])
weeks = sorted(abs(average(random.choices(usual, k=6)))
               for _ in range(1000))
limit = weeks[989]  # 99 quiet weeks in 100 stay below this
print(f"a quiet week is out by up to {limit:.1f} loaves")

autumn = read("autumn.csv")
off = misses(autumn)
for end in range(6, len(autumn) + 1, 6):
    week = average(off[end - 6:end])
    bell = "  <- ring" if abs(week) > limit else ""
    print(f"{autumn[end - 1]['date']}  {week:+5.1f}{bell}")
