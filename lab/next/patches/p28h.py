import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
def rep(a,b,n=1):
    global s; c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)
# 1. what a GP takes: the best way for money so far, not just the last one; and what plan B never needs
rep("const v = this.funds(b) - this.funds(a); if (v > 0) { r = d / v; first ||= r } } } c.gp[n] = r }",
    "const v = this.funds(b) - this.funds(a); if (v > 0) { r = r ? Math.min(r, d / v) : d / v; first ||= r } } } c.gp[n] = r }")
rep("  recipe(st, i, n = 1, free = null) { const [, gp, q, rq, cost] = this.shop.get(i), m = n / q, b = Math.max(1, m), f = m / b; return gp * this.cg * m +",
    "  recipe(st, i, n = 1, free = null) { const [, gp, q, rq, cost] = this.shop.get(i), m = n / q, b = Math.max(1, m), f = m / b; return gp * (this.cg_ ?? this.cg) * m +")
rep("t = Math.ceil(n / this.glove.get(i)[2]) * this.glovePrice(st, i) * this.cg;", "t = Math.ceil(n / this.glove.get(i)[2]) * this.glovePrice(st, i) * (this.cg_ ?? this.cg);")
# 2. fairly: with the price of a GP at that time
rep("    let t = this.now(st, i, n, B, free), c = n * this.costof(B, i);",
    "    let c = n * this.costof(B, i), t; this.cg_ = this.gpnow(pl); try { t = this.now(st, i, n, B, free) } finally { this.cg_ = undefined }")
rep("  /* what the blocks from k on use up in the plan this one is made from, without those that make item i */",
"""  /* seconds that a GP takes where plan pl is now: as in the plan it is made from. The prices of the start are a hundred times too high for a late block */
  gpnow(pl) { const B = pl.from, S = B.snap, t = pl.snap[pl.snap.length - 1][0]; this.costof(B, 0); let a = 0, b = B.genes.length - 1; while (a < b) { const m = a + b >> 1; if (S[m][0] < t) a = m + 1; else b = m } return B.cost_.gp[a] }
  /* Ways to get y of something by training (l: sources, per: how much of it a source with these rates brings in a second) with what their materials really take at this place of a changed plan. By the prices of the start a way that needs hardly any material looks
     best late in a game, though it takes six times as long */
  justly(pl, st, l, y, per, u) {
    const B = this.close && pl && pl.from; if (!B || !(B.snap.length > B.genes.length) || !(y > 0)) return l; const o = [], w = []; for (const z of l) { const a = z[0]; if (a.kind === 'combat' || a.kind === 'course') { o.push(z); continue } const c = z[3] || 0, r = this.rec(st, a, c, this.gearFor(st, a, c, u)), v = r ? per(a, r) : 0; if (v > 0) w.push([y / v, z, r]); else o.push(z) }
    w.sort((a, b) => a[0] - b[0]); const g = this.gpnow(pl); let best = Infinity, held; for (const [t, z, r] of w) {
      let c = t; if (c < 3 * best) { if (r.gp < 0) c -= r.gp * t * g; for (const n of r.neg) { const i = r.it[n], q = -r.iq[n] * t; held ||= this.heldby(pl, pl.snap.length - 1, -2); const x = q - Math.max(0, st.items[i] - (held.get(i) || 0)); if (x > 1e-6 && c < 3 * best) c += this.fairly(pl, st, i, x) } } else c = 9 * t
      if (c < best) best = c; o.push([z[0], c / y, z[2], z[3]])
    } if (l.of) o.of = l.of; return o
  }
  /* what the blocks from k on use up in the plan this one is made from, without those that make item i */""")
rep("  trainer(st, s, x) {\n", "  trainer(st, s, x, pl = null) {      // pl: the changed plan that lacks it\n")
rep("      s2.xp[s] = x0; const c = []; for (const z of this.ready(s2, this.src(s2, 'xp', s))) {", "      s2.xp[s] = x0; const c = []; for (const z of this.justly(pl, s2, this.ready(s2, this.src(s2, 'xp', s)), y - x0, (a, r) => this.xpr(a, r, s), ['xp', s, y])) {")
rep("return ins(this.trainer(st, s, st.xp[s] > x - 0.01 ? x + 0.01 : x)); let hit = false", "return ins(this.trainer(st, s, st.xp[s] > x - 0.01 ? x + 0.01 : x, pl)); let hit = false")
rep("case 'xp': return ins(this.trainer(st, what, amt + 1e-3));", "case 'xp': return ins(this.trainer(st, what, amt + 1e-3, pl));")
open(f,'w').write(s)
