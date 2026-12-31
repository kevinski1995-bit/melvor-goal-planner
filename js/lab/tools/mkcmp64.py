#!/usr/bin/env python3
"""mkcmp64.py <old dist> <old js> <new dist> <new js> <seed ..>: Denkfehler 43 (herbs that nobody needs are brewed before a wait) against the core without it. CMP64: 100 s, cases with Herblore; HOP64: games played on for three steps (corrected test: idle plots grow something)"""
import sys
A,J,B,K=sys.argv[1:5]; S=sys.argv[5:]; L=[]
C=[('herbfarm3',i) for i in range(8)]+[('hb',i) for i in range(14)]+[('hard7',i) for i in range(7)]+[('pairs',i) for i in (1,2,3,4)]
for s in S:
    for f,i in C:
        if f in('few2','allfarm') and s!=S[0]: continue
        for D,j in ((A,J),(B,K)):
            t=D.split('_')[1]; L.append(f"cd /tmp/m17; echo CMP64 {f} {i} {s} {t}; STAGES=1 CASES=/tmp/m17/ev/{f}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3300 logic.js /tmp/m17/{D}/ /tmp/m17/{j}/ 0/1 2000 100 1 0 {s} 2>&1 | grep \"^CMP64\\|STAGES\\|^games\\|^BAD\" | cut -c1-1200")
H=[('herbfarm3',i,s) for s in (61,62,63) for i in range(8)]+[('hb',i,s) for s in (64,65) for i in range(14)]+[('hard7',i,s) for s in (66,67) for i in range(7)]+[('pairs',i,s) for s in (68,69) for i in (1,2,3,4)]+[('allfarm',i,70) for i in range(16)]
for f,i,s in H:
    for D,j in ((A,J),(B,K)):
        t=D.split('_')[1]; L.append(f"cd /tmp/m17; echo HOP64 {f} {i} {s} {t}; CHECK=4 STAGES=1 CASES=/tmp/m17/ev/{f}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/{D}/ /tmp/m17/{j}/ 0/1 2000 40 15 3 {s} 2>&1 | grep -v \"^LONE\\|FIND\\|KEPT\\|NOTE\" | cut -c1-9000")
open('/tmp/m17/cmp64.q','w').write('\n'.join(L)+'\n'); print(len(L),'runs')
