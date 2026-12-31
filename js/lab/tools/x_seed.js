'use strict'
/* `seeded` on a plan: which steps end when their seeds are there from now on. With OUT=<file> xp4.js saves the plan */
module.exports = ({ P, p, T, out, H }) => {
  const nm = g => g.k === 'do' ? g.a.split(':').slice(-2).join(':') + (g.c ? '#' + g.c : '') + '>' + g.u.map((y, i) => (g.u[0] === 'have' && i === 1) || (g.u[3] === 'have' && i === 4) ? T.items[y] : typeof y === 'number' && y > 100 ? Math.round(y) : y).join(',') : g.k
  const t = Date.now(), q = P.seeded(p); out((p.T / H).toFixed(2), '->', (q.T / H).toFixed(2), 'h', Date.now() - t, 'ms'); q.genes.forEach((x, k) => { if (x.u !== p.genes[k].u) out('  ', (p.snap[k][0] / H).toFixed(1) + 'h', nm(p.genes[k]), '=>', nm(x)) }); global.kept_ = q
}
