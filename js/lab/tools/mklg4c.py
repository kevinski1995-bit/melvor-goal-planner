#!/usr/bin/env python3
"""mklg4c.py <dist> <js>: the last test before a release: typical goals with the released core (dist_90 js55k = 0.5.22) and the new one, two seeds each, then random games with the new one. lg4c.q, summed up by lg4csum.py"""
import sys,json
D,J=sys.argv[1:3]; L=[]; K=[('m','mcases',25),('t','cases',25),('s','sumcases',40),('v','vcases',60),('x','xcases',40),('p','pcases',40)]
def run(tag,cases,i,seed,d,j,secs): return f'mkdir -p ev/LPR; CHECK=4 SAVEALL=/tmp/m17/ev/LPR/{tag}{seed} CASES=/tmp/m17/ev/{cases}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 logic.js /tmp/m17/{d}/ /tmp/m17/{j}/ 0/1 400 {secs} 15 0 {seed} 2>&1 | grep -v "^LONE" | cut -c1-360 | sed "s/^/{tag} s{seed} | /"'
for seed in (11,12):
    for k,f,secs in K:
        if k=='p' and seed==12: continue
        for i in range(len(json.load(open(f'/tmp/m17/ev/{f}.json')))):
            for t,d,j in (('old','dist_90','js55k'),('new',D,J)): L.append(run(t+k,f,i,seed,d,j,secs))
R=[f'node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 roam_h.js /tmp/m17/{D}/ /tmp/m17/{J}/ 0/1 4 40 20 2 {n} 2>&1 | cut -c1-420 | sed "s/^/roam{n} | /"' for n in range(960,974)]
open('/tmp/m17/lg4c.q','w').write('\n'.join(R+L)+'\n'); print(len(R),'roam',len(L),'short',len(R+L))
