# p84o: Denkfehler 49 (31.12.): one Poraxx Seed less than planned (all70 cut after 1.2 h) and the plots never keep themselves up: the repair stole the herbs for 30 h at the Merchant and bought a set of equipment for 10M GP to have room for what comes with them. Seventeen seeds more
# from Bob the Farmer take 1.6 h: 269.5 -> 226.1 h (the plan: 224.7). reseed(p, raw): the same steps again (raw: as they were before the repair) with the seeds asked for early (gene sow, only while this is tried)
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('search.js')
a = "  /* a step without its potion: [step, item of the potion or -1] */\n"
assert s.count(a) == 1
new = r"""  /* Herbs that were stolen for hours because the seeds do not do until the plots keep themselves up: from about the fortieth crop of a kind on these bring back what they take, and one seed less than planned is enough to never get there. A few more seeds, asked for early, cost minutes.
     raw: gives the steps as they were before the repair that has put the stealing in, with what it bought for it (without: the steps of p, less the stealing) */
  reseed(p, raw = null, secs = 3) {
    const F = this.farm; if (F === null || !(p.snap.length > p.genes.length)) return p; const S = p.snap, g = p.genes, N = g.length, E = S[N][1], end = Date.now() + 1000 * secs, miss = new Map(); if (!E.fm) return p
    g.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'have' || !F.of.has(x.u[1])) return; const i = x.u[1], o = miss.get(i) || { t: 0, q: 0, k, l: [] }; o.t += S[k + 1][0] - S[k][0]; o.q += S[k + 1][1].items[i] - S[k][1].items[i]; o.l.push(x); miss.set(i, o) })
    const L = [], at = [0, 0.02, 0.05, 0.1, 0.17, 0.25, 0.35, 0.5].map(x => { let k = 0; while (k < N && S[k][0] < x * p.T) k++; return k }).filter((k, n, l) => l.indexOf(k) === n), c = new Map()
    for (const [i, o] of miss) {
      if (!(o.t > 900)) continue; const f = F.of.get(i), n0 = (S[0][1].fm || F.start).n[f.j], n1 = E.fm.n[f.j]; if (f.Y.length <= n1 + 1) this.tended(f, n1 + 32); const need = f.Y[n1] - f.Y[n0] + o.q, n = Math.ceil(this.seedling(f, S[0][1], Math.min(need, 40000)) + this.saved(f)), top = S.reduce((m, z) => Math.max(m, z[1].items[f.seed]), 0); if (top >= n) continue
      let grow = 0; for (let j = n0, y = f.Y[n0]; j < n0 + 5000; j++) { if (f.S.length <= j + 1) this.tended(f, j + 64); grow += f.S[j]; if (!(f.Y[j + 1] - y < need)) break } grow /= F.start.f.length; let b = null
      for (const k of at) { if (k > o.k) break; if (!c.has(k)) { this.glance(p, k); c.set(k, new Map([...miss.keys()].map(i => [i, this.ci[F.of.get(i).seed]]))) } const x = (n - Math.min(n, S[k][1].items[f.seed])) * c.get(k).get(i), w = x + 0.03 * S[k][0] + Math.max(0, S[k][0] + x + 1.1 * grow - S[o.k][0]); if (!b || w < b[0]) b = [w, k] }
      if (b && b[0] < 1e7) L.push({ i, seed: f.seed, n, top, k: b[1], t: o.t, l: o.l }) }
    if (!L.length) return p; L.sort((a, b) => b.t - a.t); const sig = x => x.k + '|' + (x.a ?? '') + '|' + (x.c ?? '') + '|' + JSON.stringify(x.u ?? x.n ?? x.g ?? x.i ?? ''), due = this.due; let best = p
    const go = l => {      // l: [[herb of L, seeds], ..]
      const drop = new Set(l.flatMap(z => z[0].l)), y = raw ? raw() : g.filter(x => !drop.has(x)).map(x => ({ ...x })), h = y.map(sig), pos = new Map(); let r = 0; g.forEach((x, k) => { const s = sig(x); for (let j = r; j < Math.min(h.length, r + 60); j++) if (h[j] === s) { r = j + 1; break } pos.set(k, r) })
      for (const [z, n] of l.slice().sort((a, b) => b[0].k - a[0].k)) y.splice(z.k ? pos.get(z.k - 1) : 0, 0, { k: 'sow', i: z.seed, n }); const q = this.plan(y); if (!this.repair(q, best.T - 60, 0, 900)) return false; const z = this.plan(q.genes.filter(x => x.k !== 'sow')); if (!this.repair(z, Infinity, 0, 60) || !(this.score(z) < this.score(best) - 60)) return false; best = z; return true
    }
    this.due = Math.min(due || Infinity, end); try {
      const ok = go(L.map(z => [z, z.n])); if (!ok && L.length > 1) for (const z of L) if (Date.now() < end) go([[z, z.n]])
      if (best !== p && L.length === 1 && Date.now() < end) go([[L[0], Math.ceil(L[0].top + 0.35 * (L[0].n - L[0].top))]])      // (as few as will do, with some to spare)
    } finally { this.due = due } return best
  }
"""
s = s.replace(a, new + a); wr('search.js', s)
