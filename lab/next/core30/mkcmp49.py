#!/usr/bin/env python3
"""mkcmp49.py: sow right after the first draft, a plan of their own for goals that a stored mixture lacks (js83x) against js83u: lists of 2 to 5 goals with Herblore or the Impending Darkness, 80 s and one more step"""
import sys
new,js=sys.argv[1],sys.argv[2]; L=[]
C=[('few',o,s) for s in (41,42) for o in range(18)]+[('few2',o,41) for o in range(36)]+[('hb',o,41) for o in range(10)]+[('herbfarm3',o,41) for o in (0,1,2,3,4,6)]
for c,o,s in C:
    for d,j in ((401,'js83u'),(int(new),js)):
        L.append(f'cd /tmp/m17; echo CMP49 {c} {o} {s} {d}; CHECK=1 STAGES=1 CASES=/tmp/m17/ev/{c}.json ONLY={o} node -r /tmp/m17/cpuclock.js --max-old-space-size=3300 logic.js /tmp/m17/dist_{d}/ /tmp/m17/{j}/ 0/1 2000 80 12 1 {s} 2>&1 | grep "^CMP49\\|STAGES\\|^g[0-9]\\|^games\\|^BAD\\|^GAP" | cut -c1-2600')
open('/tmp/m17/cmp49.q','w').write('\n'.join(L)+'\n'); print(len(L))
