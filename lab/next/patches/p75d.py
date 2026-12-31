#!/usr/bin/env python3
"""p75d.py <core folder>: (after p75c) bide in grind as well (plans of more than 450 steps, stored plans)"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("if (this.score(q) > this.score(p) - 1e-6 && Date.now() - t < 800 * s) this.unworn = null; return q }] } : {}, forgo: [8,","if (this.score(q) > this.score(p) - 1e-6 && Date.now() - t < 800 * s) this.unworn = null; return q }], bide: [5, (p, s) => this.bide(p, s)] } : {}, forgo: [8,")
r("'sole', 'assay', 'ripen',","'sole', ...this.SUM >= 0 && this.gXp[this.SUM] > 0 ? ['bide'] : [], 'assay', 'ripen',")
open(f,'w').write(s); print('p75d',f)
