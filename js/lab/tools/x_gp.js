'use strict'
/* money, bank places and what is bought in each step */
module.exports = ({ P, p, T, out, nm, H }) => { p.genes.forEach((x, k) => { const a = p.snap[k][1], b = p.snap[k + 1][1], l = (p.logs[k] || []).filter(z => z[0] !== 'use').map(z => z[0] + ':' + (T.boosts[z[1]] ? T.boosts[z[1]].name || T.boosts[z[1]].key : z.slice(1).join('/'))).join(' ').slice(0, 90); out(String(k).padStart(3), (p.snap[k][0] / H).toFixed(2).padStart(6), nm(x).slice(0, 46).padEnd(46), 'gp', Math.round(a.gp), '->', Math.round(b.gp), 'bank', a.bank, b.bank, l) }) }
