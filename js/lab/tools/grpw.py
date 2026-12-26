# grpw.py <worker plan json>..: hours by action of plans that the worker sent, side by side
import json,sys,re
P=[json.load(open(f)) for f in sys.argv[1:]]; n=lambda x: re.sub(r'melvor[A-Za-z]*:','',x if isinstance(x,str) else json.dumps(x))
R=[]
for d in P:
    r={}
    for b in d['blocks']:
        k=(n(b.get('skill') or b.get('k') or '')[:9]+' '+n(b.get('act') or b.get('own') or b.get('item') or ('slots' if b.get('slots') else b.get('k') or '')))[:60]
        r[k]=r.get(k,0)+b.get('dt',0)/3600
    R.append(r)
K=sorted(set().union(*R),key=lambda k:-max(r.get(k,0) for r in R))
print(' '*60+' '.join(f"{sum(r.values()):8.1f}" for r in R))
for k in K[:46]: print(k.ljust(60)+' '.join(f"{r.get(k,0):8.2f}" for r in R))
