#!/usr/bin/env python3
"""p86o.py <js folder>: Denkfehler 72: a block that ends with the goal went on without a familiar whose tablets ran out near its end, as if only the experience of its own skill counted: the Summoning experience that the goal still lacked was no longer earned, and a new step of hours was put behind it for 12 tablets.
Now the block is measured by everything it brings for the goal (slowed)"""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('planner.js',[
("const r2 = this.rec(st, a, this.what(st, a, ci, new Set([out]), u), gear), w = this.worth(a, r2, u); if (w > 0) { const f = this.worth(a, r, u) / w; e.spare = l * Math.max(0, f - 1);",
 "const r2 = this.rec(st, a, this.what(st, a, ci, new Set([out]), u), gear), f = this.slowed(st, a, r, r2, u); if (f > 0) { e.spare = l * Math.max(0, f - 1);"),
("if (typeof f !== 'string') { const w = this.worth(a, f, u); if (w > 0) { const y = this.worth(a, r, u) / w; e.spare = long",
 "if (typeof f !== 'string') { const y = this.slowed(st, a, r, f, u); if (y > 0) { e.spare = long"),
("  worth(a, r, u) { u = this.aim(u);",
 """  /* how many times as long a block takes with r2 instead of r. One that ends with the goal: until the last of what r brings for it is there. 0: with r2 it never gets there */
  slowed(st, a, r, r2, u) {
    if (u[0] === 'goal' && !this.earns(u)) {
      let l = 0, m = 0; const look = (q, v, w) => { if (!(q > 0) || !(v > 0)) return true; if (!(w > 1e-3 * v)) return false; l = Math.max(l, q / v); m = Math.max(m, q / w); return true }
      for (const [s, x] of this.goal.xp) if (!look(x - st.xp[s], this.xpr(a, r, s), this.xpr(a, r2, s))) return 0
      for (const [i, q] of this.goal.items) if (!look(q - st.items[i], this.item(r, i), this.item(r2, i))) return 0
      if (l > 0) return m / l
    } const w = this.worth(a, r2, u); return w > 0 ? this.worth(a, r, u) / w : 0
  }
  worth(a, r, u) { u = this.aim(u);"""),
])
print('p86o ok')
