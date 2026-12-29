'use strict'
module.exports = o => { require('/tmp/m17/' + (process.env.FIRST || 'x_build.js'))(o); require('/tmp/m17/x_polish.js')(o) }
