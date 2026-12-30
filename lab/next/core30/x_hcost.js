'use strict'
/* where the time of harness goes: calls, seconds (own, without the ones inside) and successes per method */
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; const M = new Map(), stack = [], now = () => performance.now(); const wrap = n => { const f = P[n].bind(P); P[n] = (...a) => { const e = M.get(n) || M.set(n, { n: 0, t: 0, own: 0, ok: 0 }).get(n), t = now(); stack.push(0); let r; try { r = f(...a); return r } finally { const d = now() - t, inner = stack.pop(); e.n++; e.t += d; e.own += d - inner; if (stack.length) stack[stack.length - 1] += d; if (r === true || r && r.T && a[0] && r.T < a[0].T - 1) e.ok++ } } }
  for (const n of ['repair', 'simulate', 'lessen', 'amends', 'excess', 'vend', 'forgo', 'cleft', 'medley', 'serves', 'combos_', 'extras_', 'quarry', 'likewise', 'athand', 'ownwares', 'paying', 'aloft', 'clone', 'score', 'bare', 'tighten', 'mend', 'recast', 'plan', 'estimate', 'priced']) if (typeof P[n] === 'function') wrap(n)
  let q = p; for (let n = 0; n < +(process.env.N || 3); n++) { const t = Date.now(), r = P.harness(q, Date.now() + 6000); out('call', n, (q.T / H).toFixed(1), '->', (r.T / H).toFixed(1), ((Date.now() - t) / 1000).toFixed(1) + ' s'); q = r }
  for (const [n, e] of [...M].sort((a, b) => b[1].own - a[1].own).slice(0, 16)) out(n.padEnd(10), String(e.n).padStart(6), 'calls', (e.t / 1000).toFixed(1).padStart(6), 's, own', (e.own / 1000).toFixed(1).padStart(6), 's, ok', e.ok)
}
