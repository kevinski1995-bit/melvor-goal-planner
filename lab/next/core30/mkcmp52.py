#!/usr/bin/env python3
"""mkcmp52.py <dist> <js>: seven lists of goals where single searches end far apart (hard7.json), eight seeds each, the plans come back (best.py/mxtake.py)"""
import sys,json
d,j=sys.argv[1:3]; L=[]
F=json.load(open('/tmp/m17/ev/few2.json')); G=json.load(open('/tmp/m17/ev/few.json')); C=[F[i] for i in (12,15,18,27,30)]+[G[i] for i in (1,14)]; json.dump(C,open('/tmp/m17/ev/hard7.json','w'))
for s in range(41,49):
    for o in range(len(C)):
        L.append(f'cd /tmp/m17; echo CMP52 hard7 {o} {s} {d}; SAVE1=/tmp/hd_{o}_{s}.json STAGES=1 CASES=/tmp/m17/ev/hard7.json ONLY={o} node -r /tmp/m17/cpuclock.js --max-old-space-size=3300 logic.js /tmp/m17/dist_{d}/ /tmp/m17/{j}/ 0/1 2000 100 1 0 {s} 2>&1 | grep "^CMP52\\|STAGES\\|^games" | cut -c1-500; node pl2.js /tmp/hd_{o}_{s}.json h{o}_{s}')
open('/tmp/m17/cmp52.q','w').write('\n'.join(L)+'\n'); print(len(L))
