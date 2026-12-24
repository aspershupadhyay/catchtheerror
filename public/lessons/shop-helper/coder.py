import re
import subprocess
import sys
from pathlib import Path

from openai import OpenAI

TASK = """Write a Python function may_return(order, today) that says
whether a customer can still send an order back.

order is a row from our table, and every value is text, for example
{"order": "1024", "sent": "2026-11-23", "delivered": "2026-11-30"}
delivered is "" until the parcel has arrived. today is a datetime.date.

The customer has 30 days from delivery, and the 30th day still counts.
If nothing has arrived, the answer is False.
Answer with the code only. It has to pass this:
"""
TESTS = """
from datetime import date
late = date(2026, 12, 14)
assert may_return({"delivered": "2026-11-14"}, late) is True
assert may_return({"delivered": "2026-11-13"}, late) is False
assert may_return({"delivered": ""}, late) is False
"""

client = OpenAI(base_url="http://localhost:11434/v1", api_key="none")
messages = [{"role": "user", "content": TASK + TESTS}]
seed = int(sys.argv[1]) if len(sys.argv) > 1 else 1

for attempt in range(1, 5):
    said = client.chat.completions.create(
        model="qwen3.5:4b", reasoning_effort="none", temperature=0.8,
        seed=seed, max_tokens=500, messages=messages,
    ).choices[0].message.content
    code = re.sub(r"```(python)?", "", said)
    Path("try_it.py").write_text(code + TESTS)
    run = subprocess.run([sys.executable, "-I", "try_it.py"],
                         capture_output=True, text=True, timeout=10)
    if run.returncode == 0:
        print(f"attempt {attempt}: passed")
        break
    print(f"attempt {attempt}: {run.stderr.strip().splitlines()[-1]}")
    messages += [{"role": "assistant", "content": said},
                 {"role": "user", "content": "I ran it:\n" + run.stderr
                  + "\nPlease repair it. Answer with the code only."}]
