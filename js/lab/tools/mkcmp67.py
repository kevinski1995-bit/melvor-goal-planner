#!/usr/bin/env python3
"""mkcmp67.py: CUT67: every stored plan for several goals (mixs/r9, folder cuts) cut at every 10th step, how much longer than its rest (playx42.js, js84x with p84k); CMP67: 16 lists with Summoning 99 and others (ev/s99.json), the rest behind the stored plan too (dist_449, pmc183) against dist_448"""
L=open('/tmp/hp14/cut67.txt').read().split('\n'); L=[x for x in L if x]
for s in (91,92):
    for i in range(16):
        for t in ('448','449'): L.append(f"cd /tmp/m17; echo CMP67 s99 {i} {s} {t}; STAGES=1 CASES=/tmp/m17/ev/s99.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3300 logic.js /tmp/m17/dist_{t}/ /tmp/m17/js84x/ 0/1 2000 100 1 0 {s} 2>&1 | grep \"^CMP67\\|STAGES\\|^games\\|^BAD\" | cut -c1-1200")
open('/tmp/m17/cmp67.q','w').write('\n'.join(L)+'\n'); print(len(L),'runs')
