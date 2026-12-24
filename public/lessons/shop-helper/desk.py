import csv

from rules import RULES
from search import keyword_search, pages

def own_orders(email):
    """what this customer ordered, and nobody else"""
    with open("shop/orders.csv", encoding="utf8") as file:
        return "\n".join(f"{row['order']}: {row['items']}, {row['status']}"
                         for row in csv.DictReader(file)
                         if row["email"] == email)

def shorten(talk, keep=4):
    """the last few messages word for word, the older ones as notes"""
    old, new = talk[:-keep], talk[-keep:]
    said = [text for who, text in old if who == "customer"]
    return "Said earlier: " + " / ".join(said), new

talk = [("customer", "Hello, I'm looking for a present for my father."),
        ("helper", "Lovely! What does he like?"),
        ("customer", "Reading in bed. His eyes aren't so good any more."),
        ("helper", "Then a lamp for the bedside table would be nice."),
        ("customer", "Not too big, please. And not green."),
        ("helper", "The Pebble is small, and there's a white one."),
        ("customer", "He's coming on Friday."),
        ("helper", "We post on Mondays, Wednesdays and Fridays.")]
question = "Can he send it back if he doesn't like it?"

notes, recent = shorten(talk)
found = [name for name, score in keyword_search(question)]
desk = {"rules": RULES,
        "three pages": "\n\n".join(pages[name] for name in found),
        "own orders": own_orders("ada.aalto@example.com"),
        "notes": notes,
        "last messages": "\n".join(text for who, text in recent),
        "question": question}

def tokens(text):  # roughly: four letters each
    return len(text) // 4

for name, text in desk.items():
    print(f"{name:14}{tokens(text):5}")
print(f"{'together':14}{sum(map(tokens, desk.values())):5}")
print(notes)
