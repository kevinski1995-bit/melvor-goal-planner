'use strict'
/* hours of the plan by action (and by skill), the longest first */
module.exports = ({ P, p, T, out, H }) => {
  const by = new Map(), W = p.snap; p.genes.forEach((x, k) => { if (x.k !== 'do') return; const d = W[k + 1][0] - W[k][0], a = x.a === 'AGI' ? 'AGI' : x.a.replace(/melvor\w*:/g, ''), o = by.get(a) || { d: 0, n: 0, first: W[k][0], tabs: new Map() }; o.d += d; o.n++; const c = x.a !== 'AGI' && P.act(x.a), z = c && c.combos && c.combos[x.c || 0], t = z && z.tabs ? z.tabs.map(y => T.items[y[0]].replace(/^.*Familiar_/, '')).join('+') : ''; o.tabs.set(t, (o.tabs.get(t) || 0) + d); by.set(a, o) })
  out('plan', (p.T / H).toFixed(1), 'h', p.genes.length, 'steps'); for (const [a, o] of [...by].sort((x, y) => y[1].d - x[1].d).slice(0, +(process.env.N || 22))) out((o.d / H).toFixed(1).padStart(6), 'h', String(o.n).padStart(3), a.padEnd(34).slice(0, 34), 'from', (o.first / H).toFixed(0).padStart(4), '|', [...o.tabs].sort((x, y) => y[1] - x[1]).slice(0, 4).map(([t, d]) => (t || '-') + ' ' + (d / H).toFixed(1)).join(', '))
}
