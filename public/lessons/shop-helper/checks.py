import re

EMPTY = ["perfect", "ideal", "cosy", "stylish", "timeless", "effortless",
         "elegant", "beautiful", "crafted", "elevate", "enhance", "ensure"]

def check(text, facts):
    """everything that's wrong with a product text, in whole sentences"""
    wrong = []
    count = len(text.split())
    if not 30 <= count <= 45:
        wrong.append(f"It has {count} words. It has to be 30 to 45.")
    for sentence in re.split(r"(?<=[.!?])\s+", text):
        if len(sentence.split()) > 14:
            wrong.append(f"This sentence is too long: {sentence}")
    for number in re.findall(r"\d+", facts):
        if number not in re.findall(r"\d+", text):
            wrong.append(f"The number {number} is missing.")
    for word in EMPTY:
        if re.search(rf"\b{word}", text.lower()):
            wrong.append(f"The word {word} isn't allowed.")
    return wrong

if __name__ == "__main__":
    facts = "Night light Moth. 19 euros. Charges by USB-C. 12 hours."
    text = ("The Moth is the perfect night light for your cosy home. It "
            "costs 19 euros and charges by USB-C. One charge lasts twelve "
            "hours, so it shines all night.")
    for mistake in check(text, facts):
        print("-", mistake)
