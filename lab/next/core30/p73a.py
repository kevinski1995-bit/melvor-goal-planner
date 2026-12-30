#!/usr/bin/env python3
"""p73a.py <core folder>: harness: the training of Summoning goes to the end in shorter plans as well when it stands there only as steps with a fixed time (Summoning 70 + Thieving 80 + Woodcutting 80: 11 h of Raw Shark, then 24 h of Yew Logs without a tablet: every other search stayed there, 89 h instead of 78 h)"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("f = !B && top > 0 && (long || k >= 0) ? long ? p.genes.findIndex((x, n) => mine(x) && dur(p, n) > 600) : k : -1; if (f >= 0 && p.genes.slice(f + 1).some((x, n) => x.k === 'do' && !(long && mine(x)) && dur(p, f + 1 + n) > 600)) { const q = this.clone(p), l = long ? p.genes.filter(",
  "whole = long || p.genes.some((x, n) => n !== k && mine(x) && dur(p, n) > 600), f = !B && top > 0 ? whole ? p.genes.findIndex((x, n) => mine(x) && dur(p, n) > 600) : k : -1; if (f >= 0 && p.genes.slice(f + 1).some((x, n) => x.k === 'do' && !(whole && mine(x)) && dur(p, f + 1 + n) > 600)) { const q = this.clone(p), l = whole ? p.genes.filter(")
open(f,'w').write(s); print('p73a',f)
