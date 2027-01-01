/* cuts of a plan as messages of the mod (for msgrun.js): a running plan at the time that FR=0.33,0.67 of it is over. OUT=<prefix> -> <prefix>_<n>.json = [message]. PLAYB=<plan> */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T, fs, cut }) => {
  const G = goalOf(d.goals), mk = (state, begun, loot = d.plan.loot) => { WT.farm = state.farm || null; WT.found = state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), state)); P.occ = state.occ || 0; P.loot = loot === null ? Infinity : loot || 1800; P.t0 = begun || 0; P.reserve = +(process.env.RES || 1.4); return P }
  const plan = (P, genes) => { const g = genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); return P.plan(g) }
  const P = mk(d.state, d.plan.begun); let p = plan(P, d.plan.genes), ok = P.repair(p, Infinity, 0, 0)
  if (!ok) { P.estimate(); P.fresh_ = P.whole_ = true; P.temp = 16; P.until = Date.now() + 60000; const q = P.loan(plan(P, d.plan.genes).genes); if (q && P.repair(q, Infinity, 0, 2500)) { p = q; ok = 'mended' } P.fresh_ = P.whole_ = false; P.temp = 4; P.until = Infinity }
  out('PLANIS', ok, (p.T / H).toFixed(2), 'h', p.genes.length, 'genes'); if (!ok) return
  const FR = (process.env.FR || '0.33,0.67').split(',').map(Number), pools = [[0], [1]].length ? JSON.parse(fs.readFileSync('/tmp/hp29/pools.json')) : null
  FR.forEach((f, n) => { let K = p.snap.findIndex(s => s[0] >= f * p.T), m = null; for (; K < p.genes.length && !m; K++) try { m = cut(P, p, K, 0, false, d.state) } catch (e) { m = null } K--; if (!m) return out('CUT', n, 'none')
    const msg = { type: 'plan', id: 3, mates: 1, goals: d.goals, aims: null, most: [], pools, found: m.state.found || d.state.found || null, state: m.state, alt: null, loot: 1800, limit: m.limit === Infinity ? undefined : m.limit, was: m.seconds, genes: m.genes, budget: 45, on: true, idle: 0 }
    fs.writeFileSync(process.env.OUT + '_' + n + '.json', JSON.stringify([msg])); out('CUT', n, 'K', K, 'of', p.genes.length, 'rest', (m.seconds / H).toFixed(2), 'h') })
}
