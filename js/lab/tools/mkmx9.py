#!/usr/bin/env python3
"""mkmx9.py <out.q> <js> <dist> <secs> <seed0>: second round for players with plots: 72 runs"""
import sys
out,js,d,secs,s0=sys.argv[1:6]; s0=int(s0)
A='/tmp/m17/ev/allfarm.json'; Q='/tmp/m17/ev/farmkko.json'; M='/tmp/m17/ev/herbfarm3.json'
L=[]
for k in (16,17,18,19): L.append(('a%d'%k,A,k,s0))
for s in range(3):
    for k in range(0,16): L.append(('a%d'%k,A,k,s0+s))
for s in range(2):
    for k in range(0,5): L.append(('m%d'%k,M,k,s0+s))
for s in range(2):
    for k in range(4): L.append(('q%d'%k,Q,k,s0+s))
L+= [('m0',M,0,s0+2),('m1',M,1,s0+2)]
assert len(L)==72,len(L)
with open(out,'w') as f:
    for n,c,o,s in L:
        x=f'{n}_{s}'; f.write(f'cd /tmp/m17; EACH=/tmp/mh_e SAVE1=/tmp/mh_{x}.json STAGES=1 CHECK=1 CASES={c} ONLY={o} node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/{d}/ /tmp/m17/{js}/ 0/1 2000 {secs} 15 0 {s} 2>&1 | grep -v "^LONE\\|FIND\\|KEPT\\|NOTE\\|DUMP\\|CHAP" | cut -c1-500; node pl2.js /tmp/mh_{x}.json {x}\n')
