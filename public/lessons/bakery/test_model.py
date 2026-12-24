from model import NAMES, fit, numbers, predict

wet = {"day": "Tue", "temperature": 9, "rain": "yes", "feast": "no"}
dry = {**wet, "rain": "no"}

def test_every_number_has_a_name():
    assert len(numbers(wet)) == len(NAMES)

def test_learns_a_rule_that_we_know():
    # a pretend shop: 100 loaves, 20 fewer in the rain
    days = [{**day, "day": name, "feast": feast, "temperature": warm,
             "sold": 80 if day["rain"] == "yes" else 100}
            for day in (wet, dry) for name in ("Tue", "Wed")
            for feast in ("yes", "no") for warm in (5, 25)]
    model = fit(days)
    assert round(predict(model, wet)) == 80
    assert round(predict(model, dry)) == 100
