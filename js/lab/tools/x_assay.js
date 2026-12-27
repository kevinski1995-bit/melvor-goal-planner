'use strict'
/* assay on a finished plan: SECS; what it changed */
module.exports = ({ P, p, T, out, nm, H, f, d }) => { P.estimate(p.snap[0][1]); const t0 = Date.now(), v = new WeakMap(), old = new Set(p.genes); let q = p; for (let n = 0; n < 6; n++) { const r = P.assay(q, +(process.env.SECS || 20), v), t = q.T; q = r; out(f.split('/').pop(), (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2), ((Date.now() - t0) / 1000).toFixed(1), 's'); if (t - q.T < 1) break }
  q.genes.forEach((x, k) => { if (!old.has(x) && x.k === 'do' && q.snap[k + 1][0] - q.snap[k][0] > 120) out('   new', k, (q.snap[k][0] / H).toFixed(1), ((q.snap[k + 1][0] - q.snap[k][0]) / 60).toFixed(0) + 'm', nm(x).slice(0, 90)) }) }
