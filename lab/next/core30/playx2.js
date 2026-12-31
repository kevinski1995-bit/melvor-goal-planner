module.exports = ({ d, I, WT, WC, H, goalOf, out, T, fs }) => {
  const G = goalOf(d.goals), P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot || 1800; P.tags = {}; P.t0 = d.plan.begun || 0; P.estimate(); const p = P.plan(d.plan.genes.map(x => WC.from(x))); P.slims = false; P.sure = new WeakSet(p.genes.filter(x => x.k === 'slots'))
  const ok = P.repair(p, Infinity, 0, 60), y = p.why; out('worker', (d.plan.seconds / H).toFixed(2), 'h; cut genes, repaired:', ok, ok ? (p.T / H).toFixed(2) : y && [y.kind, T.items[y.what] || y.what, y.k].join(' '), 'genes', p.genes.length)
}
