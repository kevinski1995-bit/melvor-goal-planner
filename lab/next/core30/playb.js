module.exports = ({ d, I, WT, WC, H, goalOf, out, T, fs }) => {
  const G = goalOf(d.goals), P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot || 1800; P.tags = {}; P.t0 = d.plan.begun || 0; const p = P.plan(d.plan.genes.map(x => WC.from(x))); P.slims = false; P.sure = new WeakSet(p.genes.filter(x => x.k === 'slots'))
  const ok = P.repair(p, Infinity, 0, 0), y = p.why; out('plays', ok, y && [y.kind, T.items[y.what] || y.what, 'k', y.k, 'amt', y.amt].join(' '), 'snaps', p.snap.length, 'farm', !!P.farm)
  let shown = 0, last = 0; for (const b of d.plan.blocks) { if (b.g0 === undefined || !p.snap[b.g0]) continue; const t = p.snap[b.g0][0], e = p.snap[b.g1] ? p.snap[b.g1][0] - t : NaN; const off = t - b.t; if (Math.abs(off - last) > 0.5 || Math.abs(e - b.dt) > 0.5) { if (shown++ < 12) out('block', b.g0, b.g1, 'of', d.plan.genes.length, (b.act || b.k), 'worker t', (b.t / H).toFixed(4), 'dt', b.dt && b.dt.toFixed(1), 'here t', (t / H).toFixed(4), 'dt', e.toFixed(1), JSON.stringify(d.plan.genes[b.g0]).slice(0, 200)) } last = off }
  globalThis.pb_ = { P, p }
}
