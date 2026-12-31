#!/usr/bin/env python3
"""mkcmp63.py <old dist> <old js> <new dist> <new js> <seed ..>: Denkfehler 40 to 42 (forecast of the plots, potions without their tablets, training instead of waiting) against the core without them. CMP63: 100 s, cases with Herblore; HOP63: games played on for three steps (corrected test: idle plots grow something)"""
import sys
A,J,B,K=sys.argv[1:5]; S=sys.argv[5:]; L=[]
C=[('herbfarm3',i) for i in range(8)]+[('hb',i) for i in range(14)]+[('few',i) for i in range(18)]+[('hard7',i) for i in range(7)]+[('pairs',i) for i in (1,2,3,4,5,6)]+[('allfarm',i) for i in (0,4,8,12)]+[('few2',i) for i in range(36)]
for s in S:
    for f,i in C:
        if f in('few2','allfarm') and s!=S[0]: continue
        for D,j in ((A,J),(B,K)):
            t=D.split('_')[1]; L.append(f"cd /tmp/m17; echo CMP63 {f} {i} {s} {t}; STAGES=1 CASES=/tmp/m17/ev/{f}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3300 logic.js /tmp/m17/{D}/ /tmp/m17/{j}/ 0/1 2000 100 1 0 {s} 2>&1 | grep \"^CMP63\\|STAGES\\|^games\\|^BAD\" | cut -c1-1200")
H=[('herbfarm3',i,31) for i in range(8)]+[('hb',i,33) for i in range(14)]+[('few',i,34) for i in range(18)]+[('allfarm',i,32) for i in range(16)]+[('hard7',i,35) for i in range(7)]+[('pairs',i,36) for i in (1,2,3,4)]+[('allfarm',8,51)]
for f,i,s in H:
    for D,j in ((A,J),(B,K)):
        t=D.split('_')[1]; L.append(f"cd /tmp/m17; echo HOP63 {f} {i} {s} {t}; CHECK=4 STAGES=1 CASES=/tmp/m17/ev/{f}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/{D}/ /tmp/m17/{j}/ 0/1 2000 40 15 3 {s} 2>&1 | grep -v \"^LONE\\|FIND\\|KEPT\\|NOTE\" | cut -c1-9000")
open('/tmp/m17/cmp63.q','w').write('\n'.join(L)+'\n'); print(len(L),'runs')
