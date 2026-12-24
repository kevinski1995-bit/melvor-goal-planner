#!/usr/bin/env node
'use strict'
/* Which stored plan has a thing first, and after how many of its steps: a start for goals that have no plan of their own. The beginning of that plan gets there in `seconds`, so a search that needs longer can take it (made lean, it is
   shorter still).   node js/firsts.js <out.json> [folder with plans]
   { items: { item: [plan, steps, seconds] }, own: { key of an upgrade: [plan, steps, seconds] }, mast: { mastery: { 50: [plan, steps, seconds], 99: .. } } }; steps counts the entries of `genes` as they are stored */
const fs = require('fs'), path = require('path'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), D = process.argv[3] || path.join(__dirname, '../runs/plans'), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T)
const items = {}, own = {}, mast = {}, put = (m, key, z) => { if (!m[key] || z[2] < m[key][2]) m[key] = z }; let n = 0, bad = 0
for (const f of fs.readdirSync(D).filter(f => f.endsWith('.json') && !f.endsWith('_over.json')).sort()) {      // (a plan with a larger mastery pool is no beginning for others)
  const d = JSON.parse(fs.readFileSync(path.join(D, f))), G = T.goals[d.goal]; if (!d.genes || !G) continue; const P = new Search(T, G, 1), p = P.plan(d.genes.map(x => C.from(x))); try { P.simulate(p) } catch (e) { bad++; continue } if (p.genes.length !== d.genes.length) { bad++; continue } n++
  for (let k = 0; k < p.genes.length; k++) {
    const a = p.snap[k][1], b = p.snap[k + 1][1], z = [d.goal, k + 1, Math.round(p.snap[k + 1][0])]; for (let i = 0; i < P.nI; i++) if (b.items[i] >= 1 - 1e-9 && a.items[i] < 1 - 1e-9) put(items, T.items[i], z)
    for (let g = 0; g < b.own.length; g++) if (b.own[g] && !a.own[g]) put(own, T.boosts[g].key, z)
    for (const L of [50, 99]) { const x = P.X(L) - 1e-6; for (let m = 0; m < b.mxp.length; m++) if (b.mxp[m] >= x && a.mxp[m] < x) put(mast[T.mids[m]] ||= {}, L, z) }
  }
}
fs.writeFileSync(process.argv[2], JSON.stringify({ items, own, mast })); console.log(`${n} plans, ${Object.keys(items).length} items, ${Object.keys(own).length} upgrades, ${Object.keys(mast).length} masteries${bad ? `, ${bad} plans left out` : ''}`)
