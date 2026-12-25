# p36r: two jobs for the first moment of a plan: material that lies there to the end takes the place of material that is gathered (leavings), and tools for the longest steps (outfitting)
import sys
d = sys.argv[1]; s = open(f'{d}/search.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
new = r"""  /* What lies there to the end can be the material for another recipe of the same skill: whoever has trained Woodcutting to 99 has Yew Logs for Firemaking and needs no Oak cut for it. For every longer step that is there for experience: its time and what its
     material took to gather (less what the experience of that gathering is worth), against the recipes whose material nobody asks for any more. The gathering before it gets as much smaller */
  leavings(p, secs = 3, stat = this.leavings_ = { from: p.T, tried: 0, ok: 0, hoped: 0 }, only = null) {
    const end = Date.now() + 1000 * secs, least = Math.max(600, 1e-3 * p.T), known = new Map(), G = this.goal.xp.map(z => z[0]); let low = new Map(), of = null; const spare = (p, i, k) => { if (of !== p) { of = p; low.clear() } let A = low.get(i); if (!A) { const N = p.genes.length; A = new Float64Array(N + 1); let g = 0; for (const [j, q] of this.goal.items) if (j === i) g = q; for (let n = N, m = Infinity; n >= 0; n--) A[n] = m = Math.min(m, p.snap[n][1].items[i] - g); low.set(i, A) } return A[k + 1] }
    const memo = new Map(); let at = null; const net = (p, i, n) => {      // seconds that a piece of i took in p, with what it was made of and less what the experience on the way is worth. 0: no step is there for it
      if (at !== p) { at = p; memo.clear(); this.costof(p, i) } let c = memo.get(i); if (c !== undefined) return c; memo.set(i, 0); const by = p.cost_.by.get(i); if (!by) return 0; let t = 0, m = 0
      for (const j of by) { const a = p.snap[j][1], b = p.snap[j + 1][1]; m += b.items[i] - a.items[i]; t += p.snap[j + 1][0] - p.snap[j][0]; for (const y of G) if (b.xp[y] > a.xp[y]) t -= (b.xp[y] - a.xp[y]) * this.xprice(p, j, y); if (n < 4) for (const h of p.uses[j] || []) if (h !== i && a.items[h] - b.items[h] > 1e-6) t += (a.items[h] - b.items[h]) * net(p, h, n + 1) }
      memo.set(i, c = m > 0 ? Math.max(0, t / m) : 0); return c }
    const look = (p, k) => {
      const x = p.genes[k]; let o = known.get(x); if (o !== undefined) return o; known.set(x, null); const A = p.snap[k][1], B = p.snap[k + 1][1], D = p.snap[k + 1][0] - p.snap[k][0]; if (x.k !== 'do' || !(D > least) || x.a === 'AGI' || !this.T.tiers[x.a] || x.f >= 0) return null
      const [w, s] = this.aim(x.u); if (w !== 'xp') return null; const st = this.copy(A); st.cm = undefined; st.ok = 0; this.sync(st); const a = this.tier(st, x.a); if (!a || a.kind === 'combat' || a.kind === 'course' || a.skill !== s) return null; const dx = B.xp[s] - A.xp[s]; if (!(dx > 1)) return null
      const r0 = this.rec(st, a, x.c || 0, this.gearFor(st, a, x.c || 0, x.u)), own = []; let cost = D; for (const n of r0.neg) { if (n === r0.fd) continue; const i = r0.it[n], q = A.items[i] - B.items[i]; if (!(q > 0)) continue; const c = net(p, i, 0); if (!(c > 0)) continue; own.push([i, q]); cost += q * c } if (!own.length) return null; let most = 1; for (let n = 0; n < r0.n; n++) if (r0.iq[n] > 0) { const i = r0.it[n], h = B.items[i] - A.items[i]; if (h > 1e-6) most = Math.min(most, Math.max(0, spare(p, i, k)) / h) } if (most < 0.05) return null      // (what later steps use of the things it makes has to be made all the same)
      const l = [], seen = new Set(); for (const z of this.src_.xp.get(s) || []) {
        const b = z[0], c = z[3] || 0, id = b.key + '|' + c; if (b.kind === 'combat' || b.kind === 'course' || !(b.inp && b.inp.length) || b.key === a.key || seen.has(id)) continue; seen.add(id); if (!z[2].every(q => this.has(st, q))) continue
        const r = this.rec(st, b, c, this.gearFor(st, b, c, x.u)), v = this.xpr(b, r, s); if (!(v > 0)) continue; let t = most * dx / v, paid = 0; const uses = []; for (const n of r.neg) { if (n === r.fd) continue; const i = r.it[n], q = -r.iq[n], h = Math.max(0, B.items[i] - A.items[i]), S = spare(p, i, k) - h; if (S > 0.05 * q * dx / v) { t = Math.min(t, 0.97 * S / q); uses.push([i, q, h]) } else paid += q * this.each_(i) }
        if (!uses.length) continue; const f = v * t / dx, hope = f * cost - t * (1 + paid); if (f > 0.03 && hope > 120) l.push([hope, b, c, uses.map(([i, q, h]) => [i, q * t, h]), t, f])
      } if (!l.length) return null; l.sort((x, y) => y[0] - x[0]); o = { s, dx, x0: A.xp[s], own, l: l.slice(0, 12) }; known.set(x, o); return o
    }
    const plan = (p, may) => {
      if (this.pr_?.p !== p) this.costs(p, 0); const N = p.genes.length, left = new Map(), room = (i, k) => { let A = left.get(i); if (!A) { A = new Float64Array(N + 1); for (let n = 0; n <= N; n++) A[n] = p.snap[n][1].items[i]; left.set(i, A) } let q = Infinity; for (let n = k + 1; n <= N; n++) if (A[n] < q) q = A[n]; return Math.max(0, q) }
      const L = []; p.genes.forEach((x, k) => { if (may && !may.has(x)) return; const o = look(p, k); if (o) for (const z of o.l) L.push([z[0] * (may ? 0.5 + this.rng.next() : 1), k, z, o]) }); L.sort((a, b) => b[0] - a[0]); const m = new Map(), old = new Map(), took = new Map(), cut = new Map(); let hope = 0
      for (const [, k, [gain, b, c, uses, t, f], o] of L) {
        const x = p.genes[k]; if (m.has(x)) continue; let g = 1; for (const [i, q, h] of uses) g = Math.min(g, 0.97 * (room(i, k) - h) / q); const F = f * g; if (!(g > 0.1) || !(gain * g > 120)) continue; hope += gain * g
        for (const [i, q] of uses) { room(i, N); const A = left.get(i); for (let n = k + 1; n <= N; n++) A[n] -= g * q; if (!took.has(i)) took.set(i, []); took.get(i).push([k, g * q]) }
        const y = { k: 'do', a: b.key, c, p: 1, u: x.u[0] === 'xp' ? ['xp', o.s, F > 0.97 ? x.u[2] : o.x0 + F * o.dx] : ['sec', 0, Math.max(1, t * g), 'xp', o.s] }; m.set(x, F > 0.97 ? [y] : [y, x.u[0] === 'sec' ? { ...x, u: [...x.u.slice(0, 2), Math.max(1, x.u[2] * (1 - F)), ...x.u.slice(3)] } : x])
        for (const [i, q] of o.own) { let w = 0.98 * Math.min(1, F) * q; for (let j = k - 1; j >= 0 && w > 1e-6; j--) { const z = p.genes[j]; if (z.k !== 'do' || z.u[0] !== 'have' || z.u[1] !== i) continue; const e = Math.min(w, p.snap[j + 1][1].items[i] - p.snap[j][1].items[i] - (cut.get(z) || 0)); if (e > 0) { cut.set(z, (cut.get(z) || 0) + e); w -= e } } }
      }
      if (!m.size) return null; const less = new Map(); for (let j = 0; j < N; j++) { const z = p.genes[j]; if (z.k !== 'do' || z.u[0] !== 'have') continue; const i = z.u[1], e = cut.get(z) || 0; if (!e && !less.get(i)) continue; const s = (less.get(i) || 0) + e; less.set(i, s); if (e >= 0.98 * (p.snap[j + 1][1].items[i] - p.snap[j][1].items[i])) m.set(z, []); else old.set(z, { ...z, u: ['have', i, Math.max(1e-3, z.u[2] - s)] }) }
      return { m, hope, old, took }
    }
    return this.tryout(p, end, stat, only, plan)
  }
  /* Tools and bonuses for the longest steps, right after a plan was put together: a part that the repair has added knows nothing of them */
  outfitting(p, secs = 2, most = 5) {
    const end = Date.now() + 1000 * secs, vain = new Map(); for (let n = 0; n < 16 && Date.now() < end; n++) {
      let j = -1, d = 0.03 * p.T; p.genes.forEach((x, k) => { if (x.k !== 'do' || vain.get(x) > 1 || x.a !== 'AGI' && this.act(x.a).kind === 'combat') return; const z = (p.snap[k + 1][0] - p.snap[k][0]) / (1 + (vain.get(x) || 0)); if (z > d) { d = z; j = k } }); if (j < 0) break; const x = p.genes[j]; vain.set(x, (vain.get(x) || 0) + 1)
      const w = this.invest(p, j, most); if (!w) continue; const q = this.clone(p); q.genes.splice(j, 0, ...w); if (this.repair(q, p.T - 1, j, 40)) p = q } return p
  }
"""
rep("  /* Potions, tablets and consumables that lie there to the end: for the training steps that could use them, all at once.", new + "  /* Potions, tablets and consumables that lie there to the end: for the training steps that could use them, all at once.")
open(f'{d}/search.js', 'w').write(s); print('ok')
