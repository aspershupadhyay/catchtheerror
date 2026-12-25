import csv

def read(name):
    with open(f"shop/{name}.csv", encoding="utf8") as file:
        return list(csv.DictReader(file))

graph = [(row["from"], row["relation"], row["to"]) for row in read("facts")]
for order in read("orders"):
    graph.append((order["name"], "placed", order["order"]))
    for product in order["items"].split():
        graph.append((order["order"], "contains", product))

def back(relation, things):
    """everything with an arrow of this kind to one of these things"""
    return {a for a, r, b in graph if r == relation and b in things}

lamps = back("takes bulb", {"E14"})
print("the text says so:", sorted(lamps))
lamps |= back("same as", lamps)
print("the same lamp:   ", sorted(lamps))
orders = back("contains", lamps)
print(len(orders), "orders:", sorted(orders))
print("write to:", ", ".join(sorted(back("placed", orders))))
print(len(graph), "facts in all")
