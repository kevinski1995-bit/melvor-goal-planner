#!/usr/bin/env python3
"""mkcmp56.py <dist> <js> <secs> <seeds>: one or two long goals at once (pairs.json: Summoning 99 alone and with another skill, Herblore 99 with another one), with plots, long searches: beginnings for lists of goals that have both. The plans come back (mxtake.py)"""
import sys,json,os
d,j,t,n=sys.argv[1:5]; S='/tmp/m17/ev/real29b_fk.json'; lv=lambda *l:[{'t':'level','skill':'melvorD:'+s,'level':x} for s,x in l]
P=[lv(('Summoning',99)),lv(('Summoning',99),('Herblore',99)),lv(('Summoning',99),('Herblore',78)),lv(('Summoning',99),('Herblore',90)),lv(('Herblore',99),('Cooking',99)),lv(('Herblore',99),('Agility',99)),lv(('Herblore',99),('Astrology',99)),lv(('Herblore',99),('Fishing',99)),
   lv(('Summoning',99),('Firemaking',99)),lv(('Summoning',99),('Fishing',99)),lv(('Summoning',99),('Cooking',99)),lv(('Summoning',99),('Thieving',99)),lv(('Summoning',99),('Woodcutting',99)),lv(('Summoning',99),('Agility',99)),lv(('Summoning',99),('Astrology',99)),lv(('Summoning',99),('Mining',99)),lv(('Summoning',99),('Smithing',99)),lv(('Summoning',99),('Attack',99))]
json.dump([[S,g] for g in P],open('/tmp/m17/ev/pairs.json','w')); L=[]
for s in range(61,61+int(n)):
    for o in range(len(P)):
        L.append(f'cd /tmp/m17; echo CMP56 pairs {o} {s} {d}; SAVE1=/tmp/pr_{o}_{s}.json STAGES=1 CASES=/tmp/m17/ev/pairs.json ONLY={o} node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/dist_{d}/ /tmp/m17/{j}/ 0/1 2000 {t} 1 0 {s} 2>&1 | grep "^CMP56\\|STAGES\\|^games\\|^BAD" | cut -c1-1200; node pl2.js /tmp/pr_{o}_{s}.json h{o}_{s}')
open('/tmp/m17/cmp56.q','w').write('\n'.join(L)+'\n'); print(len(L))
