'use strict'
/* upfront on a plan by hand: what comes first, what it costs */
module.exports = ({ P, p, T, out, H }) => {
  const nm = x => x.k === 'do' ? x.a.split(':').pop() + (x.c ? '+' + x.c : '') + '>' + x.u[0] + ' ' + (x.u[0] === 'gp' ? Math.round(x.u[2]) : x.u[0] === 'have' ? T.items[x.u[1]].split(':').pop() : '') : x.k + ' ' + (x.i !== undefined ? T.items[x.i].split(':').pop() : x.g !== undefined ? T.boosts[x.g].key.split(':').pop() : x.n || '')
  const t = Date.now(), q = P.upfront(p, +(process.env.SECS || 3)); out('T', (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2), ((Date.now() - t) / 1000).toFixed(1) + ' s', JSON.stringify(P.fronts), 'fore', JSON.stringify(P.fore)); const t1 = Date.now(), r = P.upfront(q, 3); out('again', r === q, Date.now() - t1, 'ms', JSON.stringify(P.fronts))
  const K = P.keeping(q); for (let k = 0; k < +(process.env.N || 26) && k < q.genes.length; k++) out((q.snap[k][0] / H).toFixed(2).padStart(6), nm(q.genes[k]).padEnd(40), 'free', (P.slots(q.snap[k][1]) - K[k]).toFixed(1), 'gp', Math.round(P.funds(q.snap[k][1])), ((q.snap[k + 1][0] - q.snap[k][0]) / 60).toFixed(0) + 'm')
}
