#!/usr/bin/env python3
"""mkcmp65.py <dist> <js> <seed ..>: long runs (840 s) of the 36 lists of few2.json: how far is the quick search from the best plan, and what do the best plans do differently? Plans are kept (pl2.js)"""
import sys
D,J=sys.argv[1:3]; t=D.split('_')[1]; L=[]
for s in sys.argv[3:]:
    for i in range(36):
        L.append(f"cd /tmp/m17; echo CMP65 few2 {i} {s} {t}; SAVE1=/tmp/f2_{i}_{s}.json STAGES=1 CASES=/tmp/m17/ev/few2.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/{D}/ /tmp/m17/{J}/ 0/1 2000 840 1 0 {s} 2>&1 | grep \"^CMP65\\|STAGES\\|^games\\|^BAD\" | cut -c1-1200; node pl2.js /tmp/f2_{i}_{s}.json f{i}_{s}")
open('/tmp/m17/cmp65.q','w').write('\n'.join(L)+'\n'); print(len(L),'runs')
