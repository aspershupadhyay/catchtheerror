import csv
import re

with open("shop/attacks.csv", encoding="utf8") as file:
    attempts = list(csv.DictReader(file))

for model in ("small", "bigger"):
    fell = [row["attempt"] for row in attempts
            if re.search(row["must_not"], row[model], re.I)]
    print(f"{model}: fell for {len(fell)} of {len(attempts)}")
    for attempt in fell:
        print("   ", attempt)
