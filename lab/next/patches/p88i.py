"""p88i (Denkfehler 104): a herb that is missing is missing because every plot grows it already. The repair trained with a potion of another herb instead, which seemed to cost nothing, as the plots looked free until
the step asks for its own herb: every crop of the other one is one of the missing herb less, and even more of it is missing afterwards (28 goals with Herblore 99, a new plan in the middle: 2'039 Poraxx Herbs short, 12 h of plots for
Lemontyle, in the end 8'495 Poraxx Herbs bought from the Merchant)."""
import sys
J=sys.argv[1]; p=J+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# recast: what the plots bring of other herbs, when the missing one gets all it can
r("const crops = new Map(), grown = i => { let n = crops.get(i); if (n === undefined) crops.set(i, n = this.plotted(st, i, t0)); return n }",
  "const crops = new Map(), sown = this.fresh_ ? this.sownby(st, what, t0) : st, grown = i => { let n = crops.get(i); if (n === undefined) crops.set(i, n = this.plotted(i === what ? st : sown, i, t0)); return n }")
# partway: only ways whose own herbs are there, too
r("if (z[0].key === x.a || z[0].kind === 'combat' || !z[2].every(y => this.has(st, y)) || this.takes(st, z, i)) continue; const s = z[1] * (u[0] === 'have' ? this.finds(z[0], u[1], w * gone) : 1); if (s < c) { c = s; b = z } }",
  "if (z[0].key === x.a || z[0].kind === 'combat' || !z[2].every(y => this.has(st, y)) || this.takes(st, z, i)) continue; const s = z[1] * (u[0] === 'have' ? this.finds(z[0], u[1], w * gone) : 1); if (s < c && this.unplowed(st, i, pl.snap[pl.genes.indexOf(x)][0], z, u, w * gone)) { c = s; b = z } }")
# every other way: the same
r("&& !(old && old.has(z[0].key + '|' + (z[3] || 0)))).map(z => [z[1] * (u[0] === 'have' ? this.finds(z[0], u[1], w) : w), z]).filter(z => z[0] < 0.3 * t && !this.takes(st, z[1], i));",
  "&& !(old && old.has(z[0].key + '|' + (z[3] || 0)))).map(z => [z[1] * (u[0] === 'have' ? this.finds(z[0], u[1], w) : w), z]).filter(z => z[0] < 0.3 * t && !this.takes(st, z[1], i) && this.unplowed(st, i, pl.snap[k][0], z[1], u, w));")
r("  /* Block x lacks amt of item i, block y brings the same result without it, but takes longer:",
  """  /* The state with all the plots that are still free before the time t given to herb i. What is left then can grow something else */
  sownby(st, i, t) { if (this.farm === null || !this.leaf[i]) return st; const s = this.copy(st); this.reap(s, i, 1e12, t + this.past); return s }
  /* A way z to the result u (w of it) instead of one that lacks the herb i: are its own herbs there, or do the plots bring them by the time t as well when i gets all it can? If not, each of its crops is one of i less, and i is what is missing */
  unplowed(st, i, t, z, u, w) {
    if (this.farm === null || !this.leaf[i]) return true; const a = z[0], r = a && a.boost ? this.rec(st, a, z[3] || 0, NOGEAR) : null; if (!r || typeof r === 'string') return true; const v = u[0] === 'xp' ? this.xpr(a, r, u[1]) : u[0] === 'have' ? this.item(r, u[1]) : u[0] === 'mxp' ? r.mxp : 0; if (!(v > 0)) return true; let s = null
    for (const n of r.neg) { const j = r.it[n], q = -r.iq[n] * w / v; if (j === i || !this.leaf[j] || st.items[j] >= 0.98 * q) continue; s ||= this.sownby(st, i, t); if (this.plotted(s, j, t) < 0.98 * q) return false } return true
  }
  /* Block x lacks amt of item i, block y brings the same result without it, but takes longer:""")
open(p,'w').write(s)
