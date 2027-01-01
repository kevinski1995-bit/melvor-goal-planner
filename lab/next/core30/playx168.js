/* a stored plan for several goals: mended, then the best wish for every long fight at once (wishpass.js) */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T, cut }) => {
  const pass = require('/tmp/m17/wishpass.js'), G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800
  P.estimate(); const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); P.slims = false; const p = P.plan(g); if (!P.repair(p, Infinity, 0, 900)) return out('WISH', process.env.NAME, 'not mended'); const t0 = Date.now(), T0 = p.T, q = pass(P, p, [P.cf, 0.05], (...l) => out(l.join(' ')), 300, +(process.env.LATE || 60) * 1000)
  out('WISH', process.env.NAME || '', 'stored', (d.plan.seconds / H).toFixed(2), 'mended', (T0 / H).toFixed(2), 'wishes', (q.T / H).toFixed(2), (100 * (q.T / T0 - 1)).toFixed(2) + ' %', ((Date.now() - t0) / 1000).toFixed(1) + ' s')
}
