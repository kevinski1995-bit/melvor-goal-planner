# p84a: what a potion for the training costs is worked out for the whole amount: the mastery of what is made for it grows on the way (one Body Rune per essence at first, sixteen in the end; for one piece the search took them for twenty times too dear), and so does the mastery of the potion. Denkfehler 39
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('search.js')
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
r("""  /* the herb that action a uses (index of the item), -1: none */
""", """  /* Action a from state st on until f (of its rates: so much a second) has come to n, with the mastery growing on the way: { t: seconds, use: what it takes of each item }, null: it never does */
  learns(st, a, c, f, n) {
    const o = this.copy(st), use = new Map(), z = this.ctx(o, a, c, []); let t = 0, got = 0; for (const q of a.reqs) if (q[0] === 0 && o.xp[q[1]] < q[2]) o.xp[q[1]] = q[2]; o.cm = undefined
    for (let j = 0; j < 40; j++) {
      const r = this.at(z, o), v = f(r); if (!(v > 0)) return null; const x = a.m >= 0 ? o.mxp[a.m] : 0, L = a.m >= 0 ? this.level(x) : 99, up = L < 99 ? this.X(Math.min(99, 5 * Math.floor(L / 5) + 5)) : Infinity, d = Math.min((n - got) / v, r.mxp > 0 && up < Infinity ? (up - x) / r.mxp + 1e-3 : Infinity)
      for (const k of r.neg) if (r.iq[k] < 0) use.set(r.it[k], (use.get(r.it[k]) || 0) - r.iq[k] * d); t += d; got += v * d; if (!(got < n * (1 - 1e-9))) return { t, use }; o.mxp[a.m] = x + r.mxp * d
    } return null
  }
  /* seconds for each of n pieces of item i, wanted at once from state st on: for a few the price of one, for many what a recipe costs that gets better the more often it is made, with what goes into it (d: how deep) */
  inbulk(st, i, n, d = 2) {
    const one = Math.min(1e9, this.mat[i] ? this.mat[i] * this.cg : this.ci[i]); if (!(d > 0 && n > 200 && one * n > 600)) return one; let C = this.heaps_; if (!C || C.ci !== this.ci) { C = this.heaps_ = new Map(); C.ci = this.ci }
    const key = i + ',' + Math.round(2 * Math.log2(n)) + ',' + d, h = C.get(key); if (h !== undefined) return h; C.set(key, one); let b = one * n
    for (const y of this.src_.item.get(i) || []) { const a = y[0]; if (a.kind !== 'artisan' || a.m < 0) continue; const l = this.learns(st, a, y[3] || 0, r => this.item(r, i), n); if (!l) continue; let t = l.t + this.ulock(st, y[2]); for (const [j, q] of l.use) if (j !== i) t += q * this.inbulk(st, j, q, d - 1); if (t < b) b = t }
    C.set(key, b / n); return b / n
  }
  /* the herb that action a uses (index of the item), -1: none */
""")
r("""const r = this.at(this.ctx(E, a, z[3] || 0, []), E); let c = 1; for (const n of r.neg) if (r.it[n] !== i) c += -r.iq[n] * Math.min(1e9, this.mat[r.it[n]] ? this.mat[r.it[n]] * this.cg : this.ci[r.it[n]])
      by.set(a.name, { z, p: z[1], i, f, c: c / r.xp, x: r.xp / -this.item(r, i), need: (a.reqs.find(q => q[0] === 0 && q[1] === H) || [0, 0, 0])[2] })""",
"""const need = (a.reqs.find(q => q[0] === 0 && q[1] === H) || [0, 0, 0])[2], X = top - Math.max(X0, need), l = X > 0 && this.learns(E, a, z[3] || 0, r => r.xp, X); if (!l || !(l.use.get(i) > 0)) continue; let c = l.t; for (const [n, q] of l.use) if (n !== i) c += q * this.inbulk(E, n, q)
      by.set(a.name, { z, p: z[1], i, f, c: c / X, x: X / l.use.get(i), need })""")
wr('search.js', s)
c = rd('core.js')
a = "this.tariffs_ = this.shelf_ ="; assert c.count(a) == 1
c = c.replace(a, "this.tariffs_ = this.heaps_ = this.shelf_ ="); wr('core.js', c)
