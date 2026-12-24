from collections import Counter

def fuse(*lists, k=60):
    """each list: names, best first"""
    points = Counter()
    for names in lists:
        for place, name in enumerate(names, start=1):
            points[name] += 1 / (k + place)
    return points.most_common()

by_words = ["Heron", "Fern"]
by_meaning = ["Wren", "Pebble", "Heron", "Moth"]
for name, score in fuse(by_words, by_meaning):
    print(name, round(score, 4))
