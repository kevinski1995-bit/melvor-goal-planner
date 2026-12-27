#!/usr/bin/env python3
"""p57z.py <js folder>: a job of the first round of grind keeps its turn when there is too little time left for it: with pieces of 8 s (the mod's worker) a job of 8 s got what was left of the piece, one second now and then, and was never asked again (All Skills 99 of a game on its way: the War Axe was found in half of the runs only)"""
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
a="left < 0.6 * J[S.first[0]][0] && secs > J[S.first[0]][0]) break;"
assert s.count(a)==1
s=s.replace(a,"left < 0.6 * Math.min(secs, J[S.first[0]][0])) break;")
open(p,'w').write(s); print('p57z ok')
