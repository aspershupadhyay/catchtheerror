import json

from skills import read_skill, skills, spines
from tools import client

def ask(rules, job, **more):
    return client.chat.completions.create(
        model="qwen3.5:4b", reasoning_effort="none", temperature=0,
        messages=[{"role": "system", "content": rules},
                  {"role": "user", "content": job}],
        **more).choices[0].message.content

def pick(job):
    """makes the model choose one before it starts"""
    form = {"type": "object", "required": ["skill"], "properties": {
        "skill": {"type": "string", "enum": [*skills, "none"]}}}
    said = ask("Which of these skills does the job need? Say none if "
               "there isn't one.\n" + spines(), job,
               response_format={"type": "json_schema", "json_schema": {
                   "name": "choice", "schema": form}})
    return json.loads(said)["skill"]

if __name__ == "__main__":
    job = ("A parcel goes to Brazil: the lamp L03 for 65 euros and the "
           "scarf A03 for 39. Fill in the customs form.")
    name = pick(job)
    print("skill:", name)
    print(ask("You work in the office of the shop Lamp & Wool. Write only "
              "the finished text. This is how we do it:\n\n"
              + read_skill(name), job))
