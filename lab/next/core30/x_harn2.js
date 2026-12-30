'use strict'
/* harness on a plan with every try it makes: SECS */
module.exports = ({ P, p, T, out, nm, H }) => { const t0 = Date.now(), el = () => ((Date.now() - t0) / 1000).toFixed(1) + ' s'; P.offer(); const rp = P.repair, sc = P; let n = 0
  P.repair = function (q, l, k, f) { const c = Date.now(), r = rp.apply(this, arguments), w = q.why || {}; if (n++ < 60) out('  try', k, nm(q.genes[Math.min(k, q.genes.length - 1)]).slice(0, 50), r ? 'ok ' + ((l - q.T) / 60).toFixed(0) + ' min' : 'NO ' + w.kind + ' at ' + w.k, 'limit', (l / H).toFixed(2), 'leash', this.leash, ((Date.now() - c) / 1000).toFixed(2) + ' s', el()); return r }
  let q; try { q = P.harness(p, Date.now() + 1000 * +(process.env.SECS || 10)) } finally { P.repair = rp } out('harness', (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2), 'h', el()) }
