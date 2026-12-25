import csv
import json
import re
from pathlib import Path

from tools import client, find_order

# what belongs in each box, and which help pages its answers need
BOXES = {
    "returns": ("wants to send something back, or wants money back",
                ["returns", "washing-wool"]),
    "delivery": ("asks where a parcel is or how long it takes",
                 ["delivery"]),
    "address or cancel": ("wants to change or stop an order",
                          ["changing-an-order"]),
    "broken": ("something arrived broken or has stopped working",
               ["broken", "repairs"]),
    "gift card": ("about a gift card", ["gift-cards"]),
    "product question": ("asks which thing to buy, or about sizes, bulbs "
                         "or materials", ["bulbs", "allergies"]),
    "not a customer": ("advertising, or somebody who sells something", [])}

def ask(rules, text, **more):
    return client.chat.completions.create(
        model="qwen3.5:4b", reasoning_effort="none", temperature=0,
        messages=[{"role": "system", "content": rules},
                  {"role": "user", "content": text}],
        **more).choices[0].message.content

def sort(email):
    """step 1, a model: which box?"""
    form = {"type": "object", "required": ["box"], "properties": {
        "box": {"type": "string", "enum": list(BOXES)}}}
    said = ask("Which box does this email to a shop for lamps and wool "
               "belong in?\n" + "\n".join(f"- {box}: {what}" for box,
                                          (what, _) in BOXES.items()),
               email, response_format={"type": "json_schema", "json_schema":
                                       {"name": "box", "schema": form}})
    return json.loads(said)["box"]

def collect(email, box):
    """step 2, no model: the pages for this box, and the order"""
    found = [Path(f"shop/help/{page}.md").read_text(encoding="utf8")
             for page in BOXES[box][1]]
    for number in re.findall(r"\b1\d{3}\b", email):
        found.append(f"The order: {find_order(number)}")
    return "\n\n".join(found)

def answer(email):
    box = sort(email)
    if box == "not a customer":
        return box, "(no answer)"
    return box, ask("Answer the customer of the shop Lamp & Wool in at most "
                    "40 words. Use only what's below. Today is 14 December "
                    "2026.\n\n" + collect(email, box), email)   # step 3

if __name__ == "__main__":
    with open("shop/emails.csv", encoding="utf8") as file:
        for row in csv.DictReader(file):
            if row["id"] in ("e04", "e09", "e10"):
                box, text = answer(f"{row['subject']}: {row['text']}")
                print(f"{row['id']} [{box}] {text}")
