'use strict'
/* x_fm.js on the plan after harness (SECS) */
module.exports = a => { a.P.leash = 0; const q = a.P.harness(a.p, Date.now() + 1000 * +(process.env.SECS || 18)); a.out('harness', (a.p.T / 3600).toFixed(2), (q.T / 3600).toFixed(2)); require('/tmp/m17/x_fm.js')({ ...a, p: q }) }
