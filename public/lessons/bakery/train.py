import csv
import json

from model import fit, predict

CHECK_DAYS = 90  # the newest days are the exam

with open("bakery.csv") as file:
    days = list(csv.DictReader(file))
learn, check = days[:-CHECK_DAYS], days[-CHECK_DAYS:]

model = fit(learn)
misses = [abs(predict(model, day) - float(day["sold"])) for day in check]
off = sum(misses) / CHECK_DAYS

with open("model.json", "w") as file:
    json.dump(model, file, indent=1)
print(f"off by {off:.1f} loaves")
