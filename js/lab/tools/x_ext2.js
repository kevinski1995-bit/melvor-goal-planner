'use strict'
/* groom first, then x_ext */
module.exports = z => { const p = z.P.groom(z.p, 3); require('./x_ext.js')({ ...z, p }) }
