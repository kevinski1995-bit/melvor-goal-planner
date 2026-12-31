#!/usr/bin/env python3
"""mkcmp59.py <old dist> <new dist> <js> <seeds ..>: two searches at once (mates2.js): as in the mod today, plans exchanged both ways from the beginning (ALL=1), and with what both found put together (the new dist). Two of these runs at a time on one machine (locks): each takes two threads and 3.5 GB"""
import sys
A,B,J=sys.argv[1:4]; S=sys.argv[4:]; L=[]
C=[('hard7',i) for i in range(7)]+[('farmkko',0),('allfarm',3),('allfarm',8),('few',3),('few2',18),('pairs',1),('pairs',3)]
for s in S:
    for f,i in C:
        for v,D,e in (('one',A,''),('all',A,'ALL=1 '),('knit',B,'ALL=1 ')):
            k=len(L); q=(k%72)//18%2
            L.append(f"cd /tmp/m17; echo CMP59 {f} {i} {s} {v}; {e}CASES=/tmp/m17/ev/{f}.json ONLY={i} MATES=2 flock /tmp/mates_{q}.lock timeout 900 node --max-old-space-size=3000 mates2.js /tmp/m17/{D}/ /tmp/m17/{J}/ 110 {s} 2>&1 | grep \"^MATES\\|^BAD\" | cut -c1-2500")
open('/tmp/m17/cmp59.q','w').write('\n'.join(L)+'\n'); print(len(L),'runs')
