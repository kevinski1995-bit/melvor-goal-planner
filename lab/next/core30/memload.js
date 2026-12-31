/* memload.js <dist folder>/: how much memory tables and stored plans take after loading (node --expose-gc) */
const fs = require('fs'), d = process.argv[2], mb = () => { global.gc(); return (process.memoryUsage().heapUsed / 1048576).toFixed(1) }
console.log('empty', mb()); const T = JSON.parse(fs.readFileSync(d + 'tables.json')); console.log('tables', mb()); const s = JSON.parse(fs.readFileSync(d + 'seeds.json')); console.log('seeds', mb(), Object.keys(s).length)
const o = {}; for (const k in T) { const n = JSON.stringify(T[k]); o[k] = n ? n.length : 0 } console.log(Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => k + ' ' + (v / 1048576).toFixed(2)).join(', '))
let n = 0, m = 0; for (const k in s) if (Array.isArray(s[k])) { n += s[k].length } console.log('genes', n, 'json', (fs.statSync(d + 'seeds.json').size / 1048576).toFixed(1))
