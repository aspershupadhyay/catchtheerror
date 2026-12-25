from pathlib import Path

skills = {}
for file in sorted(Path("skills").glob("*/SKILL.md")):
    _, head, body = file.read_text(encoding="utf8").split("---", 2)
    fields = dict(line.split(": ", 1) for line in head.strip().split("\n"))
    skills[fields["name"]] = {"when": fields["description"],
                              "how": body.strip()}

def spines():
    """what's always in the prompt: one line for each skill"""
    return "\n".join(f"- {name}: {skill['when']}"
                     for name, skill in skills.items())

def read_skill(name):
    """what the agent gets when it takes one off the shelf"""
    if name not in skills:
        return f"There's no skill {name}. There are: {', '.join(skills)}"
    return skills[name]["how"]

if __name__ == "__main__":
    print(spines())
    everything = sum(len(s["how"]) for s in skills.values()) // 4
    print(f"\nthe spines: {len(spines()) // 4} tokens, "
          f"everything: {everything}")
