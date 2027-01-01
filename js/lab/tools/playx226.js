/* playx226.js: what setfree (135) makes of a plan */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.loot !== undefined ? d.loot ?? Infinity : Infinity; P.t0 = d.plan?.begun || 0; P.reserve = +(E.RES || 1); P.estimate(); P.until = Infinity
  const p = P.plan((d.plan || d).genes.map(x => WC.from(x))), ok = P.repair(p, Infinity, 0, 2500); if (!ok) return out('S', E.NAME, 'does not play')
  const info = q => (q.T / H).toFixed(2) + ' h sets ' + q.genes.filter(x => x.k === 'buy' && P.more.includes(x.g)).map(x => WT.boosts[x.g].key.split('_').pop()).join('+') + ' slots ' + q.snap[q.snap.length - 1][1].bank + ' GP left ' + (P.funds(q.snap[q.snap.length - 1][1]) / 1e6).toFixed(1) + 'M'
  const t = Date.now(), q = P.setfree(p, 2); out('S', E.NAME || '', info(p), '->', q === p ? 'same' : info(q), ((q.T / p.T - 1) * 100).toFixed(3) + ' %', (Date.now() - t) + ' ms')
}
