#!/usr/bin/env python3
"""p59h.py <js folder>: the money for a pack of gloves is not earned in a way that wears those gloves itself (Gem Gloves for 500'000 GP, paid by Adamantite Ore with Gem Gloves: every pack asked for another one, 900 times, and no plan came out)"""
import sys
p=sys.argv[1]+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:140]); s=s.replace(a,b)
r("if (e.length) l = e }      // (what is made of it would ask for the same purchase first)",
  "if (e.length) l = e }      // (what is made of it would ask for the same purchase first)\n        if (x.k === 'glove') { const e = l.filter(y => { const c = y[0].combos && y[0].combos[y[3] || 0]; return !(c && c.use && c.use.includes(x.i)) }); if (e.length) l = e }      // (nor is it paid for by what wears the same gloves)")
open(p,'w').write(s); print('p59h ok')
