'use strict'
/* The limit of the loot rule for every goal that has a stored plan (T.goals[g].loot, seconds): what can be collected again in less time later on needs no place in the bank (Planner.stays). In a short plan one more slot costs hours of work,
   so the limit is higher there (Planner.patience); 1800 is what is asked for. node js/limits.js [part/parts] [goal,goal]   prints goal, limit, the table of all limits */
const fs = require('fs'), path = require('path'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), D = process.env.PLANS || path.join(__dirname, '../runs/plans')
const T = JSON.parse(fs.readFileSync(process.env.TAB || path.join(__dirname, 'tables.json'))), C = new Conv(T), [i, n] = (process.argv[2] || '0/1').split('/').map(Number), L0 = process.argv[3]; T.loot = +process.env.LOOT || 1800
const L = fs.readdirSync(D).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).filter(g => T.goals[g] && (!L0 || L0.split(',').includes(g)))
for (let k = i; k < L.length; k += n) {
  const g = L[k], d = JSON.parse(fs.readFileSync(path.join(D, g + '.json'))), P = new Search(T, { ...T.goals[g], loot: undefined }, 1); P.loot = Infinity; try { P.simulate(P.plan(d.genes.map(x => C.from(x)))) } catch { } P.lease = 1000; P.estimate(); const kept = [[0, P.priced()]], p = P.plan(d.genes.map(x => C.from(x)).filter(x => x.k !== 'slots'))
  if (!P.repair(p, Infinity, 0, 300)) { console.log(g, 'does not play', p.why && p.why.kind); continue } P.loot = T.loot; const l = P.patience(p, kept), w = P.worths; console.log(g, l, (p.T / 3600).toFixed(1), 'h', w.map(z => `${z[0] / 60}:${(z[1] / 3600).toFixed(1)}h/${z[2]}`).join(' '))
}
