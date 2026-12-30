'use strict'
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; P.harness(p, Date.now() + 6000); const n = P.tariffs_.length; const mb = () => { gc(); gc(); return process.memoryUsage().heapUsed / 1048576 + process.memoryUsage().external / 1048576 }
  const m0 = mb(); P.tariffs_.length = 1; P.unworn = null; P.odds_ = null; const m1 = mb(); out('entries', n, 'heap before', m0.toFixed(1), 'after dropping', (n - 1), 'entries', m1.toFixed(1), 'per entry', ((m0 - m1) / (n - 1)).toFixed(2), 'MB')
  const L = [], S = p.snap; const m2 = mb(); for (let k = 0; k < 30; k++) { P.estimate(S[Math.floor((k + 1) * S.length / 32)][1]); L.push(P.priced()) } const m3 = mb(); out('30 fresh ones', ((m3 - m2) / 30).toFixed(2), 'MB each'); if (!L.length) out('x')
}
