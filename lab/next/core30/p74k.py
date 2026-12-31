#!/usr/bin/env python3
"""p74k.py <core folder>: (after p74i) avow, last resort: a step whose absence is not felt, or only in the purse, ended with the experience of its own skill, though nobody wants that (Fishing for money in a plan for Summoning 80). A better
rod then made it shorter and the money was missing. It stays a step for a time"""
import sys
P=sys.argv[1]; f=P+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("      if (!ok && own >= 0 && B.xp[own] > A.xp[own] + 1) set(['xp', own, B.xp[own]])\n","")
r("let w = null, ok = false; try { this.simulate(q, k) }","let w = null; try { this.simulate(q, k) }")
r("if (w.kind === 'xp' && B.xp[i] > A.xp[i] + 1) ok = set(","if (w.kind === 'xp' && B.xp[i] > A.xp[i] + 1) set("); r("B.mxp[i] > A.mxp[i] + 1) ok = set(","B.mxp[i] > A.mxp[i] + 1) set("); r("B.items[i] > A.items[i] + 1e-3) ok = set(","B.items[i] > A.items[i] + 1e-3) set("); r("B.marks[i] > A.marks[i] + 1e-3) ok = set(","B.marks[i] > A.marks[i] + 1e-3) set(")
open(f,'w').write(s); print('p74k',P)
