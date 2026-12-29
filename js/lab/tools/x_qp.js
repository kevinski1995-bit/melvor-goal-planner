'use strict'
/* gloveless and quickpay (SEC=) on plan p: hours before and after, the steps for money of the first hours */
module.exports = ({ P, p, T, out, H }) => {
  const nm = (q, k) => { const x = q.genes[k]; return P.act(x.a).key.split(':').slice(-1)[0] + (x.c ? '#' + x.c : '') + ' ' + ((q.snap[k + 1][0] - q.snap[k][0]) / 60).toFixed(0) + 'min@' + (q.snap[k][0] / H).toFixed(1) }, l = q => q.genes.map((x, k) => x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'gp' && q.snap[k + 1][0] - q.snap[k][0] > 240 && q.snap[k][0] < 40 * H ? nm(q, k) : null).filter(x => x).join(', ')
  P.under = true; out('before', (p.T / H).toFixed(2), l(p)); let t0 = Date.now(), q = P.gloveless(p); out('gloveless', (q.T / H).toFixed(2), Date.now() - t0 + ' ms', JSON.stringify(P.gloveless_), l(q)); for (let i = 0; i < 4; i++) { t0 = Date.now(); q = P.quickpay(q, +process.env.SEC || 1); out('quickpay', (q.T / H).toFixed(2), Date.now() - t0 + ' ms', JSON.stringify(P.paying_), l(q)) }
}
