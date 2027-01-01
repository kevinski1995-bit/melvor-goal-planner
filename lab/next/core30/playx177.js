// playx177: pool price at the start of block K of a plan (static list fill_ against the rates of the state)
module.exports = ({ d, I, WT, WC, goalOf, out, T }) => {
  const G = goalOf(d.goals), P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.estimate()
  const g = d.plan.genes.map(x => WC.from ? x : x)
  const genes = d.plan.genes.map(x => WC.from(x)); P.loot = d.plan.loot ?? Infinity; P.occ = d.state.occ
  const pl = P.plan(genes); try { P.simulate(pl, 0, Infinity) } catch (e) { out('sim', e.kind || e.message, pl.snap.length) }
  for (const k of (process.env.K || '211').split(',').map(Number)) {
    const st = pl.snap[k][1]; out('k', k, (pl.snap[k][0] / 3600).toFixed(2), 'h', WC.to(pl.genes[k])[1], JSON.stringify(WC.to(pl.genes[k])[3]), 'pool', (st.pool[4] || 0).toFixed(0))
    for (const [p, a, rq] of (P.fill_[4] || []).slice(0, 8)) { const r = P.rec(st, a, 0, P.gearFor(st, a, 0, ['fill', 4, 4275000])); out('  ', a.key, 'static', p.toFixed(3), 'now pool/s', r && r.pool ? r.pool.toFixed(3) : '-', 'xp/s', r ? P.xpr(a, r, 4).toFixed(2) : '-', 'has', rq.every(q => P.has(st, q))) }
    const x = pl.genes[k], a = P.act(x.a), r = P.rec(st, a, x.c || 0, P.gearFor(st, a, x.c || 0, x.u)); out('   own', a.key, 'pool/s', r.pool.toFixed(3), 'xp/s', P.xpr(a, r, 4).toFixed(2), 'logs/s', Array.from(r.neg).map(n => T.items[r.it[n]] + ' ' + r.iq[n].toFixed(4)).join(' '))
  }
}
