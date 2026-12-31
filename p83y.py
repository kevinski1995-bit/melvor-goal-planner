# p83y: potions that lie in the bank go to the steps that gain the most by them as soon as there is a plan (quaff)
import sys
D=sys.argv[1]; p=D+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""  /* Potions the plan does without although many steps gain by them.""","""  /* Potions that lie in the bank and that nothing takes in the rest of the plan: for each kind and tier from every block on how many there are to spare (null: none). Their levels do not matter, who has a potion can drink it */
  spare_(p) {
    const W = p.snap, N = p.genes.length, pots = this.pots_ ||= (() => { const l = new Set(); for (const a of this.T.acts) if (a.combos && a.kind !== 'combat') for (const c of a.combos) if (c.pot) l.add(c.pot[0]); return [...l] })(), out = new Map()
    for (const i of pots) { if (!(W[N][1].items[i] - this.gItem[i] >= 1)) continue; const l = new Float64Array(N + 1); let m = Infinity; for (let k = N; k >= 0; k--) l[k] = m = Math.min(m, W[k][1].items[i] - this.gItem[i]); if (l[N] >= 1) out.set(i, l) } return out.size ? out : null
  }
  /* They go to the steps where one piece saves the most time, which carry them only as long as they last (e). GP steps leave them alone (they may only use up what they bring themselves). With all of them first, then one kind after the other, then step by step.
     A search for a single goal found that by chance within seconds, one for several goals after minutes or not at all: 60 Gentle Hands Potions IV with Attack 60, Thieving 75 and Mining 60 */
  quaff(p, tries = 6) {
    const D = this.spare_(p); if (!D) return p; const W = p.snap, g = p.genes, N = g.length, NOG = [], L = [], like = a => { const M = this.alike_ ||= new Map(); let o = M.get(a); if (!o) M.set(a, o = a.combos.map(y => JSON.stringify([y.tabs, y.gl, y.cons]))); return o }; this.goods(p)
    for (let k = 0; k < N; k++) {
      const x = g[k], d = W[k + 1][0] - W[k][0]; if (x.k !== 'do' || x.a === 'AGI' || x.u[0] === 'marks' || !(d > 60) || this.apart(x)) continue; const s = W[k][1], a = this.tier(s, x.a); if (a.kind === 'combat' || !a.combos || a.combos.length < 2 || a.turns) continue
      const c0 = x.c || 0, o = a.combos[c0], id = like(a), u = this.aim(x.u); if (!o) continue; let gear = null, v0 = 0
      for (let c = 0; c < a.combos.length; c++) {
        const y = a.combos[c]; if (c === c0 || !y.pot || id[c] !== id[c0] || o.pot && o.pot[0] === y.pot[0]) continue; const l = D.get(y.pot[0]); if (!l || !(l[k] >= 1)) continue; if (!gear) { this.prices(s); gear = this.gearFor(s, a, c0, x.u) || NOG; const r = this.rec(s, a, c0, gear); v0 = r ? this.worth(a, r, u) : 0 } if (!(v0 > 0)) break
        const r = this.rec(s, a, c, gear), v = r ? this.worth(a, r, u) : 0; if (!(v > 1.003 * v0)) continue; let q = 0; for (const j of r.neg) if (r.it[j] === y.pot[0]) q -= r.iq[j]; if (!(q > 0)) continue; const n = q * d * v0 / v; L.push({ k, c, i: y.pot[0], n, w: d * (1 - v0 / v), f: v0 / v })
      }
    } if (!L.length) return p; L.sort((a, b) => b.w / b.n - a.w / a.n)
    const pick = l => { const left = new Map([...D].map(([i, v]) => [i, v.slice()])), P = new Map(); for (const z of l) { if (P.has(z.k)) continue; const v = left.get(z.i), h = Math.min(1, v[z.k] / z.n); if (!(h > 0.05)) continue; for (let k = 0; k <= N; k++) v[k] -= h * z.n; P.set(z.k, { ...z, h }) } return P }
    const go = P => { if (!P.size) return null; const q = this.clone(p), k0 = Math.min(...P.keys()); let w = 0; q.genes = g.map((x, k) => { const z = P.get(k); if (!z) return x; w += z.h * z.w; const y = { ...x, c: z.c, e: 1 }; if (x.u[0] === 'sec') y.u = [x.u[0], x.u[1], x.u[2] * (1 - z.h * (1 - z.f)), ...x.u.slice(3)]; return y }); return this.repair(q, p.T - 1, k0, 300, { kept: [], far: 3 }) && this.score(q) < this.score(p) - 1 ? q : null }
    const temp = this.temp, bold = this.bold, S = this.quaffs_ = { offers: L.length, ways: 0, was: p.T, now: p.T }; this.temp = 4; this.bold = true
    try {
      const all = pick(L); S.ways++; let b = go(all); const kinds = [...new Set(L.map(z => z.i))]; if (!b && kinds.length > 1) for (const i of kinds.slice(0, tries)) { S.ways++; const q = go(pick(L.filter(z => z.i === i))); if (q && (!b || this.score(q) < this.score(b))) b = q }
      if (!b && all.size > 1) for (const z of [...all.values()].sort((a, b) => b.h * b.w - a.h * a.w).slice(0, tries)) { S.ways++; const q = go(new Map([[z.k, z]])); if (q && (!b || this.score(q) < this.score(b))) b = q }
      if (b) S.now = b.T; return b || p
    } finally { this.temp = temp; this.bold = bold }
  }
  /* Potions the plan does without although many steps gain by them.""")
r("{ const w = Date.now(); p = this.till(p, 4, 3, tell); t0 += Date.now() - w } p = this.brush(p, each)","{ const w = Date.now(); p = this.quaff(this.till(p, 4, 3, tell)); t0 += Date.now() - w } p = this.brush(p, each)")
r("      if (S.sold !== best && left > 0.2 && (!S.calm","""      if (S.quaffed !== best && left > 0.2) { S.quaffed = best; if (this.spare_(best) && !(Math.abs(best.T / (S.drank || 0) - 1) < 0.01)) { S.drank = best.T; const p = this.quaff(best), s = this.score(p); if (s < was - 1e-6) { best = S.quaffed = p; S.vain.clear(); S.dry = 0 } note('quaff', was, this.score(best), t); if (Date.now() - t > 5 || s < was - 1e-6) continue } }      // potions of the bank that nobody uses
      if (S.sold !== best && left > 0.2 && (!S.calm""")
r("const J = { ...this.farm !== null ? { sow: [3, p =>","const J = { quaff: [2, p => this.quaff(p)], ...this.farm !== null ? { sow: [3, p =>")
r("out: new Map(), first: [...this.farm !== null ? ['sow'] : [],","out: new Map(), first: [...this.spare_(best) ? ['quaff'] : [], ...this.farm !== null ? ['sow'] : [],")
open(p,'w').write(s); print('ok')
