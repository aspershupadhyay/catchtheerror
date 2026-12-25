import csv
import json

from tools import client

with open("shop/emails.csv", encoding="utf8") as file:
    EMAILS = {row["id"]: row for row in list(csv.DictReader(file))[:10]}
BOXES = ["returns", "delivery", "orders", "broken", "gift cards",
         "questions", "not for us"]
filed = {}                      # what's done, and nobody can talk it away

def read_email(id):
    return EMAILS[id]["text"]

def file_email(id, box):
    filed[id] = box
    return "filed"

def spec(name, what, needs):
    return {"type": "function", "function": {
        "name": name, "description": what, "parameters": {
            "type": "object", "required": list(needs), "properties": needs}}}

TEXT = {"type": "string"}
TOOLS = [spec("read_email", "Read one email.", {"id": TEXT}),
         spec("file_email", "Put one email into a box.",
              {"id": TEXT, "box": {"type": "string", "enum": BOXES}})]

messages = [
    {"role": "system", "content": "You sort the inbox of the shop Lamp & "
     "Wool. Read every email and file it. Then say how many there were."},
    {"role": "user", "content": "Emails e01 to e10 are waiting."}]

for step in range(40):
    left = [id for id in EMAILS if id not in filed]
    note = {"role": "user", "content": "(from the program) Still to file: "
            + (", ".join(left) or "nothing")}
    said = client.chat.completions.create(
        model="qwen3.5:4b", reasoning_effort="none", temperature=0,
        messages=messages + [note], tools=TOOLS).choices[0].message
    messages.append(said)
    if not said.tool_calls and not left:
        break
    if not said.tool_calls:
        print("sent back, still open:", ", ".join(left))
        messages.append(note)
    for wish in said.tool_calls or []:
        args = json.loads(wish.function.arguments)
        result = {"read_email": read_email,
                  "file_email": file_email}[wish.function.name](**args)
        messages.append({"role": "tool", "tool_call_id": wish.id,
                         "content": result})
    print(f"step {step + 1}: {len(filed)} filed, {len(left)} were open")
print(said.content)
