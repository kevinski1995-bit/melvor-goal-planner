#!/usr/bin/env python3
"""mkrn.py <js> <plans> <tag> <seed> [factor] <logs of x_whole.js ..>: <tag>.q: the plans of the collection that no longer play with new rules (lines NO), searched again (renew.js) for a time by their length, shared out over 72 processes"""
import sys
J,P,tag,seed,F=sys.argv[1:6]; F=float(F); G=[]
for f in sys.argv[6:]:
    for l in open(f):
        w=l.split()
        if w and w[0]=='NO': G.append((w[1],float(w[2])))
def secs(h): s=400 if h>1000 else min(200,max(30,15+1.1*h)); return int(round(s*F/10)*10)
L=[(secs(h),h,g) for g,h in G]; T=[[0,{}] for _ in range(72)]
for s,h,g in sorted(L,reverse=True):
    p=min(T,key=lambda z:z[0]); p[0]+=1.25*s+12; p[1].setdefault(s,[]).append(g)
R=[[f'cd /tmp/m17; node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 renew.js /tmp/m17/{J}/ {P} {",".join(l)} {s} {tag} {seed} 2>&1' for s,l in sorted(p[1].items(),reverse=True)] for p in T]
m=max(map(len,R)); out=[r[k] if k<len(r) else 'true' for k in range(m) for r in R]
open(f'/tmp/m17/{tag}.q','w').write('\n'.join(out)+'\n'); print(len(G),'goals',len(out),'lines, longest',round(max(p[0] for p in T)/60,1),'min, shortest',round(min(p[0] for p in T)/60,1),'min')
