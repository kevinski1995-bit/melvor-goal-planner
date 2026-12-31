/* what one more of ITEM costs at block K of a plan: the shop entry, its bundles and their prices, the slayer coins and what earns them */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; P.t0 = d.plan.begun || 0; P.reserve = +(process.env.RES || (d.plan.genes.length < 300 ? 1.4 : 1))
  const g0 = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g0.filter(x => x.k === 'slots')); let q = P.plan(g0); if (!P.repair(q, Infinity, 0, 40)) return out('does not play')
  const TT = P.T, nm = i => String(TT.items[i]).split(':').slice(-1)[0], i = TT.items.findIndex(z => String(z).split(':').slice(-1)[0] === process.env.ITEM), K = Math.min(q.genes.length - 1, +(process.env.K || 0)), st = q.snap[K][1], C = TT.coins
  P.now(st, i, 1); out('item', i, nm(i), 'coins', st.items[C].toFixed(0), 'unit of a coin', P.unit(C).toFixed(4), 's now(1000 coins)', P.now(st, C, 1000).toFixed(0), 'gp', st.gp.toFixed(0))
  for (const [p, x] of P.bundled(i)) out('BUNDLE', TT.items[p], 'x', x, 'shop', JSON.stringify(P.shop.get(p)).slice(0, 200), 'recipe 1:', P.recipe(st, p, 1).toFixed(0), 's')
  for (const z of P.src(st, 'item', C).slice().sort((a, b) => a[1] - b[1]).slice(0, 5)) out('COINS', z[0].key, z[3] || '', 'price', z[1].toFixed(4), 'open', z[2].every(r => P.has(st, r)))
}
