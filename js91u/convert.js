'use strict'
/* genes of engine/improve.py (names) <-> genes of planner.js (indices), and plan -> events for engine/blocks.py */
const act_ = (T, g) => g.a !== 'AGI' && T.acts[T.tiers[g.a][0]].m >= 0      // only actions with a mastery can use the pool
const LEVELS = [...Array.from({ length: 19 }, (_, n) => 5 * n + 5), 99]
/* index 7 of a block: side dishes (keys), what it leaves of the stock ([item, n]) and the rests of food that it eats up first ([item]) */
const sides = (l, dish, rest) => { const sd = l.filter(x => !Array.isArray(x)).map(dish), b = l.filter(x => Array.isArray(x) && x.length > 1).map(rest), up = l.filter(x => Array.isArray(x) && x.length < 2).map(x => rest(x)[0]).filter(i => i >= 0); return { ...(sd.length && { sd }), ...(b.length && { b }), ...(up.length && { up }) } }
class Conv {
  constructor(T) { this.T = require('./core.js').link(T); this.I = new Map(T.items.map((x, n) => [x, n])); this.S = new Map(T.skills.map((x, n) => [x, n])); this.M = new Map(T.mids.map((x, n) => [x, n])); this.F = new Map(T.marks.map((x, n) => [x, n])); this.B = new Map(T.boosts.map((x, n) => [x.key, n])) }
  /* the variant with this name; if there is none any more, the one with the most of its parts */
  variant(l, name) {
    const n = l.findIndex(z => z.name === name); if (n >= 0 || !name) return Math.max(0, n); const have = new Set(name.split('+').filter(x => x)); let b = 0, top = 0
    l.forEach((z, k) => { const p = z.name.split('+').filter(x => x); if (p.length > top && p.every(x => have.has(x))) { top = p.length; b = k } }); return b
  }
  from(g) {
    if (g[0] === 'cut') return { k: 'cut' }; if (g[0] === 'raze') return { k: 'raze', q: g[1] }; if (g[0] === 'anew') return { k: 'anew', i: this.I.get(g[1]) }; if (g[0] === 'slots') return { k: 'slots', n: g[1], ...(g[2] && { q: 1 }) }; if (g[0] === 'ord') return Array.isArray(g[1]) ? { k: 'ord', l: g[1].map(([m, x, h]) => h ? [this.M.get(m), x, h] : [this.M.get(m), x]) } : { k: 'ord', m: this.M.get(g[1]), ...(g[2] ? { x: g[2] } : {}), ...(g[3] === 2 ? { z: 1 } : g[3] ? { h: 1 } : {}) }
    if (g[0] === 'buy') { const x = g[1]; if (x.startsWith('item:')) return { k: 'glove', i: this.I.get(x.slice(5)) }; return this.B.has(x) ? { k: 'buy', g: this.B.get(x) } : { k: 'item', i: this.I.get(x), ...(g[2] ? { n: g[2] } : {}), ...(g[3] === 1 ? { s: 1 } : g[3] === 2 ? { h: 1 } : {}) } }
    const [, a, cn, u] = g, act = a === 'AGI' ? { combos: this.T.laps } : this.T.acts[this.T.tiers[a][0]], c = act && act.combos ? this.variant(act.combos, cn) : act && act.kind === 'combat' ? this.core().variantOf(cn) : 0
    const m = { xp: () => ['xp', this.S.get(u[1]), u[2]], have: () => ['have', this.I.get(u[1]), u[2]], gp: () => ['gp', 0, u[1]], mxp: () => ['mxp', this.M.get(u[1].split('#')[0]), u[2]], marks: () => ['marks', this.F.get(u[1]), u[2]], sec: () => u[3] ? ['sec', u[2] ? 1 : 0, u[1], u[3], u[3] === 'have' ? this.I.get(u[4]) : u[3] === 'mxp' ? this.M.get(u[4]) : u[3] === 'marks' ? this.F.get(u[4]) : this.S.get(u[4])] : ['sec', u[2] ? 1 : 0, u[1]], empty: () => ['empty', 0, 0], pool: () => ['pool', this.S.get(u[1]), u[2] || 0], fill: () => ['fill', this.S.get(u[1]), u[2]], goal: () => ['goal', 0, 0] }[u[0]]; const e = m(); return { k: 'do', a, c: act && act.kind === 'combat' && !act.event ? this.wish(c, cn, e) : c, u: e, p: g[4] & 1, ...(g[4] & 2 ? { h: 1 } : {}), ...(g[4] & 4 ? { e: 1 } : {}), ...(g[4] & 56 ? { w: g[4] >> 3 & 7 } : {}), ...(g[5] ? { f: this.I.get(g[5]) } : {}), ...(g[6] ? { d: this.I.get(g[6]) } : {}), ...(g[7] ? sides(g[7], k => this.T.tiers[k][0], ([i, n]) => [this.I.get(i), n]) : {}) }
  }
  /* what a stored fight without a word about it chooses its equipment for, by its end: experience, loot, or the number of kills (what is only counted) */
  wish(c, name, u) {
    if (/#even/.test(name)) return c; const P = this.core(), v = P.vars[c], w = u[0] === 'sec' && u[3] !== undefined ? [u[3], u[4]] : u; if (v.lam > 2) return c
    const z = w[0] === 'xp' ? w[1] === P.SLAY ? null : [5, 1, 10] : w[0] === 'gp' ? [4, 7, 6] : w[0] === 'have' ? /^melvor/.test(this.T.items[w[1]]) || w[1] === this.T.pp ? [4, 7, 6] : [3, 9, 8] : null; return z && z[v.lam] !== v.lam ? P.vary(v, { lam: z[v.lam] }) : c
  }
  core() { return (this.T.reg || (new (require('./core.js').Core)(this.T, null), this.T.reg)).core }
  cname(g) { const a = g.a === 'AGI' ? { combos: this.T.laps } : this.T.acts[this.T.tiers[g.a][0]]; return a && a.combos ? a.combos[g.c].name : a && a.kind === 'combat' ? g.u && !a.event && this.wish(g.c, '', g.u) !== g.c ? this.core().vars[g.c].name + '#even' : this.core().vars[g.c].name || 'eat' : '' }
  to(g) {
    const T = this.T; if (g.k === 'cut') return ['cut']; if (g.k === 'raze') return ['raze', g.q]; if (g.k === 'anew') return ['anew', T.items[g.i]]; if (g.k === 'slots') return g.q ? ['slots', g.n, 1] : ['slots', g.n]; if (g.k === 'ord') return g.l ? ['ord', g.l.map(([m, x, h]) => h ? [T.mids[m], x, h] : [T.mids[m], x])] : g.x ? ['ord', T.mids[g.m], g.x, ...(g.z ? [2] : g.h ? [1] : [])] : ['ord', T.mids[g.m]]; if (g.k === 'buy') return ['buy', T.boosts[g.g].key]; if (g.k === 'item') return g.s || g.h ? ['buy', T.items[g.i], g.n || 1, g.s ? 1 : 2] : g.n > 1 ? ['buy', T.items[g.i], g.n] : ['buy', T.items[g.i]]; if (g.k === 'glove') return ['buy', 'item:' + T.items[g.i]]
    const u = g.u, w = { xp: () => ['xp', T.skills[u[1]], u[2]], have: () => ['have', T.items[u[1]], u[2]], gp: () => ['gp', u[2]], mxp: () => ['mxp', T.mids[u[1]], u[2]], marks: () => ['marks', T.marks[u[1]], u[2]], sec: () => u.length > 3 ? ['sec', u[2], u[1] ? 1 : 0, u[3], u[3] === 'have' ? T.items[u[4]] : u[3] === 'mxp' ? T.mids[u[4]] : u[3] === 'marks' ? T.marks[u[4]] : T.skills[u[4]]] : u[1] ? ['sec', u[2], 1] : ['sec', u[2]], empty: () => ['empty'], pool: () => u[2] ? ['pool', T.skills[u[1]], u[2]] : ['pool', T.skills[u[1]]], fill: () => ['fill', T.skills[u[1]], u[2]], goal: () => ['goal'] }[u[0]](); const f = (g.p && act_(T, g) ? 1 : 0) + (g.h ? 2 : 0) + (g.e ? 4 : 0) + 8 * (g.w || 0); const l = ['do', g.a, this.cname(g), w, f, g.f >= 0 ? T.items[g.f] : '', g.d >= 0 ? T.items[g.d] : '', g.sd || g.b || g.up && g.up.length ? [...(g.sd || []).map(n => T.acts[n].key), ...(g.b || []).map(([i, n]) => [T.items[i], n]), ...(g.up || []).map(i => [T.items[i]])] : 0]; while (l.length > 4 && !l[l.length - 1]) l.pop(); return l
  }
  events(P, pl) {
    if (P.goal.lib) return undefined      // (the plans of the library are stored without them: nine tenths of the file)
    const T = this.T, out = []
    pl.genes.forEach((g, k) => {
      let [t, s0] = pl.snap[k]; if (g.k === 'ord') { if (g.z) out.push([t, 'poolupto', T.mids[g.m], P.level(g.x)]); else if (g.l) for (const [m, x] of g.l) out.push([t, 'poolfirst', T.mids[m], P.level(x)]); else out.push(g.x ? [t, 'poolfirst', T.mids[g.m], P.level(g.x)] : [t, 'poolfirst', T.mids[g.m]]); return } const st = P.copy(s0), steps = []; P.play(st, t, g, k, Infinity, steps)
      for (const [w, i, x] of st.log) out.push(w === 'slot' ? [t, 'slots', i] : w === 'sell' ? [t, 'sell', T.items[i], x] : [t, w === 'item' ? 'buyitem' : 'buy', w === 'item' ? T.items[i] : w === 'glove' ? 'item:' + T.items[i] : T.boosts[i].key])
      const u = g.u, c = u && { xp: () => ({ type: 'level', skill: T.skills[u[1]], level: P.level(u[2]) }), have: () => ({ type: 'item', item: T.items[u[1]], qty: u[2] }), gp: () => ({ type: 'funds', gp: u[2] }), mxp: () => ({ type: 'mastery', action: T.mids[u[1]], level: P.level(u[2]) }), marks: () => ({ type: 'marks', familiar: T.marks[u[1]], qty: u[2] }), fill: () => ({ type: 'pool', skill: T.skills[u[1]], xp: u[2] }), sec: () => ({ type: 'time', seconds: u[2] }) }[u[0]]
      steps.forEach(([a, ci, r, dt], n) => {
        const nm = g.a === 'AGI' ? 'course ' + (this.T.laps?.[ci]?.name || '') + (r && r.length ? ' +' + r.map(z => T.items[z[0]]).join(',') : '') : a.kind === 'combat' ? `${T.pname[g.a]} ${r.eat ? 'eat' : 'rest'}` + (ci ? ' ' + this.core().vars[ci].name : '') : `${T.pname[g.a]} ${a.combos[ci].name}` + (r.length ? ' +' + r.map(z => T.items[z[0]]).join(',') : '')
        const e = [t, 'do', nm, dt]; if (n === steps.length - 1 && c) e.push(c()); out.push(e); t += dt
      })
    }); return out
  }
  /* when a played plan reaches level 5, 10 .. 95, 99 in every skill and what the goals ask for otherwise: { xp: [[seconds per level] per skill], at: [[number of blocks until then]], items: { item: seconds } }, whole seconds, only what is reached.
     Stored with the plan as `way`: a plan for less never has to take longer */
  way(P, pl) {
    const T = this.T, S = pl.snap, N = pl.genes.length, xp = [], at = [], items = {}, first = f => { if (!f(S[N][1])) return -1; let a = 0, b = N; while (a < b) { const m = (a + b) >> 1; f(S[m][1]) ? b = m : a = m + 1 } return a }
    for (let s = 0; s < T.skills.length; s++) { const l = [], n = []; for (const L of LEVELS) { const x = P.X(L), k = first(z => z.xp[s] >= x - 1e-6); if (k < 0) break; const u = k ? S[k - 1][1].xp[s] : 0, v = S[k][1].xp[s]; l.push(Math.ceil(k ? S[k - 1][0] + (S[k][0] - S[k - 1][0]) * Math.max(0, x - u) / Math.max(1, v - u) : 0)); n.push(k) } xp.push(l); at.push(n) }
    const I = new Set(); for (const g of Object.values(T.goals)) for (const [i, q] of g.items) if (q === 1) I.add(i); for (const i of I) for (let n = 0; n <= N; n++) if (S[n][1].items[i] >= 1) { items[i] = Math.ceil(S[n][0]); break }
    return { xp, at, items }
  }
}
module.exports = { Conv, LEVELS }
