"""p83n (on js83m): Denkfehler 35: steps that bring the seeds everything later grows from, but end by something else, end when the seeds are there (`seeded`, called by `honest` and `avow`)"""
import sys
D=sys.argv[1].rstrip('/')+'/'; p=D+'search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r('''  /* the same plan, but every step names only the potion and the tablets that are there when it begins:''','''  /* Some steps bring the seeds that everything later grows from, but end by something else (a fight for Attack experience with 47 Poraxx Seeds by the way, and 743 crops from those). They end when the seeds are there: the plan plays the same, but with fewer drops than expected, or
     when that experience comes from somewhere else, the seeds are no longer missing for the rest of it */
  seeded(p) {
    const F = this.farm; if (F === null || !(p.snap.length > p.genes.length)) return p; const S = p.snap, g = p.genes, E = S[g.length][1], G = this.gXp, to = new Map(), known = this.seeded_ ||= new WeakMap(); if (!E.fm) return p
    g.forEach((x, k) => {
      if (x.k !== 'do' || x.a === 'AGI' || x.h === 1 || x.tl || Math.abs(known.get(x) / p.T - 1) < 0.03) return; const u = x.u, xp = u[0] === 'xp', blind = u[0] === 'sec' && !u[1] && (u.length < 4 || u[3] === 'xp'); if (!xp && !blind || xp && G[u[1]] > 0 && u[2] >= G[u[1]] - 1) return
      if (this.act(x.a).skill === this.brewer) return; const A = S[k][1], B = S[k + 1][1]; let b = null; for (const f of F.of.values()) { const n = B.items[f.seed], d = n - A.items[f.seed]; if (!(d > 2) || !(d > 0.2 * n)) continue; const c = E.fm.n[f.j] - B.fm.n[f.j], w = c * d / n; if (!(w > 5) || b && !(w > b[0])) continue; if (f.Y.length <= E.fm.n[f.j]) this.tended(f, E.fm.n[f.j]); const m = this.saved(f) + this.seedling(f, B, f.Y[E.fm.n[f.j]] - f.Y[B.fm.n[f.j]] - 1e-6); if (A.items[f.seed] < m - 1e-6 && n < 1.5 * m) b = [w, f.seed, n, d] }
      if (!b) return; known.set(x, p.T); this.glance(p, k); if (b[3] * Math.min(1e6, this.ci[b[1]]) > 0.5 * (S[k + 1][0] - S[k][0])) to.set(k, ['have', b[1], b[2]]) }); if (!to.size) return p      // (four seeds in six hours of Slayer are not what those are for)
    const slims = this.slims, given = this.given_, upto = this.upto; this.slims = false; this.given_ = true; let q = p; try { for (const [k, u] of to) { const r = this.clone(p); r.genes = g.map((x, j) => j === k ? { ...x, u } : x); this.upto = 0; try { this.simulate(r, k, Infinity) } catch (e) { if (!(e instanceof Short)) throw e } finally { this.upto = upto } const o = r.snap.length > k + 1 ? r.snap[k + 1][1].items[u[1]] - u[2] : 0; if (o > 0 && o < 0.3 * u[2]) to.set(k, ['have', u[1], u[2] - o]) } } finally { this.slims = slims; this.given_ = given }      // (such a step takes one kill more than it needs)
    this.slims = false; this.given_ = true; const go = L => { if (!L.length) return; const r = this.clone(q); r.genes = q.genes.map((x, k) => L.includes(k) ? { ...x, u: to.get(k) } : x); let ok = false; try { this.simulate(r, L[0], q.T + 60); ok = Math.abs(r.T - q.T) < 1 && r.genes.length === q.genes.length } catch (e) { if (!(e instanceof Short)) throw e } if (ok) q = r; else if (L.length > 1) { const h = L.length >> 1; go(L.slice(0, h)); go(L.slice(h)) } }
    try { go([...to.keys()]) } finally { this.slims = slims; this.given_ = given } return q
  }
  /* the same plan, but every step names only the potion and the tablets that are there when it begins:''')
r('''  honest(p) {
    if (!(p.snap.length > p.genes.length)) return p; const T = this.T,''','''  honest(p) {
    if (!(p.snap.length > p.genes.length)) return p; p = this.seeded(p); const T = this.T,''')
r('''  avow(p, least = 300, secs = 0.6) {
    if (!(p.snap.length > p.genes.length)) return p; const G''','''  avow(p, least = 300, secs = 0.6) {
    if (!(p.snap.length > p.genes.length)) return p; p = this.seeded(p); const G''')
open(p,'w').write(s); print('ok')

p=D+'core.js'; s=open(p).read(); a='this.asked_ = '; assert s.count(a)==1; s=s.replace(a,'this.seeded_ = this.asked_ = '); open(p,'w').write(s); print('ok core')
