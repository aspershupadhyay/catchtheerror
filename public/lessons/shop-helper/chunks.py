from search import pages

def cut(name, text):
    title, *parts = [part.strip() for part in text.split("\n\n")]
    title = title.lstrip("# ")
    return [dict(page=name, text=f"{title}: {part}")
            for part in parts if not part.startswith("Last changed")]

pieces = [piece for name, text in pages.items()
          for piece in cut(name, text)]

if __name__ == "__main__":
    longest = max(len(piece["text"].split()) for piece in pieces)
    print(len(pages), "pages,", len(pieces), "pieces,",
          "the longest has", longest, "words")
    for piece in pieces:
        if piece["page"] == "gift-cards":
            print("-", piece["text"])
