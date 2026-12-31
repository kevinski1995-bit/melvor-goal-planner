#!/usr/bin/env python3
"""mkrn17.py <js> <plans> <tag> [seed] [parts] [lists]: every stored plan of 10 h or more once more with gild10.js: the potion move first (30 % of the time), then a short search. Long and short plans in every list, so that each list alone is a fair sample"""
import sys,glob,json
J,P,tag=sys.argv[1:4]; SE=sys.argv[4] if len(sys.argv)>4 else '75'; N=int(sys.argv[5]) if len(sys.argv)>5 else 72; K=int(sys.argv[6]) if len(sys.argv)>6 else 2
G={f.split('/')[-1][:-5]:json.load(open(f))['seconds']/3600 for f in glob.glob(f'/tmp/m17/{P}/*.json')}
R=sorted(((min(240,30+0.25*h),g) for g,h in G.items() if 10<=h<7000),reverse=True)
for n in range(K):
    L=R[n::K]; Q=[[0,[]] for _ in range(N)]
    for s,g in L: p=min(Q,key=lambda t:t[0]); p[0]+=1.4*s+8; p[1].append(f'cd /tmp/m17; TON=0.3 ONLY={g} node -r /tmp/m17/cpuclock.js --max-old-space-size=3400 gild10.js /tmp/m17/{J}/ /tmp/m17/{P} 0/1 {int(s)} {tag} {SE} 2>&1')
    m=max(len(t[1]) for t in Q); out=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in Q]
    while out[-1]=='true': out.pop()
    open(f'/tmp/m17/{tag}_{n+1}.q','w').write('\n'.join(out)+'\n'); print(n+1,len(L),'runs',len(out),'lines, about',round(max(t[0] for t in Q)/60,1),'min, first',L[0][1])
