#!/usr/bin/env python3
"""p69e.py <core folder>: grind goes on with the kind of work that brought the most, also when something forced comes in between (what is gathered for nothing goes at once, small steps go to where they are used, the first hours every fifth time).
Seen with Attack, Strength, Defence 90 + Slayer 80 + Summoning 80: tablets brought 270.1 -> 265.8 h in 8 s, then excess for 0.3 s made it forget that, and tablets had no second turn"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("if (!m && S.onward && J[S.onward]) m = S.onward","if (!m && S.onward && J[S.onward]) m = S.onward; const free = m")
r("S.row = S.last === m ? (S.row || 0) + 1 : 1; S.last = m;","const on = S.onward && m !== free; if (!on) { S.row = S.last === m ? (S.row || 0) + 1 : 1; S.last = m }")
r("S.onward = m !== 'clearing' && m !== 'defer' && m !== 'afresh' && u > 0.7 * d && g > 1e-4 && g > 1.5 * (S.pace || 0) && S.row < 4 ? m : null; S.pace = 0.8 * (S.pace || 0) + 0.2 * g }","if (!on) S.onward = m !== 'clearing' && m !== 'defer' && m !== 'afresh' && u > 0.7 * d && g > 1e-4 && g > 1.5 * (S.pace || 0) && S.row < 4 ? m : null; S.pace = 0.8 * (S.pace || 0) + 0.2 * g }      // (on: something forced came in between, the good one has its turn after it)")
open(f,'w').write(s); print('p69e',f)
