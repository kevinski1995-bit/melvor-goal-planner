/* states in the middle of a plan, for tests: PLAYB=<plan> FR=0.3,0.6,0.85 (shares of its time) OUT=<path without number>: writes <OUT>_<percent>.json with { state }, and the levels of each */
const fs = require('fs')
module.exports = ({ d, I, WT, WC, H, goalOf, out, T, cut }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null || d.plan.loot === undefined ? Infinity : d.plan.loot; P.t0 = d.plan.begun || 0; P.reserve = +(E.RES || 1); P.estimate()
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); const p = P.plan(g); if (!P.repair(p, Infinity, 0, 50)) return out('does not play')
  for (const f of (E.FR || '0.3,0.6,0.85').split(',')) {
    let K = p.snap.findIndex(z => z[0] >= +f * p.T); if (K < 1) K = 1; const m = cut(P, p, K, 0, false, d.state), n = `${E.OUT}_${Math.round(100 * f)}.json`; fs.writeFileSync(n, JSON.stringify({ state: m.state }))
    const lv = Object.entries(m.state.xp || {}).map(([s, x]) => s.slice(8, 12) + ' ' + Math.max(1, WT.xpt.filter(y => y <= x + 1e-6).length)); out('STATE', n.split('/').pop(), 'K', K, 'of', p.genes.length, (p.snap[K][0] / H).toFixed(1), 'h | GP', Math.round(m.state.gp || 0), 'bank', m.state.bank, 'occ', m.state.occ, '|', lv.join(', '))
  }
}
