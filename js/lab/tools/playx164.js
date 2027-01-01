/* hours of a stored plan by action, food used and made, longest blocks. TOP= number of actions, MIN= hours of a block shown */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T, cut }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800
  const h = t => (t / H).toFixed(2), g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); P.estimate(); const p = P.plan(g); let ok = P.repair(p, Infinity, 0, +(process.env.FIX || 400)); if (!ok) return out('not played')
  const by = {}, n = x => String(x).replace(/melvor[A-Za-z]*:/g, ''); p.genes.forEach((x, k) => { if (x.k !== 'do') return; const t = p.snap[k + 1][0] - p.snap[k][0], a = n(WC.to(x)[1]); (by[a] ||= [0, 0]); by[a][0] += t; by[a][1]++; if (t > H * +(process.env.MIN || 15)) out(k, h(p.snap[k][0]), a, JSON.stringify(WC.to(x)).replace(/melvor[A-Za-z]*:/g, '').slice(0, 150), h(t)) })
  out('T', h(p.T)); Object.entries(by).sort((a, b) => b[1][0] - a[1][0]).slice(0, +(process.env.TOP || 24)).forEach(([a, [t, c]]) => out(a, h(t), c))
}
