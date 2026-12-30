'use strict'
/* quickpay on plan p with the steps for money that are given in seconds as well */
module.exports = ({ P, p, T, out, H }) => {
  const nm = (q, k) => { const x = q.genes[k]; return P.act(x.a).key.split(':').slice(-1)[0] + (x.c ? '#' + x.c : '') + (x.u[0] === 'sec' ? '(s' + x.u[1] + (x.u[4] !== undefined ? ' ' + x.u[3] + x.u[4] : '') + ')' : '') + ' ' + ((q.snap[k + 1][0] - q.snap[k][0]) / 60).toFixed(0) + 'min@' + (q.snap[k][0] / H).toFixed(1) }, l = q => q.genes.map((x, k) => x.k === 'do' && x.a !== 'AGI' && (x.u[0] === 'gp' || x.u[0] === 'sec' && x.u[1] === 1) && q.snap[k + 1][0] - q.snap[k][0] > 240 && q.snap[k][0] < 24 * H ? nm(q, k) : null).filter(x => x).join(', ')
  P.under = true; out('before', (p.T / H).toFixed(2), l(p)); let q = p; for (let i = 0; i < 3; i++) { const t0 = Date.now(); q = P.quickpay(q, +process.env.SEC || 1); out('quickpay', (q.T / H).toFixed(2), Date.now() - t0 + ' ms', JSON.stringify(P.paying_), l(q)) }
}
