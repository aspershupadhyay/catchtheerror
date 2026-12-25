import json

with open("shop/talk.json", encoding="utf8") as file:
    talk = json.load(file)              # who, and what they said

def size(messages):
    """tokens, roughly: four letters each"""
    return sum(len(text) for _, text in messages) // 4

def clear_results(messages, keep=6):
    """what old tools gave back goes, and what people said stays"""
    old, new = messages[:-keep], messages[-keep:]
    return [(who, "(cleared: look it up again if you need it)"
             if who == "tool" else text) for who, text in old] + new

if __name__ == "__main__":
    print("the whole talk:", size(talk))
    for one in ("customer", "helper", "tool"):
        part = size([m for m in talk if m[0] == one])
        print(f"  {one:9}{part:5}  {part / size(talk):.0%}")
    print("tidied up:", size(clear_results(talk)))
