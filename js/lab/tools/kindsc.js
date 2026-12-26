// node cuts.js <js> <plan result .json> <raw state .json> <goal> <points>: the plan cut at many places as the game does it: does the rest play the same from the state that the game would send? What is lost shows here (order of the pool, ..). env ORD=0: without the order of the pool
const fs = require('fs'), [, , JS, plan, state, goal, points] = process.argv, { Search } = require(JS + '/search.js'), { Core } = require(JS + '/core.js'), { Conv } = require(JS + '/convert.js'), T = JSON.parse(fs.readFileSync(process.env.TAB || '/tmp/m17/dist_M/tables.json'))
T.loot = T.stock = 1800; if (process.env.POOLS) T.pools = T.skills.map(() => +process.env.POOLS)
const C = new Conv(T), map = l => new Map(l.map((x, n) => [x, n])), ix = { item: map(T.items), skill: map(T.skills), mast: map(T.mids), mark: map(T.marks), boost: map(T.boosts.map(b => b.key)) }
const root = (P, s) => {
  const st = P.root(); st.xp.fill(0); for (const k in s.xp) st.xp[ix.skill.get(k)] = s.xp[k]; for (const k in s.mxp) st.mxp[ix.mast.get(k)] = s.mxp[k]; for (const k in s.pool) st.pool[ix.skill.get(k)] = s.pool[k]
  for (const k in s.items) if (ix.item.has(k)) st.items[ix.item.get(k)] = s.items[k]; for (const k in s.marks) st.marks[ix.mark.get(k)] = s.marks[k]; for (const k of s.own) st.own[ix.boost.get(k)] = 1
  st.free = new Array(P.nI).fill(0); st.hold = new Array(P.nI).fill(0); const loot = s.loot || {}, gath = s.gath || {}; for (const k in s.items) { const i = ix.item.get(k); if (i !== undefined) { st.free[i] = Math.min(s.items[k], loot[k] || 0); st.hold[i] = Math.max(0, s.items[k] - (loot[k] || 0) - (gath[k] || 0)) } }
  if (s.old) { st.old = new Array(P.nI).fill(0); for (const k in s.items) { const i = ix.item.get(k); if (i !== undefined) st.old[i] = Math.min(s.items[k], s.old[k] || 0) } }
  st.bank = s.bank || 0; st.bt = new Uint8Array(P.nB); for (const [k, n, on] of s.built || []) st.bt[ix.boost.get(k)] = (on ? 128 : 0) | Math.min(127, n)
  st.ok = 0; P.relink(st); st.gp = s.gp; return st
}
const s0 = JSON.parse(fs.readFileSync(state)), d = JSON.parse(fs.readFileSync(plan)), G = T.goals[goal || 'all99']; delete G.loot; const P = new Search(T, G, 1, root(new Core(T, G), s0)); P.occ = s0.occ || 0; P.loot = d.loot || 1800; P.tags = {}
const p = P.plan(d.genes.map(x => x[8] ? { ...C.from(x), note: x[8] } : C.from(x))); P.slims = false; const ok = P.repair(p, Infinity, 0, 60); console.log('plan', (d.seconds / 3600).toFixed(1), 'played', ok, (p.T / 3600).toFixed(1), p.genes.length)

