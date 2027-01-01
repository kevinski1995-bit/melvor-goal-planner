#!/usr/bin/env python3
"""p88e (Denkfehler 100): with Mastery Pool Can Overflow a mastery whose input is missing may be left to the pool, filled by a quicker action. Whether that is quicker was judged by the sort key of the order of spending (seconds for one point at the start of the game, divided by the points of a whole mastery), which is next to nothing: every step whose missing input cost more than two hours went. Now both ways are worked out where the plan is: the action itself with what it lacks, and the pool filled by the quickest other action of the skill."""
import sys
J = sys.argv[1]; p = J + '/planner.js'; s = open(p).read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:100]); s = s.replace(a, b)
sub("if (e > 7200 && e > 8 * (u[2] - st.mxp[u[1]]) / this.xpt[98] * Math.min(...o.map(z => z.w)) && this.rng.next() < 0.8) { g.splice(k, 1); return k } } }      // the pool of the skill pays it, filled by a quicker action",
    "if (e > 7200 && this.byitself(st, x) > 1.3 * this.bypool(st, x) && this.rng.next() < 0.8) { g.splice(k, 1); return k } } }      // the pool of the skill pays it, filled by a quicker action")
sub("  /* seconds for a piece of item i out of the shop where a GP takes g seconds.", """  /* what y of a rate (per) takes with action a at st: its own seconds and those for what it uses up and what does not lie here */
  waycost(st, a, c, y, per, u) {
    const r = this.rec(st, a, c, this.gearFor(st, a, c, u)), v = r && typeof r !== 'string' ? per(r) : 0; if (!(v > 0)) return BIG; const d = y / v; let t = d; for (const n of r.neg) { const i = r.it[n], q = -r.iq[n] * d - st.items[i]; if (q > 1e-6) t += this.now(st, i, q) } return t
  }
  /* seconds for the rest of a mastery (block x): by its own action (what it brings into the pool pays for it, too), and by the pool of the skill filled by the quickest of the others */
  byitself(st, x) { return this.waycost(st, this.act(x.a), x.c || 0, x.u[2] - st.mxp[x.u[1]], r => r.mxp + r.pool, x.u) }
  bypool(st, x) { const m = x.u[1], s = this.T.mskill[m]; let b = BIG, n = 0; for (const [, a, rq] of this.fill_ && this.fill_[s] || []) { if (this.trains(a, m) || !rq.every(q => this.has(st, q))) continue; if (++n > 6) break; b = Math.min(b, this.waycost(st, a, 0, x.u[2] - st.mxp[m], r => r.pool, ['pool', s, 0])) } return b }
  /* seconds for a piece of item i out of the shop where a GP takes g seconds.""")
open(p, 'w').write(s); print('p88e ok')
