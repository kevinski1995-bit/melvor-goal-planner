/* a cut of a plan at K as files for firstly.js: OUT_state.json, OUT_case.json, OUT_run.json (K=, OUT=) */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T, cut }) => {
  const fs = require('fs'), G = goalOf(d.goals), K = +process.env.K, O = process.env.OUT; WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, +(process.env.RES || 1), I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot || 1800; P.tags = {}; P.t0 = 0
  const p = P.plan(d.plan.genes.map(x => WC.from(x))); if (!P.repair(p, Infinity, 0, 0)) return out('does not play'); const m = cut(P, p, K, 0, false, d.state)
  fs.writeFileSync(O + '_state.json', JSON.stringify({ state: m.state })); fs.writeFileSync(O + '_case.json', JSON.stringify([[O + '_state.json', d.goals]])); fs.writeFileSync(O + '_run.json', JSON.stringify({ genes: m.genes, seconds: m.was, loot: m.limit })); out('cut at', K, 'was', (m.was / H).toFixed(2), 'genes', m.genes.length, 'limit', m.limit)
}
