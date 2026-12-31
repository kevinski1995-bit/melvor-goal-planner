#!/usr/bin/env python3
"""p83i.py <js folder>: (on js83h) seeds count from the moment they are there. Until now the plots were taken to have grown, since the first two seeds of a herb, as much as the seeds in stock at the end allow: nine seeds at the start and 180 fetched in hour 150 gave
the harvests of 150 hours. Now every herb has a list of times and amounts (sprout), and a harvest (reap) only uses what was there when it was planted"""
import sys
D=sys.argv[1].rstrip('/')+'/'
def r(f,a,b,n=1):
    s=open(D+f).read(); assert s.count(a)==n,(f,a[:70],s.count(a)); open(D+f,'w').write(s.replace(a,b))
r('core.js',"start: { f, n: l.map(() => 0), s: l.map(() => -1), d, o: null }","start: { f, n: l.map(() => 0), s: l.map(() => []), d, o: null }")
s=open(D+'core.js').read()
a=s.index("  /* herb i up to `need` pieces from the plots, as far as they could be ripe at time t"); b=s.index("  /* seeds that the goal asks for are not planted")
new=r'''  /* herb i up to `need` pieces from the plots, as far as they could be ripe at time t: with the plots as they were left by what was asked for before, and with the seeds that were there when they are planted. true: some came. st.fm: f = when each plot is empty again, n = harvests of each herb so far,
     s = since when there are how many of its seeds (see sprout), d = crops that stood there at the start, o = the list for whoever plants: [what came before, herb, pieces, harvests, first planted, ripe, asked for]. Nothing in it is ever written to */
  reap(st, i, need, t) {
    let m = st.fm; const h = st.items[i], z = this.farm.of.get(i); if (!m || !(need > h + 1e-9)) return false; if (m.d.length) {
      const d = []; let q = 0, l = z ? m.s[z.j] : null; for (const y of m.d) if (y[1] !== i || y[0] > t) d.push(y); else { q += y[2]; if (z && y[3] > 0) { l = this.regained(z, l, y[0], y[3], st.items[z.seed] - this.saved(z)); st.items[z.seed] += y[3] } }
      if (q > 0) { st.items[i] += q; const s = m.s.slice(); if (z) s[z.j] = l; m = st.fm = { ...m, d, s } } }
    const want = need - st.items[i], L = z ? m.s[z.j] : []; if (!L.length || !(want > 1e-9) || !m.f.length) return st.items[i] > h + 1e-9
    const n0 = m.n[z.j], a = st.items[z.seed] - this.saved(z), x = m.f.slice(); this.tended(z, n0 + 1); const s = z.S[n0], b0 = z.B[n0]; let k = 0, K = 0, full = false, lo = Infinity, hi = 0      // k: harvests planted, K: so many can be with the seeds until then
    for (let e = 0; e < L.length && !(full && k >= K); e += 2) {
      const from = Math.max(L[e], z.from), to = e + 2 < L.length ? Math.max(from, L[e + 2]) : Infinity, q = Math.min(L[e + 1], a); if (from + s > t + 1e-6) break; if (to <= from) continue
      while (!full && K < 5000) { if (z.S.length < n0 + K + 1) this.tended(z, n0 + K + 64); if (z.Y[n0 + K] - z.Y[n0] >= want) full = true; else if (q - z.B[n0 + K] + b0 < z.per - 1e-6) break; else K++ } const room = K - k, few = Math.floor((q - z.B[n0 + k] + b0) / z.per + 1e-6); if (room < 1 || few < 1) continue
      x.sort((p, q) => p - q); const g = 1 - (z.B[n0 + k + 1] - z.B[n0 + k]) / z.per, G = x.map((f, n) => n < few ? Math.max(f, from) : g > 1.02 ? Math.max(f, from) + s * Math.ceil(Math.log((n + 1) / few) / Math.log(g)) : 1e15), c = G.map(f => f > 9e14 ? 0 : Math.max(0, Math.min(to < Infinity ? Math.ceil((to - f) / s - 1e-9) : 1e9, Math.floor((t - f) / s + 1e-9)))); let sum = 0; for (const n of c) sum += n; if (!sum) continue
      if (sum > room) {      // only the first ones
        const at = T => { let v = 0; for (let n = 0; n < c.length; n++) if (c[n]) v += Math.max(0, Math.min(c[n], Math.floor((T - G[n]) / s + 1e-9))); return v }; let p = from, T1 = t; for (let n = 0; n < 34; n++) { const y = (p + T1) / 2; if (at(y) >= room) T1 = y; else p = y } sum = 0; for (let n = 0; n < c.length; n++) if (c[n]) sum += c[n] = Math.max(0, Math.min(c[n], Math.floor((T1 - G[n]) / s + 1e-9)))
        for (const n of G.map((f, n) => n).sort((p, q) => G[q] + c[q] * s - G[p] - c[p] * s)) if (sum > room && c[n]) { c[n]--; sum-- } }
      for (let n = 0; n < c.length; n++) if (c[n]) { lo = Math.min(lo, G[n]); x[n] = G[n] + c[n] * s; hi = Math.max(hi, x[n]) } k += sum
    } if (!k) return st.items[i] > h + 1e-9
    const got = z.Y[n0 + k] - z.Y[n0], used = z.B[n0 + k] - b0, n1 = m.n.slice(), s1 = m.s.slice(); n1[z.j] += k; st.items[i] += got; st.items[z.seed] = Math.max(0, st.items[z.seed] - used)
    if (used < 0) s1[z.j] = this.regained(z, L, hi, -used, a); else { const o = s1[z.j] = []; for (let e = 0; e < L.length; e += 2) { const q = Math.min(L[e + 1], a) - used; if (q >= z.per - 1e-9 && !(o.length && q <= o[o.length - 1])) o.push(L[e], q) } }
    st.fm = { f: x.sort((p, q) => p - q), n: n1, s: s1, d: m.d, o: [m.o, i, got, k, lo, hi, t] }; if (this.usl) this.note(i); return true
  }
  /* b more seeds of the herb z from the time t on, in its list l (see sprout). q: how many there are, if the list is empty */
  regained(z, l, t, b, q) {
    let o = [], w = l.length ? 0 : q, on = false; for (let e = 0; e <= l.length; e += 2) { const end = e === l.length; if (!on && (end || l[e] >= t)) { on = true; if ((end || l[e] > t) && w + b >= z.per - 1e-9) o.push(t, w + b) } if (!end) { w = l[e + 1]; o.push(l[e], on ? w + b : w) } }
    if (o.length > 100) { const y = [o[0], o[1]]; for (let e = 2; e < o.length; e += 2) if (e === o.length - 2 || o[e + 1] >= 1.2 * y[y.length - 1]) y.push(o[e], o[e + 1]); o = y } return o
  }
'''
s=s[:a]+new+s[b:]; open(D+'core.js','w').write(s)
r('core.js',"""  /* since when there are seeds of each herb */
  sprout(st, t) { const m = st.fm; let s = null; for (const z of this.farm.of.values()) if (m.s[z.j] < 0 && st.items[z.seed] - this.saved(z) >= z.per - 1e-9) (s ||= m.s.slice())[z.j] = t; if (s) st.fm = { ...m, s } }
""","""  /* since when there are how many seeds of each herb: [time, seeds, time, seeds, ..], both rising. The last pair is what there is now; of those before only the ones that made a difference (a fifth more). What a step brings comes bit by bit while it runs (s0, t0: before it) */
  sprout(st, t, s0, t0) {
    const m = st.fm; let s = null; for (const z of this.farm.of.values()) {
      const a = st.items[z.seed] - this.saved(z), l = m.s[z.j], n = l.length, q = n ? l[n - 1] : 0; if (!(a >= z.per - 1e-9 && a > q + 1e-6)) continue; const o = n > 2 && q < 1.2 * l[n - 3] + 0.5 ? l.slice(0, n - 2) : l.slice()
      if (s0 && t - t0 > 600) { const b = Math.max(q, s0.items[z.seed] - this.saved(z)); if (a - b > 1) for (const f of [0.125, 0.25, 0.5]) { const x = b + f * (a - b); if (x >= z.per && x > (o.length ? 1.2 * o[o.length - 1] : 0)) o.push(t0 + f * (t - t0), x) } }
      o.push(t, a); (s ||= m.s.slice())[z.j] = o
    } if (s) st.fm = { ...m, s }
  }
""")
r('planner.js',"this.sprout(st, st.hr) }","this.sprout(st, st.hr, s0, t + this.past) }")
