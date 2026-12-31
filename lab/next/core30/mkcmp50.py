#!/usr/bin/env python3
"""mkcmp50.py <dist a> <js a> <dist b> <js b>: broad comparison of two versions of the core with the search of the mod: the 28 goals, all skills, lists with Herblore and the event, goals that come late, without plots. 100 s and one more step"""
import sys
da,ja,db,jb=sys.argv[1:5]; L=[]
C=[('farmkko',o,s) for s in (41,42) for o in range(4)]+[('allfarm',o,s) for s in (41,) for o in range(20)]+[('few',o,41) for o in range(18)]+[('dark3',o,41) for o in range(0,32,2)]+[('nofarm',o,41) for o in range(2)]+[('few2',o,41) for o in range(0,36,3)]+[('hb',o,41) for o in range(0,10,3)]
for c,o,s in C:
    for d,j in ((da,ja),(db,jb)):
        L.append(f'cd /tmp/m17; echo CMP50 {c} {o} {s} {d}; CHECK=1 STAGES=1 CASES=/tmp/m17/ev/{c}.json ONLY={o} node -r /tmp/m17/cpuclock.js --max-old-space-size=3300 logic.js /tmp/m17/dist_{d}/ /tmp/m17/{j}/ 0/1 2000 100 12 1 {s} 2>&1 | grep "^CMP50\\|STAGES\\|^g[0-9]\\|^games\\|^BAD\\|^GAP" | cut -c1-2600')
open('/tmp/m17/cmp50.q','w').write('\n'.join(L)+'\n'); print(len(L))