process.env.EXACT = '1'; const N = p.genes.length, h = x => (x / 3600).toFixed(1); let bad = 0, sum = 0
for (let n = 0; n < +points; n++) {
  let k = Math.floor((n + 0.5) * N / +points); while (k < N && !(p.genes[k].k === 'do' && p.snap[k + 1][0] - p.snap[k][0] > 1)) k++; if (k >= N) break; const [t, st0] = p.snap[k], st = P.copy(st0)
  const X = process.env.EXACT, fl = X ? x => x : Math.floor, q = X ? x => x : process.env.FAIR ? x => x < 1 ? x : Math.floor(x + 1e-6) : x => x < 1 ? (x >= 0.3 ? 1 : 0) : Math.floor(x + 1e-6), o = { xp: {}, mxp: {}, pool: {}, items: {}, marks: {}, own: [], gp: fl(st.gp), bank: st.bank, built: [], loot: {}, gath: {} }
  T.skills.forEach((n, i) => o.xp[n] = st.xp[i]); T.mids.forEach((n, i) => { if (st.mxp[i] > 0) o.mxp[n] = st.mxp[i] }); T.skills.forEach((n, i) => { if (st.pool[i] > 0) o.pool[n] = st.pool[i] })
  T.items.forEach((n, i) => { const a = q(st.items[i]); if (a > 0) { o.items[n] = a; const f = fl(st.free && st.free[i] || 0), g = Math.max(0, fl(a - f - (st.hold && st.hold[i] || 0))); if (f > 0) o.loot[n] = f; if (g > 0) o.gath[n] = g; o.old ??= {}; const z = Math.min(a, (s0.old || s0.items)[n] || 0); if (z > 0) o.old[n] = z } })
  T.marks.forEach((n, i) => { if (st.marks[i] > 0) o.marks[n] = fl(st.marks[i]) }); T.boosts.forEach((b, g) => { if (st.own[g]) o.own.push(b.key); if (st.bt[g] & 127) o.built.push([b.key, st.bt[g] & 127, !!(st.bt[g] & 128)]) })

  o.occ = Math.min(P.slots(st), P.filled(st)); const Q = new Search(T, G, 1, root(new Core(T, G), o)); Q.occ = o.occ; Q.loot = P.loot; if (process.env.T0) Q.t0 = t; Q.slims = false; const ords = process.env.ORD === '0' ? [] : (st.ord || []).slice().reverse().map(z => ({ k: 'ord', m: z[0] ?? z, ...(z[1] && { x: z[1] }) }))
  if (process.env.ONE && n !== +process.env.ONE) continue; console.log('--- rest', n, h(t), 'from block', k)
  const y = Q.plan([...ords, ...p.genes.slice(k)]); Q.given_ = true; const o2 = Q.repair(y, Infinity, 0, 0); Q.given_ = false; if (!o2) { console.log('   not even with the purchases as they are'); continue }
  const Rp = P.room(p).slice(), wp = P.raw_.slice(), Rq = Q.room(y).slice(), wq = Q.raw_.slice(), O = ords.length; let m = 0, tot = 0
  const list = (S, q, k) => { S.room(q); const last = Array.from(S.usedAt_), A = q.kinds, low = S.floor_.map(x => x); for (let j = q.genes.length - 1; j >= k; j--) S.lower(q, j, A, low); const x = q.snap[k][1].items, y = q.snap[k + 1][1].items, o = new Map(); for (let z = 0; z < A.length; z++) { const i = A[z], h = Math.max(x[i], y[i]), s = S.place[i]; if (!(h > 1e-9) || (last[i] < k || h <= low[z] + 1e-9) && (S.loot === Infinity || s >= 0 && !S.stack[i] || !S.stays(i, h))) continue; o.set(i, [h, last[i], low[z]]) } return o }
  let prev = 0; for (let z = 0; z + k < N; z++) { if (p.genes[k + z].k !== 'do') continue; const df = wq[z + O] - wp[k + z]; if (Math.abs(df) < 1e-3) { prev = 0; continue } tot++; if (Math.abs(df - prev) < 1e-3) continue; prev = df; if (m++ >= (+process.env.SHOW || 6)) continue
    const A = list(P, p, k + z), B = list(Q, y, z + O); console.log('   block', k + z, 'at', h(p.snap[k + z][0]), p.genes[k + z].a, 'raw', wp[k + z].toFixed(3), '->', wq[z + O].toFixed(3))
    for (const [i, v] of B) if (!A.has(i)) console.log('      only in the rest ', T.items[i], 'has', v[0].toFixed(2), 'last', v[1] > 1e6 ? v[1] : v[1] + k - O, 'low', v[2].toFixed(2), 'old', (st.old || [])[i], (o.old || {})[T.items[i]])
    for (const [i, v] of A) if (!B.has(i)) console.log('      only in the whole', T.items[i], 'has', v[0].toFixed(2), 'last', v[1], 'low', v[2].toFixed(2), 'old', (P.start_.old || P.start_.items)[i], 'rest: old', (o.old || {})[T.items[i]], 'loot', o.loot[T.items[i]], 'gath', o.gath[T.items[i]]) }
  console.log('   blocks with another count', tot)
}
