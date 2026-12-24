'use strict'
/* After a change of the model: plays every stored plan again, repairs it where needed and stores what it really takes. node convert_plans.js [part/parts] [goal,goal]. env QUICK=1: only the repair, the search that shortens what got longer is left to others */
const fs = require('fs'), path = require('path'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js'), D = process.env.PLANS || path.join(__dirname, '../runs/plans')
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T), [i, n] = (process.argv[2] || '0/1').split('/').map(Number)
const SECS = +process.argv[4] || 0, L0 = process.argv[3]; const L = fs.readdirSync(D).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).filter(g => T.goals[g] && (!L0 || L0.split(",").includes(g))); let ok = 0, worse = 0, lost = 0
for (let k = i; k < L.length; k += n) {
  const g = L[k], f = path.join(D, g + '.json'), d = JSON.parse(fs.readFileSync(f)), M = modelOf(T.goals[g]); if (d.model >= M) continue
  let q = null, P = null, again = null; try { P = new Search(T, T.goals[g], 1); again = p => { const q = P.plan(p.genes.map(x => ({ ...x }))); return P.repair(q, Infinity, 0, 60) ? q : null }; const t0 = Date.now(); for (let z = 1; z <= 8 && (z < 3 || !q || Date.now() - t0 < 1000 * SECS); z++) {      // several ways to mend it, the best counts
      const R = z > 1 ? new Search(T, T.goals[g], z) : P; R.firm = true; const p = R.plan(d.genes.map(x => C.from(x))); if (!R.repair(p, q ? q.T : Infinity, 0, 2000, z % 3 !== 0)) continue; const w = again(p); if (w && (!q || w.T < q.T)) q = w; if (q && q.T < 1.0001 * d.seconds) break
    }
    if (SECS && (!q || q.T > d.seconds * 1.02) && d.genes.length < 400) { const r = P.race(SECS, 1500, 12); if (r && (!q || r.T < q.T)) q = again(r) || q; if (q) { const w = P.anneal(q, SECS / 2, 0.01); if (w && w.T < q.T) q = again(w) || q } }      // the old plan is no good start any more: search anew for a moment
    if (q && q.T > 1.0005 * d.seconds) { const w = P.tighten(q, 4), v = w !== q && again(w); if (v && v.T < q.T) q = v }      // what the repair made too much of
    if (!process.env.QUICK && q && q.T > 1.001 * d.seconds) for (const f of [p => P.shunned(p, Math.max(8, SECS)), p => P.leaner(p, Math.max(10, SECS))]) { const w = f(q), v = w !== q && again(w); if (v && v.T < q.T) q = v }      // blocks that only the new rules need, but that are not worth it
    if (!process.env.QUICK && q && q.T > 1.003 * d.seconds) for (const f of [p => P.forgo(p, 20).p, p => P.omit(p, 15).p, p => P.loot < Infinity ? P.unload(p, 8) : p, p => P.forgo(p, 12).p]) { const w = f(q), v = w !== q && again(w); if (v && v.T < q.T) q = v }      // a small shortage in the middle of a finely tuned plan can cost it days
    if (q) { if (q.T > d.seconds * 1.0001) { worse++; console.log(g, (d.seconds / 3600).toFixed(2), '->', (q.T / 3600).toFixed(2), 'h') } fs.writeFileSync(f + '.tmpv', JSON.stringify({ goal: g, seconds: q.T, genes: q.genes.map(x => C.to(x)), events: C.events(P, q), way: C.way(P, q), by: 'js', model: M, time: new Date().toISOString() })); fs.renameSync(f + '.tmpv', f); ok++ } } catch (e) { q = null; console.log(g, e.kind || e.message) }
  if (!q) { lost++; console.log(g, 'cannot be repaired') }
}
console.log(`${ok} stored, ${worse} slower than before, ${lost} lost`)
