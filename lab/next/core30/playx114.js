/* herd over a whole plan as before it is shown: steps, changes and crumbs before and after, seconds more, how long it took; and once more (nothing may be left to do) */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals), goals = d.goals.map(g => goalOf([g])); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; P.t0 = d.plan.begun || 0; P.reserve = +(process.env.RES || (d.plan.genes.length < 300 ? 1.4 : 1)); P.finals = goals.length > 1 ? goals : undefined
  const g0 = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g0.filter(x => x.k === 'slots')); let q = P.plan(g0); P.slims = false; if (!P.repair(q, Infinity, 0, 40)) return out('HERD does not play')
  const say = p => (p.T / H).toFixed(3) + ' h ' + p.genes.length + ' steps ' + P.turns(p).toFixed(0) + ' turns ' + P.crumbs(p) + ' crumbs'; const a = say(q), t = q.T; let l = []
  for (const s of (process.env.SECS || '2,2').split(',')) { const t0 = Date.now(); q = P.herd(q, +s, +(process.env.SMALL || 1800)); const z = P.herds_; l.push(say(q) + ' (' + (q.T - t).toFixed(0) + ' s, tried ' + z.tried + ' gone ' + z.gone + ' moved ' + z.moved + ', ' + (Date.now() - t0) + ' ms)') }
  P.simulate(q, 0, Infinity); out('HERD', a, '->', l.join(' -> '), 'played again', (q.T / H).toFixed(3))
}
