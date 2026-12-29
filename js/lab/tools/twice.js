// node twice.js <js> <plan result .json> <raw state .json> <goal> [hours]: purchases in the first hours of a worker plan that bring nothing (owned already) or build the same course part again: what they cost
const fs = require('fs'), src = fs.readFileSync('/tmp/m17/cln.js', 'utf8').split('\n'), i = src.findIndex(l => l.startsWith('P.sure = new WeakSet()')); process.argv[7] = ''
const hours = +process.argv[6] || 60, tail = `
const H = 3600; for (let k = 0; k < p.genes.length && p.snap[k][0] < ${hours} * H; k++) { const x = p.genes[k]; if (x.k !== 'buy') continue; const a = p.snap[k][1], b = p.snap[k + 1][1], c = P.funds(a) - P.funds(b), key = T.boosts[x.g].key; if (/^agi/.test(key) || !(b.own[x.g] && !a.own[x.g])) console.log((p.snap[k][0] / H).toFixed(2) + 'h', k, key, 'own', a.own[x.g], '->', b.own[x.g], 'bt', a.bt[x.g], '->', b.bt[x.g], 'cost', c.toFixed(0)) }`
new Function('require', 'process', src.slice(1, i).join('\n') + tail)(require, process)
