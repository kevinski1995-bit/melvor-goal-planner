'use strict'
/* why quote() finds no prices: age too far, or a single skill */
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; const f = P.quote.bind(P), C = {}; let calls = 0; const SK = {}, NR = {}
  P.quote = (st = P.start_, far = 3, near = 0.08) => { calls++; const L = P.tariffs_ || [], a = P.age(st), x = st.xp; const hit = L.some(y => { if (Math.abs(y.a - a) > near * Math.max(a, y.a)) return false; for (let s = 0; far < Infinity && s < x.length; s++) { const p = x[s] + 2000, q = y.x[s] + 2000; if (p > far * q || q > far * p) return false } return true })
    if (!hit) { const inage = L.filter(y => Math.abs(y.a - a) <= near * Math.max(a, y.a)); let why = 'age'; if (inage.length) { why = 'skill'; const y = inage[0]; for (let s = 0; s < x.length; s++) { const p = x[s] + 2000, q = y.x[s] + 2000; if (p > far * q || q > far * p) SK[s] = (SK[s] || 0) + 1 } } const k = why + ' near ' + near + ' far ' + far; C[k] = (C[k] || 0) + 1; NR[L.length] = (NR[L.length] || 0) + 1 } return f(st, far, near) }
  let q = p; const t0 = Date.now(), end = t0 + 1000 * +(process.env.SECS || 20); while (Date.now() < end) q = P.strive(q, Math.min(8, (end - Date.now()) / 1000 + 0.5), 0) || q
  out('calls', calls, JSON.stringify(C)); out('skills', JSON.stringify(SK)); out('entries at the miss', JSON.stringify(NR)); out((q.T / H).toFixed(1))
}
