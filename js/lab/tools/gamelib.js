/* gamelib.js: a running game as the worker gets it (state, goals, pools) -> the search of the core on it. load(js folder, {state, goals, pools, loot}) -> {T, Q, C, goal, st, sh, plan(genes, fixes)} */
const fs = require('fs')
exports.load = (JS, D) => {
const { Search } = require(JS + 'search.js'), { Conv } = require(JS + 'convert.js'), T = JSON.parse(fs.readFileSync(JS + 'tables.json')), s = D.state
const map = l => new Map(l.map((x, n) => [x, n])), ix = { item: map(T.items), skill: map(T.skills), mast: map(T.mids), mark: map(T.marks), boost: map(T.boosts.map(b => b.key)) }, H = 3600
const root = (P, s) => {
  const st = P.root(); st.xp.fill(0); for (const k in s.xp) st.xp[ix.skill.get(k)] = s.xp[k]; for (const k in s.mxp) st.mxp[ix.mast.get(k)] = s.mxp[k]; for (const k in s.pool) st.pool[ix.skill.get(k)] = s.pool[k]
  for (const k in s.items) if (ix.item.has(k)) st.items[ix.item.get(k)] = s.items[k]; for (const k in s.marks) st.marks[ix.mark.get(k)] = s.marks[k]; for (const k of s.own) st.own[ix.boost.get(k)] = 1
  st.free = new Array(P.nI).fill(0); st.hold = new Array(P.nI).fill(0); const loot = s.loot || {}, gath = s.gath || {}; for (const k in s.items) { const i = ix.item.get(k); if (i !== undefined) { st.free[i] = Math.min(s.items[k], loot[k] || 0); st.hold[i] = Math.max(0, s.items[k] - (loot[k] || 0) - (gath[k] || 0)) } }
  if (s.old) { st.old = new Array(P.nI).fill(0); for (const k in s.items) { const i = ix.item.get(k); if (i !== undefined) st.old[i] = Math.min(s.items[k], s.old[k] || 0) } }
  st.bank = s.bank || 0; st.bt = new Uint8Array(P.nB); for (const [k, n, on] of s.built || []) st.bt[ix.boost.get(k)] = (on ? 128 : 0) | Math.min(127, n)
  st.ok = 0; P.relink(st); st.gp = s.gp; return st
}

const X = L => T.xpt[L - 1], goal = { label: 'game', xp: [], items: [], gp: 0, mxp: [], buy: [], lost: [], own: [], fill: [] }; T.pools = D.pools
for (const g of D.goals) { if (g.t === 'pool') goal.fill.push([ix.skill.get(g.skill), g.xp]); else if (g.t === 'mastery') goal.mxp.push([ix.mast.get(g.action), X(g.level)]); else if (g.t === 'gp') goal.gp = Math.max(goal.gp || 0, g.qty); else if (g.t === 'dungeon') goal.items.push([ix.item.get('cleared:' + g.dungeon), g.qty]); else if (g.t === 'own') goal.own.push(ix.boost.get(g.key)); else if (g.t === 'level') goal.xp.push([ix.skill.get(g.skill), X(g.level)]); else if (g.t === 'item') goal.items.push([ix.item.get(g.item), g.qty]); else if (g.t === 'all') T.skills.forEach((n, i) => { if (!/Farming|Township/.test(n)) goal.xp.push([i, X(g.level)]) }); else console.log('?', g) }
T.loot = T.stock = 1800; const C = new Conv(T), sh = g => JSON.stringify(g).replace(/melvor[A-Z]\w*:/g, '').replace(/"/g, '').slice(0, 130)
const P = new Search(T, goal, 1), st = root(P, s); P.start_ = st; const Q = new Search(T, goal, 1, st); Q.occ = s.occ || 0; Q.loot = typeof D.loot === 'number' ? D.loot : 1800; Q.estimate()
const plan = (genes, fixes = 0, limit = Infinity) => { const p = Q.plan(genes.map(x => Array.isArray(x) ? C.from(x) : x)); Q.sure = new WeakSet(p.genes.filter(x => x.k === 'slots')); const ok = Q.repair(p, limit, 0, fixes); return [ok, p] }
return { T, Q, C, goal, st, sh, plan, H }
}
exports.dump = (file, n = 0) => { const l = fs.readFileSync(file, 'utf8').split('\n').filter(l => /^(DUMP|PAIR) H/.test(l))[n]; return JSON.parse(require('zlib').gunzipSync(Buffer.from(l.split(' ')[1], 'base64'))) }
