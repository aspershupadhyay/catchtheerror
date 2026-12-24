"""Runs the Python in a lesson and compares what it prints with the output shown under it.

    python scripts/run-code.py softmax tokens     those lessons
    python scripts/run-code.py --write softmax    puts the real output in the lesson
    python scripts/run-code.py --all

Every ```python block is run on its own, top to bottom, in one folder per lesson. A block with file=model.py is saved under
that name first, so a later block can `import model`. Options after the language:

    run=no        can't be run here (a graphics card, a cloud account, a key). The lesson has to say so
    after=a.py    the code of a.py (and of whatever that comes after) goes in front of this one, and what it prints is left out
    loose         the numbers differ from one machine to the next (times, sizes on disk): only check that it runs

The files in public/lessons/ are there too, so open("dinosaurs.txt") and Image.open("a-picture.webp") work. Needs the packages the lessons use, so
it isn't part of `npm test`: run it when a lesson's code changes. LESSON_DIR looks for the lessons somewhere else.
"""
import difflib, os, pathlib, re, shutil, subprocess, sys, tempfile, time

ROOT = pathlib.Path(__file__).resolve().parent.parent
FENCE = re.compile(r"^```(\w+)([^\n]*)\n(.*?)^```[ \t]*$", re.M | re.S)
MARK = "-----8<----- what comes before is another block's -----"


def option(meta, name):
    m = re.search(rf"\b{name}=(\"[^\"]*\"|\S+)", meta)
    return m.group(1).strip('"') if m else None


def tidy(s):
    return "\n".join(l.rstrip() for l in s.strip("\n").splitlines())


def lesson(slug, write):
    path = pathlib.Path(os.environ.get("LESSON_DIR", ROOT / "content/lessons")) / f"{slug}.mdx"
    text = path.read_text(encoding="utf8")
    blocks = [(m, m.group(1), m.group(2), m.group(3)) for m in FENCE.finditer(text)]
    room = pathlib.Path(tempfile.mkdtemp(prefix=f"lesson-{slug}-"))
    # what a reader would have downloaded: the names, and this lesson's pictures
    for f in (ROOT / "public/lessons").iterdir():
        if f.is_file() and (f.suffix == ".txt" or f.name.startswith(slug) or f'"{f.name}"' in text or f"/lessons/{f.name}" in text):
            shutil.copy(f, room)
    # AI engineering builds one program over many lessons: the made-up shop it's for, and the files from the lessons before
    if "/lessons/shop.zip" in text or '"shop/' in text or "/lessons/shop-helper" in text:
        shutil.copytree(ROOT / "public/lessons/shop", room / "shop")
        for f in (ROOT / "public/lessons/shop-helper").glob("*.py"):
            shutil.copy(f, room)
    # and MLOps one small bakery: a program from an earlier lesson, linked as /lessons/bakery/<file>
    for name in set(re.findall(r"/lessons/bakery/([a-z_]+\.(?:py|json))", text)):
        shutil.copy(ROOT / "public/lessons/bakery" / name, room / name)
    files, before, bad, edits, ran = {}, {}, 0, [], 0
    for i, (m, lang, meta, src) in enumerate(blocks):
        if lang not in ("python", "py"):
            continue
        name = option(meta, "file")
        if name:
            files[name] = src
            before[name] = option(meta, "after")
            (room / name).parent.mkdir(parents=True, exist_ok=True)
            (room / name).write_text(src, encoding="utf8")
        if option(meta, "run") == "no":
            print(f"  {slug}: {name or f'block {i + 1}'} not run (run=no)")
            continue
        shown = blocks[i + 1] if i + 1 < len(blocks) and blocks[i + 1][1] == "output" and not text[m.end() : blocks[i + 1][0].start()].strip() else None
        first = option(meta, "after")
        if first and first not in files:
            print(f"✗ {slug}: after={first}, but no block above has that name")
            bad += 1
            continue
        # a.py may itself come after something: put the whole chain in front
        chain, step = [], first
        while step in files and files[step] not in chain:
            chain.insert(0, files[step])
            step = before[step]
        code = ("\n".join(chain) + f"\nprint({MARK!r}, flush=True)\n" if first else "") + src
        (room / "_run.py").write_text(code, encoding="utf8")
        t = time.time()
        env = {**os.environ, "OMP_NUM_THREADS": "2", "TF_CPP_MIN_LOG_LEVEL": "3", "TF_ENABLE_ONEDNN_OPTS": "0", "PYTHONWARNINGS": "ignore", "TQDM_DISABLE": "1", "HF_HUB_DISABLE_PROGRESS_BARS": "1", "TRANSFORMERS_VERBOSITY": "error"}
        r = subprocess.run([sys.executable, "_run.py"], cwd=room, env=env, capture_output=True, text=True, timeout=900)
        got = tidy(r.stdout.split(MARK + "\n")[-1])
        took, label = time.time() - t, name or f"block {i + 1}"
        ran += 1
        if r.returncode:
            bad += 1
            print(f"✗ {slug}: {label} stopped with an error ({took:.0f}s)\n{r.stderr[-1500:]}")
        elif shown and tidy(shown[3]) != got and "loose" not in meta:
            if write:
                edits.append((shown[0], got))
                print(f"✎ {slug}: {label} output replaced ({took:.0f}s)")
            else:
                bad += 1
                print(f"✗ {slug}: {label} prints something else ({took:.0f}s)")
                print("\n".join("    " + l for l in list(difflib.unified_diff(tidy(shown[3]).splitlines(), got.splitlines(), "the lesson", "what it really prints", lineterm=""))[:40]))
        elif not shown and got:
            print(f"? {slug}: {label} prints, but the lesson doesn't show it:\n    " + got[:600].replace("\n", "\n    "))
        else:
            print(f"✓ {slug}: {label} ({took:.0f}s)")
    for m, got in reversed(edits):
        text = text[: m.start()] + f"```output{m.group(2)}\n{got}\n```" + text[m.end() :]
    if edits:
        path.write_text(text, encoding="utf8")
    shutil.rmtree(room, ignore_errors=True)
    return ran, bad


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if "--all" in sys.argv:
        args = sorted(p.stem for p in (ROOT / "content/lessons").glob("*.mdx"))
    totals = [lesson(a, "--write" in sys.argv) for a in args]
    print(f"{sum(r for r, _ in totals)} blocks run, {sum(b for _, b in totals)} wrong")
    sys.exit(any(b for _, b in totals))
