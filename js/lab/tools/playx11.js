/* the rest of a plan (DUMP of logic.js: state, genes, seconds) from its real state: which gene fails first and what is missing, then what each repair costs, one after the other. N=<how many failures> */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot || 1800; P.tags = {}; P.t0 = 0
  const nm = g => g ? g.k === 'do' ? g.a.split(':').slice(-2).join(':') + (g.c ? '#' + g.c : '') + '>' + g.u.map(y => typeof y === 'number' && y > 100 ? Math.round(y) : y).join(',') : JSON.stringify(g).slice(0, 60) : 'end'
  let p = P.plan(d.plan.genes.map(x => WC.from(x))); P.slims = false; P.sure = new WeakSet(p.genes.filter(x => x.k === 'slots')); out('was', (d.plan.seconds / H).toFixed(2), 'h', p.genes.length, 'genes')
  for (let i = 0; i < +(process.env.N || 12); i++) { const q = P.clone(p), ok = P.repair(q, Infinity, 0, i), y = q.why; if (ok) { out(i, 'repairs: plays', (q.T / H).toFixed(2), 'h', q.genes.length, 'genes'); break } out(i, 'repairs:', y ? `${y.kind} ${T.items[y.what] || y.what} k ${y.k} amt ${Math.round(y.amt)} for ${nm(q.genes[y.k])} at ${q.snap[y.k] ? (q.snap[y.k][0] / H).toFixed(1) : '?'} h` : 'no why', q.genes.length, 'genes') }
  const q = P.clone(p), ok = P.repair(q, Infinity, 0, 60); out('repair 60:', ok, ok ? (q.T / H).toFixed(2) : '')
}
