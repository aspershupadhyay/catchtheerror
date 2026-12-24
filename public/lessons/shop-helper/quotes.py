import re

def tidy(text):  # quotes, spaces and capitals don't matter
    return re.sub(r"[^a-z0-9]+", " ", text.lower()).strip()

def really_there(quote, page):
    # whole words only: "from 10" isn't in "from 100"
    return bool(tidy(quote)) and f" {tidy(quote)} " in f" {tidy(page)} "

page = "We post parcels on Monday, Wednesday and Friday. Delivery costs 8."
for quote in ("We post parcels on Monday, Wednesday and Friday.",
              "we post parcels on monday",
              "We post parcels every day.", ""):
    print(really_there(quote, page), "|", quote)
