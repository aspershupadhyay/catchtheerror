todos = []                    # what the agent has planned

SIGNS = {"open": "[ ]", "doing": "[>]", "done": "[x]"}

def write_todos(items):
    """Write your plan, or change it. Give the whole list each time."""
    if sum(item["state"] == "doing" for item in items) > 1:
        return "Only one thing at a time. Change the list."
    todos[:] = items
    return "\n".join(f"{SIGNS[item['state']]} {item['what']}"
                     for item in todos)

if __name__ == "__main__":
    # what an agent might send, after its first step
    print(write_todos([
        {"what": "measure which page is slow", "state": "done"},
        {"what": "find the slow query behind it", "state": "doing"},
        {"what": "repair it", "state": "open"},
        {"what": "measure again", "state": "open"}]))
    print()
    print(write_todos([
        {"what": "find the slow query behind it", "state": "doing"},
        {"what": "repair it", "state": "doing"}]))
