import csv
import re
from collections import Counter
from math import log
from pathlib import Path

def rows(name):
    with open(f"shop/{name}.csv", encoding="utf8") as file:
        return list(csv.DictReader(file))

# everything the shop knows, as short passages with a name
passages = {f"help/{path.stem}": path.read_text(encoding="utf8")
            for path in sorted(Path("shop/help").glob("*.md"))}
for p in rows("products"):
    passages[f"product/{p['id']}"] = (
        f"{p['id']}, {p['name']} ({p['kind']}). {p['price']} euros. "
        f"{p['material']}. In stock: {p['stock']}. {p['note']}")
for o in rows("orders"):
    passages[f"order/{o['order']}"] = (
        f"Order {o['order']} from {o['name']}, {o['country']}. "
        f"Items: {o['items']}. Sent {o['sent'] or 'not yet'}, "
        f"delivered {o['delivered'] or 'not yet'}. {o['status']}.")

def words(text):
    return re.findall(r"[a-z0-9]+", text.lower())

counts = {name: Counter(words(text)) for name, text in passages.items()}
average = sum(sum(c.values()) for c in counts.values()) / len(counts)

def rare(word):
    having = sum(word in c for c in counts.values())
    return log(1 + (len(counts) - having + 0.5) / (having + 0.5))

def search(query, k=4):
    """the best passages for these words, as text"""
    scores = {}
    for name, c in counts.items():
        long = 0.25 + 0.75 * sum(c.values()) / average
        scores[name] = sum(rare(w) * c[w] * 2.2 / (c[w] + 1.2 * long)
                           for w in words(query))
    best = sorted(scores, key=scores.get, reverse=True)[:k]
    return "\n\n".join(f"[{name}] {passages[name]}" for name in best
                       if scores[name] > 0) or "Nothing found."

if __name__ == "__main__":
    print(len(passages), "passages")
    for query in ("How often does the thing that Goran Eriksen ordered "
                  "need care?", "Goran Eriksen order", "A07"):
        found = re.findall(r"\[(.+?)\]", search(query))
        print(f"{query}\n    -> {', '.join(found)}")
