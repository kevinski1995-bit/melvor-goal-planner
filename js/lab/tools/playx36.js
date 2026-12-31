/* writes a plan cut at K as a case of its own: OUT_st.json (state), OUT_case.json (list with one case), OUT_run.json (the rest of the plan, for RUNS=). K=53 OUT=/tmp/x */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T, fs, cut }) => {
  const G = goalOf(d.goals), mk = (state, genes, begun) => { WT.farm = state.farm || null; WT.found = state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), state)); P.occ = state.occ || 0; P.loot = d.plan.loot || 1800; P.tags = {}; P.t0 = begun || 0; const p = P.plan(genes.map(x => WC.from(x))); P.slims = false; P.sure = new WeakSet(p.genes.filter(x => x.k === 'slots')); return [P, p] }
  const [P, p] = mk(d.state, d.plan.genes, d.plan.begun), ok = P.repair(p, Infinity, 0, 0); out('plan', ok, (p.T / H).toFixed(2), 'h', p.genes.length, 'genes'); if (!ok) return
  const K = +process.env.K, O = process.env.OUT, m = cut(P, p, K, 0, false, d.state); fs.writeFileSync(O + '_st.json', JSON.stringify({ state: m.state })); fs.writeFileSync(O + '_case.json', JSON.stringify([[O + '_st.json', d.goals]]))
  fs.writeFileSync(O + '_run.json', JSON.stringify({ genes: m.genes, begun: P.t0 + p.snap[K][0], loot: d.plan.loot || 1800, seconds: m.seconds })); out('cut at', K, (p.snap[K][0] / H).toFixed(2), 'h, rest', (m.seconds / H).toFixed(2), 'h', m.genes.length, 'genes')
}
