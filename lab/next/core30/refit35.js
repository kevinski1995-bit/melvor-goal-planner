'use strict'
/* node refit35.js <js/> <plans> <plans out> <part/parts> <file with goals, one per line> [secs]: as refit34d.js, and afterwards the moves for bank slots of core30 (plates, banks: Denkfehler 74/75), kept only when the plan gets shorter. All plans of the list are written; says how the length changed */
const [, , J, A, O, part, F, S = 6] = process.argv, fs = require('fs'), H = 3600, { Search } = require(J + 'search.js'), { Conv } = require(J + 'convert.js'), T = JSON.parse(fs.readFileSync(J + 'tables.json')), C = new Conv(T), [i0, n0] = part.split('/').map(Number)
fs.mkdirSync(O, { recursive: true }); const L = fs.readFileSync(F, 'utf8').split('\n').map(x => x.trim()).filter(x => x)
for (let n = i0; n < L.length; n += n0) {
  const g = L[n]; if (fs.existsSync(O + '/' + g + '.json')) continue
  const d = JSON.parse(fs.readFileSync(A + '/' + g + '.json')), P = new Search(T, T.goals[g], 1); if (d.loot !== undefined) P.loot = d.loot ?? Infinity; const p = P.plan(d.genes.map(x => C.from(x))); let ok; try { ok = P.repair(p, Infinity, 0, 900) } catch (e) { console.log(g, 'crash', e.message); continue }
  if (!ok) { console.log(g, 'no plan', JSON.stringify(p.why || '')); continue } let q = p; const t0 = q.T, log = []; P.estimate(); P.look(q)
  if (+S > 0) for (const [m, f] of [['plates', () => P.plates(q, +S, 2)], ['banks', () => P.banks(q, +S)], ['excess', () => P.excess(q, +S / 3)], ['vend', () => P.vend(q, +S / 3)], ['forgo', () => P.forgo(q, +S / 3, () => {}).p]]) { const t = q.T; let r; try { r = f() } catch (e) { console.log(g, m, 'crash', e.message); continue } if (r && r.T < q.T - 0.01) { q = r; log.push(m + ' ' + ((r.T - t) / H).toFixed(2)) } }
  const r = P.plan(q.genes); let t; try { t = P.simulate(r) } catch (e) { console.log(g, 'does not play', e.kind, e.k); continue }
  console.log(g, (d.seconds / H).toFixed(2), '->', (t0 / H).toFixed(2), '->', (t / H).toFixed(2), (100 * (t / d.seconds - 1)).toFixed(2) + ' %', q.genes.length, log.join(', ')); const { way, events, ...e } = d; fs.writeFileSync(O + '/' + g + '.json', JSON.stringify({ ...e, seconds: t, genes: q.genes.map(x => C.to(x)), note: 'refit35' }))
}
