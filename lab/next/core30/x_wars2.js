'use strict'
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; const f = P.wars.bind(P); let calls = 0, full = 0; P.wars = (...a) => { calls++; const o = f(...a); if (o.size > 100) full++; return o }
  const g = P.fight_.bind(P), e = P.estimate.bind(P); let est = 0, inside = false, fights = 0, sum = 0; P.fight_ = (...a) => { if (inside) fights++; return g(...a) }; P.estimate = (...a) => { est++; inside = true; const t = performance.now(); try { return e(...a) } finally { inside = false; sum += performance.now() - t } }
  let q = p; const t0 = Date.now(), end = t0 + 1000 * +(process.env.SECS || 24); while (Date.now() < end) q = P.strive(q, Math.min(8, (end - Date.now()) / 1000 + 0.5), 0) || q
  out('estimates', est, 'found again', full, 'of', calls, 'states kept', P.wars_ && P.wars_.size, 'new fights', (fights / est).toFixed(0), 'each', (sum / est).toFixed(0) + ' ms', (100 * sum / (Date.now() - t0)).toFixed(0) + ' %', (q.T / H).toFixed(1))
}
