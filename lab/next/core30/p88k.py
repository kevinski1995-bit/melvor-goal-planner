"""p88k (Denkfehler 106): a step that lacks something may be replaced by another way to the same result. What it brings besides was only counted where masteries are the goal: with a goal for the pool of a skill (Firemaking Pool) a
39 h step that burns logs for Summoning XP became one of 13 h, and the pool it would have filled cost 44 h more behind it (all skills 80 and the 28 goals: 630 instead of 609 h, for 1'248 missing Yew Logs). The two other places that
change the way did not ask what the step brings besides at all."""
import sys
J=sys.argv[1]; p=J+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("if (f) s = Math.max(s, f[0] * Math.max(0, r0.pool * T0 - (r && a.skill === own.skill ? r.pool * t : 0))); const side =",
  "if (f) s = Math.max(s, f[0] * Math.max(0, r0.pool * T0 - (r && a.skill === own.skill ? r.pool * t : 0))); else s = Math.max(s, this.unfilled(st, own, r0.pool * T0 - (r && a.skill === own.skill ? r.pool * t : 0), B)); const side =")
# the same action with other familiars or another potion brings something else besides, too
r("return a.key === x.a ? s : s + lost(i => Math.max(0, this.item(r, i)) * t) + missed(a, r, t) }","return a.key === x.a && c === (x.c || 0) ? s : s + lost(i => Math.max(0, this.item(r, i)) * t) + missed(a, r, t) }")
# partway
r("if (!b || !(gone * Math.max(0.1 * own, w * c - own) < 0.8 * t)) return null; M.set(id, (M.get(id) || 0) + 1)",
  "if (!b || !(gone * Math.max(0.1 * own, w * c - own) < 0.8 * t) || !(gone * Math.max(0.1 * own, w * c - own) + this.besides(pl, st, x, b, u, w * gone) < 0.8 * t)) return null; M.set(id, (M.get(id) || 0) + 1)")
# every other way
r("&& this.unplowed(st, i, pl.snap[k][0], z[1], u, w)); if (m.length) {","&& this.unplowed(st, i, pl.snap[k][0], z[1], u, w) && this.besides(pl, st, x, z[1], u, w, 0.3 * t - z[0]) <= 0); if (m.length) {")
r("  /* The state with all the plots that are still free before the time t given to herb i.","""  /* Seconds to fill the pool of an action's skill by q points, when that pool is a goal of its own and not there yet */
  unfilled(st, a, q, B = null) {
    const s = a.skill, G = q > 0 && this.goal.fill ? this.goal.fill.find(z => z[0] === s) : null; if (!G) return 0; const n = Math.min(q - (B ? Math.max(0, B.snap[B.genes.length][1].pool[s] - G[1]) : 0), G[1] - st.pool[s]); if (!(n > 0)) return 0
    let p = this.fillp_; if (!p || p[0] !== st || p[1] !== s) { let t = BIG, m = 0; for (const [, y, rq] of this.fill_?.[s] || []) { if (!rq.every(z => this.has(st, z))) continue; if (++m > 6) break; t = Math.min(t, this.waycost(st, y, 0, n, r => r.pool, ['pool', s, 0])) } p = this.fillp_ = [st, s, t / n] } return p[2] * n
  }
  /* Block x and way z (from src) to the same result u, w of it: seconds to make up for what the block brings besides and the other way does not (experience that later blocks count on, the pool that is a goal). spare: this many
     seconds, and those the block itself takes longer, are allowed (the answer is what goes beyond them) */
  besides(pl, st, x, z, u, w, spare = null) {
    const a = this.act(x.a), b = z[0]; if (!a || !b || !a.boost || !b.boost || a.kind === 'course' || a.skill < 0 || b.kind === 'course') return 0; const r = this.rec(st, a, x.c || 0, NOGEAR), r2 = this.rec(st, b, z[3] || 0, NOGEAR); if (!r || !r2 || typeof r === 'string' || typeof r2 === 'string') return 0
    const pace = (a, r) => u[0] === 'xp' ? this.xpr(a, r, u[1]) : u[0] === 'have' ? this.item(r, u[1]) : u[0] === 'mxp' && a.m === u[1] ? r.mxp : 0, v = pace(a, r), v2 = pace(b, r2); if (!(v > 0) || !(v2 > 0)) return 0; const l = w / v, t = w / v2, k = pl.genes.indexOf(x)
    const side = this.forgone(a, r, r2, l, t / l, b).filter(y => y[0] < 0 && !(u[0] === 'xp' && -1 - y[0] === u[1])), s = Math.max(side.length ? this.sideloss(pl, { k, side }, st) : 0, this.unfilled(st, a, r.pool * l - (b.skill === a.skill ? r2.pool * t : 0), pl.from)); return spare === null ? s : Math.max(0, s - spare - l)
  }
  /* The state with all the plots that are still free before the time t given to herb i.""")
open(p,'w').write(s)
