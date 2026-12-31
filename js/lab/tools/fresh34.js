'use strict'
/* node fresh34.js <js/> <plans> <part/parts> [goals ..]: a stored plan has to play in a planner that knows nothing of the search before (its list of slots, its prices): where it does not, repaired in one that knows nothing, until it does; written with its new length */
const [, , J, A, part, ...G] = process.argv, fs = require('fs'), H = 3600, { Search } = require(J + 'search.js'), { Conv } = require(J + 'convert.js'), T = JSON.parse(fs.readFileSync(J + 'tables.json')), C = new Conv(T), [i0, n0] = part.split('/').map(Number), L = G.length ? G : fs.readdirSync(A).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)); let ok = 0
for (let n = i0; n < L.length; n += n0) {
  const g = L[n], f = A + '/' + g + '.json', d = JSON.parse(fs.readFileSync(f)); let l = d.genes, t = null, why = '', k = 0; for (; k < 8 && t === null; k++) { const P = new Search(T, T.goals[g], 1); P.loot = d.loot ?? Infinity; const p = P.plan(l.map(x => C.from(x))); try { t = P.simulate(p) } catch (e) { why = e.kind + ' at ' + e.k; if (!P.repair(p, Infinity, 0, 900)) { console.log(g, 'no plan'); break } l = p.genes.map(x => C.to(x)) } }
  if (t === null) { console.log(g, 'still not', why); continue } if (k === 1 && Math.abs(t / d.seconds - 1) < 1e-9) { ok++; continue } console.log(g, (d.seconds / H).toFixed(2), '->', (t / H).toFixed(2), (100 * (t / d.seconds - 1)).toFixed(2) + ' %', 'after', k - 1, why); fs.writeFileSync(f, JSON.stringify({ ...d, seconds: t, genes: l }))
}
console.log(ok, 'play as they are')
