#!/usr/bin/env python3
"""mklg7.py <js> <plans> <seed> [factor]: lg7.q: every plan of the collection searched again with the new core (renew.js: from the plan as it is and from nothing), seconds a goal by the length of its plan, shared out over 72 processes; goals
whose plan the last long runs found (all99m ..) go on for longer"""
import sys,json,os,glob
J,P,seed=sys.argv[1:4]; F=float(sys.argv[4]) if len(sys.argv)>4 else 1.0; G=[]
for f in glob.glob(f'/tmp/m17/{P}/*.json'):
    g=os.path.basename(f)[:-5]
    with open(f) as z: d=json.load(z)
    h=d['seconds']/3600; s=min(200,max(20,10+0.9*h))*F; s=int(round(s/10)*10) or 10
    if h>1000: s=int(400*F)
    G.append((s,h,g))
tot=sum(1.25*s+12 for s,h,g in G); T=[[0,{}] for _ in range(72)]
for s,h,g in sorted(G,reverse=True):
    p=min(T,key=lambda z:z[0]); p[0]+=1.25*s+12; p[1].setdefault(s,[]).append(g)
L=[[f'cd /tmp/m17; node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 renew.js /tmp/m17/{J}/ {P} {",".join(l)} {s} lg7 {seed} 2>&1' for s,l in sorted(p[1].items(),reverse=True)] for p in T]
m=max(map(len,L)); out=[l[r] if r<len(l) else 'true' for r in range(m) for l in L]
while out and out[-1]=='true': out.pop()
open('/tmp/m17/lg7.q','w').write('\n'.join(out)+'\n'); print(len(G),'goals',len(out),'lines, longest',round(max(p[0] for p in T)/60),'min, shortest',round(min(p[0] for p in T)/60),'min, most goals',max(sum(map(len,p[1].values())) for p in T),'most lines',m)
