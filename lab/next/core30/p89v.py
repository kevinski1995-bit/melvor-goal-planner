# p89v.py <js folder>: Denkfehler 142. A fight brings food, coins and bones itself. rival took the food that the OLD fight brings (Trout from Raging Horned Elite) for free food of the new one, and zeal knew neither food nor coins:
# both hold what the step eats and brings against what nobody needs until the end (upkeep, lacks_)
import sys
d=sys.argv[1]; p=d+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("  rival(p, secs = 4, stat = null) {", """  /* what nobody needs until the end, from every step of plan p on: hitpoints in food, slayer coins, prayer points in bones */
  upkeep(p) {
    const T = this.T, C = T.coins, N = p.genes.length, o = { p, food: new Float64Array(N + 1), coin: new Float64Array(N + 1), bone: new Float64Array(N + 1) }; let a = Infinity, b = Infinity, c = Infinity
    for (let k = N; k >= 0; k--) { const it = p.snap[k][1].items; let s = 0, q = 0; for (const [i] of T.food) s += it[i] * this.foodHeal[i]; for (const [i, h] of T.bonepts) q += it[i] * h; o.food[k] = a = Math.min(a, s); o.coin[k] = b = Math.min(b, it[C] || 0); o.bone[k] = c = Math.min(c, q) }
    return o
  }
  /* what is missing when step k (rates r0, t seconds) becomes a fight with rates r for u seconds: [hitpoints in food, slayer coins, prayer points]. What a fight brings itself counts on both sides */
  lacks_(o, k, r0, t, r, u) {
    const C = this.T.coins, of = z => { let f = -(z.need || 0), c = 0, b = -(z.pp || 0); for (let n = 0; n < (z.n || 0); n++) { const i = z.it[n], v = z.iq[n]; if (!(v > 0)) continue; if (this.foodHeal[i] > 0) f += v * this.foodHeal[i]; if (i === C) c += v; if (this.bonePt[i] > 0) b += v * this.bonePt[i] } return [f, c, b] }, x = of(r0), y = of(r)
    return [o.food[k + 1], o.coin[k + 1], o.bone[k + 1]].map((v, n) => Math.max(0, x[n] * t - y[n] * u - v))
  }
  rival(p, secs = 4, stat = null) {""")
r("more = false; const N = p.genes.length, l = [], ks = [], e = Math.round(100 * Math.log(p.T)), food = new Float64Array(N + 1), coin = new Float64Array(N + 1), stop = Date.now() + 0.6 * (end - Date.now()); let a0 = Infinity, b0 = Infinity\n        for (let k = N; k >= 0; k--) { const it = p.snap[k][1].items; let s = 0; for (const [i] of T.food) s += it[i] * this.foodHeal[i]; food[k] = a0 = Math.min(a0, s); coin[k] = b0 = Math.min(b0, it[C] || 0) }",
  "more = false; const N = p.genes.length, l = [], ks = [], e = Math.round(100 * Math.log(p.T)), stop = Date.now() + 0.6 * (end - Date.now()), free_ = this.upkeep(p)")
r("const eats = Math.max(0, food[k + 1]), c0 = r0.n ? this.item(r0, C) : 0, z = [], m0 =", "const z = [], m0 =")
r("const u = t * q0 / q, m = Math.max(0, r.need * u - eats - r0.need * t); const w = Math.max(0, c0 * t - this.item(r, C) * u - coin[k + 1]), g = t - u + (side ? side(b, r, u) : 0) - 0.08 * w - 0.05 * Math.max(0, (r.pp || 0) * u - (r0.pp || 0) * t); if", "const u = t * q0 / q, [m, w, h] = this.lacks_(free_, k, r0, t, r, u), g = t - u + (side ? side(b, r, u) : 0) - 0.08 * w - 0.05 * h; if")
# zeal
r("more = false; const l = [], e = Math.round(100 * Math.log(p.T)); p.genes.forEach((x, k) => {\n          const own = x.k === 'do' && x.a !== 'AGI' ? this.styleof(x) : -1", "more = false; const l = [], e = Math.round(100 * Math.log(p.T)), free_ = this.upkeep(p), fails = new Map(); p.genes.forEach((x, k) => {\n          const own = x.k === 'do' && x.a !== 'AGI' ? this.styleof(x) : -1")
r("const u = t * q0 / q, g = t - u + (side ? side(a, r, u) : 0) - 0.05 * Math.max(0, (r.pp || 0) * u - (r0.pp || 0) * t); if (g > 30)", "const u = t * q0 / q, [m, w, h] = this.lacks_(free_, k, r0, t, r, u), g = t - u + (side ? side(a, r, u) : 0) - 0.08 * (m + w) - 0.05 * h; if (g > 30)")
r("if (Date.now() > end) { this.vied = false; break } if (old.has(z.n)) continue; old.add(z.n); const q = this.clone(p); q.genes[z.k] = { ...p.genes[z.k], c: z.c };", "if (Date.now() > end) { this.vied = false; break } if (old.has(z.n) || fails.get(z.k) > 2) continue; old.add(z.n); fails.set(z.k, (fails.get(z.k) || 0) + 1); const q = this.clone(p); q.genes[z.k] = { ...p.genes[z.k], c: z.c };")
open(p,'w').write(s); print('ok')
