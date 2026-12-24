import csv
import json

from openai import OpenAI

client = OpenAI(base_url="http://localhost:11434/v1", api_key="none")

with open("shop/orders.csv", encoding="utf8") as file:
    ORDERS = {row["order"]: row for row in csv.DictReader(file)}

def find_order(order):
    row = ORDERS.get(order.strip("# "))
    if not row:
        return {"error": f"There's no order {order}. "
                         "The number has four digits, such as 1031."}
    return {name: row[name] for name in
            ("order", "placed", "sent", "delivered", "status")}

FIND_ORDER = {"type": "function", "function": {
    "name": "find_order",
    "description": "Look up one order: where it is and when it was sent.",
    "parameters": {
        "type": "object", "required": ["order"],
        "properties": {"order": {
            "type": "string",
            "description": "the four-digit order number"}}}}}

if __name__ == "__main__":
    messages = [
        {"role": "system", "content": "You answer customers of a shop. Look "
         "things up, don't guess. Answer in one sentence."},
        {"role": "user", "content": "Where is my order 1031?"}]

    def ask():
        return client.chat.completions.create(
            model="qwen3.5:4b", reasoning_effort="none", temperature=0,
            messages=messages, tools=[FIND_ORDER]).choices[0].message

    said = ask()
    wish = said.tool_calls[0]
    print("it wants:", wish.function.name, wish.function.arguments)

    result = find_order(**json.loads(wish.function.arguments))
    print("we found:", result)

    messages += [said, {"role": "tool", "tool_call_id": wish.id,
                        "content": json.dumps(result)}]
    print("it says: ", ask().content)
