import json
import os
from pathlib import Path

import numpy as np

class TinyDB:
    def __init__(self, folder, full=1000):
        self.folder, self.full = Path(folder), full
        self.folder.mkdir(exist_ok=True)
        self.gone, self.sealed, self.fresh = set(), [], []
        for file in sorted(self.folder.glob("part-*.npz")):
            self.sealed.append(dict(np.load(file)))
        diary = self.folder / "diary.jsonl"
        if diary.exists():  # do again what's only in the diary
            for line in diary.read_text().splitlines():
                self.apply(json.loads(line))
        self.diary = diary.open("a")

    def write(self, entry):
        self.diary.write(json.dumps(entry) + "\n")
        self.diary.flush()
        os.fsync(self.diary.fileno())  # wait until it's on the disk
        self.apply(entry)

    def apply(self, entry):
        if entry["do"] == "add":
            self.fresh.append((entry["id"], entry["words"], entry["v"]))
        else:
            self.gone.add(entry["id"])

    def add(self, id, words, v):
        self.write(dict(do="add", id=id, words=words, v=v))
        if len(self.fresh) == self.full:
            self.seal()

    def delete(self, id):
        self.write(dict(do="delete", id=id))

    def seal(self):  # a full part is written once and never changed
        ids, words, v = map(np.array, zip(*self.fresh))
        part = dict(ids=ids, words=words, v=v.astype(np.float32))
        np.savez(self.folder / f"part-{len(self.sealed):04}.npz", **part)
        self.sealed.append(part)
        self.fresh = []
        self.diary.close()  # what's in a part needn't be in the diary
        lines = [dict(do="delete", id=i) for i in self.gone]
        path = self.folder / "diary.jsonl"
        path.write_text("".join(json.dumps(x) + "\n" for x in lines))
        self.diary = path.open("a")

    def search(self, question, k=3, longer_than=0):
        found = []
        parts = list(self.sealed)
        if self.fresh:
            ids, words, v = map(np.array, zip(*self.fresh))
            parts.append(dict(ids=ids, words=words, v=v))
        for part in parts:
            fits = np.flatnonzero(part["words"] > longer_than)
            score = part["v"][fits] @ question
            for i in np.argsort(-score)[:k + len(self.gone)]:
                id = int(part["ids"][fits[i]])
                if id not in self.gone:
                    found.append((round(float(score[i]), 2), id))
        return sorted(found, reverse=True)[:k]
