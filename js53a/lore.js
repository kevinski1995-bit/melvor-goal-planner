#!/usr/bin/env node
'use strict'
/* What the stored plans use for what: for every item (by powers of ten of how many), for GP (the same) and for the experience of every skill (by tens of levels) the share of the time that each monster, target or recipe gets. A search looks there now
   and then instead of at its own estimates (planner.js `told`, `P.sway`): what won in thousands of searches is a good first guess for a goal nobody has planned yet.
   node js/lore.js <out.json> [folder of plans]      { items: { item: { tens: { action: share } } }, gp: { tens: {..} }, xp: { skill: { tens of levels: {..} } } }; an action is a key of the tables, a fight one without its style.
   `lore(T, data)`: the same with the numbers of the tables instead of names (T.lore) */
const lore = (T, l) => l ? { gp: l.gp, xp: Object.fromEntries(Object.entries(l.xp).map(([k, v]) => [T.skills.indexOf(k), v])), items: Object.fromEntries(Object.entries(l.items).map(([k, v]) => [T.items.indexOf(k), v])) } : null
module.exports = { lore }
if (require.main === module) {
  const fs = require('fs'), path = require('path'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T), D = process.argv[3] || path.join(__dirname, '../runs/plans'), M = { items: {}, gp: {}, xp: {} }; let ok = 0, bad = 0; T.play = true
  const add = (o, band, a, x) => { const m = o[band] ||= {}; m[a] = (m[a] || 0) + x }
  for (const f of fs.readdirSync(D).filter(f => f.endsWith('.json')).sort()) {
    const g = f.slice(0, -5), d = JSON.parse(fs.readFileSync(path.join(D, f))); if (!d.genes || !T.goals[g]) continue; const P = new Search(T, T.goals[g], 1); let p; try { p = P.plan(d.genes.map(x => C.from(x))); P.simulate(p) } catch { bad++; continue } ok++
    p.genes.forEach((x, k) => {
      if (x.k !== 'do' || x.a === 'AGI') return; const s = p.snap[k][1], e = p.snap[k + 1][1], w = (p.snap[k + 1][0] - p.snap[k][0]) / p.T, u = x.u, a = P.act(x.a); if (!(w * p.T > 1)) return; const n = P.named(a)
      if (u[0] === 'have') add(M.items[T.items[u[1]]] ||= {}, Math.round(Math.log10(Math.max(1, u[2] - s.items[u[1]]))), n, w); else if (u[0] === 'gp') add(M.gp, Math.round(Math.log10(Math.max(1, u[2]))), n, w)
      if (a.kind !== 'combat' && e.xp[a.skill] > s.xp[a.skill]) add(M.xp[T.skills[a.skill]] ||= {}, Math.floor(P.level(s.xp[a.skill]) / 10), n, w)      // (a fight trains several skills, which of them it is for is not known here)
    })
  }
  const best = m => { const l = Object.entries(m), sum = l.reduce((t, z) => t + z[1], 0); return Object.fromEntries(l.sort((a, b) => b[1] - a[1]).slice(0, 6).filter(z => z[1] >= 0.03 * sum).map(([a, x]) => [a, +(x / sum).toFixed(2)])) }, all = o => { for (const b in o) o[b] = best(o[b]) }
  all(M.gp); Object.values(M.items).forEach(all); Object.values(M.xp).forEach(all); fs.writeFileSync(process.argv[2], JSON.stringify(M)); console.log(ok, 'plans', bad, 'that do not play', Object.keys(M.items).length, 'items', Object.keys(M.xp).length, 'skills', Object.keys(M.gp).length, 'sizes of GP')
}
