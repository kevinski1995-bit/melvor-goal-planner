#!/usr/bin/env python3
"""p74i.py <core folder>: (after p74h) avow gave a step that only runs for a time the experience it brings as its end, even when a later step trains that skill anyway (Summoning 80: 14 h of Raw Shark with tablets on the way, then 18 h to
level 80). A level in the middle of the way is worth nothing: with it, better tablets make the step shorter and its fish and money are missing; without it, the last step gets shorter. Such steps stay as they are"""
import sys
P=sys.argv[1]; f=P+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("if (v > f) { f = v; z = s } } if (z >= 0 && set(['xp', z, B.xp[z]], 12)) continue","if (v > f) { f = v; z = s } } if (z >= 0 && (p.genes.some((y, n) => n > k && y.k === 'do' && y.u[0] === 'xp' && y.u[1] === z && y.u[2] > B.xp[z] + 1 && p.snap[n + 1][0] - p.snap[n][0] > 600) || set(['xp', z, B.xp[z]], 12))) continue      // (a later step goes on with it anyway: that one gets shorter)")
open(f,'w').write(s); print('p74i',P)
