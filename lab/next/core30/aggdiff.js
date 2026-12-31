const fs = require('fs'), [a, b] = process.argv.slice(2, 4).map(f => JSON.parse(fs.readFileSync(f))), n = +process.argv[4] || 14
const d = [...new Set([...Object.keys(a.agg), ...Object.keys(b.agg)])].map(k => [k, a.agg[k] || 0, b.agg[k] || 0]).sort((x, y) => Math.abs(y[2] - y[1]) - Math.abs(x[2] - x[1])).slice(0, n)
console.log('rest', (a.T - a.at).toFixed(2), (b.T - b.at).toFixed(2), 'gp', a.gp, b.gp); for (const [k, x, y] of d) console.log((y - x).toFixed(2).padStart(8), x.toFixed(2).padStart(8), y.toFixed(2).padStart(8), k.slice(0, 90))
const i = [...new Set([...Object.keys(a.items), ...Object.keys(b.items)])].map(k => [k, a.items[k] || 0, b.items[k] || 0]).filter(x => Math.abs(x[1] - x[2]) > 0.02 * Math.max(x[1], x[2]) && Math.abs(x[1] - x[2]) > 0.5)
console.log('items', i.slice(0, 60).map(x => `${x[0].replace(/melvor\w:/, '')} ${x[1]}>${x[2]}`).join(' | ').slice(0, 1800))
console.log('xp', a.xp.map((x, j) => [j, Math.round(x), Math.round(b.xp[j])]).filter(x => Math.abs(x[1] - x[2]) > 0.01 * Math.max(x[1], 1000)).map(x => x.join(':')).join(' '))
