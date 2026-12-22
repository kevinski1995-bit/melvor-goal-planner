'use strict'
/* The rest of a long plan as one linear program.
   A plan is cut into phases. In every phase the state (upgrades, obstacles, levels, pool steps, total mastery) is the one of the plan, so all rates are fixed numbers. The program decides how long each action with each
   variant runs in each phase: masteries, materials, tablets, potions, money and mastery pools are balanced from phase to phase. Fights, the agility course and purchases stay where they are in the plan.
   This sees all dependencies at once, which changing one block at a time cannot. build() makes a plan out of the solution, block by block, every number measured on the way.
   node flow.js <goal> <plan.json> <out> <phases> [from hour] */
const fs = require('fs'), path = require('path'), { Short } = require('./core.js'), X99 = 13034431, SEG = [0, 547953, 1629200, 3972294, X99].map(x => x / X99)      // levels 66, 78 and 87
/* blocks that stay as they are: purchases, fights, the course, marks, and single pieces of equipment that are made */
const isFixed = (P, x, used) => x.k === 'buy' || x.k === 'item' && !(used && used.has(x.i)) || x.k === 'do' && (x.a === 'AGI' || P.act(x.a).kind === 'combat' || x.u[0] === 'marks' || x.u[0] === 'have' && x.u[2] <= 5 && (P.gearItem[x.u[1]] || P.eqItem[x.u[1]]) > 0)
/* ends of the phases: about the same time of free blocks in each */
const cutAt = (P, p, k0, K) => {
  const N = p.genes.length, t = []; let sum = 0; for (let k = k0; k < N; k++) { const x = p.genes[k]; sum += isFixed(P, x) ? 0.1 * (p.snap[k + 1][0] - p.snap[k][0]) : p.snap[k + 1][0] - p.snap[k][0]; t.push(sum) }
  const c = [k0]; for (let f = 1; f < K; f++) { const k = k0 + t.findIndex(z => z >= sum * f / K) + 1; if (k > c[c.length - 1] && k < N) c.push(k) } c.push(N); return c
}
/* state a phase is computed with: levels, marks of its start, upgrades, pool and masteries of its middle */
const middle = (P, p, a, b) => { const t = (p.snap[a][0] + p.snap[b][0]) / 2; let k = a; while (k < b && p.snap[k + 1][0] <= t) k++; return p.snap[k][1] }
const model = (P, p, cuts, opt = {}) => {
  const T = P.T, K = cuts.length - 1, st0 = p.snap[cuts[0]][1], WC = T.skills.indexOf('melvorD:Woodcutting'), nS = T.skills.length, nI = P.nI, g0 = P.goal
  // columns: time, entries; meta = phase, kind, action or item, variant, part
  const cost = [], lo = [], up = [], meta = [], flow = [], I = [], J = [], V = [], rhs = [], rname = []
  const row = (n, r = 0) => { rhs.push(r); rname.push(n); return rhs.length - 1 }, put = (c, l, u, m) => { cost.push(c); lo.push(l); up.push(u); meta.push(m); return cost.length - 1 }, set = (j, r, v) => { if (v && r >= 0) { I.push(r); J.push(j); V.push(v) } }, col = (c, l, u, m, e) => { const j = put(c, l, u, m); for (const [r, v] of e) set(j, r, v); return j }
  const KIND = { P: 0, D: 1, W: 2, G: 3, pay: 4, two: 5, sell: 6, shop: 7, fight: 8, stock: 9, glove: 10, money: 11, pool: 12, xp: 13, done: 14 }
  // things in a flow: items, money, pools, experience, mastery (parts), mastery of a tree
  const GP = nI, PO = nI + 1, XP = PO + nS, MA = XP + nS, nP = SEG.length - 1, TW = MA + T.mids.length * nP, NK = TW + T.mids.length
  // widths of the parts of every mastery that is still open
  const need = new Map(), goalM = new Set(g0.mxp.map(z => z[0])); T.mids.forEach((_, m) => { if (T.mskill[m] === P.AGI) return; const x0 = st0.mxp[m]; for (let j = 0; j < nP; j++) { const a = Math.max(x0, SEG[j] * X99), b = SEG[j + 1] * X99; if (b > a + 1) need.set(m * nP + j, [a, b]) } })
  const states = [], raw = [], w0 = Date.now(), keys = P.keys.filter(k => k !== 'AGI' && !['combat', 'agility'].includes(P.act(k).kind)), acc = new Float64Array(NK), hit = []; const plus = (k, v) => { if (!v) return; if (acc[k] === 0) hit.push(k); acc[k] += v; if (acc[k] === 0) acc[k] = 1e-300 }
  const flowOf = (r, w, s) => { for (let n = 0; n < r.n; n++) { const i = r.it[n], q = r.iq[n] * w; if (q < 0 && P.mat[i]) plus(GP, q * P.mat[i]); else plus(i, q) } plus(GP, r.gp * w); if (P.cap[s] && s !== P.AGI) plus(PO + s, r.pool * w); plus(XP + s, r.xp * w); for (const z of r.xp2) plus(XP + z[0], z[1] * w) }
  const take = n => { const k = Int32Array.from(hit), v = new Float64Array(k.length); for (let z = 0; z < k.length; z++) { v[z] = acc[k[z]] / n; acc[k[z]] = 0 } hit.length = 0; return [k, v] }
  const mids = cuts.slice(1).map((b, f) => middle(P, p, cuts[f], b))
  for (let f = 0; f < K; f++) {
    const S0 = p.snap[cuts[f]][1], M = mids[f], st = P.copy(M); st.xp.set(S0.xp); for (let s = 0; s < nS; s++) if (M.xp[s] >= X99 && S0.xp[s] < X99) st.xp[s] = M.xp[s]; st.cm = undefined
    const can = q => q[0] === 3 ? S0.marks[q[1]] >= Math.min(1, q[2]) : q[0] === 2 ? P.shop.has(q[1]) || P.glove.has(q[1]) || P.has(M, q) : P.has(q[0] === 0 ? st : M, q)
    // a skill the plan has finished before: its pool is spent, but whoever works on it later than the plan does still has it
    for (let s = 0; s < nS; s++) if (P.cap[s]) { let top = 0; for (let k = cuts[0]; k <= cuts[f + 1]; k += 7) top = Math.max(top, p.snap[k][1].pool[s] / P.cap[s]); const open = P.mOf[s].some(m => M.mxp[m] < X99 - 1); if (!open && top > 0.5) st.pool[s] = Math.max(st.pool[s], Math.min(1, top) * P.cap[s] * 1.000001) }
    states.push(st)
    for (const key of keys) {
      const l = T.tiers[key], a0 = T.acts[l[0]], s = a0.skill, m = a0.m, two = !!a0.two; if (!a0.reqs.every(q => q[0] === 1 || can(q))) continue
      const own = m >= 0 && !two ? st.mxp[m] : 0, setM = x => { if (m >= 0 && !two) st.mxp[m] = x }, tier = () => l.length < 2 || m < 0 ? a0 : P.tier(st, key), gears = new Map(), full = m < 0 || M.mxp[m] >= X99 - 1
      const gearOf = (a, c) => { const k = (a.idx || 0) * 2 + (a.combos[c].gl ? 1 : 0); let g = gears.get(k); if (!g) gears.set(k, g = a.gear.length ? P.gearFor(st, a, c, m >= 0 ? ['mxp', m] : ['xp', s]) : []); return g }
      // points of the mastery at which rates are taken: its state now, and two in each open part
      const pts = [[-1, full ? X99 + 1 : Math.max(M.mxp[m], S0.mxp[m]), 1]]; if (two) pts[0][1] = 0; else if (m >= 0) for (let j = 0; j < nP; j++) { const w = need.get(m * nP + j); if (w) for (let y = 0; y < 2; y++) pts.push([j, w[0] + (w[1] - w[0]) * (y + .5) / 2, (w[1] - w[0]) / 2]) }
      const sv = two ? a0.two.map(b => [b.m, st.mxp[b.m]]) : null, open = two && a0.two.some(b => st0.mxp[b.m] < X99 - 1); if (two) for (const b of a0.two) if (st0.mxp[b.m] < X99 - 1) st.mxp[b.m] = 0.5 * X99
      a0.combos.forEach((c, ci) => {
        if (!c.reqs.every(can)) return; const give = c.use.filter(i => st.items[i] < 1); for (const i of give) st.items[i] += 1
        for (let z = 0; z < pts.length;) {
          const j = pts[z][0]; if (j < 0) { setM(pts[z][1]); const a = tier(), r = P.at(P.ctx(st, a, ci, gearOf(a, ci)), st); flowOf(r, 1, s); if (open) for (const [m, x] of r.per) if (st0.mxp[m] < X99 - 1) plus(TW + m, x); raw.push([f, open ? KIND.W : KIND.P, key, ci, full || two ? 1 : 0, ...take(1)]); z++; continue }
          let t = 0, w = 0; for (; z < pts.length && pts[z][0] === j; z++) { setM(pts[z][1]); const a = tier(), r = P.at(P.ctx(st, a, ci, gearOf(a, ci)), st), dt = pts[z][2] / r.mxp; if (!(r.mxp > 0)) continue; t += dt; w += pts[z][2]; flowOf(r, dt, s) }
          if (t > 0) { plus(MA + m * nP + j, w); raw.push([f, KIND.D, key, ci, j, ...take(t)]) } else take(1)
        }
        for (const i of give) st.items[i] -= 1
      })
      if (sv) for (const [m, v] of sv) st.mxp[m] = v; setM(own)
    }
  }
  if (opt.log) console.log('rates', raw.length, Date.now() - w0, 'ms')
  // things that something uses up
  const used = new Set(); for (const z of raw) for (let n = 0; n < z[5].length; n++) if (z[5][n] < nI && z[6][n] < 0) used.add(z[5][n])
  const fix = [], own = new Float64Array(T.mids.length); for (let f = 0; f < K; f++) { const d = { it: new Float64Array(nI), gp: 0, pool: new Float64Array(nS), xp: new Float64Array(nS), t: 0 }; for (let k = cuts[f]; k < cuts[f + 1]; k++) { const g = p.genes[k]; if (!isFixed(P, g, used)) continue; const a = p.snap[k][1], b = p.snap[k + 1][1]; d.t += p.snap[k + 1][0] - p.snap[k][0]; for (let i = 0; i < nI; i++) d.it[i] += b.items[i] - a.items[i]; d.gp += b.gp - a.gp; for (let s = 0; s < nS; s++) { d.pool[s] += b.pool[s] - a.pool[s]; d.xp[s] += b.xp[s] - a.xp[s] } for (const [w, i, x] of p.logs[k]) if (w === 'sell') { d.it[i] += x; d.gp -= x * P.sell[i] } if (g.k === 'do' && g.a !== 'AGI') { const m = P.act(g.a).m; if (m >= 0) own[m] += Math.max(0, b.mxp[m] - a.mxp[m]) } } fix.push(d) }
  for (const d of fix) for (let i = 0; i < nI; i++) if (d.it[i] < -1e-6) used.add(i)
  // rows of each phase: what comes from before, is made and is used
  const at = [], keepR = [], ord = Array.from({ length: K }, () => new Map()), step = n => [0, 0.1, 0.25, 0.5, 0.95][n], isP = s => P.cap[s] > 0 && s !== P.AGI
  // least that stays in each pool at the end of a phase. Where a skill is finished it may be used up, but only at the very end: so it pays for the last part of masteries, not for their slow first levels (rows k)
  const low = states.map((_, f) => T.skills.map((_, s) => { if (!isP(s)) return 0; const n = P.poolStep(states[f], s), open = P.mOf[s].some(m => mids[f].mxp[m] < X99 - 1); return f + 1 < K && open && p.snap[cuts[f + 1]][1].pool[s] >= step(n) * P.cap[s] - 1 ? step(n) * P.cap[s] : 0 }))
  for (let f = 0; f < K; f++) {
    const d = fix[f], r = new Int32Array(TW + T.mids.length).fill(-1), kr = new Int32Array(nS).fill(-1); at.push(r); keepR.push(kr); let gp = d.gp + (f ? 0 : st0.gp); for (const i of used) r[i] = row('i' + i + '|' + f, -d.it[i] - (f ? 0 : st0.items[i])); for (let i = 0; i < nI; i++) if (r[i] < 0 && d.it[i] > 0 && P.enough[i] < 1e12) gp += Math.max(0, d.it[i] - 1) * P.sell[i]; r[GP] = row('gp|' + f, -gp)
    for (let s = 0; s < nS; s++) { if (isP(s)) { r[PO + s] = row('p' + s + '|' + f, -d.pool[s] - (f ? 0 : st0.pool[s])); const n = P.poolStep(states[f], s); if (low[f][s] === 0 && n > 0) kr[s] = row('k' + s + '|' + f, step(n) * P.cap[s] - d.pool[s] - (f ? 0 : st0.pool[s])) } r[XP + s] = row('x' + s + '|' + f, -d.xp[s] - (f ? 0 : st0.xp[s])) }
    for (const m of P.mOf[WC]) r[TW + m] = row('w' + m + '|' + f)
  }
  // progress of every part of a mastery, phase by phase: a later part never gets ahead of an earlier one
  for (const [k, w] of need) {
    const m = Math.floor(k / nP), j = k % nP, W = w[1] - w[0], d = Math.min(own[m], W), nx = j + 1 < nP ? need.get(k + 1) : null; own[m] -= d; for (let f = 0; f < K; f++) at[f][MA + k] = row('m' + m + '.' + j + '|' + f, f ? 0 : -d)
    for (let f = 0; f < K; f++) { const c = col(0, f + 1 === K && goalM.has(m) ? W : 0, W, [f, KIND.done, m, 0, j], [[at[f][MA + k], -1], [f + 1 < K ? at[f + 1][MA + k] : -1, 1]]); if (j) { const o = ord[f].get(k); if (o >= 0) set(c, o, -1 / W) } if (nx && f + 1 < K) { const o = row('o' + m + '.' + j + '|' + f); ord[f].set(k + 1, o); set(c, o, 1 / W) } }
  }
  for (const [f, kind, key, ci, j, k, v] of raw) {
    const r = at[f], kr = keepR[f], c = put(1, 0, Infinity, [f, kind, key, ci, j]); flow[c] = [k, v]; let gp = 0, all = 0
    for (let n = 0; n < k.length; n++) { const i = k[n], q = v[n]; if (i === GP) { gp += q; all += q } else if (i < nI) { if (q > 0) all += q * P.sell[i]; if (r[i] >= 0) set(c, r[i], q); else if (P.enough[i] < 1e12) gp += q * P.sell[i] } else { set(c, r[i], q); if (i < XP && kr[i - PO] >= 0) set(c, kr[i - PO], q) } }
    set(c, r[GP], gp)
    if (kind === KIND.P && all > 50 && all > gp * 1.0001) { const c = put(1, 0, Infinity, [f, KIND.G, key, ci, j]); flow[c] = [k, v]; for (let n = 0; n < k.length; n++) { const i = k[n], q = v[n]; if (i < nI && q < 0 || i > GP && i < MA) { set(c, r[i], q); if (i < XP && kr[i - PO] >= 0) set(c, kr[i - PO], q) } } set(c, r[GP], all) }
  }
  for (const [k] of need) { const m = Math.floor(k / nP), j = k % nP, s = T.mskill[m]; for (let f = 0; f < K; f++) { const r = at[f]; col(0, 0, Infinity, [f, KIND.pay, m, 0, j], [[r[MA + k], 1], [r[PO + s], -1], [j < nP - 1 ? keepR[f][s] : -1, -1]]); if (s === WC) col(0, 0, Infinity, [f, KIND.two, m, 0, j], [[r[MA + k], 1], [r[TW + m], -1]]) } }
  for (let f = 0; f < K; f++) {
    const r = at[f], n = at[f + 1]
    for (const i of used) { if (P.sell[i] > 0 && P.enough[i] < 1e12) col(0, 0, Infinity, [f, KIND.sell, i, 0, 0], [[r[i], -1], [r[GP], P.sell[i]]]); if (P.glove.has(i)) { const [, gp, n] = P.glove.get(i); col(0, 0, Infinity, [f, KIND.glove, i, 0, 0], [[r[i], n], [r[GP], -gp]]) } }
    for (const [i, [, gp, q, rq, c]] of P.shop) if (used.has(i) && !P.mat[i] && rq.every(z => P.has(states[f], z)) && c.every(([j]) => P.mat[j] || used.has(j))) { const e = new Map([[r[i], q]]); let g = -gp; for (const [j, x] of c) if (P.mat[j]) g -= x * P.mat[j]; else e.set(r[j], (e.get(r[j]) || 0) - x); e.set(r[GP], g); col(1e-3, 0, Infinity, [f, KIND.shop, i, 0, 0], e) }
    P.estimate(states[f]); for (const i of used) { const l = P.sources(P.live(states[f]), 'item', i); if (!l.length) continue; let b = null; for (const z of l) if (!b || z[1] < b[1]) b = z; if (b && b[1] < 1e7) col(b[1], 0, Infinity, [f, KIND.fight, i, 0, 0], [[r[i], 1]]) }
    // what is left goes to the next phase
    if (n) { for (const i of used) col(0, 0, Infinity, [f, KIND.stock, i, 0, 0], [[r[i], -1], [n[i], 1]]); col(0, 0, Infinity, [f, KIND.money, 0, 0, 0], [[r[GP], -1], [n[GP], 1]]) }
    const S1 = p.snap[cuts[f + 1]][1]
    for (let s = 0; s < nS; s++) {
      if (isP(s)) col(0, low[f][s], P.cap[s], [f, KIND.pool, s, 0, 0], [[r[PO + s], -1], ...(n ? [[n[PO + s], 1], [keepR[f + 1][s], 1]] : [])])
      col(0, n ? Math.min(S1.xp[s], X99) * (1 - 1e-9) : P.gXp[s] || 0, Infinity, [f, KIND.xp, s, 0, 0], [[r[XP + s], -1], ...(n ? [[n[XP + s], 1]] : [])])
    }
  }
  const name = k => k < nI ? 'i' + k : k === GP ? 'gp' : k < XP ? 'p' + (k - PO) : k < MA ? 'x' + (k - XP) : k < TW ? 'm' + Math.floor((k - MA) / nP) + '.' + (k - MA) % nP : 'w' + (k - TW)
  return { K, cuts, cost, lo, up, meta, flow: { get: j => flow[j] && [...flow[j][0]].map((k, n) => [name(k), flow[j][1][n]]) }, I, J, V, rhs, rname, fix, states, KIND, used, need }
}
/* only the columns that are used: all that build() needs */
const sol = (M, x, y) => { const pr = Array.from({ length: M.K }, () => ({})); M.rname.forEach((n, r) => { if (y[r] > 1e-12 && n[0] !== 'o') { const [k, f] = n.split('|'); pr[f][k] = y[r] } }); const c = []; for (let j = 0; j < x.length; j++) if (x[j] > 1e-9) c.push([j, x[j]]); return { K: M.K, cuts: M.cuts, KIND: M.KIND, price: pr, used: [...M.used], fixT: M.fix.map(d => d.t), x: c.map(z => z[1]), meta: c.map(z => M.meta[z[0]]), cost: c.map(z => M.cost[z[0]]), flow: c.map(z => M.flow.get(z[0]) || null) } }
const load = o => ({ ...o, price: o.price.map(l => new Map(Object.entries(l))), used: new Set(o.used), fix: o.fixT.map(t => ({ t })), flow: o.flow.map(z => z && new Map(z)) })
const save = (M, f) => {
  const b = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength), inf = l => Float64Array.from(l, x => x === Infinity ? 1e30 : x); fs.writeFileSync(f + '.bin', Buffer.concat([b(Int32Array.from(M.I)), b(Int32Array.from(M.J)), b(Float64Array.from(M.V)), b(Float64Array.from(M.cost)), b(inf(M.lo)), b(inf(M.up)), b(Float64Array.from(M.rhs)), b(Int32Array.from(M.meta, z => z[0])), b(Int32Array.from(M.meta, z => z[1]))]))
  fs.writeFileSync(f + '.json', JSON.stringify({ nnz: M.V.length, n: M.cost.length, m: M.rhs.length, K: M.K, kinds: M.KIND, rows: M.rname }))
}
/* plays genes from k on without asking for the goal; repairs up to so many times */
const run = (P, q, k, fixes, limit = Infinity) => {
  for (let n = 0; ; n++) try { q.snap.length = k + 1; q.logs.length = q.n.length = k; for (; k < q.genes.length; k++) { const [t, s0] = q.snap[k], st = P.copy(s0); st.cm = s0.cm; P.did = 0; const t2 = P.play(st, t, q.genes[k], k, limit, null); q.snap.push([t2, st]); q.logs.push(st.log); q.n.push(P.did) } return true }
  catch (e) { if (!(e instanceof Short)) throw e; if (n >= fixes || e.kind === 'late' || e.kind === 'no' && !e.at) return e; const z = P.fix(q, e); if (z === null) return e; k = z }
}
/* the plan that does what the solution x says */
const build = (P, p, M, x, opt = {}) => {
  const T = P.T, { K, cuts, KIND } = M, log = opt.log, h = s => (s / 3600).toFixed(1), k0 = cuts[0]; let q = P.plan(p.genes.slice(0, k0)); q.snap = p.snap.slice(0, k0 + 1); q.logs = p.logs.slice(0, k0); q.n = p.n.slice(0, k0)
  let paidS = null; P.exact = true; P.temp = 12; const S = () => q.snap[q.genes.length][1], now = () => q.snap[q.genes.length][0], stat = { blocks: 0, repaired: 0, fixT: 0 }, by = Array.from({ length: K }, () => []); M.meta.forEach((z, j) => { if (x[j] > 1e-9) by[z[0]].push(j) })
  const add = (g, fixes = 0, limit = Infinity) => { const b = P.clone(q), k = q.genes.length, l = Array.isArray(g) ? g : [g]; q.genes.push(...l); P.paidS = new Float64Array(T.skills.length); const e = run(P, q, k, fixes, limit), ps = P.paidS; P.paidS = null; if (e === true) { if (paidS) ps.forEach((v, s) => { paidS[s] += v }); stat.blocks++; if (q.genes.length > k + l.length) { stat.repaired += q.genes.length - k - l.length } return true } q = b; return e }
  // who gets the pool, and up to what: all of it at once, the first phase first. Between two payments the mastery is trained
  const plan = Array.from({ length: K }, () => new Map()), gainOf = j => { let g = 0; for (const [k, v] of M.flow[j]) if (k[0] === 'm') g += v * x[j] * M.cost[j]; return g }
  const pays = f0 => { const V = S().mxp.slice(), l = []; for (let f = f0; f < K; f++) { const pay = new Map(), got = new Map(), makes = new Map(); for (const j of by[f]) if (M.meta[j][1] === KIND.D || M.meta[j][1] === KIND.P) { const m = P.act(M.meta[j][2]).m; let w = 0; for (const [k, v] of M.flow[j]) if (v > 0 && k[0] === 'i') w += v * (M.price[f].get(k) || 0) * x[j]; makes.set(m, (makes.get(m) || 0) + w) }      // those that make things others need come first
    for (const j of by[f]) { const z = M.meta[j]; if (z[1] === KIND.pay) pay.set(z[2], (pay.get(z[2]) || 0) + x[j]); else if (z[1] === KIND.two) got.set(z[2], (got.get(z[2]) || 0) + x[j]); else if (z[1] === KIND.D) { const m = P.act(z[2]).m; got.set(m, (got.get(m) || 0) + gainOf(j)) } } for (const [m, v] of [...pay].sort((a, b) => (makes.get(b[0]) || 0) - (makes.get(a[0]) || 0))) if (v > 100) { V[m] = Math.min(X99, V[m] + v); plan[f].set(m, V[m]); l.push({ k: 'ord', m, x: V[m] }) } for (const [m, v] of got) V[m] = Math.min(X99, V[m] + v); if (opt.want) opt.want[f] = V.slice() } for (const g of l.reverse()) add(g) }
  P.paid = new Float64Array(T.mids.length)
  for (let f = 0; f < K; f++) {
    const begin = S(); paidS = new Float64Array(T.skills.length)
    const t0 = now(), J = by[f], name = z => `${T.pname[z[2]] || z[2]} ${P.act(z[2]).combos[z[3]].name}`; P.estimate(S()); let lp = 0, fixT = 0, lost = 0
    if (!f) pays(0); const aim = new Map(); for (const [m, x] of (S().ord || []).filter(z => z.length)) if (plan[f].has(m) && plan[f].get(m) >= x - 1) aim.set(m, Math.max(x, aim.get(m) || 0))
    // what stays as it was: the first half before everything else, the second half after it
    const tm = (p.snap[cuts[f]][0] + p.snap[cuts[f + 1]][0]) / 2, chain = new Map(); for (let k = cuts[f]; k < cuts[f + 1]; k++) { const g = p.genes[k]; if (!isFixed(P, g, M.used)) continue; const c = g.k === 'do' && g.a === 'AGI' || g.k === 'buy' && T.boosts[g.g].kind === 'agility' ? 'A' : g.k === 'buy' ? 'B' + k : 'C'; if (!chain.has(c)) chain.set(c, []); chain.get(c).push([g, p.snap[k + 1][0] <= tm]) }
    const fixed = (late, fixes) => { for (let more = true; more;) { more = false; for (const [c, l] of chain) while (l.length && (late || l[0][1])) { const t = now(), k1 = q.genes.length, e = add(l[0][0], fixes); if (log && e === true && q.genes.length > k1 + 1 && q.snap[q.genes.length - 1][0] - t > 1800) console.log('   for', l[0][0].a || T.boosts[l[0][0].g]?.key || T.items[l[0][0].i], q.genes.slice(k1, -1).map((y, n) => (y.a || T.items[y.i] || y.k) + ' ' + ((q.snap[k1 + n + 1][0] - q.snap[k1 + n][0]) / 3600).toFixed(1)).join(' ').slice(0, 300)); if (e !== true) { if (fixes) { if (log) console.log('   left out', l[0][0].k, l[0][0].a || T.boosts[l[0][0].g]?.key || T.items[l[0][0].i], e.kind, e.kind === 'item' ? T.items[e.what] : e.what, e.amt); l.shift(); continue } break } fixT += now() - t; l.shift(); more = true } if (fixes) break } }
    // what the solution does in this phase
    const todo = []; for (const j of J) { const z = M.meta[j]; if (z[1] <= KIND.G) { const s = x[j] * M.cost[j]; if (s < 1) continue; lp += s; todo.push({ z, s, E: M.flow[j], kind: z[1] }) } else if (z[1] === KIND.fight) { lp += x[j] * M.cost[j]; todo.push({ z, s: x[j] * M.cost[j], n: x[j], kind: z[1], E: new Map([['i' + z[2], 1 / M.cost[j]]]) }) } }
    { const m = new Map(); for (const t of todo.slice()) if (t.kind === KIND.D) { const k = t.z[2] + '|' + t.z[3], o = m.get(k); if (!o) { m.set(k, t); t.gain = [...t.E].reduce((s, [r, v]) => r[0] === 'm' ? s + v * t.s : s, 0); t.E = new Map([...t.E].filter(z => z[0][0] !== 'm')); continue } const w = o.s + t.s, E = new Map(); for (const [a, b] of [[o.E, o.s / w], [t.E, t.s / w]]) for (const [r, v] of a) if (r[0] !== 'm') E.set(r, (E.get(r) || 0) + v * b); o.gain += [...t.E].reduce((s, [r, v]) => r[0] === 'm' ? s + v * t.s : s, 0); o.E = E; o.s = w; todo.splice(todo.indexOf(t), 1) } }
    // how much of a task the stock is enough for: [things it cannot do without, all]
    const need = (t, st) => {
      let h = 1, r = 1; const own = t.kind <= KIND.G ? P.supplies(P.act(t.z[2]), t.z[3]) : []; for (const [k, v] of t.E) if (v < 0) { const w = -v * t.s; if (w < 1e-6) continue; const i = +k.slice(1), have = k === 'gp' ? P.funds(st) : k[0] === 'i' ? st.items[i] + (P.shop.has(i) || P.glove.has(i) ? 1e18 : 0) : Infinity, f = have * 1.003 / w; r = Math.min(r, f); if (!own.includes(i) || k === 'gp') h = Math.min(h, f) } return [h, r]
    }
    // what a second of an action is worth by the prices of the solution: 1 for everything the solution uses
    const pr = M.price[f], worth = (a, r) => { const st = S(), s = a.skill, y = k => pr.get(k) || 0; let v = r.gp * y('gp') + r.pool * (y('p' + s) + y('k' + s)) + r.xp * y('x' + s); for (let n = 0; n < r.n; n++) v += r.iq[n] < 0 && P.mat[r.it[n]] ? r.iq[n] * P.mat[r.it[n]] * y('gp') : r.iq[n] * y('i' + r.it[n]); if (a.m >= 0) for (let j = 0; j + 1 < SEG.length; j++) if (st.mxp[a.m] < SEG[j + 1] * X99 - 1) { v += r.mxp * y('m' + a.m + '.' + j); break } return v }
    const loss = t => { const st = S(), a = P.tier(st, t.z[2]), own = P.supplies(a, t.z[3]), gone = new Set(own.filter(i => !(st.items[i] > 1e-9))), c = gone.size ? P.what(st, a, t.z[3], gone, ['mxp', a.m]) : t.z[3], v = c => worth(a, P.rec(st, a, c, [])), w = v(t.z[3]); return w > 0 ? Math.min(1, Math.max(0, 1 - v(c) / w)) : 0.5 }
    const gene = (t, part) => {
      const st = S(), z = t.z, a = P.act(z[2]), e = z[3] ? { e: 1 } : {}; t.items = []; if (t.kind !== KIND.fight) for (const [k, v] of t.E) if (v > 0 && k[0] === 'i') { const i = +k.slice(1), y = v * (M.price[f].get('i' + i) || 0); if (y > 0.003) t.items.push([i, st.items[i] + v * t.s * part * 0.999 + (t.debt?.get(i) || 0)]) }      // what it is made for, by the prices of the solution
      if (t.kind === KIND.D) return { k: 'do', a: z[2], c: z[3], u: ['mxp', a.m, Math.min(X99, st.mxp[a.m] + t.gain * part)], p: 1, ...e }; if (t.kind === KIND.G) return { k: 'do', a: z[2], c: z[3], u: ['sec', 1, t.s * part], p: 1, ...e }
      if (t.kind === KIND.fight) { const l = P.sources(P.live(st), 'item', z[2]), b = l.reduce((b, y) => !b || y[1] < b[1] ? y : b, null); return b ? P.do(b, ['have', z[2], st.items[z[2]] + t.n * part]) : null }
      return { k: 'do', a: z[2], c: z[3], u: ['sec', 0, t.s * part], p: 1, ...e }
    }
    for (let left = 3000; todo.length && left--;) {
      fixed(false, 0); const st = S(), R = todo.map(t => need(t, st)), wait = new Set(); todo.forEach((t, n) => { if (R[n][1] < 1) for (const [k, v] of t.E) if (v < 0) wait.add(k) })
      // whole tasks first, then parts of those that lack something, then a small part without tablets and potions that are not made yet (they need each other), last what has to be repaired
      let b = -1, v = -Infinity, part = 1, how = 0; todo.forEach((t, n) => {
        const [h, r] = R[n], m = t.kind === KIND.D ? P.act(t.z[2]).m : -1, open = m >= 0 && aim.has(m) && st.mxp[m] < aim.get(m) - 1 ? 1 : 0, gives = [...t.E].some(([k, w]) => w > 0 && wait.has(k)) ? 1 : 0, o = r >= 1 ? 3 : r > 0.03 && r * t.s > 300 ? 2 : h > 0.03 && h * t.s > 60 ? 1 : 0
        const w = 100 * o + (o === 3 ? 4 * gives - 5 * open : o === 2 ? 10 * gives + 5 * r : o === 1 ? 50 * gives - 8 * Math.log10(1 + loss(t) * t.s * 0.15) : 5 * h) + Math.min(1, t.s / 1e6); if (w > v) { v = w; b = n; how = o; part = o === 3 ? 1 : o === 2 ? Math.min(1, r * 0.98) : o === 1 ? Math.min(h * 0.98, 0.15) : 1 }
      })
      const t = todo[b], g = gene(t, part); if (!g) { todo.splice(b, 1); continue }
      if (t.kind !== KIND.fight) for (const [k, v] of t.E) if (v < 0 && k[0] === 'i') { const i = +k.slice(1), n = -v * t.s * part * 1.01 - S().items[i]; if (n > 0 && P.shop.has(i) && P.shop.get(i)[3].every(q => P.has(S(), q))) add({ k: 'item', i, n: Math.ceil(S().items[i] + n) }) }
      if (g.u[0] === 'mxp') for (let n = 0; n < 4; n++) {      // the pool pays for this mastery, too, while it is trained: that comes on top
        P.paid.fill(0); const a = S().mxp[g.u[1]], c = P.copy(S()); let ok = true; try { P.play(c, now(), g, 0, Infinity, null) } catch (e) { if (!(e instanceof Short)) throw e; ok = false } const y = Math.min(X99, a + t.gain * part + P.paid[g.u[1]]); if (!ok || y <= g.u[2] + 1) break; g.u = ['mxp', g.u[1], y] }
      const t1 = now(), k1 = q.genes.length; const top = t1 + 300 + (how === 1 ? 3 : 1.3) * t.s * part; let e = add(g, 0, top), w = ''; if (e !== true) { const z = e; if (z.kind !== 'late') e = add(g, 12, top); if (e !== true && t.kind !== KIND.fight) { w = ' cut ' + (z.kind === 'item' ? T.items[z.what] : z.kind); e = add({ ...g, u: ['sec', t.kind === KIND.G ? 1 : 0, t.s * part] }) } }
      if (e === true && !w && how !== 1 && t.kind !== KIND.G && t.items) for (const [i, n] of t.items) if (S().items[i] < n) { const g2 = { ...g, u: ['have', i, n] }, o = q.genes[q.genes.length - 1]; add(g2, 6, top) }      // the pool has paid for a part of the mastery, or the rates are a little lower: but the things are needed
      if (e === true && how === 1 && !w) { t.debt ||= new Map(); for (const [i, n] of t.items || []) t.debt.set(i, Math.max(0, n - S().items[i])) } else t.debt = null
      const got = e === true ? now() - t1 : 0; if (log > 2) console.log(`      ${f} ${h(t1)} ${name(t.z)} kind ${t.kind} ${h(t.s * part)} -> ${h(got)} how ${how} ${part.toFixed(2)} lacks ${[...t.E].filter(([k, v]) => v < 0 && k[0] === 'i' && !P.glove.has(+k.slice(1)) && !(st.items[+k.slice(1)] > -v * t.s)).map(([k]) => T.items[+k.slice(1)].slice(8)).join(',')}${w}`);
       if (w || e !== true) lost += Math.max(0, t.s * part - got); if (opt.diff) opt.diff.push([f, name(t.z), t.kind, t.s * part, got, q.genes.slice(k1, -1).map((y, n) => (y.a || y.k) + ' ' + ((q.snap[k1 + n + 1][0] - q.snap[k1 + n][0]) / 3600).toFixed(1)).join(' ') + w, `${how} ${part.toFixed(2)} ${R[b].map(z => z.toFixed(2)).join('/')}`])
      if (part < 0.999 && e === true) { t.s *= 1 - part; if (t.gain) t.gain *= 1 - part; if (t.n) t.n *= 1 - part } else todo.splice(b, 1)
    }
    fixed(true, 0); fixed(true, 60); stat.fixT += fixT
    if (opt.want && log > 1) { const o = []; for (let s = 0; s < T.skills.length; s++) if (P.cap[s] && s !== P.AGI) { const Q = J.filter(j => M.meta[j][1] === KIND.pool && M.meta[j][2] === s).reduce((a, j) => a + x[j], 0), pay = J.filter(j => M.meta[j][1] === KIND.pay && T.mskill[M.meta[j][2]] === s).reduce((a, j) => a + x[j], 0), tr = J.filter(j => M.meta[j][1] === KIND.D && P.act(M.meta[j][2]).skill === s).reduce((a, j) => a + gainOf(j), 0), q0 = begin.pool[s], m0 = P.mOf[s].reduce((a, m) => a + begin.mxp[m], 0), m1 = P.mOf[s].reduce((a, m) => a + S().mxp[m], 0); o.push(`${T.skills[s].slice(8)} pool ${(q0 / 1e6).toFixed(0)}>${(S().pool[s] / 1e6).toFixed(0)} (${(Q / 1e6).toFixed(0)}) paid ${(paidS[s] / 1e6).toFixed(0)} (${(pay / 1e6).toFixed(0)}) trained ${((m1 - m0 - paidS[s]) / 1e6).toFixed(0)} (${(tr / 1e6).toFixed(0)})`) } console.log('   ' + o.join('\n   ')) }
    if (opt.want) { const V = opt.want[f], l = []; for (let m = 0; m < V.length; m++) if (T.mskill[m] !== P.AGI) l.push([S().mxp[m] - V[m], m]); l.sort((a, b) => a[0] - b[0]); const by = {}; for (const [d, m] of l) { const o = by[T.skills[T.mskill[m]].slice(8)] ||= [0, 0]; if (d < 0) o[0] += d; else o[1] += d } console.log('   mastery against the program (M):', Object.entries(by).map(([k, v]) => `${k} ${(v[0] / 1e6).toFixed(0)} +${(v[1] / 1e6).toFixed(0)}`).join(', ')); console.log('   least', l.slice(0, 8).map(([d, m]) => `${T.mids[m].slice(8)} ${(d / 1e6).toFixed(1)}`).join(', '), '| most', l.slice(-6).map(([d, m]) => `${T.mids[m].slice(8)} ${(d / 1e6).toFixed(1)}`).join(', ')) }
    if (log) console.log('phase', f, 'from', h(t0), 'program', h(lp), 'plan', h(now() - t0 - fixT), '+ fixed', h(fixT), 'of', h(M.fix[f].t), 'blocks', q.genes.length, 'not done', h(lost), 'mastery', (S().mxp.reduce((a, b) => a + b, 0) / 1e9).toFixed(2), 'G')
  }
  if (log) { const s = S(); let o = 0, n = 0; for (const [m, v] of P.goal.mxp) if (s.mxp[m] < v - 1) { n++; o += v - s.mxp[m] } console.log('at the end', h(now()), 'open masteries', n, (o / 1e6).toFixed(1), 'M XP, in pools', (s.pool.reduce((a, b) => a + b, 0) / 1e6).toFixed(1), 'M') }
  P.estimate(S()); const ok = P.repair(q, Infinity, Math.min(q.genes.length, q.genes.length), 600); if (log) console.log(ok ? 'whole plan ' + h(q.T) + ' h' : 'no goal: ' + q.why?.kind + ' ' + q.why?.what, q.genes.length, 'blocks', JSON.stringify(stat)); return ok ? q : null
}
module.exports = { model, save, sol, load, cutAt, isFixed, middle, SEG, build, run }
if (require.main === module) {
  const { Search } = require('./search.js'), { Conv } = require('./convert.js'), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T), [, , g, file, out, K, H, what] = process.argv, d = JSON.parse(fs.readFileSync(file)), P = new Search(T, T.goals[g], 1), p = P.plan(d.genes.map(x => C.from(x))); P.start_ = P.root(); P.repair(p, Infinity, 0, 60); let t = Date.now(), M
  if (what !== 'build') {
    const k0 = Math.max(0, p.snap.findIndex(z => z[0] >= (+H || 0) * 3600)), cuts = cutAt(P, p, k0, +K), m = model(P, p, cuts, { log: 1 }); save(m, out); const free = cuts.slice(1).map((b, f) => { let t = 0; for (let k = cuts[f]; k < b; k++) if (!isFixed(P, p.genes[k], m.used)) t += p.snap[k + 1][0] - p.snap[k][0]; return +(t / 3600).toFixed(1) })
    console.log('phases from', cuts.map(k => (p.snap[k][0] / 3600).toFixed(0)).join(' '), 'h; columns', m.cost.length, 'rows', m.rhs.length, 'nonzeros', m.V.length, Date.now() - t, 'ms'); console.log('free hours of the plan', free.join(' '), '=', free.reduce((a, b) => a + b, 0).toFixed(0), 'fixed', (m.fix.reduce((a, d) => a + d.t, 0) / 3600).toFixed(0), 'whole plan', (p.T / 3600).toFixed(1))
    t = Date.now(); console.log(require('child_process').execFileSync('python3', [path.join(__dirname, '../engine/flow.py'), out, '400'], { maxBuffer: 1e8 }).toString(), Date.now() - t, 'ms'); const b = fs.readFileSync(out + '.x'), x = new Float64Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); const c = fs.readFileSync(out + '.y'), y = new Float64Array(c.buffer.slice(c.byteOffset, c.byteOffset + c.byteLength)); fs.writeFileSync(out + '.sol.json', JSON.stringify(sol(m, x, y)))
  }
  M = load(JSON.parse(fs.readFileSync(out + '.sol.json'))); t = Date.now(); const diff = [], q = build(P, p, M, M.x, { log: +process.env.LOG || 2, diff, want: [] }); console.log(Date.now() - t, 'ms'); { const by = {}; for (const z of diff) { const n = z[0] + ' ' + (P.keys.includes(M.meta[0][2]) || 1 ? (z[7] ?? '') : ''), o = by[z[0]] ||= [0, 0, 0, 0]; if (z[5]) { o[2] += z[3]; o[3] += z[4] } else { o[0] += z[3]; o[1] += z[4] } } for (const k in by) console.log('phase', k, 'without repair: program', (by[k][0] / 3600).toFixed(0), 'plan', (by[k][1] / 3600).toFixed(0), '; others', (by[k][2] / 3600).toFixed(0), (by[k][3] / 3600).toFixed(0)) } diff.sort((a, b) => Math.abs(b[4] - b[3]) - Math.abs(a[4] - a[3])); for (const z of diff.slice(0, 45)) console.log(`${z[0]} ${z[1]} kind ${z[2]} program ${(z[3] / 3600).toFixed(1)} plan ${(z[4] / 3600).toFixed(1)} how ${z[6]} ${z[5].slice(0, 160)}`)
  if (q) { const r = P.plan(q.genes.slice()); console.log('again', P.repair(r, Infinity, 0, 60), (r.T / 3600).toFixed(1)); fs.writeFileSync(out + '.plan.json', JSON.stringify({ goal: g, seconds: r.T, genes: r.genes.map(x => C.to(x)), events: [], by: 'js', model: d.model, time: new Date().toISOString() })) }
}
