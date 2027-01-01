/* playx255.js: does a plan put together from stored ones play, and if not, what stops it (FIXES=2500) */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  for (const [loot, n] of [[d.plan.loot === null ? Infinity : d.plan.loot ?? 1800, 'its own limit'], [Infinity, 'no limit']]) {
    const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = loot; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity; if (E.FRESH) P.fresh_ = true; if (E.GUIDES) P.guides = [+E.GUIDES]
    const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); const p = P.plan(g), t = Date.now(), ok = P.repair(p, Infinity, 0, +(E.FIXES || 2500)), w = p.why
    out(n, ok, ok ? (p.T / H).toFixed(2) + ' h ' + p.genes.length + ' genes' : w ? 'why ' + JSON.stringify({ kind: w.kind, k: w.k, what: w.what, amt: w.amt, hp: w.hp, pts: w.pts, got: w.got }).slice(0, 300) + ' gene ' + (p.genes[w.k] ? JSON.stringify(WC.to(p.genes[w.k])).slice(0, 200) : '-') + ' of ' + p.genes.length : 'longer', ((Date.now() - t) / 1000).toFixed(1) + ' s')
    if (ok) break }
}
