'use strict'
/* Third lower bound: time cut into windows. early.js says what can exist and how good every action can be at the end of a window at the latest;
   a linear program then shares out the seconds of all windows: materials, money, food, levels and mastery have to be earned one after the other,
   so - unlike in early.js - the time for all the parts of a goal adds up. Every real plan is a feasible point, also one with other pauses.
   node window.js goal file.json [ratio of the windows]      engine/window.py solves it */
const { Early } = require('./early.js'), GP = 1e-3
class Window extends Early {
  windows(goal, UB, ratio) {
    const W = [], F = process.env.WCACHE; if (F && require('fs').existsSync(F)) return require('v8').deserialize(require('fs').readFileSync(F)); let next = 60; this.all = true; const many = goal.xp.length > 3      // with few skills the bands bring next to nothing
    this.snap = (tau, xp, gp, amt) => { if (tau < next && tau < UB) return; W.push({ end: tau, list: many ? this.banded(goal) : this.list.map(r => ({ ...r })), xp: Array.from(xp), gp }); next = tau * ratio }
    this.run(goal, 0.05, UB); if (F) require('fs').writeFileSync(F, require('v8').serialize(W)); return W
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
  build(goal, UB, ratio) {
    const T = this.T, W = this.windows(goal, UB, ratio), st0 = this.root(), F = new Map(T.food), col = { t: [], w: [], n: [] }, rows = [], v = (n, w, t = 0) => { col.n.push(n); col.w.push(w); col.t.push(t); return col.n.length - 1 }
    // items that something needs; the others are money at once
    const track = new Set([...goal.items.map(z => z[0]), ...F.keys()]); for (const w of W) for (const r of w.list) for (const [i] of r.inp) if (!this.mat[i]) track.add(i); for (const [i, , , , cost] of T.shop) if (track.has(i)) for (const [j] of cost) track.add(j)
    const keyed = new Set(); for (const w of W) for (const r of w.list) for (const q of r.a.reqs) if (q[0] === 2 && !(st0.items[q[1]] >= q[2]) && !this.mat[q[1]]) { keyed.add(q[1]); track.add(q[1]) } for (const w of W) for (const r of w.list) for (const [ids] of r.arms || []) for (const i of ids || []) { keyed.add(i); track.add(i) } for (const [i, , , , cost] of T.shop) if (track.has(i)) for (const [j] of cost) track.add(j)      // weapons, and things that open an action (keys, cleared dungeons)
    const made = new Map(), stock = new Map(), G = { gp: -1, hp: -1 }, X = T.skills.map(() => -1)
    const got = T.skills.map(() => []), mrow = new Map(goal.mxp.map(z => [z[0], []])), pool = new Map(), ends = []
    W.forEach((w, k) => {
      const d = w.end - (k ? W[k - 1].end : 0), time = [], gp = [], hp = [], xs = T.skills.map(() => []), it = new Map(), put = (i, j, q) => { if (!it.has(i)) it.set(i, []); it.get(i).push([j, q]) }, gate = new Map(), opens = new Map(), hold = new Map(), runs = [], row = (l, lo, hi, tag = '') => rows.push({ w: k, l, lo, hi, tag })
      for (const r of this.thin(w.list.flatMap(r => this.armed(r)), track)) {
        const j = v(r.a.key, k, r.t); time.push([j, r.t]); if (r.slot !== undefined) (runs[r.slot] ||= []).push(j); let g = r.gp; for (const [i, q] of r.out) if (track.has(i)) put(i, j, q); else g += q * (this.sell[i] || 0); for (const [i, q] of r.inp) if (this.mat[i]) g -= q * this.mat[i]; else put(i, j, -q); if (g) gp.push([j, g * GP]); if (r.need) hp.push([j, -r.need / 1000])
        for (const [s, q] of r.xs) if (q) { xs[s].push([j, q]); got[s].push([j, q, Math.max(0, ...r.a.reqs.filter(z => z[0] === 0 && z[1] === s).map(z => z[2])), r.cap?.[s] ?? 0]) } for (const q of r.a.reqs) if (q[0] === 0 && q[2] > st0.xp[q[1]] + 1) { const id = q[1] + ':' + q[2]; if (!gate.has(id)) gate.set(id, []); gate.get(id).push([j, r.t]) } if (r.any) { const id = r.any.join(); if (!hold.has(id)) hold.set(id, [r.any, []]); hold.get(id)[1].push([j, r.t]) } for (const q of r.a.reqs) if (q[0] === 2 && keyed.has(q[1])) { if (!opens.has(q[1])) opens.set(q[1], []); opens.get(q[1]).push([j, r.t, q[2]]) }
        if (r.a.m >= 0 && r.mx) { const s = r.a.skill; if (mrow.has(r.a.m)) mrow.get(r.a.m).push([j, r.mx]); if (!pool.has(s)) pool.set(s, []); pool.get(s).push([j, r.mx * 0.5 + r.tok]) }
      }
      row(time, null, d, 'time')
      for (let n = 1; n < 20; n++) if (runs[n]) row([...runs[n].map(j => [j, 1]), ...(runs[n - 1] || []).map(j => [j, -1])], null, 1)      // a course is run slot by slot
      for (const i of track) if (it.has(i) || stock.has(i)) { if (this.sell[i]) { const j = v('sell:' + T.items[i], k); put(i, j, -1); gp.push([j, this.sell[i] * GP]) } if (F.has(i)) { const j = v('eat:' + T.items[i], k); put(i, j, -1); hp.push([j, F.get(i) / 100]) } }
      for (const [i, , n, , cost] of T.shop) if (track.has(i)) { const j = v('shop:' + T.items[i], k); put(i, j, n); gp.push([j, -this.shop.get(i)[1] * GP]); for (const [c, q] of cost) if (track.has(c)) put(c, j, -q) } for (const [i, p, n] of T.gloves) if (track.has(i)) { const j = v('glove:' + T.items[i], k); put(i, j, n); gp.push([j, -p * GP]) }
      for (const i of keyed) { const l = (it.get(i) || []).filter(z => z[1] > 0), o = made.get(i); if (!l.length && o === undefined) { if (opens.has(i)) row(opens.get(i).map(([a, t]) => [a, t / d]), null, st0.items[i] || 0); continue } const s = v('made:' + T.items[i], k); row([...l, [s, -1], ...(o === undefined ? [] : [[o, 1]])], o === undefined ? -(st0.items[i] || 0) : 0, o === undefined ? -(st0.items[i] || 0) : 0); made.set(i, s); if (opens.has(i)) row([...opens.get(i).map(([a, t, q]) => [a, t * q / d]), [s, -1]], null, 0) }
      for (const [ids, l] of hold.values()) if (!ids.some(i => st0.items[i] >= 1)) row([...l.map(([a, t]) => [a, t / d]), ...ids.filter(i => made.has(i)).map(i => [made.get(i), -1])], null, 0)      // no longer with a weapon than there is one
      for (const [i, l] of it) { const s = v('stock:' + T.items[i], k), o = stock.get(i); row([...l, [s, -1], ...(o === undefined ? [] : [[o, 1]])], o === undefined ? -(st0.items[i] || 0) : 0, o === undefined ? -(st0.items[i] || 0) : 0); stock.set(i, s) }
      for (const [n, l] of [['gp', gp], ['hp', hp]]) { const s = v('stock:' + n, k), c = n === 'gp' ? -(st0.gp || 0) * GP : 0; row([...l, [s, -1], ...(k ? [[G[n], 1]] : [])], k ? 0 : c, k ? 0 : c); G[n] = s }
      xs.forEach((l, s) => { const m = this.X(99) + 1, j = v('xp:' + T.skills[s], k); row([...l.map(([a, q]) => [a, q / m]), [j, -1], ...(k ? [[X[s], 1]] : [])], k ? 0 : -st0.xp[s] / m, k ? 0 : -st0.xp[s] / m); X[s] = j; for (const [id, z] of gate) { const [q, x] = id.split(':').map(Number); if (q === s) row([...z.map(([a, t]) => [a, t / d]), [j, -m / (x - 1)]], null, 0) } })
      for (const [s] of goal.xp) row([[X[s], 1]], null, w.xp[s] / (this.X(99) + 1) * (1 + 1e-6), 'cap')      // never more than early.js allows
      ends.push({ items: goal.items.map(([i, q]) => [stock.get(i) ?? -1, q]), xp: goal.xp.map(([s, x]) => [X[s], x / (this.X(99) + 1)]), gp: goal.gp ? [G.gp, goal.gp * GP] : null })
    })
    // mastery over the whole plan: own experience and a share of the pool, which can be spent only once
    const M = []; const sp = new Map(); for (const [m, x] of goal.mxp) { const s = T.mskill[m], j = v('spend:' + T.mids[m], -1); if (!sp.has(s)) sp.set(s, []); sp.get(s).push([j, -1e-6]); M.push({ l: [...mrow.get(m).map(([a, q]) => [a, q * 1e-6]), [j, 1e-6]], lo: x * 1e-6 }) } for (const [s, l] of sp) M.push({ l: [...(pool.get(s) || []).map(([a, q]) => [a, q * 1e-6]), ...l], lo: 0 })
    // the first x experience of a skill can only come from what is open with less: so for every level that opens something, up to the goal
    for (const [s, x] of goal.xp) for (const y of new Set([...got[s].map(z => z[2]).filter(z => z > st0.xp[s] + 1 && z < x), ...this.bands(s, x), x])) { const B = this.bands(s, x), top = B.length ? B.find(b => b >= y * (1 - 1e-12)) : Infinity; M.push({ l: got[s].filter(z => z[2] < y && z[3] <= top).map(([a, q]) => [a, q / (this.X(99) + 1)]), lo: (y - st0.xp[s]) / (this.X(99) + 1) * (1 - 1e-9) }) }
    return { goal: goal.label, ub: UB, edges: W.map(w => w.end), col, rows, ends, M }
  }
  /* one fight as several columns, by how fast the weapon is: each needs one of its weapons (null = without) */
  armed(r) {
    if (!r.arms) return [r]; const l = r.arms.slice().sort((a, b) => a[1] - b[1]), out = []; let c = null
    for (const [ids, t] of l) { if (!ids) { out.push({ ...r, t }); break } if (!c || t > 1.25 * c.t) out.push(c = { ...r, t, any: [] }); c.any.push(...ids) } for (const z of out) if (z.any) z.any = [...new Set(z.any)].sort((a, b) => a - b); return out
  }
  /* fights that bring less of everything and need more than another one of the same window are left out: their time can go to the other one */
  thin(list, track) {
    const L = list.map(r => { const m = new Map(); let g = r.gp; for (const [i, q] of r.out) if (track.has(i)) m.set(i, (m.get(i) || 0) + q / r.t); else g += q * (this.sell[i] || 0); m.set('g', g / r.t); for (const [s, q] of r.xs) m.set('x' + s, (m.get('x' + s) || 0) + q / r.t); return { r, m, n: r.need / r.t } }), out = []
    const fs = L.filter(z => z.r.a.kind === 'combat').sort((a, b) => b.m.size - a.m.size || (a.r.a.key < b.r.a.key ? -1 : 1)), reqs = r => r.a.reqs.filter(q => q[0] === 0).every(q => q[2] <= 1), dead = new Set()
    for (const a of fs) for (const b of fs) { if (a === b || dead.has(b) || !reqs(b.r) || b.n > a.n + 1e-12 || b.r.cap && Object.entries(b.r.cap).some(([s, y]) => y > (a.r.cap?.[s] ?? 0)) || b.r.any && !(a.r.any && a.r.any.every(i => b.r.any.includes(i)))) continue; let ok = true; for (const [k, x] of a.m) if ((b.m.get(k) || 0) < x) { ok = false; break } if (ok) { dead.add(a); break } }
    return L.filter(z => !dead.has(z)).map(z => z.r)
  }
}
module.exports = { Window }
if (require.main === module) {
  const fs = require('fs'), path = require('path'), T = JSON.parse(fs.readFileSync(__dirname + '/tables.json')), g = process.argv[2], pl = JSON.parse(fs.readFileSync(path.join(__dirname, '../runs/plans', g + '.json')))
  const P = new Window(T, T.goals[g]).build(T.goals[g], pl.seconds, +process.argv[4] || 1.3), fd = fs.openSync(process.argv[3], 'w'); P.id = g; const { rows, ...rest } = P
  fs.writeSync(fd, JSON.stringify(rest).slice(0, -1) + ',"rows":['); for (let n = 0; n < rows.length; n += 5000) fs.writeSync(fd, (n ? ',' : '') + rows.slice(n, n + 5000).map(r => JSON.stringify(r)).join(',')); fs.writeSync(fd, ']}'); fs.closeSync(fd); console.log(g, 'windows', P.edges.length, 'columns', P.col.n.length, 'rows', rows.length)
}
