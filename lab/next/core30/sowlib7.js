'use strict'
/* the move `sow`, third version: the mixture of potions for what the plots and the thief bring in the length that the plan ends up with */
module.exports = (P, log = () => {}) => {
  const herbOf = P.herbOf = function (a) { const z = (a.inp || []).find(z => this.leaf[z[0]]); return z ? z[0] : -1 }
  P.herbmix = function (p, rest, X0, top) {
    const F = this.farm, H = this.brewer, N = p.genes.length, S0 = p.snap[0][1], E = p.snap[N][1], by = new Map(), P_ = F.start.f; this.glance(p, N - 1)
    for (const z of this.src(E, 'xp', H) || []) {
      const a = z[0], i = this.herbOf(a), f = i >= 0 && F.of.get(i), b = by.get(a.name); if (!f || b && b.p <= z[1]) continue; const r = this.at(this.ctx(E, a, z[3] || 0, []), E); let c = 1; for (const n of r.neg) if (r.it[n] !== i) c += -r.iq[n] * Math.min(1e9, this.mat[r.it[n]] ? this.mat[r.it[n]] * this.cg : this.ci[r.it[n]])
      by.set(a.name, { z, p: z[1], i, f, c: c / r.xp, x: r.xp / -this.item(r, i), need: (a.reqs.find(q => q[0] === 0 && q[1] === H) || [0, 0, 0])[2] })
    }
    const all = [...by.values()].filter(v => v.c < 1), L = all.filter(v => !all.some(w => w !== v && w.i === v.i && w.x >= v.x && w.c <= v.c && w.need <= v.need && (w.x > v.x || w.c < v.c))); if (!L.length) return null
    /* who has herbs: what a second of it brings, all kinds together. worth: the seconds that a point of experience may cost */
    let worth = 1, best = new Map(), thief = null; for (const a of this.T.acts) {
      if (a.kind !== 'thieving' || !a.reqs.every(q => q[0] === 2 || this.has(E, q))) continue; const r = this.at(this.ctx(E, a, 0, []), E), l = []; for (let n = 0; n < r.n; n++) if (r.iq[n] > 0 && this.leaf[r.it[n]] && F.of.has(r.it[n])) l.push([r.it[n], r.iq[n]]); if (!l.length) continue
      let w = 1, b; for (let n = 0; n < 12; n++) { b = new Map(); let x = 0, y = 0; for (const [i, q] of l) { let o = null, s = 0; for (const v of L) if (v.i === i && v.x * (w - v.c) > s) { s = v.x * (w - v.c); o = v } if (o) { b.set(i, [o, q * o.x]); x += q * o.x; y += q * o.x * o.c } } if (!(x > 0)) { w = 1; break } w = (1 + y) / x } if (w < worth) { worth = w; thief = { a, x: [...b.values()].reduce((t, z) => t + z[1], 0), l: [...b.values()] } }
    }
    const n0 = F.start.n, C = new Map(), room = (T, from) => P_.reduce((t, f) => t + Math.max(0, T - Math.max(f, from)), 0), tab = (v, R) => { let c = C.get(v.i); if (!c) C.set(v.i, c = [0]); const o = n0[v.f.j]; while (c[c.length - 1] < R && c.length < 6000) { const n = o + c.length - 1; if (v.f.S.length <= n + 1) this.tended(v.f, n + 128); c.push(c[c.length - 1] + v.f.S[n]) } return c }
    const grown = (v, R) => { const c = tab(v, R), o = n0[v.f.j]; let lo = 0, hi = c.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (c[m] <= R) lo = m; else hi = m - 1 } return v.f.Y[o + lo] - v.f.Y[o] }
    const seed = (v, q) => { const n = q > 0 ? this.seedling(v.f, S0, Math.min(q, 40000)) - S0.items[v.f.seed] : 0; return n > 0 ? n * Math.min(1e6, this.ci[v.f.seed]) : 0 }, per = thief ? 1 / thief.x + thief.l.reduce((t, [v, x]) => t + x * v.c, 0) / thief.x : 1e9
    const solve = T => { const R = [], A = room(T, 0); for (const v of L) for (const w of L) {
      if (w.need < v.need || w.need === v.need && L.indexOf(w) < L.indexOf(v)) continue; const from = Math.max(X0, v.need), X = top - from; if (!(X > 0)) continue; const Rv = room(T, v.f.from), Rw = room(T, w.f.from), one = v === w, low = one ? 0 : Math.max(0, Math.min(X, w.need - from)); let b = null
      for (let s = one ? 16 : 0; s <= 16; s++) {
        const tv = Rv * s / 16, G = v.i === w.i ? grown(v, Rv) : 0, h1 = v.i === w.i ? G * s / 16 : grown(v, tv), h2 = one ? 0 : v.i === w.i ? G - h1 : grown(w, Math.min(Rw, A - tv)); let a = h1 * v.x, c = h2 * w.x, miss = Math.max(0, X - a - c), e = Math.max(0, a + c - X)
        if (v.c > w.c) { const y = Math.min(e, Math.max(0, a - low)); a -= y; e -= y; c -= Math.min(c, e) } else { const y = Math.min(e, c); c -= y; e -= y; a -= Math.min(a, e) } if (a < low) miss += low - a
        const t = a * v.c + c * w.c + miss * per + seed(v, a / v.x) + (v.i === w.i ? 0 : seed(w, c / w.x)); if (!b || t < b.t) b = { t, l: [[v, a], [w, c]].filter(z => z[1] > 0), miss }
      } if (b && b.l.length) R.push(b) } return R.sort((a, b) => a.t - b.t) }
    let T = p.T, R = []; for (let n = 0; n < 10; n++) { R = solve(T); if (!R.length) break; const t = rest + R[0].t; if (Math.abs(t / T - 1) < 0.01) break; T = 0.4 * T + 0.6 * t }
    return { R, L, T, thief, per, worth, room: room(T, 0), grown: v => grown(v, room(T, v.f.from)) }
  }
  P.aloft_ = function (l, xp, SM) {
    const G = this.goal, high = x => { const q = x.k === 'buy' ? this.T.boosts[x.g].reqs : x.k === 'item' ? this.shop.get(x.i)?.[3] : null; return !!q && q.some(z => z[0] === 0 && z[1] === SM && z[2] > xp) }, H = l.filter(high); if (!H.length) return l
    return [...l.filter(x => !H.includes(x)), ...H.filter(x => x.k === 'item' ? this.gItem[x.i] : (G.own || []).includes(x.g) || (G.buy || []).includes(x.g))]
  }
  P.sow = function (p, secs = 4) {
    const F = this.farm, H = this.brewer; if (F === null || !F.start.f.length || !(p.snap.length > p.genes.length)) return p
    const g = p.genes, S = p.snap, E = S[g.length][1], end = Date.now() + 1000 * secs, dur = k => S[k + 1][0] - S[k][0], top = this.gXp[H] || 0, no = this.sows_ ||= new Map(), nm = i => this.T.items[i].replace(/.*:|_Herb|_Seed/g, ''), pk = new Map()
    const picks = key => { let o = pk.get(key); if (o === undefined) { o = false; const a = this.act(key); if (a.kind === 'thieving') { const r = this.at(this.ctx(E, a, 0, []), E); for (let n = 0; n < r.n; n++) if (r.iq[n] > 0 && this.leaf[r.it[n]]) o = true } pk.set(key, o) } return o }
    const B = [], M = new Set(), used = new Map(), other = new Map(); let fetch = 0, brew = 0; g.forEach((x, k) => {
      if (x.k !== 'do' || x.a === 'AGI') return; const a = this.act(x.a), i = this.herbOf(a), u = x.u, cash = x.h === 1 || this.earns(u)
      if (cash) { if (a.skill === H && i >= 0 && dur(k) > 60 || u[0] === 'have' && this.leaf[u[1]]) { M.add(x); fetch += dur(k) } return }      // potions for GP, and what gathers herbs for them: money is made up for in the best way there is now
      if (a.skill === H && i >= 0) { const q = (S[k + 1][1].xp[H] - S[k][1].xp[H]) / a.xp * a.inp.find(z => z[0] === i)[1], m = u[0] === 'have' || this.earns(u) || dur(k) < 60 ? other : used; m.set(i, (m.get(i) || 0) + q); if (m === used) { B.push(x); brew += dur(k) } return }
      if (u[0] === 'have' && this.leaf[u[1]] || u[0] === 'sec' && u[1] === 0 && (u[3] === 'have' ? this.leaf[u[4]] : u.length === 3 && picks(x.a)) || u[0] === 'xp' && !(this.gXp[u[1]] > 0) && picks(x.a)) { M.add(x); fetch += dur(k) }
    }); if (!(brew > 1800)) return p
    const t0 = Date.now(), low0 = 0, rest0 = Math.max(0.02 * p.T, p.T - brew - fetch), low = Math.min(...B.map(x => S[g.indexOf(x)][1].xp[H])), Z = top > 0 && !this.mg.length ? this.herbmix(p, rest0, low, top) : null, tails = [['same', B, used]]
    log('sow: brewing', (brew / 3600).toFixed(1), 'h, fetching', (fetch / 3600).toFixed(1), 'of', (p.T / 3600).toFixed(1), 'used', [...used].map(([i, q]) => nm(i) + ' ' + q.toFixed(0)).join(' '), '| other', [...other].map(([i, q]) => nm(i) + ' ' + q.toFixed(0)).join(' '), 'steps', B.length, M.size)
    if (Z) { log('  thief', Z.thief && Z.thief.a.name, Z.per.toFixed(4), 's/xp:', Z.thief ? Z.thief.l.map(([v, x]) => v.z[0].name.replace('_Potion', '') + ' ' + (x * 3600).toFixed(0)).join(' ') : '', 'xp/h, length', (Z.T / 3600).toFixed(1), 'h, room', (Z.room / 3600).toFixed(0), 'plot hours,', Date.now() - t0, 'ms'); if (process.env.POTS) for (const v of Z.L) log('   ', v.z[0].name, nm(v.i), 'xp/herb', v.x.toFixed(1), 's/xp', v.c.toFixed(4), 'need', v.need, 'grown', Z.grown(v).toFixed(0), '=', (Z.grown(v) * v.x / 1e6).toFixed(2), 'M xp')
      const names = new Set(); let n = 0; for (const b of Z.R) {
        const id = b.l.map(x => x[0].z[0].name).join('+'); if (names.has(id)) continue; names.add(id); if (n++ < 8) log('   mix', (b.t / 3600).toFixed(1), 'h', b.l.map(([v, a]) => v.z[0].name + ' ' + (a / 1e6).toFixed(2)).join(' + '), 'missing', (b.miss / 1e6).toFixed(2)); if (n > 3) continue
        const amt = new Map(b.l.map(([v, a]) => [v, a])); if (b.miss > 0 && Z.thief) for (const [v, x] of Z.thief.l) amt.set(v, (amt.get(v) || 0) + b.miss * x / Z.thief.x); const A = [...amt].filter(z => z[1] > 2000 || amt.size === 1).sort((a, b) => a[0].need - b[0].need), l = [], m = new Map(), fst = A[0][0].need
        for (const x of B) { const k = g.indexOf(x); if (S[k][1].xp[H] >= fst) break; l.push(S[k + 1][1].xp[H] > fst ? { ...x, u: ['xp', H, fst], e: undefined } : x); const i = this.herbOf(this.act(x.a)); m.set(i, used.get(i) || 0) }
        let X = Math.max(low, fst); A.forEach(([v, a], n) => { X += a; if (n < A.length - 1) X = Math.max(X, A[n + 1][0].need); l.push(this.do(v.z, ['xp', H, n < A.length - 1 ? Math.min(top - 1, X) : top])); m.set(v.i, (m.get(v.i) || 0) + (b.l.some(z => z[0] === v) ? a / v.x : 0)) }); tails.splice(n === 1 ? 0 : tails.length, 0, [id, l, m, b.miss > 0]) } }
    /* seeds that the plots lack until they keep themselves up: got when they cost least (a plan that trains Thieving anyway has them quicker later), as long as that is less than what the thief needs for the herbs. at: [block, price of every seed there] */
    const at = [0, 0.02, 0.05, 0.1, 0.17, 0.25, 0.35, 0.5].map(x => { let k = 0; while (k < g.length && S[k][0] < x * p.T) k++; return k }).filter((k, n, l) => l.indexOf(k) === n).map(k => { this.glance(p, k); const c = new Map(); for (const f of F.of.values()) c.set(f, this.ci[f.seed]); return [k, S[k][0], c] }), rare = new Map(); this.glance(p, g.length - 1); if (Z && Z.thief) { const r = this.at(this.ctx(E, Z.thief.a, 0, []), E); for (let n = 0; n < r.n; n++) if (r.iq[n] > 0) rare.set(r.it[n], 1 / r.iq[n]) }
    const seeds = (m, tight) => { const l = [], a = new Map(m); for (const [i, q] of other) a.set(i, (a.get(i) || 0) + q); for (const [i, q] of a) {
      const f = F.of.get(i); if (!f || !(q > 200)) continue; const n = Math.ceil(this.seedling(f, S[0][1], Math.min(q, 40000)) + this.saved(f)), lack = n - S[0][1].items[f.seed]; if (!(lack > 0)) continue; let b = null; for (const [k, t, c] of at) { const w = lack * c.get(f) + (tight ? 0.4 : 0.03) * t; if (!b || w < b[0]) b = [w, k, lack * c.get(f)] }
      if (b[2] > 0.7 * q * (rare.get(i) || 1e9)) { log('     no seeds of', nm(i), (b[2] / 3600).toFixed(1), 'h for', q.toFixed(0), 'herbs =', (q * (rare.get(i) || 0) / 3600).toFixed(1), 'h of the thief'); continue } l.push({ k: 'sow', i: f.seed, n, at: b[1], w: b[2] }) } return l.sort((a, b) => a.at - b.at || a.w - b.w) }
    const needs = x => (this.act(x.a).reqs.find(q => q[0] === 0 && q[1] === H) || [0, 0, 0])[2], most = Math.max(low, ...g.filter(x => x.k === 'do' && x.a !== 'AGI' && !B.includes(x)).map(needs)), rest = this.aloft_(g.filter(x => !B.includes(x)), most, H), bare = rest.filter(x => !M.has(x)); let best = p
    for (const keep of [false, true]) for (const [name, l, m, tight] of tails) {
      const id = name + (keep ? ' keep' : ''), t = Date.now(); if (keep && (!M.size || best !== p)) continue; if (t > end - 500) break; if (Math.abs(no.get(id) / p.T - 1) < 0.03) continue; no.set(id, p.T); const s = seeds(m, tight), q = this.clone(p), bold = this.bold, due = this.due, body = keep ? rest : bare; q.genes = [...body, ...l]; for (const z of s.slice().reverse()) { const { at: k, w, ...y } = z; let j = 0; while (j < body.length && g.indexOf(body[j]) < k) j++; q.genes.splice(j, 0, y) }
      this.bold = true; this.due = Math.min(due || Infinity, t + Math.max(2500, 0.6 * (end - t))); let ok = false; try { ok = this.repair(q, 1.4 * p.T, 0, 900) } finally { this.bold = bold; this.due = due }
      if (!ok) { log('  ', id, s.map(z => nm(z.i) + ' ' + z.n + (z.at ? '@' + (S[z.at][0] / 3600).toFixed(0) + 'h' : '') + '=' + (z.w / 3600).toFixed(1)).join(','), 'no:', JSON.stringify(q.why || this.why).slice(0, 120), ((Date.now() - t) / 1000).toFixed(1), 's'); continue } const T0 = q.T
      let z = q; if (z.genes.some(x => x.k === 'sow')) { z = this.plan(z.genes.filter(x => x.k !== 'sow')); if (!this.repair(z, Infinity, 0, 60)) continue } const t1 = Date.now(); z = this.excess(z, 0.6); z = this.forgo(z, 1.2, () => {}).p; if (this.score(z) < this.score(best) - 1e-6) best = z
      log('  ', id, s.map(z => nm(z.i) + ' ' + z.n + (z.at ? '@' + (S[z.at][0] / 3600).toFixed(0) + 'h' : '') + '=' + (z.w / 3600).toFixed(1)).join(','), (T0 / 3600).toFixed(1), '->', (z.T / 3600).toFixed(1), 'h', z.genes.length, 'genes', ((t1 - t) / 1000).toFixed(1), '+', ((Date.now() - t1) / 1000).toFixed(1), 's')
    } return best
  }
}
