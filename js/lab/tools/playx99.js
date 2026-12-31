/* does a stored plan play, and what makes it play: plain, without slims, given_, mended (0 fixes allowed, then 2500) */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const mk = () => { const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; P.t0 = d.plan.begun || 0; return P }
  const plan = P => { const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); return P.plan(g) }
  for (const [n, f] of [['plain', P => 0], ['noslims', P => { P.slims = false }], ['given', P => { P.slims = false; P.given_ = true }], ['sim', null]]) { const P = mk(), t0 = Date.now(); let p = plan(P), ok, why = ''; if (f) { f(P); ok = P.repair(p, Infinity, 0, 0); why = p.why ? p.why.kind + ' ' + p.why.k + ' ' + (T.items[p.why.what] || p.why.what) + ' ' + p.why.amt : '' } else { P.slims = false; try { P.simulate(p, 0, Infinity); ok = true } catch (e) { ok = false; why = [e.k, e.kind, typeof e.what === 'number' ? T.items[e.what] : e.what, e.amt, String(e.stack || '').slice(0, 200)].join(' ') } }
    out(n, ok, (p.T / H).toFixed(2), 'stored', ((d.plan.seconds || 0) / H).toFixed(2), p.genes.length, why, Date.now() - t0, 'ms') }
}
