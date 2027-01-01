/* playx222.js: is an extra equipment set (10M GP) worth it? The plan is mended without each purchase of a set (KEY=<regex of purchases>, default Extra_Equipment) and compared; POL=<secs> polishes both for as long */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals), re = new RegExp(E.KEY || 'Extra_Equipment'); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.loot !== undefined ? d.loot ?? Infinity : Infinity; P.t0 = d.plan?.begun || 0; P.reserve = +(E.RES || 1); P.estimate(); P.until = Infinity
  const genes = (d.plan || d).genes.map(x => WC.from(x)), run = l => { const p = P.plan(l); return P.repair(p, Infinity, 0, 2500) ? p : (out('no', JSON.stringify(P.why || p.why || {}).slice(0, 120)), null) }, p = run(genes); if (!p) return
  const info = q => (q.T / H).toFixed(2) + ' h slots ' + q.snap[q.snap.length - 1][1].bank + ' buys ' + q.genes.filter(x => x.k === 'slots').map(x => x.n).join(',')
  out('SET', E.NAME || '', 'as it is', info(p)); let bp = p
  p.genes.forEach((x, k) => { if (x.k !== 'buy' || !re.test(WT.boosts[x.g]?.key || '')) return; const l = p.genes.slice(); l.splice(k, 1); const q = run(l); if (q) { out('SET', E.NAME || '', 'without', WT.boosts[x.g].key.split(':').pop(), 'step', k, 'at', (p.snap[k][0] / H).toFixed(1) + ' h', info(q), ((q.T / p.T - 1) * 100).toFixed(2) + ' %', q.genes.some(y => y.k === 'buy' && y.g === x.g) ? 'AGAIN' : ''); if (q.T < bp.T) bp = q } })
  if (+E.POL) for (const q of bp === p ? [p] : [p, bp]) { const r = q.genes.length > 450 ? P.grind(q, +E.POL) : P.strive(q, +E.POL); out('SET', E.NAME || '', q === p ? 'as it is' : 'without', 'polished', info(r)) }
}
