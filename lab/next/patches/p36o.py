# p36o: a long block and what its material costs: in the price of one piece the way to an input that is still closed is spread over a small amount, for a large amount it counts once
import sys
d = sys.argv[1]; s = open(f'{d}/planner.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
rep("NONE_); if (this.sway) o.of = [t, w]; return o }", "NONE_); o.of = [t, w]; return o }")
rep("  choose(st, l, amt, not = null, own = false) { const c = [];", """  /* What source z costs more (or less) than its price says when amt is wanted at once: in the price of one piece the way to an input that is still closed is spread over a small amount, here it counts once. (34'000 Mole tablets were made from 58'000 Copper Ore,
     45 h, because Mithril looked dear at Mining 10.) f: the rate of what is wanted, from action and record */
  scaled(st, z, amt, f, d = 2) {
    const a = z[0]; if (a.kind === 'combat' || a.kind === 'course' || !(a.inp && a.inp.length) && !(z[3] > 0)) return 0; const r = this.rec(st, a, z[3] || 0, NOGEAR), q = f(a, r); if (!(q > 0)) return 0; let t = 0
    for (const n of r.neg) { if (n === r.fd) continue; const i = r.it[n], m = -r.iq[n] / q * amt, u = m * this.each_(i); if (u > 600 && u < 1e14) t += this.bulk(st, i, m, d) - u } return t
  }
  each_(i) { return this.mat[i] ? Math.min(this.unit(i), this.mat[i] * this.cg) : this.unit(i) }
  /* seconds for n pieces of item i as a whole */
  bulk(st, i, n, d = 2) {
    const p = this.each_(i); if (d < 1 || !(p * n > 600) || p > 1e12) return p * n; const at = this.age(st); let C = this.bulk_; if (!C || C.ci !== this.ci || C.at !== at) { C = this.bulk_ = new Map(); C.ci = this.ci; C.at = at }
    const b = Math.round(3 * Math.log2(n)), key = i + ',' + b + ',' + d, h = C.get(key); if (h !== undefined) return h * n; C.set(key, p); const N = 2 ** (b / 3)      // (p: no going round in circles)
    let t = this.mat[i] ? this.mat[i] * this.cg * N : BIG; if (this.shop.has(i)) t = Math.min(t, this.recipe(st, i, Math.ceil(N))); for (const [o, x] of this.bundles(i)) t = Math.min(t, this.recipe(st, o, Math.ceil(N / x)))
    const l = this.ready(st, this.src_.item.get(i) || NONE_).map(z => [z[1] * N + this.ulock(st, z[2]), z]).sort((x, y) => x[0] - y[0]); let c = 0; for (const [w, z] of l) { if (w > 6 * t || c > 11) break; const v = w + this.scaled(st, z, N, (a, r) => this.item(r, i), d - 1); c++; if (v < t) t = v }
    if (!(t < 1e15)) t = p * N; C.set(key, t / N); return t / N * n
  }
  /* the same for a list of choices [seconds, source] */
  scale(st, c, amt, f) { let m = Infinity; for (const z of c) if (z[0] < m) m = z[0]; if (m > 3600) for (const z of c) if (z[0] < 8 * m) z[0] = Math.max(0.1 * z[0], z[0] + this.scaled(st, z[1], amt, f)); return c }
  choose(st, l, amt, not = null, own = false, of = l.of) { const c = [];""")
rep("if (!c.length) return null\n    const T0 = this.temp; if (own && this.fresh_)", "if (!c.length) return null; if (of && (of[0] === 'item' || of[0] === 'xp')) this.scale(st, c, amt, of[0] === 'item' ? (a, r) => this.item(r, of[1]) : (a, r) => this.xpr(a, r, of[1]))\n    const T0 = this.temp; if (own && this.fresh_)")
rep("const a = l.length ? this.choose(st, l, amt) : null      // (what stands here already", "const a = l.length ? this.choose(st, l, amt, null, false, ['item', i]) : null      // (what stands here already")
rep("c.push([t + this.clutter(s2, z, w * (y - x0)), z]) } if (!c.length) return null\n", "c.push([t + this.clutter(s2, z, w * (y - x0)), z]) } if (!c.length) return null; this.scale(s2, c, y - x0, (a, r) => this.xpr(a, r, s))\n")
open(f'{d}/planner.js', 'w').write(s); print('ok')
