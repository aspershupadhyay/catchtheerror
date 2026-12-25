import json
import subprocess
import sys

from tools import client

RUN = {"type": "function", "function": {
    "name": "run_python",
    "description": "Run a Python program and get back what it prints. "
        "shop/orders.csv has the columns order, name, email, country, "
        "items (product ids with spaces between them), total (euros), "
        "placed, sent, delivered (dates such as 2026-11-03, empty if "
        "it hasn't happened yet), status.",
    "parameters": {"type": "object", "required": ["code"],
                   "properties": {"code": {"type": "string"}}}}}

def run_python(code):
    done = subprocess.run([sys.executable, "-I", "-c", code],
                          capture_output=True, text=True, timeout=20)
    if done.returncode:
        return done.stdout + "ERROR: " + done.stderr.splitlines()[-1]
    return done.stdout[:2000] or "It printed nothing. Use print."

def ask(question, steps=6):
    messages = [
        {"role": "system", "content": "You answer questions about the "
         "shop's orders. Today is 14 December 2026. Answer in one short "
         "sentence."},
        {"role": "user", "content": question}]
    for _ in range(steps):
        said = client.chat.completions.create(
            model="qwen3.5:4b", reasoning_effort="none", temperature=0,
            messages=messages, tools=[RUN]).choices[0].message
        messages.append(said)
        if not said.tool_calls:
            return said.content
        for wish in said.tool_calls:
            code = json.loads(wish.function.arguments)["code"]
            printed = run_python(code)
            print(code, "\n-->", printed)
            messages.append({"role": "tool", "tool_call_id": wish.id,
                             "content": printed})

if __name__ == "__main__":
    print(ask("How many days did the parcels take on average, from "
              "being sent to being delivered? One decimal."))
