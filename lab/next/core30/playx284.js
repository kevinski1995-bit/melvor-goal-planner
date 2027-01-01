/* playx284.js: P.ascend on a plan with every try printed (climblog): SECS=, SAVE= */
module.exports = ({ d, I, WT, WC, H, goalOf, out, fs }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); let p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out('PLAN does not play', p.why && p.why.kind)
  P.climblog = (...a) => out('  ', ...a); out('PLAN', (p.T / H).toFixed(2), 'h', p.genes.length); const t0 = Date.now(), q = P.ascend(p, +(E.SECS || 10), new Map()); out('END', (q.T / H).toFixed(2), 'h', q.genes.length, ((Date.now() - t0) / 1000).toFixed(1), 's', P.unclimbed_ ? 'more to try' : '')
  if (E.SAVE) fs.writeFileSync(E.SAVE, JSON.stringify({ ...d, plan: { ...d.plan, genes: q.genes.map(y => WC.to(y)), seconds: q.T } }))
}
