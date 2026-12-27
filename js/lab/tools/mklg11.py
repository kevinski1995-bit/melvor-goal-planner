#!/usr/bin/env python3
"""mklg11.py: does the job `betimes` in grind (p57u) help? Long goals with js57l (dist_137, tag old: without the job) and the new core (tag new), 120 s of CPU time, five seeds each; then random games with the new one. lg11.q, 72 processes"""
import sys,json
D,J=sys.argv[1:3]; A=lambda l:[{'t':'all','level':l}]; ten=1
C=[['kko',A(99)],['kko',A(80)],['kko',A(60)],['kko',A(70)],['kko',A(90)],['new',A(99)],['new',A(70)]]
json.dump(C,open('/tmp/m17/ev/bcases.json','w'))
def run(tag,i,seed,d,j,secs): return f'CASES=/tmp/m17/ev/bcases.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=2800 logic.js /tmp/m17/{d}/ /tmp/m17/{j}/ 0/1 400 {secs} 15 0 {seed} 2>&1 | grep -v "^LONE" | cut -c1-360 | sed "s/^/{tag} s{seed} | /"'
S=[]
for seed in (31,32,33,34,35):
    for i in range(len(C)):
        for t,d,j in (('oldb','dist_137','js57l'),('newb',D,J)): S.append(run(t,i,seed,d,j,120))
S+=['true']*(72-len(S)%72 if len(S)%72 else 0)
S+=[f'node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 roam_h.js /tmp/m17/{D}/ /tmp/m17/{J}/ 0/1 4 40 20 2 {n} 2>&1 | cut -c1-420 | sed "s/^/roam{n} | /"' for n in [998,1001]+list(range(1040,1066))]
open('/tmp/m17/lg11.q','w').write('\n'.join(S)+'\n'); print(len(S),'lines')
