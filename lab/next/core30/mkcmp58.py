#!/usr/bin/env python3
"""mkcmp58.py <old dist> <old js> <new dist> <new js> <seeds ..>: the core with more stored plans for several goals against the one without, 100 s: hard7, pairs (some), few, few2, farmkko 0/1, kk1 (some)"""
import sys
A,J,B,K=sys.argv[1:5]; S=sys.argv[5:]; L=[]
C=[('hard7',i) for i in range(7)]+[('few',i) for i in range(18)]+[('farmkko',0),('farmkko',1)]+[('pairs',i) for i in (0,2,9,16)]+[('kk1',i) for i in range(18)]+[('few2',i) for i in range(36)]      # few2 only with the first seed
for s in S:
    for f,i in C:
        if f=='few2' and s!=S[0]: continue
        for D,j in ((A,J),(B,K)):
            t=D.split('_')[1]; L.append(f"cd /tmp/m17; echo CMP58 {f} {i} {s} {t}; STAGES=1 CASES=/tmp/m17/ev/{f}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3300 logic.js /tmp/m17/{D}/ /tmp/m17/{j}/ 0/1 2000 100 1 0 {s} 2>&1 | grep \"^CMP58\\|STAGES\\|^games\\|^BAD\" | cut -c1-1200")
open('/tmp/m17/cmp58.q','w').write('\n'.join(L)+'\n'); print(len(L),'runs')
