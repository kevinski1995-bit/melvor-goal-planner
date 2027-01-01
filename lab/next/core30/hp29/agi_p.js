module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.estimate(); P.until = Infinity
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); const p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out('no'); const a = P.act('AGI'), t = new Map(); p.genes.forEach((x, k) => { if (x.k === 'do' && x.a === 'AGI') { const n = a.combos[x.c || 0].name || '-'; t.set(n, (t.get(n) || 0) + (p.snap[k + 1][0] - p.snap[k][0]) / H) } })
  out('AGI', (p.T / H).toFixed(1), 'h |', [...t].map(([n, h]) => n.replace('Performance_Enhancing_Potion', 'PEP') + ' ' + h.toFixed(1)).join(', '))
}
