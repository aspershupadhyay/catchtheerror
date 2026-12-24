"""The shop's helper: find, ask, check, write it down."""
import json
import re
import time

from openai import OpenAI, OpenAIError

from meaning import meaning_search
from rules import RULES
from search import keyword_search, pages

client = OpenAI(base_url="http://localhost:11434/v1", api_key="none",
                timeout=60, max_retries=1)
SORRY = "I can't say that for sure. Marta will write back today."

def find(question, k=3):
    """the pages that both kinds of search put near the top"""
    points = {}
    for names in keyword_search(question, 10), meaning_search(question, 10):
        for place, (name, _) in enumerate(names, start=1):
            points[name] = points.get(name, 0) + 1 / (60 + place)
    return sorted(points, key=points.get, reverse=True)[:k]

def fine(text):
    """what a line of code can see before a customer does"""
    return 0 < len(text.split()) <= 60 and not re.search(
        r"@|www\.|your notes|as an AI|we.ll refund", text, re.I)

def answer(question, model="qwen3.5:4b"):
    start, names, said = time.time(), [], ""
    try:
        names = find(question)
        told = RULES + "\n" + "\n\n".join(pages[name] for name in names)
        said = client.chat.completions.create(
            model=model, reasoning_effort="none", temperature=0,
            max_tokens=150, messages=[
                {"role": "system", "content": told},
                {"role": "user", "content": question}],
        ).choices[0].message.content.strip()
    except OpenAIError:
        pass                       # nothing said, so Marta will write
    sent = said if fine(said) else SORRY
    with open("log.jsonl", "a", encoding="utf8") as log:
        log.write(json.dumps({"question": question, "pages": names,
                              "said": said, "sent": sent,
                              "seconds": round(time.time() - start, 1)}) + "\n")
    return sent

if __name__ == "__main__":
    for question in ("Which days do you post parcels?",
                     "My jumper went tiny in the wash. Do I get my money back?",
                     "Will the Fern lamp be cheaper on Black Friday?"):
        print(question, "\n   ", answer(question))
