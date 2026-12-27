#!/usr/bin/env python3
"""mklg14.py <old dist> <old js> <new dist> <new js>: lg14.q, 72 processes: long goals from the player's rebuilt game and a new one, two cores with the same seeds, 100 s (b) and 240 s (l)"""
import sys
D0,J0,D,J=sys.argv[1:5]; S=[]
def run(tag,cases,i,seed,d,j,secs,cut=420): return f'CHECK=4 STAGES=1 CASES=/tmp/m17/ev/{cases}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=2800 logic.js /tmp/m17/{d}/ /tmp/m17/{j}/ 0/1 2000 {secs} 15 0 {seed} 2>&1 | grep -v "^LONE" | cut -c1-{cut} | sed "s/^/{tag} s{seed} | /"'
for letter,secs,seeds in (('b',100,(55,56,57,58,59)),('l',240,(55,56))):
    for seed in seeds:
        for i in range(7):
            for t,d,j in (('old',D0,J0),('new',D,J)): S.append([1.3*secs+60,run(t+letter,'bcases',i,seed,d,j,secs)])
T=[[0,[]] for _ in range(72)]
for t,l in sorted(S,key=lambda z:-z[0]):
    p=min(T,key=lambda z:(z[0],len(z[1]))); p[0]+=t; p[1].append(l)
m=max(len(p[1]) for p in T); out=[p[1][r] if r<len(p[1]) else 'true' for r in range(m) for p in T]
while out and out[-1]=='true': out.pop()
open('/tmp/m17/lg14.q','w').write('\n'.join(out)+'\n'); print(len(S),'jobs',len(out),'lines, longest',round(max(p[0] for p in T)/60),'min of CPU')
