'use strict'
/* node wrap.js <plan of the collection> <goals as JSON> <out>: a stored plan as a file for xp1.js, for a new character */
const fs = require('fs'), [, , f, g, o] = process.argv, d = JSON.parse(fs.readFileSync('/tmp/m17/ev/denp/den1s5_0.json')), p = JSON.parse(fs.readFileSync(f)); fs.writeFileSync(o, JSON.stringify({ ...d, name: p.goal, goals: JSON.parse(g), genes: p.genes, begun: 0 }))
