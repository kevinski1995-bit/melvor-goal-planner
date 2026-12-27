'use strict'
/* strive a while, then the parts of groom one by one: which one shortens the plan? */
const fs = require('fs')
module.exports = ({ P, p, T, out, nm, H, f, I }) => {
  P.show = null; let b = p; const WC = I.C(); if (process.env.LONE) { const F = JSON.parse(fs.readFileSync('/tmp/m17/lab/firsts58.json')).grounds.items, lib = (k, w, n) => { const A = F[T.items[w]], q = Object.keys(A).filter(q => A[q].length).sort((a, b) => Math.abs(Math.log(a / n)) - Math.abs(Math.log(b / n)))[0]; return A[q].map(z => JSON.parse(fs.readFileSync('/tmp/m17/pl57/' + z[0] + '.json')).genes.slice(0, z[1]).map(x => WC.from(x))) }; b = P.lonely(p, 4, lib); out('lonely', (p.T / H).toFixed(2), (b.T / H).toFixed(2)) }
  for (let n = 0; n < +(process.env.TURNS || 3); n++) { b = P.strive(b, +(process.env.SECS || 5)); out('strive', (b.T / H).toFixed(3), b.genes.length); let q = b
    for (const w of ['useless', 'betimes', 'waste', 'pieces', 'purpose', 'gather', 'lazy', 'useless', 'lastly', 'orderly', 'inarow']) { const t = Date.now(), r = P[w](q, 2); if (Math.abs(r.T - q.T) > 1 || r.genes.length !== q.genes.length) { const lost = q.genes.filter(x => !r.genes.includes(x)).map(nm).slice(0, 6), had = r.genes.filter(x => !q.genes.includes(x)).map(nm).slice(0, 6); out('   ', w, ((r.T - q.T) / 60).toFixed(1), 'min', q.genes.length, '->', r.genes.length, Date.now() - t, 'ms | out:', lost.join(' ; ').slice(0, 200), '| in:', had.join(' ; ').slice(0, 120)) } q = r }
    b = q }
}
