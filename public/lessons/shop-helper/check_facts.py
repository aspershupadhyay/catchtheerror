import csv

def read(name):
    with open(f"shop/{name}.csv", encoding="utf8") as file:
        return list(csv.DictReader(file))

texts = {p["id"]: f"{p['material']}. {p['note']}".lower()
         for p in read("products")}

pulled = read("pulled")
kept = [f for f in pulled if f["to"].lower() in texts[f["from"]]]

for name, facts in (("the model said", pulled), ("in the text", kept)):
    wrong = sum(f["true"] == "no" for f in facts)
    print(f"{name:15} {len(facts)} facts, {wrong} wrong")

for fact in pulled:
    if fact["from"] in ("L05", "L07"):
        print(fact["from"], fact["relation"], fact["to"],
              "" if fact in kept else "<- not in the text")
