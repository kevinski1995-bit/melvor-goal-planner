'use strict'
/* Plays the stored reference plans again in a new planner with another seed: each must take exactly the time that is stored with it.  node ref_check.js [part/parts] [folder] */
const fs = require('fs'), path = require('path'), { T, C } = require('./solve.js'), { Search } = require('./search.js'), RG = require('./refgoals.js'), { modelOf } = require('./core.js')
const [i, n] = (process.argv[2] || '0/1').split('/').map(Number), D = process.argv[3] || path.join(__dirname, '../runs/ref'); let bad = 0, ok = 0, old = 0
for (const f of fs.readdirSync(D).filter(f => f.endsWith('.json') && f !== 'schedule.json' && f !== 'library.json').sort().filter((_, k) => k % n === i)) {
  const d = JSON.parse(fs.readFileSync(path.join(D, f))), g = RG.goalOf(T, d.goal); if (!g || !d.genes) continue; if (d.model !== modelOf(T.goals[d.goal])) { old++; continue }
  const P = new Search(T, g, 987654 + i), p = P.plan(d.genes.map(x => C.from(x))); let t; try { t = P.simulate(p) } catch (e) { t = e.kind ? `Short ${e.kind} ${T.items[e.what] || e.what} at block ${e.k}` : String(e) }
  if (typeof t === 'number' && Math.abs(t - d.seconds) < 1e-3 * 3600) ok++; else { bad++; console.log('DIFFERENT', d.goal, d.seconds / 3600, typeof t === 'number' ? t / 3600 : t) }
}
console.log(`${ok} plans play the same, ${bad} do not, ${old} of an older model`); process.exitCode = bad ? 1 : 0
