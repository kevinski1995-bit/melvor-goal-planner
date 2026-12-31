#!/usr/bin/env python3
"""mkcmp53.py <dist a> <js a> <dist b> <js b>: potions that lie in the bank (stock.json, 8 seeds, 60 s) and the long stored plans (allfarm, farmkko, 100 s), two versions"""
import sys
da,ja,db,jb=sys.argv[1:5]; L=[]
C=[('stock',o,s,60) for s in range(41,49) for o in range(7)]+[('allfarm',o,s,100) for s in (43,44) for o in range(20)]
for c,o,s,t in C:
    for d,j in ((da,ja),(db,jb)):
        L.append(f'cd /tmp/m17; echo CMP53 {c} {o} {s} {d}; CHECK=1 STAGES=1 CASES=/tmp/m17/ev/{c}.json ONLY={o} node -r /tmp/m17/cpuclock.js --max-old-space-size=3300 logic.js /tmp/m17/dist_{d}/ /tmp/m17/{j}/ 0/1 2000 {t} 10 1 {s} 2>&1 | grep "^CMP53\\|STAGES\\|^g[0-9]\\|^games\\|^BAD\\|^GAP" | cut -c1-2600')
open('/tmp/m17/cmp53.q','w').write('\n'.join(L)+'\n'); print(len(L))
