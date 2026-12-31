'use strict'
/* the move sow (SECS=) on a plan, then excess, vend, forgo and what differs; OUT= the plan */
module.exports = ({ P, p, out, H }) => { const f = v => (v / H).toFixed(2), secs = +(process.env.SECS || 20); let t0 = Date.now(), el = () => ((Date.now() - t0) / 1000).toFixed(1) + ' s', q = p
  for (let n = 0; n < +(process.env.CALLS || 2); n++) { P.due = 0; const r = P.sow(q, secs); out('sow', n, f(q.T), '->', f(r.T), r.genes.length, el(), P.sows_ ? [...P.sows_.keys()].join(' | ') : '', P.why ? JSON.stringify(P.why).slice(0, 160) : ''); if (r === q) break; q = r }
  if (process.env.DIFF) require('/tmp/m17/hours.js')(P, p, q, out, +process.env.DIFF); if (process.env.OUT) global.kept_ = q }
