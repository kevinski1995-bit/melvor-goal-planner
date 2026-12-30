'use strict'
const fs = require('fs')
module.exports = ({ P, p, T, out, nm, H, f, I }) => {
  const WC = I.C(), other = process.env.OTHER ? JSON.parse(fs.readFileSync(process.env.OTHER)).genes : null, t0 = Date.now(); P.show = null; if (process.env.SEED) P.rng.int && P.rng.next && P.rng.next()
  const say = q => { const m = new Map(); q.genes.forEach((x, k) => { if (x.k === 'do') { const a = x.a.split(':').slice(1).join(':'), z = m.get(a) || [0]; z[0] += (q.snap[k + 1][0] - q.snap[k][0]) / H; m.set(a, z) } }); return [...m].filter(z => z[1][0] > 0.7).sort((x, y) => y[1][0] - x[1][0]).slice(0, 12).map(z => z[0] + ' ' + z[1][0].toFixed(1) + 'h').join(', ') }
  const F = process.env.LIB && JSON.parse(fs.readFileSync('/tmp/m17/lab/firsts58.json')).grounds.items, SD = process.env.LIB && JSON.parse(fs.readFileSync(process.argv[2] + 'seeds.json')), lib = (k, w, n) => { const A = F[T.items[w]], q = Object.keys(A).filter(q => A[q].length).sort((a, b) => Math.abs(Math.log(a / n)) - Math.abs(Math.log(b / n)))[0]; return A[q].map(z => JSON.parse(fs.readFileSync('/tmp/m17/pl57/' + z[0] + '.json')).genes.slice(0, z[1]).map(x => WC.from(x))) }
  let b = P.lonely(p, +(process.env.LS || 4), process.env.LIB ? lib : other ? () => [other.map(x => WC.from(x))] : null); out(f.split('/').pop(), (p.T / H).toFixed(2), '->', (b.T / H).toFixed(2), JSON.stringify({ ...P.lonely_, what: P.lonely_.what && T.items[P.lonely_.what[1]] }).slice(0, 260), Date.now() - t0, 'ms'); out('  ', say(b))
  for (const s of (process.env.SECS || '15').split(',').map(Number)) { b = P.strive(b, s); out('  strive', ((Date.now() - t0) / 1000).toFixed(0) + ' s', (b.T / H).toFixed(2), b.genes.length) } if (process.env.SECS !== '0') out('  ', say(b))
}
