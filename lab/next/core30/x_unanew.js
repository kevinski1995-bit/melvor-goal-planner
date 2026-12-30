'use strict'
/* genes 'anew' (small stock is sold for a place in the bank and collected again later): what the plan gains without each of them, and without several at once */
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; const nm = s => String(s).replace(/melvor[A-Za-z]*:/g, ''), A = p.genes.filter(x => x.k === 'anew'), t0 = Date.now(); let q = p, n = 0, tried = 0; const l = []
  for (const x of A) { if (Date.now() - t0 > 25000) break; const k = q.genes.indexOf(x); if (k < 0) continue; const z = P.clone(q); z.genes.splice(k, 1); tried++; const ok = P.repair(z, q.T + 3600, k, 60); l.push(nm(T.items[x.i]) + ' ' + (ok ? ((z.T - q.T) / 60).toFixed(1) : 'no')); if (ok && P.score(z) < P.score(q) - 1) { q = z; n++ } }
  out((p.T / H).toFixed(2), '->', (q.T / H).toFixed(2), 'anew', A.length, 'tried', tried, 'better', n, ((Date.now() - t0) / 1000).toFixed(1) + ' s |', l.join(', '))
}
