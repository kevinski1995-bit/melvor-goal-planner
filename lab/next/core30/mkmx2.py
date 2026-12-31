#!/usr/bin/env python3
"""mkmx2.py <list>: plans for the goals of all skills from the four rebuilt states with the farm: a search from scratch, then the long one (cloud, 72 parts, 18 machines with 4 processes each: the big ones of all99m on different machines)"""
import sys
J='js82a';D='dist_332'; L=[]
def line(n,case,seed,secs,grind,mem):
    return (f'cd /tmp/m17; SAVE1=/tmp/ma_{n}.json CASES=/tmp/m17/ev/allfarm.json ONLY={case} node -r /tmp/m17/cpuclock.js --max-old-space-size={mem} logic.js /tmp/m17/{D}/ /tmp/m17/{J}/ 0/1 2000 {secs} 15 0 {seed} 2>&1 | grep "^g[0-9]\\|BAD" | cut -c1-300; '
            f'[ -f /tmp/ma_{n}.json ] && node sv1.js /tmp/ma_{n}.json /tmp/ma_{n} a{case}_{seed}; XP=/tmp/m17/x_better.js SEED={seed} HARN=50 GRIND={grind} OUT=/tmp/mb_{n} node -r /tmp/m17/cpuclock.js --max-old-space-size={mem} xp3.js /tmp/m17/{D}/ /tmp/m17/{J}/ /tmp/ma_{n} 2>&1 | grep -v FIND | cut -c1-200 | tail -n 4; node pline.js /tmp/mb_{n} a{case}_{seed}')
n=0
# parts 0..17: one per machine: all99m for the first 8, then all99
for k in range(18):
    c,s=((16+k%4,1+k//4) if k<8 else (k%4,11+k//4)); L.append(line(n,c,s,120 if k<8 else 100,420 if k<8 else 440,3800 if k<8 else 3400)); n+=1
for k in range(54):
    g=(0,4,8,12)[k//4%4] if k<48 else (0,4)[k%2]; c=g+k%4; L.append(line(n,c,21+k//16,100,440,3400)); n+=1
open(sys.argv[1],'w').write('\n'.join(L)+'\n'); print(len(L))
