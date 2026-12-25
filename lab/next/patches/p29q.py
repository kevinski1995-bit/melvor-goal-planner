# p29q.py <js dir>: recast compared only time and materials: a block of 65 h that also trains a mastery (and a skill) that the plan counts on gave way to a quicker one that does not, and the training had to be made up for later
import sys
F = sys.argv[1] + '/planner.js'; s = open(F).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:120]); s = s.replace(a, b)
rep("return a.key === x.a ? s : s + lost(i => Math.max(0, this.item(r, i)) * t) }",
    "return a.key === x.a ? s : s + lost(i => Math.max(0, this.item(r, i)) * t) + missed(a, r, t) }")
rep("    const lost = f => { let s = 0; for (const [i, y, q] of later) s += q * Math.max(0, y - f(i)); return s }, own = this.tier(st, x.a); let best = null, low",
    "    const lost = f => { let s = 0; for (const [i, y, q] of later) s += q * Math.max(0, y - f(i)); return s }, own = this.tier(st, x.a), r0 = own.kind === 'combat' ? null : this.rec(st, own, x.c || 0, this.gearFor(st, own, x.c || 0, goal)), v0 = !r0 ? 0 : kind === 'have' ? this.item(r0, to) : kind === 'mxp' ? r0.mxp : this.xpr(own, r0, to), T0 = v0 > 0 ? w / v0 : 0, m0 = T0 > 0 && own.m >= 0 && !(kind === 'mxp') ? (this.masteries(own.skill) || NONE_).find(z => z.m === own.m) : null, open = m0 ? Math.max(0, Math.min(1, (m0.x - st.mxp[own.m]) / (r0.mxp * T0))) : 0\n    const missed = (a, r, t) => { if (!(T0 > 0)) return 0; let s = a && a.m === own.m ? 0 : open * T0; const f = this.mg.length && this.masteries(own.skill) && this.fill_?.[own.skill]?.[0]; if (f) s = Math.max(s, f[0] * Math.max(0, r0.pool * T0 - (r && a.skill === own.skill ? r.pool * t : 0))); const side = (r ? this.forgone(own, r0, r, T0, t / T0) : [[-1 - own.skill, this.xpr(own, r0, own.skill) * T0]]).filter(z => z[0] < 0 && !(kind === 'xp' && -1 - z[0] === to)); if (side.length) s = Math.max(s, this.sideloss(pl, { k, side }, st)); return s }      // experience that the block brings, too: the mastery still has to be trained, the pool filled, the skill trained as far as later blocks do that\n    let best = null, low")
rep("s += lost(i => f * Math.max(0, b.items[i] - a.items[i])); if (s < low) { low = s; how = z } }",
    "s += lost(i => f * Math.max(0, b.items[i] - a.items[i])) + missed(null, null, 0); if (s < low) { low = s; how = z } }")
open(F, 'w').write(s)
