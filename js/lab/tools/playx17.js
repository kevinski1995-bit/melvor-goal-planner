/* the farm at a cut: what the plan harvests of every herb after block K, and what the state after the cut can grow by itself. Runs on a whole plan (SAVE1). K=<blocks> */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T, cut }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot || 1800; P.tags = {}; P.t0 = 0
  const p = P.plan(d.plan.genes.map(x => WC.from(x))); P.slims = false; P.sure = new WeakSet(p.genes.filter(x => x.k === 'slots')); const ok = P.repair(p, Infinity, 0, 0); out(ok, (p.T / H).toFixed(2)); if (!ok) return; const E = p.snap[p.genes.length][1].fm, rows = []; for (let o = E.o; o; o = o[0]) rows.unshift(o)
  for (const [, i, got, k, first, ripe, asked] of rows) if (k > 0) out('  ', T.items[i].slice(8, -5), k, 'crops', Math.round(got), 'herbs from', (first / H).toFixed(1), 'to', (ripe / H).toFixed(1), 'asked', (asked / H).toFixed(1))
}
