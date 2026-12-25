# p29e.py <js dir>: 1. tap: a training block that works for money for a time sells all that it makes then, and its food has to be made for it: only where that does not cost more than the money is worth
#                    2. recast: also for blocks that run for a time, and for mastery (what the block lacks takes longer than another way to the same result)
import sys
d = sys.argv[1] + '/'; f = d + 'planner.js'; s = open(f).read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
sub("if (j !== undefined && rest[j] > 0 && this.toils(g[k])) c.push([Math.min(rest[j], all[j]), k, j]) }",
    "if (!(j !== undefined && rest[j] > 0 && this.toils(g[k]))) continue; const v = Math.min(rest[j], all[j]), f = Math.min(1, v / all[j], owe / all[j]); if (this.forfeit(B, j, f) > TAP * f * all[j] * (wage ??= this.gpnow(pl))) continue; c.push([v, k, j]) }")
sub("    const c = []; for (let k = z.k - 1; k >= (this.floor || 0); k--) { const j = at.get(g[k]);", "    const c = []; let wage; for (let k = z.k - 1; k >= (this.floor || 0); k--) { const j = at.get(g[k]);")
sub("  /* Money is missing (z): goods that blocks before it make anyway", """  /* seconds to get back what the later blocks of plan B count on when the share f of its block j works for money: what is sold with the rest, and food, which has to be made for it */
  forfeit(B, j, f) {
    const S = B.snap, N = B.genes.length, a = S[j][1].items, b = S[j + 1][1].items; let t = 0; for (let i = 0; i < this.nI; i++) { const y = b[i] - a[i]; if (y < -1e-6) { if (this.foodHeal[i]) t -= f * y * Math.min(this.costof(B, i), this.unit(i)); continue } if (!(y > 1e-6) || !(this.sell[i] > 0) || this.enough[i] !== Infinity || this.gItem[i]) continue; let low = b[i]; for (let n = j + 2; n <= N && low > 0; n++) low = Math.min(low, S[n][1].items[i]); if (f * y > low + 1e-6) t += (f * y - low) * Math.min(this.costof(B, i), this.unit(i)) } return t
  }
  /* Money is missing (z): goods that blocks before it make anyway""")
sub("const NEAR = +process.env.NEAR || 0.5", "const TAP = +(process.env.TAP ?? 0.5)\nconst NEAR = +process.env.NEAR || 0.5")
# recast
sub("const x = pl.genes[k], B = pl.from; if (x.k !== 'do' || x.a === 'AGI' || x.h || x.u[0] !== 'have' && x.u[0] !== 'xp' || !B || !(B.snap.length > B.genes.length)) return null; const [kind, to, end] = x.u, id = 'way' + kind + to + '@' + Math.round(end), w = end - (kind === 'have' ? st.items[to] : st.xp[to]);",
    "const x = pl.genes[k], B = pl.from, timed = x.k === 'do' && x.u[0] === 'sec' && x.u[1] !== 1; let [kind, to, end] = timed ? x.u.slice(3) : x.u || []; if (x.k !== 'do' || x.a === 'AGI' || x.h || kind !== 'have' && kind !== 'xp' && !(RECAST && kind === 'mxp') || timed && !RECAST || !B || !(B.snap.length > B.genes.length)) return null; const of = s => (kind === 'have' ? s.items : kind === 'xp' ? s.xp : s.mxp)[to]\n    if (timed) { const j = (B.at ||= new Map(B.genes.map((x, n) => [x, n]))).get(x); if (j === undefined) return null; const y = of(B.snap[j + 1][1]) - of(B.snap[j][1]); end = of(st) + y * Math.min(1, x.u[2] / Math.max(1, B.snap[j + 1][0] - B.snap[j][0])) } const id = 'way' + kind + to + '@' + Math.round(end), goal = timed ? [kind, to, end] : x.u, w = end - of(st);")
sub("v = !r ? 0 : kind === 'have' ? this.item(r, to) : this.xpr(a, r, to); if (!(v > 0)) return Infinity; const t = w / v;", "v = !r ? 0 : kind === 'have' ? this.item(r, to) : kind === 'mxp' ? a.m === to ? r.mxp : 0 : this.xpr(a, r, to); if (!(v > 0)) return Infinity; const t = w / v;")
sub("this.gearFor(st, a, c, x.u)), v = !r", "this.gearFor(st, a, c, goal)), v = !r")
sub("for (const z of this.ready(st, this.src(st, kind === 'have' ? 'item' : 'xp', to))) { const a = z[0]", "for (const z of kind === 'mxp' ? this.T.acts.filter(a => a.m === to && a.kind !== 'combat' && a.kind !== 'course').map(a => [a, 0, a.reqs, 0]) : this.ready(st, this.src(st, kind === 'have' ? 'item' : 'xp', to))) { const a = z[0]")
sub("y = kind === 'have' ? b.items[to] - a.items[to] : b.xp[to] - a.xp[to]; if (!(tb - ta > 60", "y = of(b) - of(a); if (!(tb - ta > 60")
sub("return how ? { ...how, u: x.u } : this.do(best, x.u, x)\n  }\n  /* the block of plan B that brings item i most quickly", "return how ? { ...how, u: goal } : this.do(best, goal, x)\n  }\n  /* the block of plan B that brings item i most quickly")
sub("const TAP = +(process.env.TAP ?? 0.5)\n", "const TAP = +(process.env.TAP ?? 0.5), RECAST = +(process.env.RECAST ?? 1)\n")
open(f, 'w').write(s)
