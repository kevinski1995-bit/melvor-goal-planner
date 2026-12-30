'use strict'
/* time of an estimate and new fights in it, with BLUR=2 (levels in steps, as the passes for fights do) or not */
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; const now = () => performance.now(), f = P.estimate.bind(P), g = P.fight_.bind(P); let sum = 0, cnt = 0, fights = 0, inside = false, tf = 0
  P.fight_ = (...a) => { if (!inside) return g(...a); fights++; const t = now(); try { return g(...a) } finally { tf += now() - t } }
  P.estimate = (...a) => { const t = now(), b = P.blur; inside = true; if (process.env.BLUR) P.blur = +process.env.BLUR; try { return f(...a) } finally { P.blur = b; inside = false; sum += now() - t; cnt++ } }
  let q = p; const t0 = Date.now(), end = t0 + 1000 * +(process.env.SECS || 24); while (Date.now() < end) q = P.strive(q, Math.min(8, (end - Date.now()) / 1000 + 0.5), 0) || q
  out((q.T / H).toFixed(1), 'estimates', cnt, (sum / cnt).toFixed(0) + ' ms each,', (100 * sum / (Date.now() - t0)).toFixed(0) + ' % of the time; new fights', (fights / cnt).toFixed(1), 'each,', (tf / cnt).toFixed(0) + ' ms; other time', ((sum - tf) / cnt).toFixed(0) + ' ms')
}
