#!/usr/bin/env python3
"""mkmxl.py <dist> <js> <secs> <first seed> <seeds> <out.q>: every stored mixture (cuts/) once more as a long search from scratch with a new core (its own state and goals); the plans come back with pl2.js (longsum.py/best.py)"""
import sys,json,os
d,j,t,a,n,o=sys.argv[1:7]; N=sorted(f[:-5] for f in os.listdir('/tmp/m17/cuts')); json.dump([[f'/tmp/m17/cuts/{x}.json',json.load(open(f'/tmp/m17/cuts/{x}.json'))['goals']] for x in N],open('/tmp/m17/ev/mixall.json','w')); L=[]
for s in range(int(a),int(a)+int(n)):
    for i,x in enumerate(N):
        c=x.split('_')[0]; L.append(f'cd /tmp/m17; echo CMP58 mixall {i} {s} {d}; SAVE1=/tmp/mx_{i}_{s}.json STAGES=1 CASES=/tmp/m17/ev/mixall.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/dist_{d}/ /tmp/m17/{j}/ 0/1 2000 {t} 1 0 {s} 2>&1 | grep "^CMP58\\|STAGES\\|^games\\|^BAD" | cut -c1-1200; node pl2.js /tmp/mx_{i}_{s}.json {c}_{s}')
open('/tmp/m17/'+o,'w').write('\n'.join(L)+'\n'); print(len(L),N[:5])
