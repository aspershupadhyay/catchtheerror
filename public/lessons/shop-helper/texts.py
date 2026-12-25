import csv

from checks import EMPTY, check
from tools import client

RULES = f"""You write short product texts for the website of Lamp & Wool.
1. 30 to 45 words in total.
2. No sentence has more than 14 words.
3. Every number from the facts is in the text, in figures.
4. None of these words: {", ".join(EMPTY)}."""

def write(facts, rounds=5):
    messages = [{"role": "system", "content": RULES},
                {"role": "user", "content": "The facts: " + facts}]
    for number in range(1, rounds + 1):
        text = client.chat.completions.create(
            model="qwen3.5:4b", reasoning_effort="none", temperature=0,
            messages=messages).choices[0].message.content
        mistakes = check(text, facts)
        print(f"round {number}: {len(mistakes)} mistakes")
        if not mistakes:
            return text
        messages += [
            {"role": "assistant", "content": text},
            {"role": "user", "content": "A program has checked it:\n- "
             + "\n- ".join(mistakes) + "\nWrite it again. Answer with "
             "the text only."}]
    return None                    # somebody has to have a look at it

if __name__ == "__main__":
    with open("shop/products.csv", encoding="utf8") as file:
        for row in csv.DictReader(file):
            if row["id"] == "W01":
                print(write(f"{row['name']}. {row['price']} euros. "
                            f"{row['material']}. {row['note']}"))
