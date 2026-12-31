#!/usr/bin/env python3
"""p75a.py <core folder>: a chapter (one of several goals on its own) stops its search as soon as a piece of three seconds brings less than 0.3 %: nine of its twenty seconds brought 160.36 -> 160.27 h"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("const w0 = w.T; while (left() > 1) { W.due = Date.now() + 1500 * left() + 1000; w = W.strive(w, Math.min(3, left())) }","const w0 = w.T; for (let was = Infinity; left() > 1 && w.T < 0.997 * was; ) { was = w.T; W.due = Date.now() + 1500 * left() + 1000; w = W.strive(w, Math.min(3, left())) }")
open(f,'w').write(s); print('p75a',f)
