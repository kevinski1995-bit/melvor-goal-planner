'use strict'
/* Third lower bound: time cut into windows. early.js says what can exist and how good every action can be at the end of a window at the latest;
   a linear program then shares out the seconds of all windows: materials, money, food, levels and mastery have to be earned one after the other,
   so - unlike in early.js - the time for all the parts of a goal adds up. Every real plan is a feasible point, also one with other pauses.
   node window.js goal file.json [ratio of the windows]      engine/window.py solves it */
const { Early } = require('./early.js'), GP = 1e-3, SUMXP = L => L / ((L + 10) / 10), many_ = g => g.xp.length > 3
class Window extends Early {
  windows(goal, UB, ratio) {
    const W = [], F = process.env.WCACHE; if (F && require('fs').existsSync(F)) return require('v8').deserialize(require('fs').readFileSync(F)); let next = 60; this.all = true; const many = goal.xp.length > 3      // with few skills the bands bring next to nothing
    this.snap = (tau, xp, gp, amt) => { if (tau < next && tau < UB) return; W.push({ end: tau, list: many ? this.banded(goal) : goal.xp.some(z => this.cs.includes(z[0])) ? this.grown() : this.merged(this.grown()), xp: Array.from(xp), gp }); next = tau * ratio }
    this.run(goal, 0.05, UB); if (F) require('fs').writeFileSync(F, require('v8').serialize(W)); return W
  }
  /* goals without fighting: the styles of one weapon class put together, each number at its best */
  merged(list) {
    const T = this.T, M = new Map(), out = [], id = a => (a.dung === undefined ? a.mon : 'D' + a.dung) + ' ' + T.styles[a.style].at
    for (const r of list) {
      if (r.a.kind !== 'combat' || r.a.key === 'longer fight') { out.push(r); continue } const k = id(r.a) + ' ' + (r.tier || 0) + ' ' + (r.sn === undefined) + (r.full || 0) + ' ' + (r.arms ? r.arms.map(z => z[0] && z[0].join()).join('/') : ''), o = M.get(k); if (!o) { const c = { ...r, xs: r.xs.slice(), out: r.out.slice() }; M.set(k, c); out.push(c); continue }
      const best = (x, y) => { const m = new Map(x); for (const [i, q] of y) m.set(i, Math.max(q, m.get(i) || 0)); return [...m] }; o.gain = null; const base = o.gp - o.fs - (o.fm || 0) - (o.fo || 0) - (o.fw || 0), b2 = r.gp - r.fs - (r.fm || 0) - (r.fo || 0) - (r.fw || 0)
      for (const z of ['fm', 'fo', 'fw', 'fs', 'rl']) if (r[z] !== undefined) o[z] = Math.max(o[z] || 0, r[z]); if (r.sn !== undefined) o.sn = Math.min(o.sn, r.sn); o.gp = Math.max(base, b2) + o.fs + (o.fm || 0) + (o.fo || 0) + (o.fw || 0); o.t = Math.min(o.t, r.t); o.need = Math.min(o.need, r.need); o.xs = best(o.xs, r.xs); o.out = best(o.out, r.out); if (o.arms) o.arms = o.arms.map(([i, t], n) => [i, Math.min(t, r.arms[n][1])])
    } return out
  }
  /* fights as strong as the fighter can be with levels up to 10, 20 .. : the stronger ones only once somebody fought (or cast) for that much experience, see "tier" */
  grown() {
    const w = this.world, out = this.list.filter(r => r.a.kind !== 'combat').map(r => ({ ...r })), F = this.only, five = this.cs.filter(s => s !== this.SLAY && s !== this.PRAY && s !== this.HP), mx = Math.max(...five.map(s => w.lv[s])), steps = [10, 25, 45, 70].filter(L => L < mx), hp0 = this.root().xp[this.HP], fam = this.T.cfam.some(f => w.av.has(f.i))
    const both = (w2, tier) => {      // once without familiars and once with all of them at once, see "tablets"
      this.alone = true; for (const r of this.rates_(w2, this.till, () => false, () => true)) out.push({ ...r, tier }); this.alone = false; if (fam) for (const r of this.rates_(w2, this.till, () => false, () => true)) out.push({ ...r, tier, full: 1 }) }
    steps.forEach((L, p) => { const lv = w.lv.map((x, s) => five.includes(s) ? Math.min(x, L) : x); lv[this.HP] = Math.min(lv[this.HP], this.level(hp0 + 7 * this.X(L + 1))); both({ ...w, lv, ok: q => q[0] === 0 ? lv[q[1]] >= this.level(q[2] + 1) : w.ok(q) }, p ? steps[p - 1] : 0) })
    both(w, steps.at(-1) || 0); this.only = F; return out
  }
  /* levels up to which experience is told apart: the goal and some below it. For the skills whose level makes actions or fights faster */
  bands(s, x) { const g = this.level(x + 1); return s === this.HP || s === this.PRAY || s === this.SLAY ? [] : [...new Set([30, 18, 9, 0].map(d => g - d).filter(l => l > 5))].map(l => l === g ? x : this.X(l)) }
  /* everything of this moment as it is, and once more as it was before a level was reached: cap[s] = the experience in s that could have been earned at that speed, Infinity = only what comes after the goal */
  banded(goal) {
    const T = this.T, w = this.world, out = this.list.map(r => ({ ...r })), gains = a => a.kind === 'combat' ? T.styles[a.style].gain.map(z => z[0]) : [a.skill], F = this.only
    for (const [s, x] of goal.xp) { const B = this.bands(s, x); if (!B.length) continue; const L = w.lv[s], y0 = B.find(y => this.level(y + 1) - 1 >= L) ?? Infinity; for (const r of out) if (!r.cap?.done && r.a.key !== 'longer fight' && gains(r.a).includes(s)) { if (gains(r.a).length === 1) (r.cap ||= {})[s] = y0; else (r.multi ||= []).push([s, y0]) }
      for (const y of B) { const c = this.level(y + 1) - 1; if (c >= L) continue; const lv = w.lv.slice(); lv[s] = c; const w2 = { ...w, lv, ok: q => q[0] === 0 ? lv[q[1]] >= this.level(q[2] + 1) : w.ok(q) }
        for (const r of this.rates_(w2, this.till, a => a.skill === s, a => gains(a).includes(s))) { if (r.a.key === 'longer fight') continue; if (r.a.kind === 'agility') r.slot = this.slotOf.get(r.a); r.cap = { [s]: y, done: 1 }; out.push(r) } }
    }
    for (const r of out) if (r.multi) { if (r.multi.some(z => z[1] === Infinity)) r.cap = Object.fromEntries(r.multi) ; delete r.multi }      // a style that trains two skills: the version before one of the levels counts for both
    this.only = F; return out
  }
  /* skills in which every bonus has to be paid for: those of the goal and those that make their materials */
  chosen(goal) {
    const T = this.T, S = new Set([...goal.xp.map(z => z[0]), ...goal.mxp.map(z => T.mskill[z[0]])]), w = new Set(goal.items.map(z => z[0])), acts = T.acts.filter(a => a.kind !== 'combat' && a.kind !== 'agility')
    if (process.env.PAID !== undefined) { const p = +process.env.PAID; if (!p) return () => false; if (p === 1) return a => S.has(a.skill) }
    for (const a of acts) if (S.has(a.skill)) for (const [i] of a.inp) w.add(i); for (const a of acts) if ((a.out || []).some(z => w.has(z[0]))) S.add(a.skill); return a => S.has(a.skill)
  }
  /* What each single bonus is worth to an action. Places: every upgrade, slot, potion, tablet pair, mastery step and pool step is a place that holds one of its options or nothing.
     Going from "everything at its best" to what a plan really has, one place after the other changes; each change costs at least the smallest loss
     it has in any surroundings. So: real time >= best time + sum of the losses of all places, less what the options bring back. The same for experience and items. */
  parts(a, L, mm, av) {
    const T = this.T, x = this.X(L + 1 > 99 ? 99 : L + 1) - (L >= 99 ? -1e12 : 1), reach = rq => rq.every(q => !(q[0] === 0 && q[1] === a.skill && q[2] > x)), good = l => this.good(l), pl = [], put = (id, o) => { const p = pl.find(z => z.id === id); if (p) p.o.push(o); else pl.push({ id, o: [o] }) }, given = []
    for (const [g, l] of a.boost) { const b = T.boosts[g]; if (b.ok && av.has('b' + g) && reach(b.reqs)) put(b.kind === 'agility' && b.group ? 'A' + b.group : 'b' + g, { b: g, l: good(l) }) }
    for (const g of a.gear || []) if (av.has(g[0]) && reach(g[3])) { put('s' + g[1], { i: [g[0]], l: good(g[2]) }); if (this.pas[g[0]] && av.has(T.mist)) put('passive', { i: [g[0], T.mist], l: good(g[2]) }) }
    for (const [ids, m] of a.sets || []) if (ids.every(i => av.has(i))) given.push(good(m))
    const step = k => k < 10 ? k : k < 15 ? 10 : k < 20 ? 15 : k < 60 ? k - k % 10 : k < 80 ? 60 : k < 99 ? 80 : 99, ch = new Map(); for (const [M0, st, mx, l] of a.mast) for (let k = M0; k <= mx && k <= Math.min(99, mm.ml + 1); k += st || 1000) { const c = step(k); if (!ch.has(c)) ch.set(c, { m: k, l: [] }); const z = ch.get(c); z.m = Math.min(k, z.m); z.l.push(...good(l)) } for (const [c, z] of ch) if (z.m > 1) put('m' + c, z); else given.push(z.l)
    for (const [p, l] of a.pool) if (p <= mm.pool) put('p' + p, { p, l: good(l) })
    const kind = c => (c.pot ? 1 : 0) + (c.tabs.length ? 2 : 0) + (c.use.length ? 4 : 0) + (c.cons.length ? 8 : 0), all = (a.combos || []).filter(c => c.name && reach(c.reqs) && av.usable(c)), key = (c, k) => k === 1 ? 'p' + c.pot[0] : k === 2 ? 't' + c.tabs.map(t => t[0]).sort() : k === 4 ? 'g' + c.use : 'c' + c.cons.map(z => z[0]), one = all.filter(c => [1, 2, 4, 8].includes(kind(c))), has = new Set(one.map(c => key(c, kind(c))))
    if (all.every(c => [1, 2, 4, 8].every(k => !(kind(c) & k) || has.has(key(c, k))))) for (const c of one) put('c' + kind(c), { c, l: good(c.mods) }); else for (const c of all) given.push(...[good(c.mods)])
    const best = p => p.best ||= (() => { const o = new Map(); for (const z of p.o) { const q = new Map(); for (const m of z.l) { const k = m[0] + '|' + (m.length === 3 ? m[2] : ''); q.set(k, [m[0], (q.get(k)?.[1] || 0) + m[1], ...m.slice(2)]) } for (const [k, m] of q) if (!o.has(k) || Math.abs(m[1]) > Math.abs(o.get(k)[1])) o.set(k, m) } return [...o.values()] })()
    const ml = Math.min(99, mm.ml + 1), val = (l, M) => this.per(a, [...given, ...l], L, M, 0), full = val(pl.map(best), ml), base = val(pl.map(best), 0)
    const goods = r => ({ t: -r.t, x: r.xp, it: r.items }), items = [...full.items.keys()], res = []
    pl.forEach((p, n) => {
      const ctx = []; for (let c = 0; c < 6; c++) for (const M of [ml, 0]) { const l = pl.filter((_, k) => k !== n && (c === 0 || c > 1 && ((k * 7919 + c * 104729) >> c) % 2)).map(best); ctx.push([l, M, val([...l, best(p)], M)]) }
      const loss = l => { const o = { t: Infinity, x: Infinity, it: items.map(() => Infinity) }; for (const [c, M, B] of ctx) { const r = val(l ? [...c, l] : c, M); o.t = Math.min(o.t, r.t - B.t); o.x = Math.min(o.x, B.xp - r.xp); items.forEach((i, k) => { o.it[k] = Math.min(o.it[k], (B.items.get(i) || 0) - (r.items.get(i) || 0)) }) } return { t: Math.max(0, o.t), x: Math.max(0, o.x), it: o.it.map(z => Math.max(0, z)) } }
      const none = loss(null); if (!(none.t > 1e-6 || none.x > 1e-6 || none.it.some(z => z > 1e-7))) return
      res.push({ id: p.id, none, o: p.o.map(z => { const q = p.o.length > 1 ? loss(z.l) : { t: 0, x: 0, it: items.map(() => 0) }; return { ...z, t: Math.max(0, none.t - q.t), x: Math.max(0, none.x - q.x), it: none.it.map((v, k) => Math.max(0, v - q.it[k])) } }).filter(z => z.t > 0 || z.x > 0 || z.it.some(v => v > 0)) })
    })
    return { t: Math.min(full.t, base.t) - 0.025, x: Math.max(full.xp, base.xp), items, pl: res }
  }
  build(goal, UB, ratio) {
    this.split = this.chosen(goal); const T = this.T, W = this.windows(goal, UB, ratio), st0 = this.root(), F = new Map(T.food), col = { t: [], w: [], n: [], z: [] }, rows = [], v = (n, w, t = 0, z = 0) => { col.n.push(n); col.z.push(z); col.w.push(w); col.t.push(t); return col.n.length - 1 }
    // items that something needs; the others are money at once
    const track = new Set([...goal.items.map(z => z[0]), ...F.keys()]); for (const w of W) for (const r of w.list) for (const [i] of r.inp) if (!this.mat[i]) track.add(i); for (const [i, , , , cost] of T.shop) if (track.has(i)) for (const [j] of cost) track.add(j)
    const keyed = new Set(); for (const w of W) for (const r of w.list) for (const q of r.a.reqs) if (q[0] === 2 && !(st0.items[q[1]] >= q[2]) && !this.mat[q[1]]) { keyed.add(q[1]); track.add(q[1]) } for (const w of W) for (const r of w.list) for (const [ids] of r.arms || []) for (const i of ids || []) { keyed.add(i); track.add(i) } for (const [i, , , , cost] of T.shop) if (track.has(i)) for (const [j] of cost) track.add(j)      // weapons, and things that open an action (keys, cleared dungeons)
    const paid = new Set(), opt = f => { for (const w of W) for (const r of w.list) if (r.parts) for (const p of r.parts.pl) for (const z of p.o) f(z) }, need = i => { if (!this.mat[i]) { keyed.add(i); track.add(i) } }, bst = g => { if (paid.has(g)) return; paid.add(g); const b = T.boosts[g]; for (const [i] of b.cost) if (!this.mat[i]) track.add(i); for (const q of b.reqs) if (q[0] === 2) need(q[1]); for (const h of b.anc) bst(h) }
    const few = !many_(goal), gpF = (k, at) => T.csyn.find(y => y.mods.concat(y.task).some(z => z[0] === k)), other = y => y && [y.a, y.b].map(n => T.cfam[n]).find(f => f !== thief), thief = T.cfam.find(f => f.mods.some(z => z[0] === 'flatCurrencyGainOnEnemyHit')), pals = { wolf: other(gpF('flatCurrencyGainFromMonsterDrops')), occ: other(gpF('gpPerEvasion')), melee: other(gpF('gpPerDamage:melee')), ranged: other(gpF('gpPerDamage:ranged')), magic: other(gpF('gpPerDamage:magic')) }, fams = new Set(T.cfam.map(f => f.i)); if (few) for (const i of fams) { track.add(i); keyed.add(i) }
    if (few) for (const w of W) for (const r of w.list) if (r.tabs) for (const i of r.tabs.keys()) track.add(i)
    opt(z => { if (z.b !== undefined) bst(z.b); for (const i of z.i || []) need(i); if (z.c) { for (const t of z.c.tabs) need(t[0]); if (z.c.pot) need(z.c.pot[0]); for (const i of z.c.use) need(i); for (const q of z.c.cons) need(q[0]) } }); for (let n = -1; n !== track.size;) { n = track.size; for (const w of W) for (const r of w.list) if (r.out.some(z => track.has(z[0]))) for (const [i] of r.inp) if (!this.mat[i]) track.add(i); for (const [i, , , , cost] of T.shop) if (track.has(i)) for (const [j] of cost) track.add(j) }
    this.lots = new Map([...T.gloves.map(z => [z[0], z[2]]), ...T.shop.map(z => [z[0], z[2]])]); for (const a of T.acts) for (const [i] of a.out || []) this.lots.delete(i)      // lots only for what comes from nowhere else
    const own = new Map(), mc = new Map(), pc = new Map(), hist = new Map(), must = this.must(W)
    /* there or not: one whole piece, or one whole lot of a thing sold in lots; and nobody has it before the levels every way of making it asks for */
    const there = (i, k) => { const id = 'i' + i + '@' + k; let y = own.get(id); if (y !== undefined) return y; const o = own.get('i' + i); y = v('has:' + T.items[i], k, 0, 1); own.set(id, y); own.set('i' + i, y); rows.push({ w: k, l: [[y, 1]], lo: null, hi: 1, tag: '' }); if (o !== undefined) rows.push({ w: k, l: [[y, 1], [o, -1]], lo: 0, hi: null, tag: '' }); rows.push({ w: k, l: [[y, 1], [made.get(i), -1 / (this.lots.get(i) || 1)]], lo: null, hi: 0, tag: '' }); for (const [s, x] of must.get(i) || []) if (x > st0.xp[s] + 1) rows.push({ w: k, l: [[y, 1], [X[s], -(this.X(99) + 1) / (x - 1)]], lo: null, hi: 0, tag: '' }); return y }
    const made = new Map(), stock = new Map(), G = { gp: -1, hp: -1 }, X = T.skills.map(() => -1)
    const got = T.skills.map(() => []), mrow = new Map(goal.mxp.map(z => [z[0], []])), pool = new Map(), ends = []
    W.forEach((w, k) => {
      const d = w.end - (k ? W[k - 1].end : 0), time = [], gp = [], hp = [], xs = T.skills.map(() => []), it = new Map(), later = [], put = (i, j, q) => { if (!it.has(i)) it.set(i, []); it.get(i).push([j, q]) }, gate = new Map(), opens = new Map(), hold = new Map(), runs = [], shared = [], strong = {}, burnt = [], famT = new Map(), anyT = [], anyQ = [], fightT = [], relief = [], long = []; let side = null; const row = (l, lo, hi, tag = '') => rows.push({ w: k, l, lo, hi, tag })
      for (const r of (few ? this.thin(w.list.flatMap(r => this.tablets(r, thief, pals)).flatMap(r => this.armed(r)), track) : this.thin(w.list.flatMap(r => this.armed(r)), track))) {
        const j = v(r.a.key, k, r.t); time.push([j, r.t]); if (r.parts) shared.push([j, r]); if (few && r.a.kind === 'combat') { fightT.push([j, -r.t]); if (r.full || !side) side = r.side; if (r.alt) { if (r.alt === 'fam') { anyT.push([j, r.t / d]); anyQ.push([j, r.any1]) } for (const [i] of r.inp) { if (!famT.has(i)) famT.set(i, []); famT.get(i).push([j, r.t / d]) } if (r.rl) relief.push([j, -r.rl]); if (r.a.key === 'longer fight') long.push([j, -1 / 3]) } } if (r.tabs) burnt.push([j, r]); if (r.tier) (strong[r.tier] ||= []).push([j, r.t]); if (r.slot !== undefined) (runs[r.slot] ||= []).push(j); let g = r.gp; for (const [i, q] of r.out) if (track.has(i)) put(i, j, q); else g += q * (this.sell[i] || 0); for (const [i, q] of r.inp) if (this.mat[i]) g -= q * this.mat[i]; else put(i, j, -q); if (g) gp.push([j, g * GP]); if (r.need) hp.push([j, -r.need / 1000])
        for (const [s, q] of few && r.a.kind !== 'combat' && r.a.kind !== 'agility' ? r.xs.filter((z, n) => !n || z[0] !== this.SUM) : r.xs) if (q) { xs[s].push([j, q]); got[s].push([j, q, Math.max(0, ...r.a.reqs.filter(z => z[0] === 0 && z[1] === s).map(z => z[2])), r.cap?.[s] ?? 0]) } for (const q of r.a.reqs) if (q[0] === 0 && q[2] > st0.xp[q[1]] + 1) { const id = q[1] + ':' + q[2]; if (!gate.has(id)) gate.set(id, []); gate.get(id).push([j, r.t]) } if (r.any) { const id = r.any.join(); if (!hold.has(id)) hold.set(id, [r.any, []]); hold.get(id)[1].push([j, r.t]) } for (const q of r.a.reqs) if (q[0] === 2 && keyed.has(q[1])) { if (!opens.has(q[1])) opens.set(q[1], []); opens.get(q[1]).push([j, r.t, q[2]]) }
        if (r.a.m >= 0 && r.mx) { const s = r.a.skill; if (mrow.has(r.a.m)) mrow.get(r.a.m).push([j, r.mx]); if (!pool.has(s)) pool.set(s, []); pool.get(s).push([j, r.mx * 0.5 + r.tok]) }
      }
      if (side) {      // tablets used up in fights: experience for each, at most two kinds with two each every three seconds
        for (const [i, l] of famT) later.push(() => { if (made.has(i) && !(st0.items[i] >= 1)) row([...l, [there(i, k), -1]], null, 0) })
        const all = [], pr = side.pr || 1; for (const f of T.cfam) if (it.has(f.i) || stock.has(f.i)) { const u = v('burn:' + f.id, k); put(f.i, u, -1); xs[this.SUM].push([u, 3 * SUMXP(f.level) * side.gx / pr]); all.push([u, pr * 3 / 4]) }
        const u = v('relief', k), u2 = v('relief2', k); put(thief.i, u, pr); row([[u, 1], [u2, 1], ...relief], null, 0); row([[u, 1], [u2, 1], ...long], null, 0)
        if (anyQ.length) { const l = [[u2, -pr]], fs = T.cfam.filter(f => it.has(f.i) || stock.has(f.i)); for (const f of fs) { const c = v('fam:' + f.id, k); put(f.i, c, -1); xs[this.SUM].push([c, 3 * SUMXP(f.level) * side.gx / pr]); l.push([c, -1]); all.push([c, pr * 3 / 4]) } row([...anyQ, ...l], null, 0); later.push(() => row([...anyT, ...fs.filter(f => made.has(f.i)).map(f => [there(f.i, k), -1])], null, fs.some(f => st0.items[f.i] >= 1) ? 1 : 0)) }
        if (all.length) row([...all, ...fightT], null, 0)      // a fight can be over before the first tablet is used
      }
      if (few && burnt.length) {      // the same in all other skills. Half of each tablet counts here, the other half for its bonus
        const M = new Map(), sum = []; for (const [j, r] of burnt) { let m = 0; for (const [i, [x, n]] of r.tabs) { let z = M.get(i); if (!z) M.set(i, z = [0, []]); z[0] = Math.max(z[0], x / (0.2 * n)); z[1].push([j, -x]); m = Math.max(m, x) } sum.push([j, -2 * m]) }
        for (const [i, [q, l]] of M) { const u = v('tablet:' + T.items[i], k); xs[this.SUM].push([u, 1]); put(i, u, -0.5 / q); row([[u, 1], ...l], null, 0); sum.push([u, 1]) } row(sum, null, 0)
      }
      row(time, null, d, 'time'); if (shared.length) this.pay({ there: i => there(i, k, d), T, k, d, shared, time, gp, xs, put, row, v, own, mc, pc, hist, made, later, X, track, st0 })
      for (let n = 1; n < 20; n++) if (runs[n]) row([...runs[n].map(j => [j, 1]), ...(runs[n - 1] || []).map(j => [j, -1])], null, 1)      // a course is run slot by slot
      for (const i of track) if (it.has(i) || stock.has(i)) { if (this.sell[i]) { const j = v('sell:' + T.items[i], k); put(i, j, -1); gp.push([j, this.sell[i] * GP]) } if (F.has(i)) { const j = v('eat:' + T.items[i], k); put(i, j, -1); hp.push([j, F.get(i) / 100]) } }
      for (const [i, , n, , cost] of T.shop) if (track.has(i)) { const j = v('shop:' + T.items[i], k); put(i, j, n); gp.push([j, -this.shop.get(i)[1] * GP]); for (const [c, q] of cost) if (track.has(c)) put(c, j, -q) } for (const [i, p, n] of T.gloves) if (track.has(i)) { const j = v('glove:' + T.items[i], k); put(i, j, n); gp.push([j, -p * GP]) }
      for (const i of keyed) { const l = (it.get(i) || []).filter(z => z[1] > 0), o = made.get(i); if (!l.length && o === undefined) { if (opens.has(i)) row(opens.get(i).map(([a, t]) => [a, t / d]), null, st0.items[i] || 0); continue } const s = v('made:' + T.items[i], k); row([...l, [s, -1], ...(o === undefined ? [] : [[o, 1]])], o === undefined ? -(st0.items[i] || 0) : 0, o === undefined ? -(st0.items[i] || 0) : 0); made.set(i, s); if (opens.has(i)) row([...opens.get(i).map(([a, t, q]) => [a, t * q / d]), [s, -1]], null, 0) }
      for (const [ids, l] of hold.values()) if (!ids.some(i => st0.items[i] >= 1)) row([...l.map(([a, t]) => [a, t / d]), ...ids.filter(i => made.has(i)).map(i => [made.get(i), -1])], null, 0)      // no longer with a weapon than there is one
      for (const [i, l] of it) { const s = v('stock:' + T.items[i], k), o = stock.get(i); row([...l, [s, -1], ...(o === undefined ? [] : [[o, 1]])], o === undefined ? -(st0.items[i] || 0) : 0, o === undefined ? -(st0.items[i] || 0) : 0); stock.set(i, s) }
      for (const [n, l] of [['gp', gp], ['hp', hp]]) { const s = v('stock:' + n, k), c = n === 'gp' ? -(st0.gp || 0) * GP : 0; row([...l, [s, -1], ...(k ? [[G[n], 1]] : [])], k ? 0 : c, k ? 0 : c); G[n] = s }
      xs.forEach((l, s) => { const m = this.X(99) + 1, j = v('xp:' + T.skills[s], k); row([...l.map(([a, q]) => [a, q / m]), [j, -1], ...(k ? [[X[s], 1]] : [])], k ? 0 : -st0.xp[s] / m, k ? 0 : -st0.xp[s] / m); X[s] = j; for (const [id, z] of gate) { const [q, x] = id.split(':').map(Number); if (q === s) row([...z.map(([a, t]) => [a, t / d]), [j, -m / (x - 1)]], null, 0) } })
      for (const [s] of goal.xp) row([[X[s], 1]], null, w.xp[s] / (this.X(99) + 1) * (1 + 1e-6), 'cap')      // never more than early.js allows
      for (const L in strong) row([...strong[L].map(([a, t]) => [a, t / d]), ...this.cs.filter(s => s !== this.SLAY && s !== this.PRAY && s !== this.HP).map(s => [X[s], -(this.X(99) + 1) / (this.X(+L + 1) - 1)])], null, 0)
      for (const f of later) f()
      ends.push({ items: goal.items.map(([i, q]) => [stock.get(i) ?? -1, q]), xp: goal.xp.map(([s, x]) => [X[s], x / (this.X(99) + 1)]), gp: goal.gp ? [G.gp, goal.gp * GP] : null })
    })
    // mastery over the whole plan: own experience and a share of the pool, which can be spent only once
    const M = []; const sp = new Map(); for (const [m, x] of goal.mxp) { const s = T.mskill[m], j = v('spend:' + T.mids[m], -1); if (!sp.has(s)) sp.set(s, []); sp.get(s).push([j, -1e-6]); M.push({ l: [...mrow.get(m).map(([a, q]) => [a, q * 1e-6]), [j, 1e-6]], lo: x * 1e-6 }) } for (const [s, l] of sp) M.push({ l: [...(pool.get(s) || []).map(([a, q]) => [a, q * 1e-6]), ...l], lo: 0 })
    // the first x experience of a skill can only come from what is open with less: so for every level that opens something, up to the goal
    for (const [s, x] of goal.xp) for (const y of new Set([...got[s].map(z => z[2]).filter(z => z > st0.xp[s] + 1 && z < x), ...this.bands(s, x), x])) { const B = this.bands(s, x), top = B.length ? B.find(b => b >= y * (1 - 1e-12)) : Infinity; M.push({ l: got[s].filter(z => z[2] < y && z[3] <= top).map(([a, q]) => [a, q / (this.X(99) + 1)]), lo: (y - st0.xp[s]) / (this.X(99) + 1) * (1 - 1e-9) }) }
    return { goal: goal.label, ub: UB, edges: W.map(w => w.end), col, rows, ends, M }
  }
  /* second row of time for the chosen skills: best time + losses of all places - what the options bring back.
     An option brings back no more than its share of the actions allows, and no more per second than its best ratio in the time it can be there. */
  pay(E) {
    const { there, T, k, d, shared, time, gp, xs, put, row, v, own, mc, pc, hist, made, later, X, track, st0 } = E, m99 = this.X(99) + 1, line = new Map(time.map(([j, t]) => [j, t])), P = new Map(), out = new Map()
    const boost = g => { const id = g + '@' + k; let y = own.get(id); if (y !== undefined) return y; const b = T.boosts[g], o = own.get(g); y = v('buy:' + b.key, k, 0, 1); own.set(id, y); own.set(g, y); const diff = q => [[y, q], ...(o === undefined ? [] : [[o, -q]])]; row([[y, 1]], null, 1); if (o !== undefined) row(diff(1), 0, null)
      let c = b.gp * GP; for (const [i, q] of b.cost) if (this.mat[i]) c += q * this.mat[i] * GP; else for (const [j, x] of diff(-q)) put(i, j, x); if (c) for (const [j, x] of diff(-c)) gp.push([j, x]); for (const h of b.anc) row([[y, 1], [boost(h), -1]], null, 0)
      for (const q of b.reqs) if (q[0] === 0 && q[2] > st0.xp[q[1]] + 1) later.push(() => row([[y, 1], [X[q[1]], -m99 / (q[2] - 1)]], null, 0)); else if (q[0] === 2 && !this.mat[q[1]]) later.push(() => { if (made.has(q[1]) && !(st0.items[q[1]] >= 1)) row([[y, 1], [made.get(q[1]), -1]], null, 0) }); return y }
    const sum = (M, id, l) => { const c = v('sum:' + id, k), o = M.get(id); row([...l, [c, -1], ...(o === undefined ? [] : [[o, 1]])], 0, 0); M.set(id, c); return c }, S = new Set(shared.map(z => z[1].a.skill)), msum = new Map(), ps = new Map(); for (const [j, r] of shared) if (r.a.m >= 0 && r.mx) { if (!msum.has(r.a.m)) msum.set(r.a.m, []); hist.get(r.a.m)?.push([j, r]) ?? hist.set(r.a.m, [[j, r]]); const s = r.a.skill; if (!ps.has(s)) ps.set(s, []); ps.get(s).push([j, (r.mx * (r.L >= 99 ? 0.51 : 0.2501) + r.tok) * 1e-6]) } /* mastery experience of an action that counts for level M: only what comes before that level, and so slowly as below it */
    const upto = (m, M) => { const id = m + ':' + M, o = mc.get(id); if (o && o.k === k) return o.c; const l = hist.get(m) || [], c = v('sum:' + id, k); row([...l.slice(o ? o.n : 0).map(([j, r]) => [j, Math.max(0, Math.min(r.mx, r.mx - (r.ml - M) * r.mk1 * T.nm[r.a.skill] / 10)) * 1e-6]), [c, -1], ...(o ? [[o.c, 1]] : [])], 0, 0); mc.set(id, { c, k, n: l.length }); return c }; for (const [s, l] of ps) sum(pc, s, l)
    for (const [j, r] of shared) {
      const { a, parts: q } = r, s = a.skill; let t = q.t, x = q.x; const its = q.items.map((i, n) => [i, 0]), add = (p, g, loss, o) => { const id = s + ' ' + p.id + (p.id[0] === 'm' ? ' ' + a.m : ''); let z = P.get(id); if (!z) P.set(id, z = { s, m: a.m, goods: new Map() }); let w = z.goods.get(g); if (!w) z.goods.set(g, w = { loss: [], o: new Map() }); w.loss.push([j, -loss]); for (const [o1, c] of o) if (c > 0) { const n = o1.b !== undefined ? 'b' + o1.b : o1.i ? 'i' + o1.i : o1.m ? 'm' + o1.m : o1.p ? 'p' + o1.p : 'c' + o1.c.name; let e = w.o.get(n); if (!e) w.o.set(n, e = { o: o1, l: [], rate: 0, one: 0 }); e.l.push([j, -c]); e.rate = Math.max(e.rate, c / r.t); e.one = Math.max(e.one, c) } }
      for (const p of q.pl) { if (p.none.t > 1e-6) { t += p.none.t; add(p, 't', p.none.t, p.o.map(z => [z, z.t])) } if (p.none.x > 1e-6) { x -= p.none.x; add(p, 'x', p.none.x, p.o.map(z => [z, z.x])) } q.items.forEach((i, n) => { const f = p.none.it[n]; if (f > 1e-7 && track.has(i)) { its[n][1] -= f; add(p, i, f, p.o.map(z => [z, z.it[n]])) } }) }
      line.set(j, Math.max(t, r.t)); if (t < r.t) line.set(j, r.t); const e = xs[s].filter(z => z[0] === j), had = e.reduce((y, z) => y + z[1], 0); if (x < had) { e.forEach((z, n) => { z[1] = n ? 0 : x }) } for (const [i, f] of its) if (f) put(i, j, f)
    }
    const L = [...line]; for (const [id, p] of P) {
      const count = new Map(); for (const w of p.goods.values()) for (const n of w.o.keys()) count.set(n, (count.get(n) || 0) + 1)
      for (const [g, w] of p.goods) { const all = []; for (const [n, e] of w.o) { const u = v('u:' + id + ' ' + n + ' ' + (typeof g === 'number' ? T.items[g] : g), k), z = e.o; all.push([u, 1]); if (g === 't') L.push([u, -1]); else if (g === 'x') xs[p.s].push([u, 1]); else put(g, u, 1)
          if (w.o.size > 1 || e.l.some((q, n) => q[1] !== w.loss[n]?.[1])) row([[u, 1], ...e.l], null, 0); const f = 1 / (e.rate * d), tie = y => row([[u, f], [y, -1]], null, 0)
          if (z.b !== undefined) tie(boost(z.b)); for (const i of z.i || []) if (!this.mat[i]) later.push(() => { if (made.has(i) && !(st0.items[i] >= 1)) tie(there(i)) })
          if (z.m && hist.has(p.m)) row([[u, f], [upto(p.m, z.m), -1e6 / this.X(z.m)], [pc.get(p.s), -1e6 / this.X(z.m)]], null, 0); if (z.p && pc.has(p.s)) row([[u, f], [pc.get(p.s), -1e8 / (z.p * this.cap[p.s])]], null, 0)
          if (z.c) { const h = 1 / (e.one * count.get(n)), c = z.c; for (const t of c.tabs) if (t[1]) put(t[0], u, -0.1 * t[1] * h); if (c.pot) put(c.pot[0], u, -h / (c.pot[1] * 6)); for (const i of c.use) put(i, u, -h); for (const [i, ok] of c.cons) put(i, u, ok ? -h / 3 : -h)
            for (const i of [...c.tabs.map(t => t[0]), ...(c.pot ? [c.pot[0]] : []), ...c.use, ...c.cons.map(q => q[0])]) if (!this.mat[i]) later.push(() => { if (made.has(i) && !(st0.items[i] >= 1)) tie(there(i)) }) } }
        row([...all, ...w.loss], null, 0) } }
    row(L, null, d, 'time2')
  }
  /* levels without which an item cannot be had at all, whichever way it is made: item -> [skill, experience] */
  must(W) {
    const T = this.T, M = new Map(), src = new Map(), add = (key, out, reqs, inp) => { if (!src.has(key)) src.set(key, { out: new Set(), reqs, inp }); for (const i of out) src.get(key).out.add(i) }
    for (const w of W) for (const r of w.list) add(r.a.key, r.out.map(z => z[0]), r.a.reqs || [], r.a.kind === 'combat' ? [] : r.inp.map(z => z[0])); for (const [i, , , rq, cost] of T.shop) add('shop' + i, [i], rq, cost.map(z => z[0])); for (const [i] of T.gloves) M.set(i, new Map()); this.mat.forEach((p, i) => { if (p) M.set(i, new Map()) }); const st = this.root(); for (let i = 0; i < this.nI; i++) if (st.items[i] > 0) M.set(i, new Map())
    for (let ch = true; ch;) { ch = false; for (const { out, reqs, inp } of src.values()) { if (inp.some(i => !M.has(i))) continue; const m = new Map(), put = (s, x) => m.set(s, Math.max(x, m.get(s) || 0)); for (const q of reqs) if (q[0] === 0) put(q[1], q[2]); for (const i of inp) for (const [s, x] of M.get(i)) put(s, x)
      for (const i of out) { const o = M.get(i); if (!o) { M.set(i, new Map(m)); ch = true } else for (const [s, x] of o) { const y = m.get(s); if (y === undefined) { o.delete(s); ch = true } else if (y < x) { o.set(s, y); ch = true } } } } }
    return M
  }
  /* a fight without familiars that bring money, and with them: their tablets have to be made. Whole seconds of a kill: no tablet in the first six (respawn, first attack) */
  tablets(r, thief, pals) {
    if (r.a.kind !== 'combat') return [r]; const S = r.side, at = this.T.styles[r.a.style].at, fm = r.fm || 0, fo = r.fo || 0, fw = r.fw || 0, sn = r.a.key === 'longer fight' ? 1 / 3 : r.sn ?? 1 / 3, b = { ...r, gp: r.gp - r.fs - fm - fo - fw, xs: S.xp ? r.xs.filter(z => !(z[0] === this.SUM && Math.abs(z[1] - S.xp * r.t) < 1e-9 * z[1])) : r.xs }, out = r.full ? [] : [b]
    const alt = (id, f, g) => { if (id === 'fam') return out.push({ ...b, alt: id, any1: sn * S.pr, inp: [] }); const each = f ? 2 : 1, q = sn * each * S.pr, x = 3 * S.gx * each * sn; out.push({ ...b, alt: id, gp: b.gp + r.fs + g, xs: [...b.xs, [this.SUM, x * (SUMXP(thief.level) + (f ? SUMXP(f.level) : 0))]], inp: [[thief.i, q], ...(f ? [[f.i, q]] : [])] }) }
    if (!r.full) return out; alt('fam'); if (r.fs > 1e-9) alt('thief', null, 0); if (fo > 1e-9) alt('occ', pals.occ, fo); if (fw > 1e-9) alt('wolf', pals.wolf, fw); if (fm > 1e-9) alt('main', pals[at], fm); return out
  }
  /* one fight as several columns, by how fast the weapon is: each needs one of its weapons (null = without) */
  armed(r) {
    if (!r.arms) return [r]; const l = r.arms.slice().sort((a, b) => a[1] - b[1]), out = []; let c = null
    for (const [ids, t] of l) { if (!ids) { out.push({ ...r, t }); break } if (!c || t > 1.25 * c.t) out.push(c = { ...r, t, any: [] }); c.any.push(...ids) } for (const z of out) if (z.any) z.any = [...new Set(z.any)].sort((a, b) => a - b); return out
  }
  /* fights that bring less of everything and need more than another one of the same window are left out: their time can go to the other one */
  thin(list, track) {
    const L = list.map(r => { const m = new Map(); let g = r.gp; for (const [i, q] of r.out) if (track.has(i)) m.set(i, (m.get(i) || 0) + q / r.t); else g += q * (this.sell[i] || 0); m.set('g', g / r.t); if (!r.alt && r.fs !== undefined) { m.set('g0', (g - r.fs - (r.fm || 0) - (r.fo || 0) - (r.fw || 0)) / r.t); m.set('fw', (r.fw || 0) / r.t); m.set('fm', (r.fm || 0) / r.t); m.set('fo', (r.fo || 0) / r.t) } for (const [s, q] of r.xs) m.set('x' + s, (m.get('x' + s) || 0) + q / r.t); return { r, m, n: r.need / r.t } }), out = []
    const top = new Map(); for (const z of L) for (const [k, x] of z.m) if (x > (top.get(k) || 0)) top.set(k, x); for (const z of L) { z.s = 0; for (const [k, x] of z.m) if (x > 0) z.s += x / top.get(k); z.f = z.r.a.reqs.filter(q => q[0] === 0).every(q => q[2] <= 1); z.n0 = z.r.alt ? 0 : (z.r.sn || 0) / z.r.t; z.n1 = (z.r.rl || 0) / z.r.t; z.q = z.r.alt ? [...z.r.inp.map(q => q[1]), z.r.any1 || 0].map(q => q / z.r.t) : null }
    const E = 1e-12, fs = L.filter(z => z.r.a.kind === 'combat').sort((a, b) => b.s - a.s), dead = new Set(), good = fs.filter(z => z.f), under = (a, b) => {
      if (b.n > a.n + E || (b.r.tier || 0) > (a.r.tier || 0) || b.n0 > a.n0 + E || b.r.cap && Object.entries(b.r.cap).some(([s, y]) => y > (a.r.cap?.[s] ?? 0)) || b.r.any && !(a.r.any && a.r.any.every(i => b.r.any.includes(i)))) return false
      if (b.q && (b.r.alt !== a.r.alt || b.q.some((x, n) => x > a.q[n] + E)) || (!b.q && a.q ? a.n1 > E : a.n1 > b.n1 + E)) return false; for (const [k, x] of a.m) if ((b.m.get(k) || 0) < x) return false; return true }
    for (const a of fs) { let n = 0; for (const b of good) { if (b === a || dead.has(b)) continue; if (b.s < a.s || ++n > 400) break; if (under(a, b)) { dead.add(a); break } } }      // only the best ones are tried: it saves columns, nothing depends on it
    return L.filter(z => !dead.has(z)).map(z => z.r)
  }
}
module.exports = { Window }
if (require.main === module) {
  const fs = require('fs'), path = require('path'), T = JSON.parse(fs.readFileSync(__dirname + '/tables.json')), g = process.argv[2], pl = JSON.parse(fs.readFileSync(path.join(__dirname, '../runs/plans', g + '.json')))
  const P = new Window(T, T.goals[g]).build(T.goals[g], pl.seconds, +process.argv[4] || 1.3), fd = fs.openSync(process.argv[3], 'w'); P.id = g; const { rows, ...rest } = P
  fs.writeSync(fd, JSON.stringify(rest).slice(0, -1) + ',"rows":['); for (let n = 0; n < rows.length; n += 5000) fs.writeSync(fd, (n ? ',' : '') + rows.slice(n, n + 5000).map(r => JSON.stringify(r)).join(',')); fs.writeSync(fd, ']}'); fs.closeSync(fd); console.log(g, 'windows', P.edges.length, 'columns', P.col.n.length, 'rows', rows.length)
}
