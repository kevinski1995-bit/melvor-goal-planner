#!/usr/bin/env python3
"""p85h.py <js folder>: Denkfehler 65. (a) A long training for Summoning that lacks 3 of 40 thousand tablets was cut off where they ran out (suffice: what others need of its product is enough, the training behind it brings the rest): the
experience comes from the tablets themselves, so the rest of it only took more of them later, and what the step had trained on the side (Fishing 99 for the Fishing Skillcape right behind it) was made up by 20 h of plain fishing.
Now the tablets that are missing are made. (b) A purchase that asks for a level which the steps behind it bring anyway waits until they have, instead of a training of its own in front of it."""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('planner.js',[
("        if (this.fresh_ && g[k] && amt * Math.min(BIG, this.unit(what)) > 600) {",
 "        if (this.fresh_ && g[k] && amt * Math.min(BIG, this.unit(what)) > 600 && !(g[k].k === 'do' && g[k].u[0] === 'xp' && g[k].u[1] === this.SUM && this.tabOf.includes(what))) {"),
("      case 'xp': return ins(this.trainer(st, what, amt + 1e-3, pl)); case 'mxp':",
 "      case 'xp': { const w = this.fresh_ ? this.holdoff_(pl, k, st, what, amt) : null; if (w !== null) return w; return ins(this.trainer(st, what, amt + 1e-3, pl)) } case 'mxp':"),
("  barren(pl, k) { const g = pl.genes, x = g[k];",
"""  /* Block k of a plan that is made over is a purchase that asks for the experience x in skill s, and the training for it is missing (what was before it became shorter). Steps behind it that come from the old plan and train that skill far enough anyway:
     then it waits for them (once), and the one that gets there is parted at that point. Returns the block from which on the plan is played again, or null */
  holdoff_(pl, k, st, s, x) {
    const g = pl.genes, y = g[k], B = pl.from; if (!y || y.k !== 'item' && y.k !== 'buy' || !B || !(B.snap.length > B.genes.length) || !(this.train_t(st, s, x) > 1800)) return null; const once = B.heldoff_ ||= new Set(), id = y.k + (y.k === 'item' ? y.i : y.g); if (once.has(id)) return null
    const at = B.at ||= new Map(B.genes.map((z, n) => [z, n])); let v = st.xp[s]; for (let j = k + 1; j < g.length; j++) {
      const z = g[j], n = at.get(z); if (z.k !== 'do' || n === undefined) continue; const q = B.snap[n + 1][1].xp[s] - B.snap[n][1].xp[s], u = z.u; if (!(q > 0)) continue; v += q; if (v < x - 1) continue; const f = Math.min(0.98, 1.02 * (x - v + q) / q)
      const l = !(v > x + 0.05 * q) ? [z, y] : u[0] === 'sec' ? [{ ...z, u: ['sec', u[1], f * u[2], ...u.slice(3)] }, y, { ...z, u: ['sec', u[1], (1 - f) * u[2], ...u.slice(3)] }] : [{ ...z, u: ['xp', s, x + 1e-3] }, y, z]; once.add(id); g.splice(j, 1, ...l); g.splice(k, 1); return k
    } return null
  }
  barren(pl, k) { const g = pl.genes, x = g[k];"""),
])
