'use strict'
/* harness, then the steps of the result (see x_part.js) */
module.exports = z => { const { P, p, out, H } = z; const q = P.harness(p, Date.now() + 1000 * (+process.env.SECS || 4)); out('harness', (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2)); require('./x_part.js')({ ...z, p: q }) }
