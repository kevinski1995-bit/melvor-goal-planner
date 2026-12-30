'use strict'
/* betimes with much time, then the steps (x_part.js) */
module.exports = z => { const { P, p, out, H } = z; const q = P.betimes(p, 5); require('./x_part.js')({ ...z, p: q }) }
