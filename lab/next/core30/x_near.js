'use strict'
/* number of estimates in SECS of strive when quote() is less strict in long plans: NEAR (instead of 0.08), TIE (instead of 0.03), FAR (instead of 3) */
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; const f = P.quote.bind(P), N = +process.env.NEAR || 0.08, D = +process.env.TIE || 0.03, F = +process.env.FAR || 3; let calls = 0; P.quote = (st, far = 3, near = 0.08) => { calls++; return f(st, far === 3 ? F : far, near === 0.08 ? N : near === 0.03 ? D : near) }
  const e = P.estimate.bind(P); let est = 0, sum = 0; const at = []; P.estimate = (...a) => { est++; const t = performance.now(); try { return e(...a) } finally { sum += performance.now() - t } }
  let q = p; const t0 = Date.now(), end = t0 + 1000 * +(process.env.SECS || 24); while (Date.now() < end) { q = P.strive(q, Math.min(8, (end - Date.now()) / 1000 + 0.5), 0) || q; at.push(((Date.now() - t0) / 1000).toFixed(0) + ' s ' + (q.T / H).toFixed(1) + ' (' + est + ')') }
  out('near', N, 'tie', D, 'far', F, 'estimates', est, 'of', calls, (sum / est).toFixed(0) + ' ms', (100 * sum / (Date.now() - t0)).toFixed(0) + ' %', at.join('; '))
}
