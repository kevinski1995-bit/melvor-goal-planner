'use strict'
/* harness on plan p for SECS seconds: how long does the plan get, which steps wear tablets now */
module.exports = ({ P, p, out, nm, H }) => { P.leash = 0; const t = Date.now(), q = P.harness(p, t + 1000 * +(process.env.SECS || 4)); out('harness', (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2), ((Date.now() - t) / 1000).toFixed(1) + ' s'); const old = new Set(p.genes); q.genes.forEach((x, k) => { const D = q.snap[k + 1][0] - q.snap[k][0]; if (!old.has(x) && D > 1800) out('  ', (q.snap[k][0] / H).toFixed(1), (D / H).toFixed(1) + ' h', x.a, x.c, JSON.stringify(x.u)) }) }
