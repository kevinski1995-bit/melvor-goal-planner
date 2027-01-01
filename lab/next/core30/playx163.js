/* a stored plan for several goals under new rules: played as it is, and mended (FIX= repairs, standard 900): one line */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T, cut }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const mk = () => { const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; return P }, h = t => (t / H).toFixed(2)
  const gs = () => d.plan.genes.map(x => WC.from(x)); let P = mk(), g = gs(), was; P.sure = new WeakSet(g.filter(x => x.k === 'slots')); P.slims = false; try { was = h(P.simulate(P.plan(g))) } catch (e) { was = e.kind ? `${e.kind} ${e.kind === 'item' ? (T.items[e.what] || e.what).split(':').pop() : e.what ?? ''} at ${e.k}` : 'ERR ' + e.message }
  const t0 = Date.now(); P = mk(); P.estimate(); g = gs(); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); const p = P.plan(g); let ok; try { ok = P.repair(p, Infinity, 0, +(process.env.FIX || 900)) } catch (e) { ok = 'ERR ' + String(e.stack || e.kind || e).slice(0, 200) }
  out('MIX', process.env.NAME || '', 'stored', h(d.plan.seconds), 'played', was, 'mended', ok === true ? h(p.T) : ok, 'steps', d.plan.genes.length, p.genes.length, ((Date.now() - t0) / 1000).toFixed(1) + ' s')
}
