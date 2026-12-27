'use strict'
/* charges of gloves and GP before and after every block that uses or buys them */
module.exports = ({ P, p, T, I, out, nm, H, f }) => { const G = p.genes; out(f.split('/').pop(), (p.T / H).toFixed(2))
  const L = T.gloves.map(z => z[0]); let row = null
  const flush = () => { if (row) out('    ', row.k, (p.snap[row.k][0] / H).toFixed(2), 'buy', row.n, 'packs of', T.items[row.i].split(':')[1], 'charges', p.snap[row.k][1].items[row.i].toFixed(0), '->', p.snap[row.e + 1][1].items[row.i].toFixed(0), 'GP', p.snap[row.k][1].gp.toFixed(0), '->', p.snap[row.e + 1][1].gp.toFixed(0)); row = null }
  G.forEach((x, k) => { const A = p.snap[k][1], B = p.snap[k + 1][1], d = (p.snap[k + 1][0] - p.snap[k][0]) / H; if (x.k === 'glove') { if (row && row.i === x.i) { row.n++; row.e = k } else { flush(); row = { k, e: k, i: x.i, n: 1 } } return } flush()
    if (x.k !== 'do') return; const u = L.filter(i => A.items[i] - B.items[i] > 0.5); if (u.length || d > 0.4 || x.u[0] === 'gp') out('    ', k, (p.snap[k][0] / H).toFixed(2), d.toFixed(2) + ' h', nm(x).slice(0, 55).padEnd(55), u.map(i => T.items[i].split(':')[1] + ' ' + A.items[i].toFixed(0) + ' -> ' + B.items[i].toFixed(0) + ' (' + ((A.items[i] - B.items[i]) / d).toFixed(0) + '/h)').join(' '), 'GP', A.gp.toFixed(0), '->', B.gp.toFixed(0), '(' + ((B.gp - A.gp) / d / 1000).toFixed(0) + 'k/h)', x.a.startsWith('thieving') || B.xp[13] > A.xp[13] ? 'thief ' + ((B.xp[13] - A.xp[13]) / d / 1000).toFixed(1) + 'k/h' : '') }); flush()
}
