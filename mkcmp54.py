#!/usr/bin/env python3
"""mkcmp54.py <dist> <js> <secs>: the seven hard lists (hard7.json) with a long search, eight seeds each: where do searches end up in the long run? The plans come back (best.py/mxtake.py)"""
import sys
d,j,t=sys.argv[1:4]; L=[]
for s in range(51,60):
    for o in range(7):
        L.append(f'cd /tmp/m17; echo CMP54 hard7 {o} {s} {d}; SAVE1=/tmp/hl_{o}_{s}.json STAGES=1 CASES=/tmp/m17/ev/hard7.json ONLY={o} node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/dist_{d}/ /tmp/m17/{j}/ 0/1 2000 {t} 1 0 {s} 2>&1 | grep "^CMP54\\|STAGES\\|^games\\|^BAD" | cut -c1-900; node pl2.js /tmp/hl_{o}_{s}.json h{o}_{s}')
open('/tmp/m17/cmp54.q','w').write('\n'.join(L)+'\n'); print(len(L))
