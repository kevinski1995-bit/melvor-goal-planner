# hrs.py <saved plan a> <saved plan b> [n]: hours per skill and per action of two plans with blocks, largest differences first
import json,sys
def load(f):
    b=json.load(open(f))['plan']['blocks']; A={}; K={}
    for x in b:
        if x['k']!='do' or not x['dt']: continue
        s=(x.get('skill') or x.get('kind') or '?').split(':')[-1]; a=(x.get('act') or '?').split(':')[-1]; A[(s,a)]=A.get((s,a),0)+x['dt']/3600; K[s]=K.get(s,0)+x['dt']/3600
    return A,K
(a,ka),(b,kb)=load(sys.argv[1]),load(sys.argv[2]); n=int(sys.argv[3]) if len(sys.argv)>3 else 30
print('total',round(sum(ka.values()),1),round(sum(kb.values()),1))
for s in sorted(set(ka)|set(kb),key=lambda s:-abs(ka.get(s,0)-kb.get(s,0))): print(f"{s:14} {ka.get(s,0):7.1f} {kb.get(s,0):7.1f} {kb.get(s,0)-ka.get(s,0):+7.1f}")
print('---')
for s in sorted(set(a)|set(b),key=lambda s:-abs(a.get(s,0)-b.get(s,0)))[:n]: print(f"{s[0]:12} {s[1][:32]:32} {a.get(s,0):7.1f} {b.get(s,0):7.1f} {b.get(s,0)-a.get(s,0):+7.1f}")
