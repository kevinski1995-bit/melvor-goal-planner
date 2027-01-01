#!/usr/bin/env python3
"""p89m.py <js folder>: (Denkfehler 132, second part) a long step with tablets of what lies at hand (athand) goes on without them when they are used up (e). Where its two familiars need marks that are not found yet (16 of each for the two together), such a step never used them at all: the plan got longer by what the tablets cost, and the move was given up. Now it looks for these marks first"""
import sys
D=sys.argv[1]; p=D+'/search.js'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("  athand(p, k, c) {","""  /* the marks that variant c asks for and that nobody has found by then: a step for each of them, null: no way to them */
  scouts(st, a, c) {
    const l = []; for (const q of a.combos[c].reqs || []) { if (q[0] !== 3 || st.marks[q[1]] >= q[2] - 1e-9) continue; const z = (this.src(st, 'marks', q[1]) || []).filter(z => z[1] < 1e9 && z[2].every(y => this.has(st, y))).sort((x, y) => x[1] - y[1])[0]; if (!z) return null; l.push(this.do(z, ['marks', q[1], q[2]])) } return l
  }
  athand(p, k, c) {""")
r("    return [...o, { ...x, c, e: 1 }]","    const w = this.scouts(st, a, c); return w && [...w, ...o, { ...x, c, e: 1 }]")
open(p,'w').write(s); print('p89m ok')
