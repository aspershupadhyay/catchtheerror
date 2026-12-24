import csv
import json

import pytest

from model import predict

with open("model.json") as file:
    model = json.load(file)

def bake(day, rain="no", feast="no", temperature=15):
    return predict(model, {"day": day, "rain": rain, "feast": feast,
                           "temperature": temperature})

def test_rain_keeps_people_at_home():
    assert bake("Fri", rain="yes") < bake("Fri") - 10

def test_christmas_eve():  # seven rows were deleted once
    assert bake("Thu", feast="yes", temperature=3) > 120

def test_unknown_day_is_refused():  # the new till, in August
    with pytest.raises(ValueError):
        bake("Saturday")

def test_score():
    with open("bakery.csv") as file:
        days = list(csv.DictReader(file))[-90:]
    misses = [abs(predict(model, d) - float(d["sold"])) for d in days]
    assert sum(misses) / 90 < 6.5
