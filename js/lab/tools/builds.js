// node builds.js <js> <plan result .json> <raw state .json> <goal>: how long each part of the course stands before it is replaced, and what it cost
const fs = require('fs'), src = fs.readFileSync('/tmp/m17/cln.js', 'utf8').split('\n'), i = src.findIndex(l => l.startsWith('P.sure = new WeakSet()'))
const tail = `
const H = 3600, nx = new Map(), o = []; for (let k = p.genes.length - 1; k >= 0; k--) { const x = p.genes[k]; if (x.k !== 'buy') continue; const n = P.obstSlot[x.g], key = T.boosts[x.g].key; if (!/^agi/.test(key)) continue; const a = p.snap[k][1], b = p.snap[k + 1][1], m = nx.get(n); if ((a.bt[x.g] & 128)) continue; o.push([p.snap[k][0] / H, key.split(':').slice(1).join(':'), n, P.funds(a) - P.funds(b), m ? (p.snap[m][0] - p.snap[k + 1][0]) / H : Infinity]); nx.set(n, k) }
o.reverse(); console.log(o.length + ' built'); for (const z of o) if (z[4] < 3) console.log('   ' + z[0].toFixed(2) + 'h', z[1], 'slot', z[2], 'cost', z[3].toFixed(0), 'stands', (z[4] * 60).toFixed(1), 'min')`
new Function('require', 'process', src.slice(1, i).join('\n') + tail)(require, process)
