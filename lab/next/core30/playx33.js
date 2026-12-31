/* the marks (and what the repair changes) before gene J of a plan, and before the same gene of the plan cut at block K. K=472 J=534 */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T, cut }) => {
  const G = goalOf(d.goals), mk = (state, genes, begun) => { WT.farm = state.farm || null; WT.found = state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), state)); P.occ = state.occ || 0; P.loot = d.plan.loot || 1800; P.tags = {}; P.t0 = begun || 0; const p = P.plan(genes.map(x => WC.from(x))); P.slims = false; P.sure = new WeakSet(p.genes.filter(x => x.k === 'slots')); return [P, p] }
  const [P, p] = mk(d.state, d.plan.genes, d.plan.begun), ok = P.repair(p, Infinity, 0, 0); out('plan', ok, (p.T / H).toFixed(2), 'h', p.genes.length, 'genes'); if (!ok) return
  const K = +process.env.K, J = +process.env.J, m = cut(P, p, K, 0, false, d.state), [Q, q] = mk(m.state, m.genes, P.t0 + p.snap[K][0]); Q.repair(q, Infinity, 0, 0)
  const fam = i => { const f = WT.fam[i]; return (f.id || f.name || T.items[f.tab ?? f.item] || i) + '' }, nm = g => g ? g.k === 'do' ? g.a.split(':').slice(-2).join(':') + (g.c ? '#' + g.c : '') + '>' + g.u.map(y => typeof y === 'number' && y > 100 ? Math.round(y) : y).join(',') : JSON.stringify(g).slice(0, 80) : 'end'
  const show = (n, a, b) => { if (!a || !b) return out(n, 'no state'); a.marks.forEach((x, i) => { if (Math.abs(x - b.marks[i]) > 1e-6) out(' ', n, 'mark', i, fam(i), x.toFixed(3), b.marks[i].toFixed(3)) }) }
  out('at K', K); show('K', p.snap[K][1], q.snap[0][1]); out('at J', J); show('J', p.snap[J][1], (q.snap[J - K] || [])[1])
  const y = q.why; out('why', y && y.kind, y && y.what, y && y.kind === 'marks' ? fam(y.what) + ' ' + JSON.stringify(WT.fam[y.what]).slice(0, 200) : '', y && y.k, y && y.amt)
  const [R, r] = mk(m.state, m.genes, P.t0 + p.snap[K][0]), f = R.repair(r, Infinity, 0, 60); out('repaired', f, 'was', (m.seconds / H).toFixed(2), 'now', (r.T / H).toFixed(2))
  const key = g => nm(g), A = p.genes.slice(K).map(key), B = r.genes.map(key), ca = new Map(), cb = new Map(); A.forEach(x => ca.set(x, (ca.get(x) || 0) + 1)); B.forEach(x => cb.set(x, (cb.get(x) || 0) + 1))
  const dur = (pl, k) => pl.snap[k + 1] ? ((pl.snap[k + 1][0] - pl.snap[k][0]) / H).toFixed(2) : '?'
  r.genes.forEach((g, k) => { if ((ca.get(key(g)) || 0) < cb.get(key(g))) out('  new', k, dur(r, k), key(g)) }); p.genes.forEach((g, k) => { if (k >= K && (cb.get(key(g)) || 0) < ca.get(key(g))) out('  gone', k - K, dur(p, k), key(g)) })
}
