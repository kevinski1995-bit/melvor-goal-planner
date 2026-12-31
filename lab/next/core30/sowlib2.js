'use strict'
/* the move `sow`, second version: the best mixture of potions for what the plots can grow. log: function for messages */
module.exports = (P, log = () => {}) => {
  P.blend_ = function (p, B, top, span) {      // potions for the experience from herbs of the plots: the cheapest mixtures of one or two, [seconds, [potion, experience], ..]
    const F = this.farm, H = this.brewer, S = p.snap, N = p.genes.length, E = S[N][1], herb = a => { const z = (a.inp || []).find(z => this.leaf[z[0]]); return z ? z[0] : -1 }, by = new Map(); this.glance(p, N - 1)
    for (const z of this.src(E, 'xp', H) || []) {
      const a = z[0], i = herb(a), f = i >= 0 && F.of.get(i), b = by.get(a.name); if (!f || b && b.z[1] <= z[1]) continue; const r = this.at(this.ctx(E, a, z[3] || 0, []), E); let c = 1; for (const n of r.neg) if (r.it[n] !== i) c += -r.iq[n] * Math.min(1e9, this.mat[r.it[n]] ? this.mat[r.it[n]] * this.cg : this.ci[r.it[n]])
      by.set(a.name, { z, i, f, c: c / r.xp, x: r.xp / -this.item(r, i), need: (a.reqs.find(q => q[0] === 0 && q[1] === H) || [0, 0, 0])[2] })
    }
    const all = [...by.values()].filter(v => v.c < 1), L = all.filter(v => !all.some(w => w !== v && w.i === v.i && w.x >= v.x && w.c <= v.c && w.need <= v.need && (w.x > v.x || w.c < v.c))), n0 = F.start.n, room = F.start.f.reduce((t, f) => t + Math.max(0, span - f), 0), C = new Map()
    for (const v of L) if (!C.has(v.i)) { const c = [0], o = n0[v.f.j]; let n = o; while (c[c.length - 1] < room && c.length < 6000) { if (v.f.S.length <= n + 1) this.tended(v.f, n + 128); c.push(c[c.length - 1] + v.f.S[n++]) } C.set(v.i, c) }
    const grown = (v, t) => { const c = C.get(v.i); let lo = 0, hi = c.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (c[m] <= t) lo = m; else hi = m - 1 } const o = n0[v.f.j]; return v.f.Y[o + lo] - v.f.Y[o] }
    /* what is missing comes from the thief who has all herbs */
    let dm = 1e9; const best = new Map(); for (const v of L) if (!(best.get(v.i) >= v.x)) best.set(v.i, v.x); for (const a of this.T.acts) { if (a.kind !== 'thieving' || ![...a.key ? this.mains(a.key) : []].some(i => this.leaf[i]) || !a.reqs.every(q => q[0] === 2 || this.has(E, q))) continue; const r = this.at(this.ctx(E, a, 0, []), E); let x = 0; for (let n = 0; n < r.n; n++) if (r.iq[n] > 0 && best.has(r.it[n])) x += r.iq[n] * best.get(r.it[n]); if (x > 0) dm = Math.min(dm, 1 / x + 0.03) }
    const seed = (v, q) => { const n = q > 0 ? this.seedling(v.f, S[0][1], Math.min(q, 40000)) - S[0][1].items[v.f.seed] : 0; return n > 0 ? n * Math.min(1e6, this.ci[v.f.seed]) : 0 }, R = []; const base = S[0][1].xp[H]
    for (const v of L) for (const w of L) {
      if (w.need < v.need || w.need === v.need && L.indexOf(w) < L.indexOf(v)) continue; const from = Math.max(base, v.need), X = top - from; if (!(X > 0)) continue; let b = null
      for (let s = 0; s <= 16; s++) {
        const h1 = v.i === w.i ? grown(v, room) * s / 16 : grown(v, room * s / 16), h2 = v === w ? 0 : v.i === w.i ? grown(v, room) - h1 : grown(w, room * (1 - s / 16)); let a = h1 * v.x, c = h2 * w.x; if (v === w && s < 16) continue
        const low = v === w ? 0 : Math.min(X, w.need - from); let miss = Math.max(0, X - a - c); let e = Math.max(0, a + c - X); if (v.c > w.c) { const y = Math.min(e, Math.max(0, a - low)); a -= y; e -= y; c -= Math.min(c, e) } else { const y = Math.min(e, c); c -= y; e -= y; a -= Math.min(a, e) }
        if (a < low) miss += low - a; const t = a * v.c + c * w.c + miss * dm + seed(v, a / v.x) + (v.i === w.i ? 0 : seed(w, c / w.x)); if (!b || t < b[0]) b = [t, [v, a], [w, c], miss]
      } if (b) R.push(b)
    }
    return { R: R.sort((a, b) => a[0] - b[0]), L, room, grown, dm }
  }
  P.sow = function (p, secs = 4) {
    const F = this.farm, H = this.brewer; if (F === null || !F.start.f.length || !(p.snap.length > p.genes.length)) return p
    const g = p.genes, S = p.snap, end = Date.now() + 1000 * secs, dur = k => S[k + 1][0] - S[k][0], herb = a => { const z = (a.inp || []).find(z => this.leaf[z[0]]); return z ? z[0] : -1 }, top = this.gXp[H] || 0, no = this.sows_ ||= new Map(), nm = i => this.T.items[i].replace(/.*:|_Herb|_Seed/g, '')
    const B = [], M = new Set(), used = new Map(), other = new Map(); let fetch = 0, brew = 0; g.forEach((x, k) => {
      if (x.k !== 'do' || x.a === 'AGI' || x.h === 1) return; const a = this.act(x.a), i = herb(a), u = x.u
      if (a.skill === H && i >= 0) { const q = (S[k + 1][1].xp[H] - S[k][1].xp[H]) / a.xp * a.inp.find(z => z[0] === i)[1], m = u[0] === 'have' || this.earns(u) || dur(k) < 60 ? other : used; m.set(i, (m.get(i) || 0) + q); if (m === used) { B.push(x); brew += dur(k) } return }
      if (u[0] === 'have' && this.leaf[u[1]] || u[0] === 'sec' && u[1] === 0 && (u[3] === 'have' ? this.leaf[u[4]] : u.length === 3 && a.kind === 'thieving' && [...this.mains(x.a)].some(i => this.leaf[i]))) { M.add(x); fetch += dur(k) }
    }); if (!(brew > 1800)) return p
    const span = p.T - (fetch < 0.9 * p.T ? fetch : 0), t0 = Date.now(), Z = top > 0 && !this.mg.length ? this.blend_(p, B, top, span) : null, tails = [['same', B, used]]
    log('sow: brewing', (brew / 3600).toFixed(1), 'h, fetching', (fetch / 3600).toFixed(1), 'of', (p.T / 3600).toFixed(1), 'used', [...used].map(([i, q]) => nm(i) + ' ' + q.toFixed(0)).join(' '), '| other', [...other].map(([i, q]) => nm(i) + ' ' + q.toFixed(0)).join(' '), 'steps', B.length, M.size)
    if (Z) { log('  thief', (Z.dm).toFixed(4), 's/xp, room', (Z.room / 3600).toFixed(0), 'plot hours,', Date.now() - t0, 'ms'); for (const v of Z.L) log('   ', v.z[0].name, nm(v.i), 'xp/herb', v.x.toFixed(1), 's/xp', v.c.toFixed(4), 'need', v.need, 'grown', Z.grown(v, Z.room).toFixed(0), '=', (Z.grown(v, Z.room) * v.x / 1e6).toFixed(2), 'M xp')
      const names = new Set(); let n = 0; for (const b of Z.R) { const [t, [v, a], [w, c], miss] = b, id = [v, w].filter((x, n) => n ? c > 0 : a > 0).map(x => x.z[0].name).join('+'); if (!id || names.has(id)) continue; names.add(id); if (n++ < 12) log('   mix', (t / 3600).toFixed(1), 'h', id, (a / 1e6).toFixed(2), (c / 1e6).toFixed(2), 'missing', (miss / 1e6).toFixed(2)); if (n > 3) continue
        const l = [], m = new Map(), from = v.need, fst = a > 0 ? v : w; for (const x of B) { const k = g.indexOf(x); if (S[k][1].xp[H] >= fst.need) break; l.push(S[k + 1][1].xp[H] > fst.need ? { ...x, u: ['xp', H, fst.need], e: undefined } : x); const i = herb(this.act(x.a)); m.set(i, used.get(i) || 0) }
        const X0 = Math.max(S[0][1].xp[H], fst.need); if (a > 0 && c > 0 && w !== v) { l.push(this.do(v.z, ['xp', H, Math.min(top, Math.max(w.need, X0 + a + miss * a / (a + c)))])); l.push(this.do(w.z, ['xp', H, top])) } else l.push(this.do(fst.z, ['xp', H, top])); if (a > 0) m.set(v.i, (m.get(v.i) || 0) + a / v.x); if (c > 0) m.set(w.i, (m.get(w.i) || 0) + c / w.x); tails.splice(n === 1 ? 0 : tails.length, 0, [id, l, m]) } }
    const seeds = m => { const l = [], a = new Map(m); for (const [i, q] of other) a.set(i, (a.get(i) || 0) + q); for (const [i, q] of a) { const f = F.of.get(i); if (!f || !(q > 200)) continue; const n = Math.ceil(this.seedling(f, S[0][1], Math.min(q, 40000)) + this.saved(f)); if (n > S[0][1].items[f.seed]) l.push({ k: 'sow', i: f.seed, n }) } return l }
    const rest = g.filter(x => !B.includes(x)), bare = rest.filter(x => !M.has(x)); let best = p
    for (const keep of [false, true]) for (const [name, l, m] of tails) {
      const id = name + (keep ? ' keep' : ''), t = Date.now(); if (keep && (!M.size || best !== p)) continue; if (t > end - 500) break; if (Math.abs(no.get(id) / p.T - 1) < 0.03) continue; no.set(id, p.T); const s = seeds(m), q = this.clone(p), bold = this.bold, due = this.due; q.genes = [...s, ...keep ? rest : bare, ...l]
      this.bold = true; this.due = Math.min(due || Infinity, t + Math.max(2500, 0.6 * (end - t))); let ok = false; try { ok = this.repair(q, 1.4 * p.T, 0, 900) } finally { this.bold = bold; this.due = due }
      if (!ok) { log('  ', id, s.map(z => nm(z.i) + ' ' + z.n).join(','), 'no:', JSON.stringify(q.why || this.why).slice(0, 120), ((Date.now() - t) / 1000).toFixed(1), 's'); continue } const T0 = q.T
      let z = q; if (z.genes.some(x => x.k === 'sow')) { z = this.plan(z.genes.filter(x => x.k !== 'sow')); if (!this.repair(z, Infinity, 0, 60)) continue } const t1 = Date.now(); z = this.excess(z, 0.6); z = this.forgo(z, 1.2, () => {}).p; if (this.score(z) < this.score(best) - 1e-6) best = z
      log('  ', id, s.map(z => nm(z.i) + ' ' + z.n).join(','), (T0 / 3600).toFixed(1), '->', (z.T / 3600).toFixed(1), 'h', z.genes.length, 'genes', ((t1 - t) / 1000).toFixed(1), '+', ((Date.now() - t1) / 1000).toFixed(1), 's')
    } return best
  }
}
