#!/usr/bin/env python3
"""mkcmp69.py: CMP69: lists with Herblore (hard7, near2, herbfarm3, few2), dist_457 (js85d: p84n, the gaps of the plots) against dist_456 (js85c), both pmc186; HOP69: games played on for twelve steps with dist_457 (crashes, longer after a step); CUT69: every stored plan for several goals (cuts) cut at every 10th step with js85d"""
L=[]
for s in (96,97):
    for f,n in (('hard7',7),('near2',18),('herbfarm3',8),('few2',36)):
        for i in range(n):
            for t,j in (('456','85c'),('457','85d')): L.append(f"cd /tmp/m17; echo CMP69 {f} {i} {s} {t}; STAGES=1 CASES=/tmp/m17/ev/{f}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3300 logic.js /tmp/m17/dist_{t}/ /tmp/m17/js{j}/ 0/1 2000 100 1 0 {s} 2>&1 | grep \"^CMP69\\|STAGES\\|^games\\|^BAD\" | cut -c1-1200")
H=[(f,i,s) for f,r,s in (('allfarm',range(4,20),88),('hb',range(14),89),('herbfarm3',range(8),90),('hard7',range(7),91),('few2',range(0,36,2),92),('near2',range(0,18,2),93)) for i in r]
for f,i,s in H: L.append(f"cd /tmp/m17; echo HOP69 {f} {i} {s} 457; CHECK=4 STAGES=1 CASES=/tmp/m17/ev/{f}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/dist_457/ /tmp/m17/js85d/ 0/1 2000 30 12 4 {s} 2>&1 | grep -v \"^LONE\\|FIND\\|KEPT\\|NOTE\" | cut -c1-9000")
C=[x.replace('CUT67','CUT69').replace('dist_448','dist_457').replace('js84x','js85d') for x in open('/tmp/m17/cmp67.q').read().split('\n') if ' CUT67 ' in x]
L=C[:]+L if False else L+C
open('/tmp/m17/cmp69.q','w').write('\n'.join(L)+'\n'); print(len(L),'runs')
