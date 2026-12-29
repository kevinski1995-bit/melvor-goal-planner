#!/usr/bin/env python3
"""mklg18.py <parts> [tag]: the candidate for 0.5.27 (fix: js60j + pmc128) and the same with tablets in timed steps (tab: js60m) on the cases and seeds of lg17b, and random games with the candidate"""
import sys,json
N=int(sys.argv[1]); tag=sys.argv[2] if len(sys.argv)>2 else 'lg18'; S=[]
V={'fix':('dist_176','js60j'),'tab':('dist_178','js60m')}
def run(t,cases,i,seed,v,secs,cut=700): d,j=V[v]; return f'CHECK=4 STAGES=1 CASES=/tmp/m17/ev/{cases}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=2800 logic.js /tmp/m17/{d}/ /tmp/m17/{j}/ 0/1 2000 {secs} 15 0 {seed} 2>&1 | grep -v "^LONE" | cut -c1-{cut} | sed "s/^/{v}{t} s{seed} | /"'
K=[('k','k29cases',100,8,None),('n','k30cases',60,4,None),('u','k29sub',60,4,None),('b','bcases',100,3,None),('w','wcases',75,4,(0,1,2,3,4)),('v','vcases',60,3,None),('s','sumcases',60,3,(2,3,6,7)),('x','xcases',40,2,None),('y','w2cases',100,3,None)]
for l,f,secs,n,only in K:
    for seed in range(81,81+n):
        for i in only or range(len(json.load(open(f'/tmp/m17/ev/{f}.json')))):
            for v in V: S.append([1.3*secs+45,run(l,f,i,seed,v,secs)])
R=112
for i in range(R): S.append([3*60,f'CHECK=4 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic.js /tmp/m17/dist_176/ /tmp/m17/js60j/ {i}/{R} {3*R} 8 4 2 44 2>&1 | cut -c1-500 | sed "s/^/roam{i} | /"'])
T=[[0,[]] for _ in range(N)]
for t,l in sorted(S,key=lambda z:-z[0]):
    p=min(T,key=lambda z:(z[0],len(z[1]))); p[0]+=t; p[1].append(l)
m=max(len(p[1]) for p in T); out=[p[1][r] if r<len(p[1]) else 'true' for r in range(m) for p in T]
while out and out[-1]=='true': out.pop()
open(f'/tmp/m17/{tag}.q','w').write('\n'.join(out)+'\n'); print(len(S),'jobs',len(out),'lines, longest',round(max(p[0] for p in T)/60),'min of CPU')
