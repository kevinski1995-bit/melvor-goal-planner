#!/usr/bin/env python3
"""mkcmp60.py <dist> <js> <seed> <secs> <file:case ..>: plans to be stored, each by four searches that exchange theirs (mates3.js, ALL=1), one such run per machine (18 lines for 18 machines)"""
import sys
D,J,S,X=sys.argv[1:5]; L=[]
for k,z in enumerate(sys.argv[5:]):
    f,i=z.split(':'); L.append(f"cd /tmp/m17; echo CMP60 {f} {i} {S} {X}; ALL=1 PLANOUT=1 CASES=/tmp/m17/ev/{f}.json ONLY={i} MATES=4 flock /tmp/mates_all.lock timeout 3000 node --max-old-space-size=3000 mates3.js /tmp/m17/{D}/ /tmp/m17/{J}/ {X} {S} 2>&1 | grep \"^MATES\\|^BAD\\|^PLAN\" | sed 's/^PLAN h/PLAN {f}-/'")
open('/tmp/m17/cmp60.q','w').write('\n'.join(L)+'\n'); print(len(L),'runs')
