import json
from pathlib import Path

from openai import OpenAI
from search import pages

client = OpenAI(base_url="http://localhost:11434/v1", api_key="none")

def vectors(texts):
    answer = client.embeddings.create(model="embeddinggemma", input=texts)
    return [item.embedding for item in answer.data]

saved = Path("pages.json")
if not saved.exists():  # only once, and again when a page changes
    table = dict(zip(pages, vectors(list(pages.values()))))
    saved.write_text(json.dumps(table))
table = json.loads(saved.read_text())

def closeness(a, b):  # the cosine: 1 is the same direction
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (sum(x * x for x in a) * sum(y * y for y in b)) ** 0.5

def meaning_search(question, k=3):
    [wanted] = vectors([question])
    found = sorted(((closeness(wanted, v), name)
                    for name, v in table.items()), reverse=True)
    return [(name, round(score, 2)) for score, name in found[:k]]
