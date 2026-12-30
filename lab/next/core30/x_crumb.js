'use strict'
/* p72a: how many tiny steps a plan has, what is left after crumbly, and after SECS of strive (T.step = 30 as in the game) */
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; T.step = P.T.step = 30; const n = p => [(p.T / H).toFixed(2), 'score', (P.score(p) / H).toFixed(2), 'turns', P.turns(p), 'crumbs', P.crumbs(p), 'genes', p.genes.length].join(' '); out('plan', n(p)); { const t = Date.now(), y = P.rally(p); out('rally', n(y), ((Date.now() - t) / 1000).toFixed(2), 's') } let t = Date.now(), q = P.crumbly(p, 5); out('crumbly', n(q), ((Date.now() - t) / 1000).toFixed(2), 's'); t = Date.now(); q = P.crumbly(q, 5); out('again', n(q), ((Date.now() - t) / 1000).toFixed(2), 's')
  const secs = +(process.env.SECS || 0); for (let t0 = Date.now(), w = 0; (Date.now() - t0) / 1000 < secs;) { q = P.strive(q, 8); if ((Date.now() - t0) / 1000 > w + 15) { w = (Date.now() - t0) / 1000; out(w.toFixed(0), n(q)) } } if (secs) { const c = P.lines.count; out(Object.entries(c).sort((a, b) => b[1][2] - a[1][2]).slice(0, 16).map(([m, z]) => m + ' ' + z[0] + 'x ' + z[1].toFixed(1) + ' s ' + (z[2] * q.T / 3600).toFixed(1) + ' h').join(' | ')); out('end', n(q)) }
}
