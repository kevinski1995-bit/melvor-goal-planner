'use strict'
/* After a change of the model: plays every stored plan again, repairs it where needed and stores what it really takes. node convert_plans.js [part/parts] [goal,goal] */
const fs = require('fs'), path = require('path'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js'), D = path.join(__dirname, '../runs/plans')
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T), [i, n] = (process.argv[2] || '0/1').split('/').map(Number)
const L0 = process.argv[3]; const L = fs.readdirSync(D).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).filter(g => T.goals[g] && (!L0 || L0.split(",").includes(g))); let ok = 0, worse = 0, lost = 0
for (let k = i; k < L.length; k += n) {
  const g = L[k], f = path.join(D, g + '.json'), d = JSON.parse(fs.readFileSync(f)), M = modelOf(T.goals[g]); if (d.model >= M) continue
  let q = null; try { const P = new Search(T, T.goals[g], 1); q = P.plan(d.genes.map(x => C.from(x))); if (!P.repair(q, Infinity, 0, 300)) q = null; else { const w = P.plan(q.genes.slice()); q = P.repair(w, Infinity, 0, 60) ? w : null } if (q) { if (q.T > d.seconds * 1.0001) { worse++; console.log(g, (d.seconds / 3600).toFixed(2), '->', (q.T / 3600).toFixed(2), 'h') } fs.writeFileSync(f + '.tmpv', JSON.stringify({ goal: g, seconds: q.T, genes: q.genes.map(x => C.to(x)), events: C.events(P, q), by: 'js', model: M, time: new Date().toISOString() })); fs.renameSync(f + '.tmpv', f); ok++ } } catch (e) { q = null; console.log(g, e.kind || e.message) }
  if (!q) { lost++; console.log(g, 'cannot be repaired') }
}
console.log(`${ok} stored, ${worse} slower than before, ${lost} lost`)
