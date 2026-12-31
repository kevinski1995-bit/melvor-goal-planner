#!/usr/bin/env python3
"""mkcmp61.py <dist> <js> <secs> <seeds ..>: one search (solo), two (one: as the mod does it) and three (tri) at once, by goal list: does a second search help long plans, a third one any?"""
import sys
D,J,S=sys.argv[1:4]; L=[]
C=[('allfarm',3),('allfarm',16),('allfarm',8),('kk1',3),('pairs',1),('hard7',1),('hard7',5),('few2',18),('farmkko',1),('dark3',16)]
for s in sys.argv[4:]:
    for f,i in C:
        for v,e in (('solo','MATES=2 NOJOIN=1'),('one','MATES=2'),('tri','MATES=3')):
            n=len(L); L.append(f"cd /tmp/m17; echo CMP61 {f} {i} {s} {v}; {e} CASES=/tmp/m17/ev/{f}.json ONLY={i} flock /tmp/mates_{(n%72)//18%2}.lock timeout 900 node --max-old-space-size=3000 mates4.js /tmp/m17/{D}/ /tmp/m17/{J}/ {S} {s} 2>&1 | grep \"^MATES\\|^BAD\" | cut -c1-2500")
open('/tmp/m17/cmp61.q','x').write('\n'.join(L)+'\n'); print(len(L),'runs')
