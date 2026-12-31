'use strict'
/* node x_blindlist.js <js/> <plans folder>: stored plans with steps that only run for a time: hours, share, name */
const [, , J, D] = process.argv, fs = require('fs'), { Conv } = require(J + 'convert.js'), T = JSON.parse(fs.readFileSync(J + 'tables.json')), H = 3600, C = new Conv(T), L = []
for (const f of fs.readdirSync(D).filter(f => f.endsWith('.json'))) { const d = JSON.parse(fs.readFileSync(D + '/' + f)); if (!d.genes) continue; let t = 0, n = 0; for (const g of d.genes) { const x = C.from(g); if (x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'sec' && !x.u[1] && x.u.length < 4 && x.u[2] > 300) { t += x.u[2]; n++ } } if (t > 600) L.push([t / H, t / d.seconds, d.seconds / H, d.genes.length, n, f.slice(0, -5)]) }
L.sort((a, b) => b[1] - a[1]); for (const z of L) console.log(z[0].toFixed(1), z[1].toFixed(3), z[2].toFixed(1), z[3], z[4], z[5])
