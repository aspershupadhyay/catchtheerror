# The tree behind the drawing at the top of the home page: from one opening, the whole words GPT-2 small thinks could come
# next, with the chance it really gave each. Run it again to change the opening; it writes public/next-word.json.
import torch,json,re
from transformers import AutoModelForCausalLM,AutoTokenizer
torch.set_num_threads(2)
tok=AutoTokenizer.from_pretrained('gpt2');m=AutoModelForCausalLM.from_pretrained('gpt2').eval()
OPEN='The best way to learn is';WIDE=[3,3,3,2,2,2,2,2,2]
def options(texts,k,late):
    ids=[tok.encode(t) for t in texts];n=max(map(len,ids));x=torch.zeros(len(ids),n,dtype=torch.long);a=torch.zeros_like(x)
    for i,s in enumerate(ids):x[i,:len(s)]=torch.tensor(s);a[i,:len(s)]=1
    with torch.no_grad():lo=m(x,attention_mask=a).logits
    out=[]
    for i,s in enumerate(ids):
        p=lo[i,len(s)-1].softmax(-1);v,j=p.topk(80);r=[]
        for q,b in zip(v.tolist(),j.tolist()):
            w=tok.decode([b])
            if re.fullmatch(r' (a|I|[A-Za-z]{2,})',w) and (w[1].islower() or w==' I'):r.append((w[1:],round(q*100,1)))
            elif w=='.' and late:r.append(('.',round(q*100,1)))
            if len(r)==k:break
        out.append(r)
    return out
root=[];level=[(OPEN,root)]
for d,k in enumerate(WIDE):
    nxt=[]
    for s in range(0,len(level),64):
        part=level[s:s+64]
        for (t,box),r in zip(part,options([t for t,_ in part],k,d>=5)):
            for w,p in r:
                kid=[];box.append([w,p,kid] if d<len(WIDE)-1 and w!='.' else [w,p])
                if w!='.' :nxt.append((t+' '+w,kid))
    level=nxt;print(d,len(level),flush=True)
# words that could end up somewhere they shouldn't on a stranger's first screen
SKIP={'abuse','jerk','suspects','misuse','lazy','fool'}
def slim(n):
    return [[w,p]+([slim(c[0])] if c and c[0] else []) for w,p,*c in n if w not in SKIP]
json.dump(slim(root),open('public/next-word.json','w'),separators=(',',':'))
