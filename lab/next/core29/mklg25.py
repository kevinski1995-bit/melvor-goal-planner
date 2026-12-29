#!/usr/bin/env python3
"""mklg25.py <parts> [tag] [machines] [machines that skip it, with commas]: the candidate for 0.5.29 after the last two causes (own: js60z; grp: the same with the rates of a group of states), same cases and seeds as lg22 and lg23, where the core before it (ups) is known. V=own or own,grp"""
import sys,json,os
N=int(sys.argv[1]); tag=sys.argv[2] if len(sys.argv)>2 else 'lg25'; M=int(sys.argv[3]) if len(sys.argv)>3 else 28; skip=[int(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else []; S=[]
A={'own':('dist_208','js61c')}; V={k:A[k] for k in os.environ.get('V','own').split(',')}
src=open('/tmp/m17/mklg23.py').read().split('\n')
exec('\n'.join(l for l in src if l.startswith('def run(')or l.startswith('K=[(')))
for l,f,secs,n,only in K:
    for seed in range(81,81+n):
        for i in only or range(len(json.load(open(f'/tmp/m17/ev/{f}.json')))):
            for v in V: S.append([1.3*secs+45,run(l,f,i,seed,v,secs)])
use=[p for p in range(N) if p%M not in skip]; long=[run('q','r30cases',0,seed,v,600,3000) for seed in (91,92,93,94) for v in V]; own=use[-len(long):]
for i in range(N): S.append([150,f'CHECK=4 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic.js /tmp/m17/dist_208/ /tmp/m17/js61c/ {i}/{N} 3 8 4 2 47 2>&1 | cut -c1-500 | sed "s/^/roam{i} | /"'])
T={p:[0,[]] for p in range(N)}
for p in range(N):
    if p not in use: T[p][0]=1e9
for p,l in zip(own,long): T[p][0]=1e6; T[p][1].append(l)
for t,l in sorted(S,key=lambda z:-z[0]):
    p=min(T.values(),key=lambda z:(z[0],len(z[1]))); p[0]+=t; p[1].append(l)
m=max(len(p[1]) for p in T.values()); out=[T[p][1][r] if r<len(T[p][1]) else 'true' for r in range(m) for p in range(N)]
while out and out[-1]=='true': out.pop()
open(f'/tmp/m17/{tag}.q','w').write('\n'.join(out)+'\n'); print(len(S)+len(long),'jobs',len(out),'lines, longest',round(max(p[0] for p in T.values() if p[0]<1e6)/60,1),'min of CPU')
