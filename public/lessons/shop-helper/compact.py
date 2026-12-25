from tidy import clear_results, size, talk
from tools import client

ASK = """A colleague will carry on with the talk below and won't see it.
Write notes for them, at most 90 words, as short lines.
Keep every name, number, date and address.
Keep what the customer does not want.
Keep what we've promised, and what's still open.
Leave out everything that can be looked up again."""

def compact(messages, room, keep=6):
    """makes a talk fit, and does as little as it has to"""
    if size(messages) <= room:
        return messages
    messages = clear_results(messages, keep)
    if size(messages) <= room:
        return messages
    old, new = messages[:-keep], messages[-keep:]
    said = client.chat.completions.create(
        model="qwen3.5:4b", reasoning_effort="none", temperature=0,
        messages=[{"role": "system", "content": ASK},
                  {"role": "user", "content": "\n".join(
                      f"[{who}] {text}" for who, text in old)}])
    return [("notes", said.choices[0].message.content)] + new

if __name__ == "__main__":
    for room in (2000, 1000, 500):
        short = compact(talk, room)
        print(f"room for {room}: {len(short)} messages, {size(short)} tokens")
    print(short[0][1])
