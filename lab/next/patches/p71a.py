#!/usr/bin/env python3
"""p71a.py <core folder>: long plans keep the prices of 36 times instead of 12. Repairs in a plan of 350 hours ask for prices all over it, more than twelve different times in one turn: the oldest were thrown away just before they were asked for again, and working them out anew (0.1 s each) took 40 % of the whole search. A set of prices is 2.4 MB"""
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("if (L.length > 12) L.length = 12 }","const m = this.shelf_ || 12; if (L.length > m) L.length = m }")
open(f,'w').write(s)
f=sys.argv[1]+'/core.js'; s=open(f).read()
r("this.tariffs_ = this.tariffs2_ =","this.tariffs_ = this.shelf_ = this.tariffs2_ =")
open(f,'w').write(s)
f=sys.argv[1]+'/search.js'; s=open(f).read()
r("  strive(best, secs, log = 0) {\n","  strive(best, secs, log = 0) {\n    this.shelf_ = this.lengthy(best) ? 36 : 12\n")
r("const long = this.lengthy(p), some = q =>","const long = this.lengthy(p); if (long) this.shelf_ = 36; const some = q =>")
open(f,'w').write(s); print('p71a',f)
