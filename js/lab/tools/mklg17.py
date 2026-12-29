#!/usr/bin/env python3
"""mklg17.py <parts> [tag]: <tag>.q for so many processes: 0.5.25 (old), slots first where the bank is full (bank), and with goals planned on their own (chap), same seeds. Mostly from the rebuilt game of 29.12."""
import sys,json
N=int(sys.argv[1]); tag=sys.argv[2] if len(sys.argv)>2 else 'lg17'; S=[]
V={'old':('dist_164','js59q'),'bank':('dist_169','js60d'),'chap':('dist_170','js60e')}
def run(t,cases,i,seed,v,secs,cut=700): d,j=V[v]; return f'CHECK=4 STAGES=1 CASES=/tmp/m17/ev/{cases}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=2800 logic.js /tmp/m17/{d}/ /tmp/m17/{j}/ 0/1 2000 {secs} 15 0 {seed} 2>&1 | grep -v "^LONE" | cut -c1-{cut} | sed "s/^/{v}{t} s{seed} | /"'
K=[('k','k29cases',100,8,None,'all'),('n','k30cases',60,4,None,'two'),('n','k30cases',60,4,(12,13,14,15),'chap'),('u','k29sub',60,4,None,'two'),('u','k29sub',60,4,(5,),'chap'),('b','bcases',100,3,None,'two'),('w','wcases',75,4,(0,1,2,3,4),'two'),('v','vcases',60,3,None,'two'),('s','sumcases',60,3,(2,3,6,7),'two'),('x','xcases',40,2,None,'two'),('y','w2cases',100,3,None,'two')]
A={'all':('old','bank','chap'),'two':('old','bank'),'chap':('chap',)}
for l,f,secs,n,only,arms in K:
    for seed in range(81,81+n):
        for i in only or range(len(json.load(open(f'/tmp/m17/ev/{f}.json')))):
            for v in A[arms]: S.append([1.3*secs+45,run(l,f,i,seed,v,secs)])
T=[[0,[]] for _ in range(N)]
for t,l in sorted(S,key=lambda z:-z[0]):
    p=min(T,key=lambda z:(z[0],len(z[1]))); p[0]+=t; p[1].append(l)
m=max(len(p[1]) for p in T); out=[p[1][r] if r<len(p[1]) else 'true' for r in range(m) for p in T]
while out and out[-1]=='true': out.pop()
open(f'/tmp/m17/{tag}.q','w').write('\n'.join(out)+'\n'); print(len(S),'jobs',len(out),'lines, longest',round(max(p[0] for p in T)/60),'min of CPU')
