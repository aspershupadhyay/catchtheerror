import json
import re
from collections import Counter
from math import log

with open("shop/tools.json", encoding="utf8") as file:
    tools = {tool["name"]: tool for tool in json.load(file)}

def words(text):
    return [w.rstrip("s") for w in re.findall(r"[a-z0-9]+", text.lower())]

counts = {name: Counter(words(name.replace("_", " ") + " "
                              + tool["description"]))
          for name, tool in tools.items()}

def rare(word):
    having = sum(word in c for c in counts.values())
    return log(1 + (len(tools) - having + 0.5) / (having + 0.5))

def find_tool(task, k=5):
    scores = {name: sum(rare(w) for w in set(words(task)) if c[w])
              for name, c in counts.items()}
    best = sorted(scores, key=scores.get, reverse=True)[:k]
    return [name for name in best if scores[name] > 0]

if __name__ == "__main__":
    for task in ("change delivery address", "send the parcel back",
                 "how many are in stock"):
        print(f"{task}: {', '.join(find_tool(task))}")
