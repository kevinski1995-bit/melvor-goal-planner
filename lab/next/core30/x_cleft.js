'use strict'
/* cleft on a plan, then the steps of the result: MIN= h; SAVE2= keeps it */
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; if (process.env.STEP) P.T.step = +process.env.STEP; out('step', P.T.step, 'pools', JSON.stringify(P.T.pools), 'goal', JSON.stringify(P.goal).slice(0, 300)); const rp = P.repair, L = []; P.repair = function (q, l, k, n, ...r) { const ok = rp.call(P, q, l, k, n, ...r); if (L.length < 12) L.push('repair limit ' + (l / H).toFixed(1) + ' from ' + k + ' -> ' + (ok ? (q.T / H).toFixed(2) : 'no ' + (q.why ? q.why.kind + ' ' + q.why.k : '')) + ' genes ' + q.genes.length); return ok }
  const t = Date.now(), y = P.cleft(p, +(process.env.SECS || 2)); P.repair = rp; out('cleft', (p.T / H).toFixed(2), '->', y ? (y.T / H).toFixed(2) : 'nothing', ((Date.now() - t) / 1000).toFixed(1) + ' s'); L.slice(0, 4).forEach(l => out('  ', l)); if (!y) return
  const w = { P, p: y, T, I, out, H }; require('/tmp/m17/x_steps.js')(w); if (process.env.SAVE2) require('/tmp/m17/save2.js')(I, y)
}
