#!/usr/bin/env python3
"""mkcmp45.py: only complete mixtures (dist_396, pmc167) against all four (dist_393, pmc166): the 28 goals with something else, 4 states, 90 s, two seeds"""
L=[]
C=[('near2',o) for o in (4,5,6,7)]+[('dark3',o) for o in (8,9,10,11,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31)]+[('herbfarm3',2)]
for s in (21,22,23):
    for c,o in C:
        for d in (393,396):
            L.append(f'cd /tmp/m17; echo CMP45 {c} {o} {s} {d}; CHECK=1 STAGES=1 CASES=/tmp/m17/ev/{c}.json ONLY={o} node -r /tmp/m17/cpuclock.js --max-old-space-size=3300 logic.js /tmp/m17/dist_{d}/ /tmp/m17/js83s/ 0/1 2000 90 15 0 {s} 2>&1 | grep "^CMP45\\|STAGES\\|^games\\|^BAD" | cut -c1-900')
open('/tmp/m17/cmp45.q','w').write('\n'.join(L)+'\n'); print(len(L))
