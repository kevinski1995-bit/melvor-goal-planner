'use strict'
/* P.launch as the worker calls it, SEC= seconds, SEEDS= times: hours, tries, and what the lists of the ways to GP cost */
module.exports = ({ P, p, T, out, H, I }) => {
  const C = {}; for (const n of ['earners', 'earnt', 'gpways', 'src', 'choose', 'repair']) { const f = P[n]; if (!f) continue; C[n] = [0, 0]; let deep = 0; P[n] = function (...a) { C[n][0]++; if (deep++) { try { return f.apply(this, a) } finally { deep-- } } const t = performance.now(); try { return f.apply(this, a) } finally { deep--; C[n][1] += performance.now() - t } } }
  P.under = true; const L = []; for (let s = 0; s < +(process.env.SEEDS || 2); s++) { for (const n in C) C[n] = [0, 0]; const t0 = Date.now(), q = P.launch(+process.env.SEC || 7.5, 400, [], () => {}); out('launch', ((Date.now() - t0) / 1000).toFixed(1), 's', q ? (q.T / H).toFixed(2) + ' h' : 'none', Object.entries(C).map(([n, [c, ms]]) => n + ' ' + c + 'x ' + ms.toFixed(0) + 'ms').join(', '), 'lists', P.earn_ ? P.earn_.size : 0) }
}
