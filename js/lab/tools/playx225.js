/* playx225.js: what makes a plan longer when its extra set is replaced by M more slots (M=14)? steps that take longer, steps that came new, steps that went */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.loot !== undefined ? d.loot ?? Infinity : Infinity; P.t0 = d.plan?.begun || 0; P.reserve = +(E.RES || 1); P.estimate(); P.until = Infinity
  const genes = (d.plan || d).genes.map(x => WC.from(x)), run = (l, k, n) => { const p = P.plan(l), ok = P.repair(p, Infinity, 0, n); p.ok = ok; return p }, p = run(genes, 0, 2500); if (!p.ok) return out('S', 'does not play')
  const k = p.genes.findIndex(x => x.k === 'buy' && P.more.includes(x.g)), b = p.snap[k][1].bank, m = +(E.M ?? 14), x = p.genes[k], tag = new Map(p.genes.map((y, j) => [y, j]))
  const l = p.genes.flatMap((y, j) => j === k ? m ? [{ k: 'slots', n: b + m }] : [] : j > k && y.k === 'slots' ? [{ ...y, n: y.n + m }] : [y]), q = run(l, k, 300); out('S', (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2), 'set at step', k, 'bank', b)
  const nm = y => y.k === 'do' ? (y.a + ' c' + (y.c || 0) + ' > ' + y.u.slice(0, 3).map(z => typeof z === 'number' ? +z.toFixed(1) : z).join(' ') + (y.u[0] === 'have' ? ' ' + WT.items[y.u[1]].split(':').pop() : '')) : y.k + ' ' + (y.i !== undefined ? WT.items[y.i].split(':').pop() + ' x' + (y.n || 1) : y.g !== undefined ? WT.boosts[y.g].key.split(':').slice(-2).join(':') : y.n ?? ''), dt = (p, k) => (p.snap[k + 1][0] - p.snap[k][0]) / H
  const same = new Map(), key = y => y.k === 'do' ? y.a + '|' + y.u[0] + '|' + y.u[1] : null, old = new Map(); p.genes.forEach((y, j) => old.set(y, j)); const R = []
  q.genes.forEach((y, j) => { const o = old.get(y); if (o !== undefined) { same.set(o, j); const e = dt(q, j) - dt(p, o); if (Math.abs(e) > 0.15) R.push([e, 'step ' + o + ' -> ' + j + ' ' + nm(y) + ' ' + dt(p, o).toFixed(2) + ' -> ' + dt(q, j).toFixed(2)]) } else if (dt(q, j) > 0.1 || y.k === 'slots' || y.k === 'buy') R.push([dt(q, j), 'NEW ' + j + ' ' + nm(y) + ' ' + dt(q, j).toFixed(2)]) })
  p.genes.forEach((y, j) => { if (!same.has(j) && (dt(p, j) > 0.1 || y.k === 'slots' || y.k === 'buy')) R.push([-dt(p, j), 'GONE ' + j + ' ' + nm(y) + ' ' + dt(p, j).toFixed(2)]) })
  for (const [, s] of R.sort((a, b) => b[0] - a[0]).slice(0, +(E.N || 24))) out(' ', s); out('  ...'); for (const [, s] of R.slice(-8)) out(' ', s)
}
