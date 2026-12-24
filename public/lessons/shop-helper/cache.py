import copy
import time

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

from rules import instructions

name = "Qwen/Qwen2.5-0.5B-Instruct"
tok = AutoTokenizer.from_pretrained(name)
model = AutoModelForCausalLM.from_pretrained(name)
torch.set_num_threads(1)

def read(text, notes=None):
    """read a text, going on from the notes on what came before"""
    ids = tok(text, return_tensors="pt").input_ids
    start = time.process_time()
    with torch.no_grad():
        out = model(ids, past_key_values=copy.deepcopy(notes),
                    use_cache=True, logits_to_keep=1)
    return ids.shape[1], time.process_time() - start, out.past_key_values

always = instructions() + "\n\nCustomer: "
count, seconds, notes = read(always)
print(f"rules and pages: {count} tokens, {seconds:.1f} s")

for question in ("When do you post parcels?", "Do you repair lamps?"):
    _, again, _ = read(always + question)
    _, quick, _ = read(question, notes)
    print(f"{question}  all of it {again:.1f} s, with notes {quick:.1f} s")

_, late, _ = read("It's 10:05. " + always + "Do you repair lamps?")
print(f"with the time in front: {late:.1f} s")
