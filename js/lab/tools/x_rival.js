'use strict'
/* rivals of the blocks AT */
module.exports = ({ P, p, T, out, nm, H }) => { P.estimate(p.snap[0][1]); for (const k of process.env.AT.split(',').map(Number)) { const t = Date.now(), l = P.instead(p, k); out('block', k, ((p.snap[k + 1][0] - p.snap[k][0]) / 60).toFixed(0) + 'm', nm(p.genes[k]).slice(0, 90), l.length, Date.now() - t, 'ms'); for (const z of l.slice(0, 5)) out('      ', (z[0] / 60).toFixed(0) + 'm', z[1], z[2]) } }
