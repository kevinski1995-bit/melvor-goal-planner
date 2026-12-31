#!/usr/bin/env python3
"""mkabl91.py: 535 was 0.67 % longer than 512 over 116 pairs (cmd 16), most of all in lists with Herblore: the same builds, 533 (without bides and pillow) and 538 once more with eight new seeds on those lists"""
L=[]
for s in range(300,308):
    for c,g in [('few2',0),('few2',6),('few2',15),('few2',18),('few2',21),('few2',30),('hard7',1),('hard7',3),('s99',8),('s99',14),('few',2)]:
        for d in (512,533,535,538): L.append(f'cd /tmp/m17; EVD=dist_538 EVJ=js86X bash ordrun.sh dist_{d} {c} {g} 40 {s} t{d}')
open('/tmp/m17/abl91.q','w').write('\n'.join(L)+'\n'); print(len(L))
