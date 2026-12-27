'use strict'
/* sprees of the core on a finished plan: SECS, REP times */
module.exports = ({ P, p, T, out, nm, H, f }) => { P.estimate(p.snap[0][1]); const vain = new Map(); let q = p; const t = Date.now(); for (let n = 0; n < (+process.env.REP || 4); n++) { const r = P.sprees(q, +process.env.SECS || 1.5, vain); if (r !== q) out('   ', (q.T / H).toFixed(2), '->', (r.T / H).toFixed(2)); q = r } out(f.split('/').pop(), (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2), 'h, tried', vain.size, Date.now() - t, 'ms')
  if (process.env.GEN) q.genes.forEach((x, k) => out('   ', k, (q.snap[k][0] / H).toFixed(2), ((q.snap[k + 1][0] - q.snap[k][0]) / 60).toFixed(1), 'gp', Math.round(P.funds(q.snap[k + 1][1])), nm(x).slice(0, 110))) }
