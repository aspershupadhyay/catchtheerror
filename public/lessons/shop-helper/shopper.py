import json

from openai import OpenAI

from browser import Browser

client = OpenAI(base_url="http://localhost:11434/v1", api_key="none")

RULES = """You use a shop's website for a customer, one step at a time.
click: press a link or a button. write: put text into a field.
finish: the job is done. Then give the customer an answer in one sentence.
A link only opens another page. The first page doesn't show everything: if
you don't see what you need, write one or two words into Search.
On a product's page, first write how many, then press Add to basket once.
When the page says that it was added, the job is done.
First say what's still missing, in at most 15 words. Then the next step."""

def step_form(clicks, fields):
    """three kinds of step, and only with what's really on the page"""
    def one(do, **needs):
        return {"type": "object", "required": ["missing", "do", *needs],
                "properties": {"missing": {"type": "string"},
                               "do": {"type": "string", "enum": [do]},
                               **needs}}
    forms = [one("click", what={"type": "string", "enum": clicks}),
             one("finish", answer={"type": "string"})]
    if fields:
        forms.append(one("write", what={"type": "string", "enum": fields},
                         text={"type": "string"}))
    return {"anyOf": forms}

def ask(rules, text, form):
    said = client.chat.completions.create(
        model="qwen3.5:4b", reasoning_effort="none", temperature=0,
        messages=[{"role": "system", "content": rules},
                  {"role": "user", "content": text}],
        response_format={"type": "json_schema", "json_schema": {
            "name": "form", "schema": form}}).choices[0].message.content
    return json.loads(said)

def do(job, browser, steps=12):
    """one small job, step by step"""
    done = []
    for _ in range(steps):
        page, clicks, fields = browser.look()
        step = ask(RULES, f"The job: {job}\n\nWhat you've done so far:\n"
                   + ("\n".join(done) or "nothing yet")
                   + f"\n\nThe page now:\n{page}\n\nWhat's the next step?",
                   step_form(clicks, fields))
        if step["do"] == "finish":
            return step["answer"]
        if step["do"] == "click":
            browser.click(step["what"])
            note = f"clicked {step['what']}"
        else:
            browser.write(step["what"], step["text"])
            note = f"wrote {step['text']} into {step['what']}"
        lines = browser.look()[0].split("\n\nYou can")[0].split("\n")
        done.append(f"{note}. Then the page said: {lines[0]}, {lines[-1]}")
        print(f"  {note}")

SPLIT = """Cut what a customer wants from a shop into single jobs, one for
each product, such as: Put 3 of the red mug into the basket.
Keep every condition. Leave out questions about the price."""

JOBS = {"type": "object", "required": ["jobs"], "properties": {
    "jobs": {"type": "array", "items": {"type": "string"}}}}

def shop(wish, address):
    browser = Browser(address)
    for job in ask(SPLIT, wish, JOBS)["jobs"]:
        print(job)
        browser.page.goto(address)
        do(job, browser)
    browser.page.goto(address + "#/basket")
    return browser.look()[0].split("\n\n")[0]      # what's really in it

if __name__ == "__main__":
    print(shop("One blanket Drift and one wool wash, please. What do I pay "
               "in the end?", "http://localhost:8111/"))
