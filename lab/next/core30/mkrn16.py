#!/usr/bin/env python3
"""mkrn16.py <js> <plans> <tag> [seeds] [parts] [minutes of a list on 12 cores]: as mkrn15.py, the plans of FIRST= (a file, last word of each line) before the others (every stored plan is searched again with gild9.js, plans with hides first, then the long ones), but as several lists <tag>_1.q, <tag>_2.q .. so that something else can be put in between. The clock is CPU time"""
import sys,glob,json
J,P,tag=sys.argv[1:4]; SE=(sys.argv[4] if len(sys.argv)>4 else '73,74').split(','); N=int(sys.argv[5]) if len(sys.argv)>5 else 60; MIN=float(sys.argv[6]) if len(sys.argv)>6 else 60
G={f.split('/')[-1][:-5]:json.load(open(f))['seconds']/3600 for f in glob.glob(f'/tmp/m17/{P}/*.json')}; FIRST={l.split()[-1] for l in open(__import__('os').environ.get('FIRST','/tmp/m17/hides.txt')) if l.strip()}
R=sorted(((g in FIRST,min(240,40+0.6*h),g,z) for g,h in G.items() if 0.2<h<3000 for z in SE),reverse=True); LL=[[]]; t=0
for r in R:
    c=(1.3*r[1]+8)/12/60
    if t+c>MIN: LL.append([]); t=0
    LL[-1].append(r); t+=c
for n,L in enumerate(LL,1):
    Q=[[0,[]] for _ in range(N)]
    for f0,s,g,z in L: p=min(Q,key=lambda t:t[0]); p[0]+=1.3*s+8; p[1].append(f'cd /tmp/m17; ONLY={g} node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 gild9.js /tmp/m17/{J}/ /tmp/m17/{P} 0/1 {int(s)} {tag} {z} 2>&1')
    m=max(len(t[1]) for t in Q); out=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in Q]
    while out[-1]=='true': out.pop()
    open(f'/tmp/m17/{tag}_{n}.q','w').write('\n'.join(out)+'\n'); print(n,len(L),'runs',len(out),'lines, about',round(sum(t[0] for t in Q)/12/60),'min, first',L[0][2],'last',L[-1][2])
print(len(G),'plans',len(R),'runs',len(LL),'lists')
