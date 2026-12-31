#!/usr/bin/env python3
"""mkcmp89.py: which part of the core for 0.5.40 makes Herblore lists longer: 512 (released 0.5.39), 519 (nibble), 526 (bank slots), 533 (order 2, nibble only in mending) on 9 lists, 8 seeds, 40 s: cmp89a.q"""
L=[('hard7',6),('hard7',1),('few2',31),('few2',25),('s99',3),('few',7),('few',5),('few2',16),('few2',19)]; out=[]
for s in range(8):
    for c,i in L:
        for d,j in ((512,'js86A'),(519,'js86H'),(526,'js86M'),(533,'js86S')):
            out.append(f"cd /tmp/m17; EVD=dist_533 EVJ=js86S bash ordrun.sh dist_{d} {c} {i} 40 {260+s} t{d}")
for s in range(61,69):
    for i in (0,1): out.append(f"cd /tmp/m17; echo G16 533 {i} {s} $(timeout 400 node -r ./cpuclock.js --max-old-space-size=3600 msgrun.js dist_533/ goals16.json {i} 2 40 {s} 2>&1 < /dev/null | grep \"^PLAN\\|^FAIL\" | cut -c1-90 | awk '{{printf \"%s:%s(%s) \", $2, $5, $7}}')")
open('/tmp/m17/cmp89a.q','w').write('\n'.join(out)+'\n'); print(len(out))
