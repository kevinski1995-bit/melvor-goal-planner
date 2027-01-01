#!/usr/bin/env python3
"""p88a (Denkfehler 96): the price of a few pieces counted the level of the last step only, not the one of its ingredients: 15 Trout for a short fight looked like 2 minutes, but the first raw one takes Fishing from 1 to 20 (0.8 h)."""
import sys
J = sys.argv[1]; p = J + '/planner.js'; s = open(p).read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:100]); s = s.replace(a, b)
sub("for (const z of B ? this.unfought(B, st, i, this.src(st, 'item', i)) : this.src(st, 'item', i)) t = Math.min(t, z[1] * this.finds(z[0], i, n) + this.paired(st, z, n) + this.ulock(st, z[2])); return t }\n",
"""for (const z of B ? this.unfought(B, st, i, this.src(st, 'item', i)) : this.src(st, 'item', i)) { let x = z[1] * this.finds(z[0], i, n) + this.paired(st, z, n) + this.ulock(st, z[2]); if (x < t && x < 3600 && z[0].inp?.length) x += this.inlet(st, z[0], i, n); if (x < t) t = x } return t }
  /* what has to be learnt before the first of the ingredients is there: the price of one piece does not hold that. For a few pieces it may be most of the work (15 Trout: Fishing from 1 to 20) */
  inlet(st, a, i, n) { const o = (this.deep_ || 0) < 3 && a.out.find(z => z[0] === i); if (!o) return 0; let t = 0; this.deep_ = (this.deep_ || 0) + 1; for (const [j, q] of a.inp) { const w = q * n / o[1] - st.items[j]; if (w > 1e-9) t += Math.max(0, Math.min(1e7, this.now(st, j, w) - w * this.unit(j))) } this.deep_--; return t }
""")
sub("c.push([t + this.clutter(st, z, d) + (t < 7200 ? this.kit(st, z, own) : 0), z]) }", "c.push([t + this.clutter(st, z, d) + (t < 7200 ? this.kit(st, z, own) + (of && of[0] === 'item' && z[0].inp?.length ? this.inlet(st, z[0], of[1], amt) : 0) : 0), z]) }")
open(p, 'w').write(s); print('p88a ok')
