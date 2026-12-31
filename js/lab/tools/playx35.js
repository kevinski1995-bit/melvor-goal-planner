/* when Farming reaches each level, as the plan takes it at the start and from the state cut at K on. K=53 */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T, cut }) => {
  const G = goalOf(d.goals), mk = (state, genes, begun) => { WT.farm = state.farm || null; WT.found = state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), state)); P.occ = state.occ || 0; P.loot = d.plan.loot || 1800; P.tags = {}; P.t0 = begun || 0; const p = P.plan(genes.map(x => WC.from(x))); P.slims = false; P.sure = new WeakSet(p.genes.filter(x => x.k === 'slots')); return [P, p] }
  const [P, p] = mk(d.state, d.plan.genes, d.plan.begun), ok = P.repair(p, Infinity, 0, 0); out('plan', ok, (p.T / H).toFixed(2), 'h', p.genes.length, 'genes'); if (!ok) return
  const ix = x => T.items.indexOf(x), li = F => F.grow.map(g => ({ ...g, i: ix(g.item), seed: ix(g.seed) })), K = +process.env.K, m = cut(P, p, K, 0, false, d.state), F0 = d.state.farm, F1 = m.state.farm, a = P.risen(F0, li(F0)), b = P.risen(F1, li(F1)), t = p.snap[K][0]
  out('cut at', (t / H).toFixed(1), 'level', F0.level, '>', F1.level, 'xp', F0.xp, '>', F1.xp, 'rate', F0.rate, F1.rate); for (const L of [65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 78, 80, 83, 85]) out(L, 'at', (a(L) / H).toFixed(1), 'after the cut', ((b(L) + t) / H).toFixed(1))
  for (const [n, F] of [['start', F0], ['cut', F1]]) out(n, F.grow.map(g => `${g.item.slice(8, 14)} L${g.level} y ${g.yield.toFixed(1)} ms ${g.ms / 6e4} mxp ${g.mxp}`).join(' | '), 'more', JSON.stringify(F.more), 'free', F.free.length)
}
