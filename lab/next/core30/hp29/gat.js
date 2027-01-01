/* genes from FROM to TO as stored + hours, gp before/after */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.estimate(); P.until = Infinity
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); const p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out('no'); const of = new Map(g.map((x, i) => [x, i]))
  p.genes.forEach((x, k) => { if (k < +E.FROM || k > +E.TO) return; out('G', k, of.has(x) ? 'old ' + of.get(x) : 'new', 'h', (p.snap[k][0] / H).toFixed(2), ((p.snap[k + 1][0] - p.snap[k][0]) / H).toFixed(2), 'gp', Math.round(p.snap[k][1].gp), '->', Math.round(p.snap[k + 1][1].gp), JSON.stringify(WC.to(x)).slice(0, 150)) })
}
