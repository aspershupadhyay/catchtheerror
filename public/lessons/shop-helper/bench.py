import json

from openai import OpenAI

from toolbox import find_tool, tools

client = OpenAI(base_url="http://localhost:11434/v1", api_key="none")
ALWAYS = ["find_order", "search_help", "open_ticket"]

def spec(name, what, needs):
    """a tool the way the model wants to see it"""
    return {"type": "function", "function": {
        "name": name, "description": what, "parameters": {
            "type": "object", "required": list(needs), "properties": {
                n: {"type": "string", "description": d}
                for n, d in needs.items()}}}}

FIND = spec("find_tool", "Get more tools out of the drawers. The five that "
            "fit best are put on the bench.",
            {"task": "what you want to do, in three to six words"})

def answer(question, use):
    bench = {n: spec(*tools[n].values()) for n in ALWAYS}
    drawers = ", ".join(n for n in tools if n not in bench)
    messages = [
        {"role": "system", "content": "You work for the shop Lamp & Wool. "
         "Do what the customer asks with your tools. If none on the bench "
         f"can do it, use find_tool. In the drawers are: {drawers}."},
        {"role": "user", "content": question}]
    for step in range(8):
        said = client.chat.completions.create(
            model="qwen3.5:4b", reasoning_effort="none", temperature=0,
            messages=messages, tools=[*bench.values(), FIND],
        ).choices[0].message
        messages.append(said)
        if not said.tool_calls:
            return said.content
        for wish in said.tool_calls:
            name = wish.function.name
            args = json.loads(wish.function.arguments)
            print(name, args)
            if name == "find_tool":
                found = find_tool(args["task"])
                bench |= {n: spec(*tools[n].values()) for n in found}
                result = "On the bench now: " + ", ".join(found)
            elif name not in bench:
                bench[name] = spec(*tools[name].values())
                result = f"{name} was still in its drawer. It's on the " \
                         "bench now. Look at what it needs, and call it."
            else:
                result = use(name, args)
            messages.append({"role": "tool", "tool_call_id": wish.id,
                             "content": result})

if __name__ == "__main__":
    print(answer("Is the Floor lamp Heron, L05, still in stock?",
                 lambda name, args: "7 left"))     # a pretend shop
