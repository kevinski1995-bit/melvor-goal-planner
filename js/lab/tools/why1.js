// node cln.js <js> <plan result .json> <raw state .json> <goal> <methods,..>: what do the moves that clean up the first hours find in this plan of the worker? (from cuts.js) // the plan cut at many places as the game does it: does the rest play the same from the state that the game would send? What is lost shows here (order of the pool, ..). env ORD=0: without the order of the pool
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
// what every block of the first hours makes and uses: env HRS
{ const H = 3600, nm = i => T.items[i].split(':')[1], sum = (s, i) => s.items[i]
for (let k = 0; k < p.genes.length && p.snap[k] && p.snap[k][0] < H * (+process.env.HRS || 3); k++) { const x = p.genes[k], a = p.snap[k], b = p.snap[k + 1], ch = []; if (!b) break
  for (let i = 0; i < T.items.length; i++) { const v = b[1].items[i] - a[1].items[i], h = b[1].hold[i] - a[1].hold[i]; if (Math.abs(v) > 0.01 || Math.abs(h) > 0.01) ch.push(nm(i) + (v > 0 ? '+' : '') + v.toFixed(1) + (Math.abs(h) > 0.01 ? '(hold ' + h.toFixed(1) + ')' : '')) }
  const f = Object.fromEntries(Object.entries(x).filter(([n]) => !['k', 'a', 'u', 'note', 'order'].includes(n))), u = x.u ? x.u.map((v, n) => n === 1 && x.u[0] === 'have' ? nm(v) : v) : (x.i !== undefined ? nm(x.i) : x.g !== undefined ? T.boosts[x.g].key : '')
  console.log(String(k).padStart(3), (a[0] / H).toFixed(2) + 'h', (b[0] - a[0]).toFixed(0) + 's', x.k, x.a || '', JSON.stringify(u).slice(0, 60), JSON.stringify(f).slice(0, 60), '|', ch.slice(0, 7).join(' ')) } }
