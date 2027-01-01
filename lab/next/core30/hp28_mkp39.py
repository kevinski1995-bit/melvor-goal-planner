#!/usr/bin/env python3
"""mkp39.py <js no> <plans,more> <out.q> <secs> <seed> <list file..>: polish38.js lines for the goals of the lists (every goal once, the long plans first)"""
import sys,os
J,D,O,S,seed=sys.argv[1:6]; DD=','.join('/tmp/m17/'+x for x in D.split(',')); D0=D.split(',')[0]; G=[]
for f in sys.argv[6:]:
    for g in open(f):
        g=g.strip()
        if g and g not in G and os.path.exists(f'/tmp/m17/{D0}/{g}.json'): G.append(g)
G.sort(key=lambda g:-os.path.getsize(f'/tmp/m17/{D0}/{g}.json')); print(len(G),'goals')
open(O,'w').write('\n'.join(f'cd /tmp/m17; timeout 1500 node -r ./cpuclock.js --max-old-space-size=3600 polish38.js /tmp/m17/js{J}/ {DD} {g} {S} {seed} 2>&1 | grep "^P36\\|ERROR\\|crash\\|play" | cut -c1-240000' for g in G)+'\n')
