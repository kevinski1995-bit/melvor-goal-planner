'use strict'
/* node refit34.js <js/> <plans> <plans out> <part/parts> <file with goals, one per line> [secs]: stored plans that do not play any more under a changed rule (p83q: duplicates of equipment take no bank slot, so another block is the first to ask for slots after a purchase, and the cushion of ten is counted from there):
   made to fit again (as the worker does it: reserve 1 over 300 steps), a few seconds of small moves, written with the new length. Says how the length changed */
const [, , J, A, O, part, F, S = 4] = process.argv, fs = require('fs'), H = 3600, { Search } = require(J + 'search.js'), { Conv } = require(J + 'convert.js'), T = JSON.parse(fs.readFileSync(J + 'tables.json')), C = new Conv(T), [i0, n0] = part.split('/').map(Number)
fs.mkdirSync(O, { recursive: true }); const L = fs.readFileSync(F, 'utf8').split('\n').map(x => x.trim()).filter(x => x)
for (let n = i0; n < L.length; n += n0) {
  const g = L[n], d = JSON.parse(fs.readFileSync(A + '/' + g + '.json')), P = new Search(T, T.goals[g], 1); if (d.loot !== undefined) P.loot = d.loot; const p = P.plan(d.genes.map(x => C.from(x))); let ok; try { ok = P.repair(p, Infinity, 0, 900) } catch (e) { ok = false; console.log(g, 'fault', e.message) }
  if (!ok) { console.log(g, 'no plan', JSON.stringify(p.why || '')); continue } let q = p; const t0 = q.T; if (+S > 0) { q = P.excess(q, +S / 3); q = P.vend(q, +S / 3); q = P.forgo(q, +S / 3, () => {}).p } const r = P.plan(q.genes); let t; try { t = P.simulate(r) } catch (e) { console.log(g, 'does not play', e.kind, e.k); continue }
  console.log(g, (d.seconds / H).toFixed(2), '->', (t0 / H).toFixed(2), '->', (t / H).toFixed(2), (100 * (t / d.seconds - 1)).toFixed(2) + ' %', q.genes.length); const { way, events, ...e } = d; fs.writeFileSync(O + '/' + g + '.json', JSON.stringify({ ...e, seconds: t, genes: q.genes.map(x => C.to(x)), note: 'refit34' }))
}
