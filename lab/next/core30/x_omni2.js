'use strict'
/* what a plan of only one action for everything that is missing comes to: repaired, and after GRIND seconds of search */
module.exports = ({ P, p, T, out, nm, H }) => {
  const sh = s => String(s).replace(/melvor[A-Z]\w*:/g, ''), G = P.goal.items, miss = G.filter(([i, n]) => P.start_.items[i] < n - 1e-6).map(([i, n]) => [i, n - P.start_.items[i]]), qty = new Map(G)
  out('stored', (p.T / H).toFixed(2)); const fs = require('fs')
  for (const e of P.omni(P.start_, miss, 3)) for (const c of [0, 1]) { let q = P.plan([{ ...P.do(e.s, ['have', e.i, qty.get(e.i)]), c }]); const t0 = Date.now(); P.due = t0 + 8000; let ok = false; try { ok = P.repair(q, Infinity, 0, 3000) } catch (z) { out('crash', String(z.stack).slice(0, 300)) } P.due = 0; if (!ok) { out(sh(e.s[0].key), c, 'no plan', JSON.stringify(q.why || null).slice(0, 200)); continue }
    out(sh(e.s[0].key), 'variant', c, 'repaired', (q.T / H).toFixed(2), 'h', q.genes.length, 'steps', Date.now() - t0, 'ms'); let w = q; for (let n = 1; n <= +process.env.N || 0; n++) { P.lines = null; w = P.grind(w, +process.env.GRIND || 10); out('   after', n * (+process.env.GRIND || 10), 's', (w.T / H).toFixed(2), 'h', w.genes.length) } if (process.env.OUT) { const o = JSON.parse(fs.readFileSync(process.argv[4])); }
    for (let k = 0; k < w.genes.length; k++) { const d = w.snap[k + 1][0] - w.snap[k][0]; if (d > 900) out('     ', (w.snap[k][0] / H).toFixed(1), (d / 60).toFixed(0) + ' min', nm(w.genes[k]).slice(0, 90)) } }
}
