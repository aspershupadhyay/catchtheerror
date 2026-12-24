import numpy as np

DAYS = ["Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
NAMES = DAYS + ["per degree", "rain", "feast"]

def numbers(day):
    """one day as nine numbers"""
    if day["day"] not in DAYS:
        raise ValueError(f"no day is called {day['day']!r}")
    return [float(day["day"] == name) for name in DAYS] + [
        float(day["temperature"]),
        float(day["rain"] == "yes"), float(day["feast"] == "yes")]

def fit(days):
    x = np.array([numbers(day) for day in days])
    y = np.array([float(day["sold"]) for day in days])
    return dict(zip(NAMES, np.linalg.lstsq(x, y)[0].round(2).tolist()))

def predict(model, day):
    return sum(model[name] * x for name, x in zip(NAMES, numbers(day)))
