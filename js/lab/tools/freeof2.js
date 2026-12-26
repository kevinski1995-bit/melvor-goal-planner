// freeof2.js <js> <plan result .json> <raw state .json> <goal>: free slots along a plan of the worker (everything that lies around counted, as the player sees them): <hours>:<fewest free in that time>/<slots>. env TAB, POOLS, UNTIL=<hours>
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

{ const H = 3600, off = Math.max(0, P.occ - P.filled(P.start_)), out = [], end = +process.env.UNTIL || 200; let last = -1, k0 = 0; for (let k = 0; k <= p.genes.length; k++) { const [t, st] = p.snap[k], h = t / H, w = h < 24 ? Math.floor(h / 2) * 2 : Math.floor(h / 12) * 12; if (h > end) break; if (w !== last) { out.push([w, Infinity, 0]); last = w } const z = out[out.length - 1], n = P.slots(st) - P.filled(st) - off; if (n < z[1]) z[1] = n; z[2] = P.slots(st) }
  console.log('off', off, out.map(([w, n, s]) => `${w}h:${n.toFixed(0)}/${s}`).join(' ')) }
