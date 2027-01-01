# p91m.py <js folder>: 166: the ways to GP: fights that need much food were left out before anything was worked out (quick), and three styles of one monster took the places of others; enrich: the long steps for money get the fastest way of their own time at once
import sys
d=sys.argv[1]
def patch(f, L):
    p=d+'/'+f; s=open(p).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(p,'w').write(s)
patch('planner.js',[
 (" for (const z of by.values()) { z.sort((x, y) => y[0] - x[0]); let n = 0;",
  """
    if (t === 'gp' && by.get(0)) {      // the best style of every monster first; and the three that bring the most when food and runes are not counted: with the prices of the start a fight that eats much looks poor, and later it is the best by far (Black Dragon: 3.2M an hour)
      const z = by.get(0).sort((x, y) => y[0] - x[0]), seen = new Set(), rest = [], first = z.filter(y => { const m = this.named(y[1]); if (seen.has(m)) { rest.push(y); return false } seen.add(m); return true }), G = new Map(); for (const a of L) { if (a.tasks !== undefined) continue; const v = this.quick(S, a, 2), m = this.named(a), y = G.get(m); if (v > 0 && !(y && y[0] >= v)) G.set(m, [v, a]) }
      const top = [...G.values()].sort((x, y) => y[0] - x[0]).slice(0, 12); let n = 0; for (const [v, a] of top) { if (n > 2 || v < 0.3 * top[0][0]) break; n += put(a) } const was = new Set(l.map(z => z[0])); let m = 0; for (const [v, a] of first.concat(rest)) { if (was.has(a)) continue; if (m > 2 && v < NEAR * first[0][0] || (m += put(a)) >= few) break } return l
    }
    for (const z of by.values()) { z.sort((x, y) => y[0] - x[0]); let n = 0;"""),
 ("t += n * (tk * (1 + p.use + e * this.cf) + 3);","t += n * (tk * (money === 2 ? 1 : 1 + p.use + e * this.cf) + 3);"),
 ("c.push([t + this.clutter(st, z, d) +","c.push([t + this.clutter(st, z, d, of && of[0] === 'gp') +"),
 ("const a = this.choose(st, l, amt - this.funds(st), null, true), y = this.wares.length ?","const a = this.choose(st, l, amt - this.funds(st), null, true, ['gp', 0]), y = this.wares.length ?"),
 ("  clutter(st, z, t) {","  clutter(st, z, t, sold = false) {      // sold: the loot is what the money comes from, it is gone again at once (Black Dragon was left for WOMAN because of places for its hides and bones that no plan ever buys)"),
 ("return c > 1 ? this.crowds(st, z[0], t) * c : 0","return c > 1 ? this.crowds(st, z[0], t, sold) * c : 0"),
 ("  crowds(st, a, t) { let n = 0; for (const [i, q] of this.brings(a)) { const x = st.items[i], h = x + q * t;","  crowds(st, a, t, sold = false) { let n = 0; for (const [i, q] of this.brings(a)) { if (sold && this.sell[i] > 0) continue; const x = st.items[i], h = x + q * t;"),
 ("let l = this.justly(pl, st, this.src(st, 'gp'), amt - this.funds(st), (a, r) => this.value(r), ['gp', 0, 1]); if (x.k === 'item')","let l = this.justly(pl, st, this.payways(st, amt - this.funds(st)), amt - this.funds(st), (a, r) => this.value(r), ['gp', 0, 1]); if (x.k === 'item')"),
 ("  src(st, t, w) { const S = this.src_,","""  /* The ways to money for a plan that is put together: where hours of it are missing, with the prices of that state. Those of the start are off by half for a fight that eats a lot */
  payways(st, more) { const l = this.src(st, 'gp'); return this.fresh_ && more * Math.min(...l.map(y => y[1] > 0 ? y[1] : BIG)) > 7200 ? this.during(st, () => this.src(st, 'gp')) : l }
  src(st, t, w) { const S = this.src_,"""),
])
patch('search.js',[
 ("  regild(p, secs = 6, lim = 0.75) {",
  """  /* The steps for money of a joined plan come from plans with other levels, and what the repair adds it weighs with the prices of the start (93 hours at WOMAN for bank slots instead of 25 at the Black Dragon). So the long ones are asked at once: every way is played for this very step with the prices of its time, each step gets the best
     one, and one repair does for all of them; if that fails, the longest step alone */
  enrich(p, secs = 2, least = 0.004) {
    if (!(p.snap.length > p.genes.length) || this.lease) return p; const end = Date.now() + 1000 * secs, due = this.due, stat = this.riches = { from: p.T, to: p.T, n: 0, tried: 0 }, no = this.meagre_ ||= new WeakMap()
    for (let turn = 0; turn < 4 && Date.now() < end; turn++) {
      const g = p.genes, S = p.snap, L = g.map((x, k) => [x.k === 'do' && x.u[0] === 'gp' ? S[k + 1][0] - S[k][0] : 0, k]).filter(z => z[0] > Math.max(1800, least * p.T) && !(Math.abs(no.get(g[z[1]]) / z[0] - 1) < 0.1)).sort((a, b) => b[0] - a[0]), to = new Map(); let sum = 0
      for (const [d, k] of L) {
        if (Date.now() > end - 500 * secs && to.size || Date.now() > end) break; const x = g[k], [t, st] = S[k], got = this.funds(S[k + 1][1]) - this.funds(st); if (!(got > 0)) continue; let best = null
        this.during(st, () => { const m = new Set(), l = this.src(st, 'gp', 0).filter(z => z[1] > 0 && z[2].every(q => this.has(st, q))).sort((a, b) => a[1] - b[1]); for (const z of l) { const w = this.named(z[0]); if (m.has(w) || z[1] * got > 0.8 * d) continue; m.add(w); if (m.size > 5) break; const y = this.do(z, x.u), e = this.stint(st, t, y, k) ?? z[1] * got + this.kit(st, z); if (e < 0.8 * d && !(best && best[0] <= e)) best = [e, y] } })
        if (best) { to.set(k, best[1]); sum += d - best[0] } else no.set(x, d)
      }
      if (!to.size) break; let won = null; for (const one of to.size > 1 ? [false, true] : [false]) {
        if (Date.now() > end) break; const k0 = [...to.keys()][0], M = one ? new Map([[k0, to.get(k0)]]) : to, q = this.clone(p); stat.tried++; q.genes = g.map((x, k) => M.get(k) ? { ...M.get(k) } : x); this.due = Math.max(end, Date.now() + 1500); let ok = false; try { ok = this.repair(q, p.T, Math.min(...M.keys()), 600) } finally { this.due = due }
        if (ok && this.score(q) < this.score(p) - 1e-6) { won = q; stat.n += M.size; break }
      }
      if (!won) { for (const k of to.keys()) no.set(g[k], S[k + 1][0] - S[k][0]); break } p = won
    } stat.to = p.T; return p
  }
  regild(p, secs = 6, lim = 0.75) {"""),
])
if len(sys.argv) > 2: patch('search.js',[("z.p = this.outfitting(this.leavings(z.p, 0.1 * d), 0.1 * d);","z.p = this.enrich(z.p, Math.max(1.5, 0.25 * d)); z.p = this.outfitting(this.leavings(z.p, 0.1 * d), 0.1 * d);")])
print('ok')
