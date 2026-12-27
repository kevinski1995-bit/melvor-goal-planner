'use strict'
/* Stored plans on their way into the mod: the blocks that wait for what a plan relies on without asking for it (secure in planner.js) are put in. A running game that takes over such a plan then does not lose a piece of gear or a level by a hair, and with it many hours.
   The plans take exactly as long as before. For a copy of the plans, never for runs/plans itself: node secure.js <folder> [part/parts] */
const fs = require('fs'), path = require('path'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), D = path.resolve(process.argv[2] || ''), [i, n] = (process.argv[3] || '0/1').split('/').map(Number)
if (!process.argv[2] || D === path.resolve(__dirname, '../runs/plans')) { console.log('node secure.js <a copy of the plans> [part/parts]'); process.exit(1) }
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'), 'utf8')), C = new Conv(T), L = fs.readdirSync(D).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).filter(g => T.goals[g]).sort(), play = (P, l) => { const p = P.plan(l); try { P.simulate(p); return p } catch (e) { return null } }; let ends = 0, plans = 0, blocks = 0, bad = 0
for (let k = i; k < L.length; k += n) {
  const g = L[k], f = path.join(D, g + '.json'), d = JSON.parse(fs.readFileSync(f)), P = new Search(T, T.goals[g], 1); let p = play(P, d.genes.map(x => C.from(x))), shut = false; if (!p || Math.abs(p.T - d.seconds) > 1e-6 * d.seconds + 1e-3) { bad++; console.log(g, 'does not play as stored', p && p.T, d.seconds); continue }
  { const l = P.shut(p), q = l === p.genes ? null : play(P, l); if (q && Math.abs(q.T - p.T) < 1e-6 * p.T + 1e-2) { p = q; shut = true; ends++ } }      // the last step says where it really ends, for when other goals follow
  const G = P.secure(p); if (G.length === p.genes.length && !shut) continue; const l = G.flatMap(x => { const y = C.to(x); return Array.isArray(y[0]) ? y : [y] }), q = play(P, l.map(x => C.from(x))); if (!q || Math.abs(q.T - p.T) > 1e-6 * p.T) { bad++; console.log(g, 'plays differently with them', q && q.T, p.T); continue }
  fs.writeFileSync(f + '.tmp', JSON.stringify({ ...d, genes: l })); fs.renameSync(f + '.tmp', f); plans++; blocks += G.length - p.genes.length
}
console.log(`${blocks} blocks put into ${plans} plans, ${ends} last steps closed, ${bad} left as they were`)
