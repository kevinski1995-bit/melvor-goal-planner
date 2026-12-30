#!/usr/bin/env python3
"""p74a.py <core folder>: (after p73c) crumbly also tries steps that take no time at all any more and the small ones that make the same thing as the step before them (p72b left both out): each may still be a change of action for nothing"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("const x = p.genes[k]; if (!this.crumb(p, k) || Math.abs(past.get(x) / p.T - 1) < 0.03) continue; past.set(x, p.T);","const x = p.genes[k]; if (x.k !== 'do' || x.a === 'AGI' || x.pin || !(p.snap[k + 1][0] - p.snap[k][0] < 120) || Math.abs(past.get(x) / p.T - 1) < 0.03) continue; past.set(x, p.T);")
open(f,'w').write(s); print('p74a',f)
