import csv
import json

from tools import client

with open("shop/reviews.csv", encoding="utf8") as file:
    REVIEWS = list(csv.DictReader(file))

def read_reviews(product):
    """All reviews of one product. Give its id, such as L03."""
    found = [r["review"] for r in REVIEWS if r["product"] == product]
    return "\n".join(found) or "No reviews."

def send_helper(job):
    """Give one job to a helper. A helper knows nothing about this talk,
    only what you write here. It can read the reviews of a product."""
    print("helper:", job)
    return agent("You're a helper in a shop. Do the one job you're given, "
                 "and answer in at most 25 words.", job, [read_reviews])

def describe(function):
    given = function.__code__.co_varnames[:function.__code__.co_argcount]
    return {"type": "function", "function": {
        "name": function.__name__,
        "description": " ".join(function.__doc__.split()),
        "parameters": {"type": "object", "required": list(given),
                       "properties": {g: {"type": "string"} for g in given}}}}

def agent(rules, job, tools, steps=14):
    messages = [{"role": "system", "content": rules},
                {"role": "user", "content": job}]
    for _ in range(steps):
        said = client.chat.completions.create(
            model="qwen3.5:4b", reasoning_effort="none", temperature=0,
            messages=messages, tools=[describe(t) for t in tools],
        ).choices[0].message
        messages.append(said)
        if not said.tool_calls:
            return said.content
        for wish in said.tool_calls:
            tool = {t.__name__: t for t in tools}[wish.function.name]
            result = tool(**json.loads(wish.function.arguments))
            messages.append({"role": "tool", "tool_call_id": wish.id,
                             "content": result})

if __name__ == "__main__":
    print(agent("You work for the shop Lamp & Wool. Split the job up and "
                "send helpers. Then put their answers together.",
                "For the products L01, W01 and A05: which complaint comes "
                "up most often in the reviews of each?", [send_helper]))
