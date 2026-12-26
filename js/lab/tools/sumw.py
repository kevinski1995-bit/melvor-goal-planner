# sumw.py <plan result files..>: hours by action (all blocks of a worker plan), side by side
import json,sys,re
F=sys.argv[1:]; D=[]
for f in F:
    d=json.load(open(f)); h={}
    B=d['blocks']; 
    for k,b in enumerate(B):
        n=(b.get('act') or b.get('dungeon') or b.get('own') or b.get('item') or b.get('k') or '?'); n=re.sub(r'melvor[A-Za-z]*:','',str(n)); h[n]=h.get(n,0)+b.get('dt',0)/3600
    D.append((d['seconds']/3600,h))
print('total',' '.join('%8.2f'%x[0] for x in D)); keys=sorted({k for _,h in D for k in h},key=lambda k:-max(h.get(k,0) for _,h in D))
for k in keys[:int(40)]:
    v=[h.get(k,0) for _,h in D]
    if max(v)<0.25: continue
    print('%-44s'%k[:44],' '.join('%8.2f'%x for x in v))
