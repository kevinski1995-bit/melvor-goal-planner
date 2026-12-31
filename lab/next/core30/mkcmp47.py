#!/usr/bin/env python3
"""mkcmp47.py: duplicates of equipment take no slot + plots of Farming 75 and 85 in time (dist_401, js83u) against 0.5.33 (dist_398, js83s): 46 cases, 60 s and two more steps, two seeds"""
L=[]
C=[('allfarm',o) for o in range(20)]+[('farmkko',o) for o in range(4)]+[('hb',o) for o in range(14)]+[('dark3',o) for o in (16,17,18,19,28,30)]+[('near2',o) for o in (4,5)]
for s in (41,42):
    for c,o in C:
        for d,j in ((398,'js83s'),(401,'js83u')):
            L.append(f'cd /tmp/m17; echo CMP47 {c} {o} {s} {d}; CHECK=1 STAGES=1 CASES=/tmp/m17/ev/{c}.json ONLY={o} node -r /tmp/m17/cpuclock.js --max-old-space-size=3300 logic.js /tmp/m17/dist_{d}/ /tmp/m17/{j}/ 0/1 2000 60 12 2 {s} 2>&1 | grep "^CMP47\\|STAGES\\|^g[0-9]\\|^games\\|^BAD\\|^GAP" | cut -c1-2600')
open('/tmp/m17/cmp47.q','w').write('\n'.join(L)+'\n'); print(len(L))
