#!/usr/bin/env python3
"""p76a.py <core folder>: a long plan (over 100 h) in strive: changes by chance (anneal, a quarter of the time for 0.4 h of 30) and lines of their own only get the share they earn; so the moves with a purpose come round more often (quest 5.9 h in 2 s, cut 1.2 h in 1 s, tidy 0.7 h in 1 s)"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("else if (X[3] && (S.turn = (S.turn || 0) + 1) % 2) m = 'anneal';","else if (X[3] && (S.turn = (S.turn || 0) + 1) % 2 && (!long || thrives('anneal', 0.04, 0.25))) m = 'anneal';")
r("if (S.count.forgo && (raw || R.next() < Math.min(X[1], X[0] + X[2] * S.dry))) {      // a line of its own","if (S.count.forgo && (raw || R.next() < Math.min(X[1], X[0] + X[2] * S.dry)) && (!long || thrives('line', 0.05, 0.25))) {      // a line of its own")
r("    this.shelf_ = this.lengthy(best) ? 36 : 12; if (this.lengthy(best)) best = this.avow(best)\n","    const long = this.lengthy(best); this.shelf_ = long ? 36 : 12; if (long) best = this.avow(best)\n")
open(f,'w').write(s); print('p76a',f)
