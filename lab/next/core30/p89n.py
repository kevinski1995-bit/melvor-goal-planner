#!/usr/bin/env python3
"""p89n.py <js folder>: (132, more of it) what goes for tablets goes for the potion, the consumables and the gloves that a search move (bold) puts into a step as well: the repair does not take out again what is being tried"""
import sys
D=sys.argv[1]; p=D+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("!(this.bold && this.tabOf.includes(what))","!this.ontrial(g[k], what)")
r("y = this.bold && this.tabOf.includes(what) ? null : this.recast(","y = this.ontrial(x, what) ? null : this.recast(")
r("if (t > 7200 && !(this.bold && this.tabOf.includes(i))) {","if (t > 7200 && !this.ontrial(x, i)) {")
r("  /* Block k lacks something dear. All the ways to the same result","""  /* (bold: a search move wants to know whether the supplies it has put into block x pay, so they are not taken out again before it has seen that) */
  ontrial(x, i) { if (!this.bold) return false; if (this.tabOf.includes(i)) return true; if (!x || x.k !== 'do' || x.a === 'AGI') return false; const a = this.act(x.a), c = x.c || 0; if (a.kind === 'combat') { const v = this.vars[c]; return !!v && v.pot >= 0 && this.T.cpots[v.pot].i === i } return !!(a.combos && a.combos[c]) && this.supplies(a, c).includes(i) }
  /* Block k lacks something dear. All the ways to the same result""")
open(p,'w').write(s); print('p89n ok')
