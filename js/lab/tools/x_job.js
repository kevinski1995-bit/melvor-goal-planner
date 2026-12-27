'use strict'
/* JOB=uneaten SECS=40: one job of the search on the plan as it plays here, with its log */
module.exports = ({ P, p, T, out, nm, H }) => { P.attlog = (...l) => out('  ', ...l); const t0 = Date.now(), q = P[process.env.JOB || 'uneaten'](p, +(process.env.SECS || 30)); out(process.env.JOB || 'uneaten', (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2), 'h', ((q.T - p.T) / 60).toFixed(1) + ' min', ((Date.now() - t0) / 1000).toFixed(1) + ' s') }
