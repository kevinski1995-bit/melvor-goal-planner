'use strict'
/* the steps that make tablets with several recipes, and what is there of the other gems then and later; FIRST has to leave the plan in global.kept_ */
module.exports = o => { const { P, out, H, T } = o; require('/tmp/m17/' + (process.env.FIRST || 'x_cleft.js'))(o); const y = global.kept_; if (!y) return; const S = y.snap, I = (process.env.ITEMS || '74,75,76,77,78').split(',').map(Number)
  let prev = null; y.genes.forEach((x, k) => { const a = S[k][1].items, b = S[k + 1][1].items, d = I.map(i => b[i] - a[i]); if (d.some(v => Math.abs(v) > 60)) out('  ', (S[k][0] / H).toFixed(1), ((S[k + 1][0] - S[k][0]) / H).toFixed(1) + 'h', x.k === 'do' ? x.a.split(':').pop() + (x.c && P.act(x.a).combos ? P.act(x.a).combos[x.c].name : '') + ' ' + JSON.stringify(x.u) : JSON.stringify(x).slice(0, 60), '|', I.map((i, n) => T.items[i].split(':').pop() + ' ' + Math.round(b[i]) + (Math.abs(d[n]) > 0.5 ? ' (' + (d[n] > 0 ? '+' : '') + Math.round(d[n]) + ')' : '')).join(', ')) })
}
