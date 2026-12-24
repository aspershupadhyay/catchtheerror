from pathlib import Path

RULES = """You answer customers of the online shop Lamp & Wool.
Use only the help pages below. If they don't answer the question,
say "I don't know" and that Marta will write back today.
If two pages disagree, go by the one that was changed last.
Answer in one or two short sentences. Never promise a refund.
"""

def instructions(folder="shop/help"):
    pages = [path.read_text(encoding="utf8").strip()
             for path in sorted(Path(folder).glob("*.md"))]
    return RULES + "\n" + "\n\n".join(pages)

if __name__ == "__main__":
    text = instructions()
    print(len(RULES.split()), "words of rules,",
          len(text.split()) - len(RULES.split()), "words of pages")
