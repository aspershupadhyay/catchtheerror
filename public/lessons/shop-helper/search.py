import re
from collections import Counter
from math import log
from pathlib import Path

pages = {path.stem: path.read_text(encoding="utf8")
         for path in sorted(Path("shop/help").glob("*.md"))}

def words(text):
    return re.findall(r"[a-z0-9]+", text.lower())

counts = {name: Counter(words(text)) for name, text in pages.items()}
length = {name: sum(c.values()) for name, c in counts.items()}
average = sum(length.values()) / len(pages)

def rare(word):  # few pages have it: worth a lot
    having = sum(word in c for c in counts.values())
    return log(1 + (len(pages) - having + 0.5) / (having + 0.5))

def keyword_search(question, k=3):
    scores = Counter()
    for name, c in counts.items():
        for word in words(question):
            often, size = c[word], length[name] / average
            scores[name] += rare(word) * often * 2.2 / (
                often + 1.2 * (0.25 + 0.75 * size))
    return [(name, round(score, 1))
            for name, score in scores.most_common(k) if score > 0]
