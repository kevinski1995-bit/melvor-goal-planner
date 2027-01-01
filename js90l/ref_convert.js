'use strict'
/* After a change of the model: plays every reference plan of an older model again, mends what no longer works and stores it with its new time.  node ref_convert.js [part/parts] */
const fs = require('fs'), path = require('path'), { T, C, D } = require('./solve.js'), { Search } = require('./search.js'), RG = require('./refgoals.js'), { modelOf } = require('./core.js'), [i, n] = (process.argv[2] || '0/1').split('/').map(Number)
for (const f of fs.readdirSync(D).filter(f => f.endsWith('.json') && f !== 'schedule.json' && f !== 'library.json').sort().filter((_, k) => k % n === i)) {
  const at = path.join(D, f), d = JSON.parse(fs.readFileSync(at)), g = RG.goalOf(T, d.goal), m = g && modelOf(T.goals[d.goal]); if (!g || !d.genes || d.model >= m) continue; const P = new Search(T, g, 1), p = P.plan(d.genes.map(x => C.from(x)))
  if (!P.repair(p, Infinity, 0, 600)) { console.log(d.goal, 'cannot be played any more:', P.why?.kind, '- removed'); fs.unlinkSync(at); continue } console.log(d.goal.padEnd(11), (d.seconds / 3600).toFixed(2), '->', (p.T / 3600).toFixed(2), 'h'); fs.writeFileSync(at + '.tmp', JSON.stringify({ ...d, seconds: p.T, genes: p.genes.map(x => C.to(x)), model: m, from: d.model })); fs.renameSync(at + '.tmp', at)
}
