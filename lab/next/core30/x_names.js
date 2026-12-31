'use strict'
/* names of the variants of the actions whose key contains KEY */
module.exports = ({ P, p, T, out }) => { for (const a of T.acts.filter(a => a.key.includes(process.env.KEY)).slice(0, +(process.env.N || 3))) out(a.key, a.combos ? a.combos.length : 0, (a.combos || []).map(z => z.name).filter(n => !process.env.HAS || process.env.HAS.split(',').every(h => n.includes(h))).join(' | ').slice(0, 1500)) }
