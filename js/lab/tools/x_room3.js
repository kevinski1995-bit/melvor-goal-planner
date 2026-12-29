'use strict'
/* what slots right away cost in a finished plan, with the rule of this core */
module.exports = ({ P, p, out, H, d }) => { const t = Date.now(), q = P.roomy(p, +(process.env.SECS || 5), 300, 0.025, 1e6, false); out((d.name || '').padEnd(12), (p.T / H).toFixed(2), (q.T / H).toFixed(2), ((q.T / p.T - 1) * 100).toFixed(2) + ' %', ((Date.now() - t) / 1000).toFixed(1) + ' s', 'from', P.occ + '/' + P.slots(p.snap[0][1]), P.early_.bought.map(z => z[0] + 'h:' + z[1] + ' (' + z[2] + 'm)').join(' '), P.early_.open ? 'open' : '') }
