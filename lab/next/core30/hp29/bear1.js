const J = '/tmp/m17/js91k/', fs = require('fs'), T = JSON.parse(fs.readFileSync('/tmp/m17/dist_731/tables.json')), { Core } = (() => { try { return require(J + 'core.js') } catch (e) { return {} } })()
console.log(Object.keys(require(J + 'core.js')).join(' '))
