import json

from model import predict

with open("model.json") as file:
    model = json.load(file)
day = {"day": "Tue", "temperature": 9, "rain": "yes", "feast": "no"}
print(f"bake {predict(model, day):.0f} loaves")
