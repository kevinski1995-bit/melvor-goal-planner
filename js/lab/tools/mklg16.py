#!/usr/bin/env python3
"""mklg16.py <old dist> <old js> <new dist> <new js> [tag]: <tag>.q, 72 processes: all kinds of goals with two cores and the same seeds (honest prices of tablets, trained first): with and without Summoning, fights, rare seeds, long plans, typical ones"""
import sys,json
D0,J0,D,J=sys.argv[1:5]; tag=sys.argv[5] if len(sys.argv)>5 else 'lg16'; S=[]
def run(t,cases,i,seed,d,j,secs,cut=420): return f'CHECK=4 STAGES=1 CASES=/tmp/m17/ev/{cases}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=2800 logic.js /tmp/m17/{d}/ /tmp/m17/{j}/ 0/1 2000 {secs} 15 0 {seed} 2>&1 | grep -v "^LONE" | cut -c1-{cut} | sed "s/^/{t} s{seed} | /"'
K=[('s','sumcases',60,5,None),('w','wcases',75,8,(0,5)),('y','wcases',75,3,(2,3,4)),('k','w2cases',100,3,(0,2)),('b','bcases',100,3,None),('m','mcases',25,2,None),('t','cases',25,2,None),('v','vcases',60,3,None),('u','ucases',60,3,None),('x','xcases',40,2,None),('p','pcases',40,2,None)]
for l,f,secs,n,only in K:
    for seed in range(71,71+n):
        for i in only or range(len(json.load(open(f'/tmp/m17/ev/{f}.json')))):
            for t,d,j in (('old',D0,J0),('new',D,J)): S.append([1.3*secs+45,run(t+l,f,i,seed,d,j,secs)])
T=[[0,[]] for _ in range(72)]
for t,l in sorted(S,key=lambda z:-z[0]):
    p=min(T,key=lambda z:(z[0],len(z[1]))); p[0]+=t; p[1].append(l)
m=max(len(p[1]) for p in T); out=[p[1][r] if r<len(p[1]) else 'true' for r in range(m) for p in T]
while out and out[-1]=='true': out.pop()
open(f'/tmp/m17/{tag}.q','w').write('\n'.join(out)+'\n'); print(len(S),'jobs',len(out),'lines, longest',round(max(p[0] for p in T)/60),'min of CPU')
