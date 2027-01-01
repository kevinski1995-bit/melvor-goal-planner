#!/usr/bin/env python3
"""mkone.py <case file name> <indices a,b,c or all> <dist number> <js> <secs> <seeds a,b> <tag> <plan prefix or -> <out.q>: new searches without stored start for single lists"""
import sys,json
C,I,D,J,S,E,T,P,O=sys.argv[1:10]; n=len(json.load(open(f'/tmp/m17/ev/{C}.json'))); I=range(n) if I=='all' else [int(x) for x in I.split(',')]; L=[]
for e in E.split(','):
    for i in I:
        f=f'/tmp/cq_{C}_{i}_{e}_{D}_{S}.json'; l=f'cd /tmp/m17; echo CMP58 {C} {i} {e} {T}; SAVE1={f} STAGES=1 CASES=/tmp/m17/ev/{C}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/dist_{D}/ /tmp/m17/{J}/ 0/1 2000 {S} 1 0 {e} 2>&1 | grep "^CMP58\\|STAGES\\|^games\\|^BAD" | cut -c1-1200'
        if P!='-': l+=f'; node pl2.js {f} {P}{i}_{e}'
        L.append(l)
open(O,'w').write('\n'.join(L)+'\n'); print(len(L),O)
