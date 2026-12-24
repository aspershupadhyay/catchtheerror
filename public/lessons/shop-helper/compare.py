import sys

from grade import load, problems

NEVER = {"invented address"}  # one of these is enough to stop
ALLOWED = 2                   # this many may get worse by chance

def marks(name, tests):
    answers = load(name)
    return {id: set(problems(answers[id]["answer"], test)) for id, test in tests.items()}

tests = load("questions")
old, new = (marks(name, tests) for name in sys.argv[1:3])

better = [id for id in tests if old[id] and not new[id]]
worse = [id for id in tests if new[id] and not old[id]]
never = [id for id in tests if new[id] & NEVER]

print(f"{sum(not f for f in old.values())} -> {sum(not f for f in new.values())}"
      f" of {len(tests)} pass")
print("better:", len(better))
for id in worse:
    print("worse: ", id, tests[id]["question"], new[id])
for id in never:
    print("NEVER: ", id, new[id] & NEVER)

stop = bool(never) or len(worse) > ALLOWED
print("STOP" if stop else "fine")
sys.exit(stop)  # anything but 0 means: don't let this in
