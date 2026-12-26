// node kinds.js <js> <plan result .json> <raw state .json> <goal> <from> <to>: all genes of a worker plan in a range, with what they are
const fs = require('fs'), src = fs.readFileSync('/tmp/m17/cln.js', 'utf8').split('\n'), i = src.findIndex(l => l.startsWith('P.sure = new WeakSet()')), a = +process.argv[6], b = +process.argv[7]; process.argv[7] = ''
const tail = `
const H = 3600; for (let k = ${a}; k < ${b}; k++) { const x = p.genes[k]; console.log((p.snap[k][0] / H).toFixed(2) + 'h', k, x.k, x.g !== undefined ? T.boosts[x.g].key : x.i !== undefined ? T.items[x.i] : x.a || '', JSON.stringify(x.u || x.n || x.x || '').slice(0, 60), x.k === 'do' ? '' : JSON.stringify(x).slice(0, 80)) }`
new Function('require', 'process', src.slice(1, i).join('\n') + tail)(require, process)
