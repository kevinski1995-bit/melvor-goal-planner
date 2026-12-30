'use strict'
/* where gems come from in the eyes of the planner at hour AT: src, with variants, against all mining variants with Gem Gloves */
module.exports = ({ P, p, out, nm, H }) => { const T = P.T, at = +(process.env.AT || 189) * H, k = p.genes.findIndex((x, k) => x.k === 'do' && x.a !== 'AGI' && p.snap[k][0] <= at && p.snap[k + 1][0] > at), s = p.snap[k][1], nam = i => T.items[i].replace(/^.*:/, '')
  P.start_ = s; P.estimate(); for (const i of [74, 76, 78]) { const l = P.src(s, 'item', i); out(nam(i), 'unit', P.unit(i).toFixed(1), 'sources', l.length); for (const z of l.slice().sort((a, b) => a[1] - b[1]).slice(0, 8)) out('   ', z[0].kind, z[0].key || z[0].name, (z[1]).toFixed(1) + ' s', 'c' + z[3], z[0].combos ? (z[0].combos[z[3] || 0] || {}).name : '') } }
