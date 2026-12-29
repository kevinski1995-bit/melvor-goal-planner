#!/usr/bin/env python3
"""mklg19.py <parts> [tag]: the candidate for 0.5.27 with one action for all steps of a skill (sol: js60p + pmc128) and the same with the new plans for the mastery pools (new) on the cases and seeds of lg17b"""
import sys,json
N=int(sys.argv[1]); tag=sys.argv[2] if len(sys.argv)>2 else 'lg19'; S=[]
V={'sol':('dist_180','js60p'),'new':('dist_181','js60p')}; V0={**V,'fix':('dist_176','js60j'),'tab':('dist_178','js60m')}
def run(t,cases,i,seed,v,secs,cut=700): d,j=V0[v]; return f'CHECK=4 STAGES=1 CASES=/tmp/m17/ev/{cases}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=2800 logic.js /tmp/m17/{d}/ /tmp/m17/{j}/ 0/1 2000 {secs} 15 0 {seed} 2>&1 | grep -v "^LONE" | cut -c1-{cut} | sed "s/^/{v}{t} s{seed} | /"'
K=[('k','k29cases',100,8,None),('n','k30cases',60,4,None),('u','k29sub',60,4,None),('b','bcases',100,3,None),('w','wcases',75,4,(0,1,2,3,4)),('v','vcases',60,3,None),('s','sumcases',60,3,(2,3,6,7)),('x','xcases',40,2,None),('y','w2cases',100,3,None)]
for l,f,secs,n,only in K:
    for seed in range(81,81+n):
        for i in only or range(len(json.load(open(f'/tmp/m17/ev/{f}.json')))):
            for v in V: S.append([1.3*secs+45,run(l,f,i,seed,v,secs)])
T=[[0,[]] for _ in range(N)]
# ten minutes of search on kko's 28 goals, all four on machines of their own (parts of the same machine: p % 28)
long=[run('l','k29cases',0,seed,v,600) for seed in (91,92,93,94) for v in V0]; own=[p for p in range(N) if p%28>23]; assert len(own)==len(long)
for p,l in zip(own,long): T[p][0]=1e6; T[p][1].append(l)
for t,l in sorted(S,key=lambda z:-z[0]):
    p=min(T,key=lambda z:(z[0],len(z[1]))); p[0]+=t; p[1].append(l)
m=max(len(p[1]) for p in T); out=[p[1][r] if r<len(p[1]) else 'true' for r in range(m) for p in T]
while out and out[-1]=='true': out.pop()
open(f'/tmp/m17/{tag}.q','w').write('\n'.join(out)+'\n'); print(len(S),'jobs',len(out),'lines, longest',round(max(p[0] for p in T if p[0]<1e6)/60),'min of CPU')
