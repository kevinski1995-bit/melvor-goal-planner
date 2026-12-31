#!/usr/bin/env python3
"""mkcmp66.py <old dist> <old js> <new dist> <new js> <seed ..>: Denkfehler 42 for waits that run for a time, and 44 (closing) against the core without it. CMP66: 100 s, cases with Herblore; HOP66: games played on for three steps (corrected test: idle plots grow something)"""
import sys
A,J,B,K=sys.argv[1:5]; S=sys.argv[5:]; L=[]
F2=[0,1,2,3,5,6,7,8,9,11,12,13,14,15,17,18,19,20,21,23,24,25,26,27,29,30,31,32,33,35]
C=[('hard7',i) for i in range(7)]+[('pairs',i) for i in (1,2,3,4)]+[('few2',i) for i in F2]+[('hb',i) for i in (4,5)]
for s in S:
    for f,i in C:
        if f in('few2','allfarm') and s!=S[0]: continue
        for D,j in ((A,J),(B,K)):
            t=D.split('_')[1]; L.append(f"cd /tmp/m17; echo CMP66 {f} {i} {s} {t}; STAGES=1 CASES=/tmp/m17/ev/{f}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3300 logic.js /tmp/m17/{D}/ /tmp/m17/{j}/ 0/1 2000 100 1 0 {s} 2>&1 | grep \"^CMP66\\|STAGES\\|^games\\|^BAD\" | cut -c1-1200")
H=[('hard7',i,s) for s in (71,72,73) for i in range(7)]+[('pairs',i,s) for s in (74,75) for i in (1,2,3,4)]+[('few2',i,76) for i in F2]+[('herbfarm3',i,77) for i in range(8)]+[('hb',i,s) for s in (78,79) for i in (4,5,9)]+[('few',9,80)]
for f,i,s in H:
    for D,j in ((A,J),(B,K)):
        t=D.split('_')[1]; L.append(f"cd /tmp/m17; echo HOP66 {f} {i} {s} {t}; CHECK=4 STAGES=1 CASES=/tmp/m17/ev/{f}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/{D}/ /tmp/m17/{j}/ 0/1 2000 40 15 3 {s} 2>&1 | grep -v \"^LONE\\|FIND\\|KEPT\\|NOTE\" | cut -c1-9000")
open('/tmp/m17/cmp66.q','w').write('\n'.join(L)+'\n'); print(len(L),'runs')
