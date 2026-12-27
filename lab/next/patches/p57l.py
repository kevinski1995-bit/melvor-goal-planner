# p57l: a block that lacks something dear is changed for another way (recast) only when that way is cheaper at the prices of that moment as well; the prices of riper as a method of their own
import sys
d = sys.argv[1]
def rep(f, pairs):
    s = open(d + '/' + f, encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (f, s.count(a), a[:90])
        s = s.replace(a, b)
    open(d + '/' + f, 'w', encoding='utf8').write(s)

rep('planner.js', [
 ("  /* Block k lacks something dear. All the ways to the same result,",
  """  /* seconds for a piece of item i (n of them) with the tools, levels and bonuses of this state, what it is made of at the same kind of price down to d stages. xp: skill -> seconds that a point of experience is worth, for what comes with it. M remembers the prices, one map for a state.
     The static prices know mithril as something for a beginner, and the plan of origin what a few pieces of it took */
  todays(st, i, n, d = 3, M = new Map(), xp = null) {
    let v = M.get(i); if (v !== undefined) return v; M.set(i, BIG); v = this.mat[i] ? this.mat[i] * (this.cg_ ?? this.cg) : BIG; if (this.shop.has(i)) v = Math.min(v, this.recipe(st, i, 1000) / 1000)
    for (const z of this.src_.item.get(i) || NONE_) {
      const a = z[0], ul = z[2].every(q => this.has(st, q)) ? 0 : this.ulock(st, z[2]); if (!(ul < 1e6)) continue; if (a.kind === 'combat' || a.kind === 'course') { v = Math.min(v, z[1] + ul / n); continue }
      const b = this.tier(st, a.key) || a, c = z[3] || 0, r = this.rec(st, b, c, this.gearFor(st, b, c, ['have', i, 1])), q = r ? this.item(r, i) : 0; if (!(q > 0)) continue; let w = 1; for (const k of r.neg) if (k !== r.fd) w -= r.iq[k] * (d > 0 ? this.todays(st, r.it[k], Math.max(1, -r.iq[k] / q * n), d - 1, M, xp) : this.each_(r.it[k]))
      if (xp) { if (a.skill >= 0 && xp.has(a.skill)) w -= this.xpr(b, r, a.skill) * xp.get(a.skill); for (const [y, e] of r.xp2 || NONE_) if (y !== a.skill && xp.has(y)) w -= e * xp.get(y) } v = Math.min(v, Math.max(0.05, w) / q + ul / n)
    } M.set(i, v); return v
  }
  /* Block k lacks something dear. All the ways to the same result,"""),
 ("    const cost = (a, c) => { const r = this.rec(st, a, c, this.gearFor(st, a, c, goal)), v = !r ? 0",
  "    const usual = (i, m) => this.fairly(pl, st, i, m), cost = (a, c, price = usual) => { const r = this.rec(st, a, c, this.gearFor(st, a, c, goal)), v = !r ? 0"),
 ("s += this.mat[i] ? m * this.mat[i] * wage : this.fairly(pl, st, i, m) } return a.key === x.a ? s : s + lost(i => Math.max(0, this.item(r, i)) * t) + missed(a, r, t) }",
  "s += this.mat[i] ? m * this.mat[i] * wage : price(i, m) } return a.key === x.a ? s : s + lost(i => Math.max(0, this.item(r, i)) * t) + missed(a, r, t) }"),
 ("    if (how) best = [{ key: how.a }, 0, 0, how.c || 0]; if (!best) return null\n",
  "    if (how) best = [{ key: how.a }, 0, 0, how.c || 0]; if (!best) return null\n    if (!how && own.kind !== 'combat') { const o = this.cg_, M = new Map(), now = (i, m) => m * this.todays(st, i, m, 3, M); this.cg_ = wage; try { if (!(cost(best[0], best[3] || 0, now) < cost(own, x.c || 0, now))) return null } finally { this.cg_ = o } }      // (dear in the plan of origin, which needed a few, or for a beginner: that says little about many of them now)\n"),
])
s = open(d + '/search.js', encoding='utf8').read()
a = s.index("    const fair = (m, i, d, n0) => {\n"); b = s.index("      prices.set(id, v); return v }\n", a) + len("      prices.set(id, v); return v }\n")
s = s[:a] + "    const fair = (m, i, d, n0) => { let M = prices.get(m); if (!M) prices.set(m, M = new Map()); return this.todays(S[m][1], i, n0, d, M, want(m)) }\n" + s[b:]
open(d + '/search.js', 'w', encoding='utf8').write(s)
