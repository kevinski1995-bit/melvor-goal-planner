#!/usr/bin/env python3
"""mkmx6.py <dist> <js> <secs> <out.q>: long searches from the plans that are shipped for many goals, with the corrected plots; the plans come back as PLAN lines (pl2.js), take them with mxtake.py"""
import sys
D,J,S,O=sys.argv[1:5]; jobs=[]
for n in range(6): jobs+=[('farmkko','q',c,n+1) for c in range(4)]
for n in range(2): jobs+=[('allfarm','a',c,n+1) for c in (0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19)]
jobs+=[('herbfarm3','m',c,n+1) for c,n in ((0,0),(0,1),(0,2),(2,0),(2,1),(3,0),(3,1),(4,0))]
assert len(jobs)==72,len(jobs); L=[]
for f,k,c,n in jobs:
    name=f'{k}{c}_{60+n}'; L.append(f'cd /tmp/m17; EACH=/tmp/mf_e SAVE1=/tmp/mf_{name}.json STAGES=1 CHECK=1 CASES=/tmp/m17/ev/{f}.json ONLY={c} node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/{D}/ /tmp/m17/{J}/ 0/1 2000 {S} 15 0 {60+n} 2>&1 | grep -v "^LONE\\|FIND\\|KEPT\\|NOTE\\|DUMP\\|CHAP" | cut -c1-500; node pl2.js /tmp/mf_{name}.json {name}')
open(O,'w').write('\n'.join(L)+'\n'); print(len(L))
