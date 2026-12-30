'use strict'
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; const f = P.wars.bind(P), K = new Map(); let calls = 0, off = 0; P.wars = (lv, eq) => { calls++; const o = f(lv, eq), k = lv.map(l => l < 10 || l > 98 ? l : l - l % 4).join() + '|' + (eq.k ?? eq.join()); K.set(k, (K.get(k) || 0) + 1); return o }
  const e = P.estimate.bind(P); let est = 0; P.estimate = (...a) => { est++; if (!(P.shelf_ > 12)) off++; return e(...a) }
  let q = p; const t0 = Date.now(), end = t0 + 1000 * +(process.env.SECS || 24); while (Date.now() < end) q = P.strive(q, Math.min(8, (end - Date.now()) / 1000 + 0.5), 0) || q
  out('estimates', est, 'without', off, 'wars', calls, 'different', K.size); for (const [k, n] of [...K].sort((a, b) => b[1] - a[1]).slice(0, 14)) out(n, k.slice(0, 200))
}
