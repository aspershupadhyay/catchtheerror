import io
import json
import os
from pathlib import Path

import numpy as np

def save(path, data):  # after a power cut it's there whole, or not at all
    draft = path.with_suffix(".draft")
    with open(draft, "wb") as file:
        file.write(data)
        file.flush()
        os.fsync(file.fileno())
    os.replace(draft, path)
    if os.name == "posix":  # the folder has to remember the new name, too
        folder = os.open(path.parent, os.O_RDONLY)
        os.fsync(folder)
        os.close(folder)

class TinyDB:
    def __init__(self, folder, full=1000):
        self.folder, self.full = Path(folder), full
        self.folder.mkdir(exist_ok=True)
        self.gone, self.sealed, self.fresh = set(), [], []
        for file in sorted(self.folder.glob("part-*.npz")):
            self.sealed.append(dict(np.load(file)))
        path = self.diary_file(len(self.sealed))
        if not path.exists():
            save(path, b"")
        whole, _, torn = path.read_text().rpartition("\n")
        for line in whole.splitlines():  # do again what's only in the diary
            self.apply(json.loads(line))
        if torn:  # half a line, which nobody was told is saved
            os.truncate(path, len(whole) + 1 if whole else 0)
        self.diary = open(path, "a", newline="\n")

    def diary_file(self, parts):  # after each new part, a new diary
        return self.folder / f"diary-{parts:04}.jsonl"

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
        if len(self.fresh) >= self.full:
            self.seal()

    def delete(self, id):
        self.write(dict(do="delete", id=id))

    def seal(self):  # a full part is written once and never changed
        ids, words, v = map(np.array, zip(*self.fresh))
        part = dict(ids=ids, words=words, v=v.astype(np.float32))
        n, box = len(self.sealed), io.BytesIO()
        np.savez(box, **part)
        signs = [json.dumps(dict(do="delete", id=i)) + "\n" for i in self.gone]
        save(self.diary_file(n + 1), "".join(signs).encode())
        save(self.folder / f"part-{n:04}.npz", box.getvalue())  # now it counts
        self.sealed.append(part)
        self.fresh = []
        self.diary.close()  # the old diary has done its job
        self.diary_file(n).unlink()
        self.diary = open(self.diary_file(n + 1), "a", newline="\n")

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
                    found.append((float(score[i]), id))
        best = sorted(found, reverse=True)[:k]
        return [(round(score, 2), id) for score, id in best]
