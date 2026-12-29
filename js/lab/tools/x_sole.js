'use strict'
module.exports = ({ P, p, out, H, nm, T }) => { const t = Date.now(), q = P.sole(p, +(process.env.SECS || 5)); out('sole', (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2), 'score', (P.score(p) / H).toFixed(2), (P.score(q) / H).toFixed(2), ((Date.now() - t) / 1000).toFixed(1) + ' s') }
