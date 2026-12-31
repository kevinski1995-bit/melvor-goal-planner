#!/usr/bin/env python3
"""mkmx8.py <out.q> <js> <dist with mixtures> <dist without> <secs> <seed0>: 72 long runs with plots, 18 machines x 4"""
import sys
out,js,dm,d0,secs,s0=sys.argv[1:7]; s0=int(s0)
A='/tmp/m17/ev/allfarm.json'; Q='/tmp/m17/ev/farmkko.json'; M='/tmp/m17/ev/herbfarm3.json'
L=[]
def add(n,c,o,d,s): L.append((n,c,o,d,s))
for k in (16,17,18,19): add('a%d'%k,A,k,dm,s0)            # heavy ones first: one per machine
for k in range(0,4):
    for s in (0,1): add('a%d'%k,A,k,dm,s0+s)
for k in range(0,4): add('a%d'%k,A,k,d0,s0+5)
for k in range(4,16):
    for s in (0,1): add('a%d'%k,A,k,dm,s0+s)
for k in range(4,16): add('a%d'%k,A,k,d0,s0+5)
for k in range(4,8): add('a%d'%k,A,k,d0,s0+6)
for k in (0,2,3,4): add('m%d'%k,M,k,dm,s0)
for k in (0,2): add('m%d'%k,M,k,d0,s0+5)
add('m0',M,0,dm,s0+1); add('m2',M,2,dm,s0+1)
for k in range(4):
    for s in (0,1): add('q%d'%k,Q,k,dm,s0+s)
assert len(L)==72,len(L)
with open(out,'w') as f:
    for n,c,o,d,s in L:
        x=f'{n}_{s}'; f.write(f'cd /tmp/m17; EACH=/tmp/mh_e SAVE1=/tmp/mh_{x}.json STAGES=1 CHECK=1 CASES={c} ONLY={o} node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/{d}/ /tmp/m17/{js}/ 0/1 2000 {secs} 15 0 {s} 2>&1 | grep -v "^LONE\\|FIND\\|KEPT\\|NOTE\\|DUMP\\|CHAP" | cut -c1-500; node pl2.js /tmp/mh_{x}.json {x}\n')
