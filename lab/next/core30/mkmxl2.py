#!/usr/bin/env python3
"""mkmxl2.py <dist number> <js> <secs pairs> <secs mixtures> <seed> <out.q>: every stored plan of mxp44 (pairs p<i>_<seed> and the 79 mixtures) once more as a long search with its own state and goals, starting from the stored plan (the dist must have firsts with all of them); plans come back with pl2.js"""
import sys,json,os
d,j,t,u,s,o=sys.argv[1:7]; F='/tmp/m17/mxp44'; N=sorted(f[:-5] for f in os.listdir(F)); G=[json.load(open(f'{F}/{x}.json')) for x in N]
json.dump([[f'{F}/{x}.json',g['goals']] for x,g in zip(N,G)],open('/tmp/m17/ev/mixpair.json','w')); L=[]
for i,(x,g) in enumerate(zip(N,G)):
    c=x.split('_')[0]; L.append((g['plan']['seconds'] if 'plan' in g else 0, f'cd /tmp/m17; echo CMP58 mixpair {i} {s} {d}; SAVE1=/tmp/mx_{i}_{s}.json STAGES=1 CASES=/tmp/m17/ev/mixpair.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/dist_{d}/ /tmp/m17/{j}/ 0/1 2000 {t if x[0]=="p" else u} 1 0 {s} 2>&1 | grep "^CMP58\\|STAGES\\|^games\\|^BAD" | cut -c1-1200; node pl2.js /tmp/mx_{i}_{s}.json {c}_{s}', x[0]!='p'))
L.sort(key=lambda z:(not z[2],-z[0])) # the long ones first: every part begins with a long one
open('/tmp/m17/'+o,'w').write('\n'.join(l[1] for l in L)+'\n'); print(len(L),N[:5])
