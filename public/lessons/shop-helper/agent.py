import json

from tools import FIND_ORDER, ORDERS, client, find_order

def change_address(order, address):
    row = ORDERS.get(order)
    if not row:
        return {"error": f"There's no order {order}."}
    if row["status"] != "being packed":
        return {"error": f"Not possible: it's already {row['status']}, "
                         f"sent on {row['sent']}."}
    row["address"] = address
    return {"done": f"Order {order} now goes to {address}."}

CHANGE_ADDRESS = {"type": "function", "function": {
    "name": "change_address",
    "description": "Change where an order goes. Only works "
                   "while it's still being packed.",
    "parameters": {
        "type": "object", "required": ["order", "address"],
        "properties": {"order": {"type": "string"},
                       "address": {"type": "string"}}}}}

TOOLS = {"find_order": find_order, "change_address": change_address}

def agent(question, steps=6):
    messages = [
        {"role": "system", "content": "You answer customers of the shop "
         "Lamp & Wool. Today is 14 December 2026. Look things up, don't "
         "guess. Answer in one or two short sentences."},
        {"role": "user", "content": question}]
    for step in range(steps):
        said = client.chat.completions.create(
            model="qwen3.5:4b", reasoning_effort="none", temperature=0,
            messages=messages, tools=[FIND_ORDER, CHANGE_ADDRESS],
        ).choices[0].message
        messages.append(said)
        if not said.tool_calls:
            return said.content
        for wish in said.tool_calls:
            name, args = wish.function.name, wish.function.arguments
            try:
                result = TOOLS[name](**json.loads(args))
            except (KeyError, TypeError, ValueError) as wrong:
                result = {"error": f"that didn't work: {wrong}"}
            print(f"  {name} {args}\n    -> {result}")
            messages.append({"role": "tool", "tool_call_id": wish.id,
                             "content": json.dumps(result)})
    return "I'll pass this on to Marta."

if __name__ == "__main__":
    for question in (
            "I've moved. Please send 1040 to 14 Quay Street, Galway.",
            "I've moved. Please send 1036 to 2 Hill Road, Nairobi."):
        print(question)
        print(agent(question))
