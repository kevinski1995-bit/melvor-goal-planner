'use strict'
/* what idle(p) finds: steps that gather for nothing (seconds), and what would be left of them */
module.exports = ({ P, p, T, out, H }) => {
  const nm = s => String(s).replace(/melvor[A-Za-z]*:/g, ''), SM = P.SUM; let n = 0; for (const [x, y, t] of P.idle(p).sort((a, b) => b[2] - a[2]).slice(0, 25)) { const k = p.genes.indexOf(x), c = x.k === 'do' && x.a !== 'AGI' && (P.act(x.a).combos || [])[x.c || 0]; out(String(k).padStart(4), (t / H).toFixed(2).padStart(6), 'of', ((p.snap[k + 1][0] - p.snap[k][0]) / H).toFixed(2).padStart(6), nm(x.a || x.k), c ? c.name : '', JSON.stringify(x.u || x.i || x.g), '->', y ? JSON.stringify(y.u) : 'gone', 'Sum +' + ((p.snap[k + 1][1].xp[SM] - p.snap[k][1].xp[SM]) / 1000).toFixed(0) + 'k', x.u && x.u[0] === 'have' ? T.items[x.u[1]] : '') }
}
