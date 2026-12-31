#!/usr/bin/env python3
"""mkcmp57.py <dist> <js> <secs> <seeds>: the 28 goals of the player and one skill to 99 more (kk1.json), with plots, long searches; the plans come back (mxtake.py)"""
import sys,json
d,j,t,n=sys.argv[1:5]; K=json.load(open('/tmp/m17/ev/farmkko.json'))[0]; G=K[1]
S='Cooking Fishing Mining Smithing Thieving Woodcutting Firemaking Agility Astrology Crafting Fletching Runecrafting Magic Attack Strength Defence Hitpoints Ranged'.split()
json.dump([[K[0],G+[{'t':'level','skill':'melvorD:'+s,'level':99}]] for s in S],open('/tmp/m17/ev/kk1.json','w')); L=[]
for s in range(71,71+int(n)):
    for o in range(len(S)):
        L.append(f'cd /tmp/m17; echo CMP57 kk1 {o} {s} {d}; SAVE1=/tmp/ks_{o}_{s}.json STAGES=1 CASES=/tmp/m17/ev/kk1.json ONLY={o} node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/dist_{d}/ /tmp/m17/{j}/ 0/1 2000 {t} 1 0 {s} 2>&1 | grep "^CMP57\\|STAGES\\|^games\\|^BAD" | cut -c1-1200; node pl2.js /tmp/ks_{o}_{s}.json h{o}_{s}')
open('/tmp/m17/cmp57.q','w').write('\n'.join(L)+'\n'); print(len(L), K[0], len(G))
