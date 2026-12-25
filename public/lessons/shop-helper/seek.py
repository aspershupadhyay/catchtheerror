import json

from lookup import search
from tools import client

RULES = """You answer questions from colleagues in the shop Lamp & Wool.
Use only what you've found, and answer in one or two short sentences.
Search as often as you need. One search often gives you the word for
the next one. Before you answer, look up every product id and every
rule that you want to mention. If you can't find it, say so."""

SEARCH = {"type": "function", "function": {
    "name": "search",
    "description": "Search the help pages, products and orders by words. "
                   "Gives the four best.",
    "parameters": {"type": "object", "required": ["query"], "properties": {
        "query": {"type": "string", "description": "a few words: a name, "
                  "an order number, a product id, a topic"}}}}}

def answer(question, steps=8):
    messages = [{"role": "system", "content": RULES},
                {"role": "user", "content": question}]
    for _ in range(steps):
        said = client.chat.completions.create(
            model="qwen3.5:4b", reasoning_effort="none", temperature=0,
            messages=messages, tools=[SEARCH]).choices[0].message
        messages.append(said)
        if not said.tool_calls:
            return said.content
        for wish in said.tool_calls:
            query = json.loads(wish.function.arguments)["query"]
            print("searches for:", query)
            messages.append({"role": "tool", "tool_call_id": wish.id,
                             "content": search(query)})
    return "I couldn't find that."

if __name__ == "__main__":
    print(answer("Which bulb do I need for the lamp in order 1012, and "
                 "how many watts may it have?"))
