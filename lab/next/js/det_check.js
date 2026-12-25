'use strict'
/* A plan must play the same whatever was computed before: every stored plan several times, with other prices, other random numbers and used caches in between, at last with caches that were filled from the end to the start.
   node det_check.js [part/parts] */
const fs = require('fs'), path = require('path'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js'), D = process.env.PLANS || path.join(__dirname, '../runs/plans')
const raw = fs.readFileSync(path.join(__dirname, 'tables.json'), 'utf8'), T = JSON.parse(raw), C = new Conv(T), [i, n] = (process.argv[2] || '0/1').split('/').map(Number), L = fs.readdirSync(D).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).filter(g => T.goals[g]); let ok = 0, bad = 0
for (let k = i; k < L.length; k += n) {
  const g = L[k], d = JSON.parse(fs.readFileSync(path.join(D, g + '.json'))); if (d.model !== modelOf(T.goals[g])) continue; const play = P => { const q = P.plan(d.genes.map(x => C.from(x))); try { return [P.simulate(q), q] } catch (e) { return [`${e.kind} at ${e.k} ${T.items[e.what] || e.what}`, null] } }
  const P = new Search(T, T.goals[g], 1), [a, q] = play(P); let b = a; if (q) { const m = q.genes.length; for (const f of [0.3, 0.6, 0.9]) { P.look(q, Math.floor(f * m)); P.estimate(q.snap[Math.floor(f * m)][1]); for (let j = 0; j < 50; j++) P.rng.next(); b = play(P)[0]; if (b !== a) break }
    if (b === a) { const T2 = JSON.parse(raw), C2 = new Conv(T2), R = new Search(T2, T2.goals[g], 1), w = R.plan(d.genes.map(x => C2.from(x))); for (let k = m - 1; k >= 0; k--) try { R.play(R.copy(q.snap[k][1]), q.snap[k][0], w.genes[k], k, Infinity, null) } catch { } try { b = R.simulate(w) } catch (e) { b = `${e.kind} at ${e.k} ${T.items[e.what] || e.what} after playing backwards` } } }
  if (a === b && Math.abs(a - d.seconds) <= 1e-6 * d.seconds + 1e-3) ok++; else { bad++; console.log(g, 'stored', d.seconds, 'first', a, 'then', b) }
}
console.log(`${ok} play the same, ${bad} do not`)
