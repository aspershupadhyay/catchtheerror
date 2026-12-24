import hashlib
import json
from pathlib import Path

SHELF = Path("shelf")
SHELF.mkdir(exist_ok=True)

def keep(model, **label):
    """put a model on the shelf, under a name made from its content"""
    content = json.dumps(model, sort_keys=True)
    name = hashlib.sha256(content.encode()).hexdigest()[:8]
    place = SHELF / f"{name}.json"
    if not place.exists():        # what's on the shelf stays as it is
        place.write_text(json.dumps({"label": label, "model": model},
                                    indent=1))
    return name

def put_live(name):
    if not (SHELF / f"{name}.json").exists():
        raise FileNotFoundError(f"no {name} on the shelf")
    note = SHELF / "live.new"
    note.write_text(name)
    note.replace(SHELF / "live")  # in one go: nobody reads half a note

def live():
    name = (SHELF / "live").read_text()
    return name, json.loads((SHELF / f"{name}.json").read_text())
