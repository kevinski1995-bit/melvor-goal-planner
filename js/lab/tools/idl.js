// node idl.js <js> <plan result .json> <raw state .json> <goal> [secs]: what idle finds in a worker plan (kinds, seconds), then excess for some seconds
const fs = require('fs'), src = fs.readFileSync('/tmp/m17/cln.js', 'utf8').split('\n'), i = src.findIndex(l => l.startsWith('P.sure = new WeakSet()')), secs = +process.argv[6] || 8
const tail = `
const H = 3600; const show = p => { const l = P.idle(p), by = {}; for (const [x, y, t] of l) { const z = by[x.k === 'buy' ? 'part ' + T.boosts[x.g].key : x.k + ' ' + (x.i !== undefined ? T.items[x.i] : x.u[0] === 'have' ? T.items[x.u[1]] : x.u[0])] ||= [0, 0]; z[0]++; z[1] += t } console.log('idle', l.length, (P.spilt(p) / H).toFixed(3) + ' h:', Object.entries(by).sort((a, b) => b[1][1] - a[1][1]).slice(0, 12).map(([k, z]) => k.replace(/melvor[DF]:/g, '') + ' ' + z[0] + 'x ' + (z[1] / 60).toFixed(0) + 'm').join(', ')) }
show(p); const t = Date.now(), q = P.excess(p, ${secs}); console.log('excess', (p.T / H).toFixed(3), '->', (q.T / H).toFixed(3), JSON.stringify(P.exceeded), ((Date.now() - t) / 1000).toFixed(1) + ' s'); show(q)`
new Function('require', 'process', src.slice(1, i).join('\n') + tail)(require, process)
