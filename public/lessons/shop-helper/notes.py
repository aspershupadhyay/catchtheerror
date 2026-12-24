from openai import OpenAI

EXAMPLES = [
    ("Hello, the lamp from order 1015 hums. Can you send another "
     "one? Kind regards, Ivo",
     "1015 | lamp | hums | wants: new one"),
    ("Order 1022. The blanket is lovely, but I'd like it in grey.",
     "1022 | blanket | wrong colour | wants: swap"),
    ("When will you have the mittens again?",
     "- | mittens | sold out | wants: date")]

messages = [{"role": "system", "content":
             "Shorten the customer's email to a note for our list."}]
for email, note in EXAMPLES:
    messages += [{"role": "user", "content": email},
                 {"role": "assistant", "content": note}]

client = OpenAI(base_url="http://localhost:11434/v1", api_key="none")

def note(email):
    return client.chat.completions.create(
        model="qwen3.5:4b", reasoning_effort="none", temperature=0,
        messages=messages + [{"role": "user", "content": email}],
    ).choices[0].message.content

print(note("Hello, I washed my new jumper at 60 and now it would fit "
           "my cat. Can I have my money back? Order 1024."))
print(note("The lamp from order 1012 has a crack in it. I've only just "
           "opened the box, sorry. Photo attached."))
