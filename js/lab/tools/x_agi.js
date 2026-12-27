'use strict'
/* the course of a plan: what each obstacle costs, needs and gives */
module.exports = ({ P, p, T, out, nm, H }) => { const it = i => T.items[i].split(':')[1]; p.genes.forEach((x, k) => { if (x.k !== 'buy' || T.boosts[x.g].kind !== 'agility') return; const b = T.boosts[x.g], c = P.costs(p, k); out(k, (p.snap[k][0] / H).toFixed(1), b.key.slice(4), JSON.stringify(b).slice(0, 700)); if (c) out('    costs', JSON.stringify(c).slice(0, 300), (c.items || c[1] || []).map && '' ) }) }
