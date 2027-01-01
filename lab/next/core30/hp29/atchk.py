# atchk.py <firsts>: stored plans whose own goals are not reached by their own `at` table (then `reach` falls back on a guess that is 5 % longer)
import json,sys
X=json.load(open('/tmp/m17/dist_669/tables.json'))['xpt']; M=json.load(open(sys.argv[1]))['mixes']; bad=0; n=0
for i,m in enumerate(M):
    q=m['for'] if not isinstance(m['for'],str) else json.loads(m['for'])
    if not m.get('at'): continue
    n+=1; w=[]
    for a,b in q:
        if a.startswith('all:'): continue
        t=m['at'].get(a.split(':')[-1]); ok=t and any(X[t[k]-1]>=0.999*b for k in range(1,len(t),3))
        if not ok: w.append((a.split(':')[-1],b,t[-3:] if t else None))
    if w: bad+=1; print(i,round(m['secs']/3600,1),w[:3])
print(bad,'of',n)
