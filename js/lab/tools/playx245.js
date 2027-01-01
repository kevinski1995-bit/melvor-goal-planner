/* playx245.js: why a stored plan plays longer than it was: every mend of the plain replay (RES=, LOOT=, DIST's core), then step by step where the time grows against the times of the stored plan (only with plan.blocks or NEED=) */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const sh = s => String(s).replace(/melvor\w+:/g, '')
  for (const res of (E.RES || '1').split(',').map(Number)) for (const loot of (E.LOOT || String(d.plan.loot ?? 1800)).split(',').map(x => x === 'inf' || x === 'null' ? Infinity : +x)) for (const sure of [1, 0]) {
    const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = loot; P.t0 = d.plan.begun || 0; P.reserve = res; P.estimate(); P.until = Infinity; const g = d.plan.genes.map(x => WC.from(x)); if (sure) P.sure = new WeakSet(g.filter(x => x.k === 'slots'))
    const M = P.mend.bind(P), L = []; P.mend = (pl, e, ...r) => { const x = pl.genes[e.k], k = M(pl, e, ...r); L.push(`${e.k} ${e.kind} ${e.kind === 'item' ? sh(WT.items[e.what]) : e.what} ${Math.round(e.amt)} [${x ? x.k === 'do' ? sh(x.a) : x.k + (x.i !== undefined ? ' ' + sh(WT.items[x.i]) : '') : '-'}] => ${k}`); return k }
    const p = P.plan(g), ok = P.repair(p, Infinity, 0, 2500); out('Y res', res, 'loot', loot, 'sure', sure, ok, (d.plan.seconds / H).toFixed(2), '->', (p.T / H).toFixed(2), 'mends', L.length); for (const l of L.slice(0, +(E.N || 6))) out('Y   ', l)
  }
}
