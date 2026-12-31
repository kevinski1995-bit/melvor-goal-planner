'use strict'
/* GP per step: where it comes from (over MIN thousand GP), added up by action */
module.exports = ({ P, p, T, out, H, I, nm }) => { const S = p.snap, sh = s => String(s).replace(/melvor[A-Za-z]*:/g, ''), M = new Map(), U = new Map(), g = st => st.gp ?? st.items[T.items.indexOf('currency:GP')] ?? 0; let a = 0, b = 0
  p.genes.forEach((x, k) => { const q = g(S[k + 1][1]) - g(S[k][1]), D = S[k + 1][0] - S[k][0], n = x.k === 'do' ? sh(x.a) + ' ' + (x.u ? x.u[0] : '') : x.k; const m = q >= 0 ? M : U, e = m.get(n) || [0, 0]; e[0] += q; e[1] += D; m.set(n, e); if (q > 0) a += q; else b -= q })
  out('GP start', Math.round(g(S[0][1])), 'end', Math.round(g(S[S.length - 1][1])), 'in', (a / 1e3).toFixed(0) + 'k', 'out', (b / 1e3).toFixed(0) + 'k')
  for (const [n, e] of [...M].sort((x, y) => y[1][0] - x[1][0]).slice(0, 14)) out('  +', (e[0] / 1e3).toFixed(0).padStart(6) + 'k', (e[1] / H).toFixed(1).padStart(6) + ' h', (e[0] / 1e3 / (e[1] / H)).toFixed(0).padStart(5) + 'k/h', n)
  for (const [n, e] of [...U].sort((x, y) => x[1][0] - y[1][0]).slice(0, 8)) out('  -', (-e[0] / 1e3).toFixed(0).padStart(6) + 'k', (e[1] / H).toFixed(1).padStart(6) + ' h', n) }
