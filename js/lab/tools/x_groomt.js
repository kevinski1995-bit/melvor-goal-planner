'use strict'
/* what groom takes away from a stored plan: gloves, purchases, time */
module.exports = ({ P, p, T, out, nm, H }) => { const cnt = q => { const m = {}; q.genes.forEach(x => { const n = x.k === 'do' ? 'do' : x.k === 'glove' ? T.items[x.i].replace(/^.*:/, '') : x.k; m[n] = (m[n] || 0) + 1 }); return JSON.stringify(m) }; out('before', (p.T / H).toFixed(3), cnt(p)); const t = Date.now(); let q = P.clone(p); q = P.groom(q, +(process.env.SECS || 3)) || q; out('after', (q.T / H).toFixed(3), cnt(q), Date.now() - t, 'ms') }
