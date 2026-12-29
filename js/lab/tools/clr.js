// node clr.js <js> <plan result .json> <raw state .json> <goal>: the move clearing (first hours without small gathering steps) alone
const src = require('fs').readFileSync('/tmp/m17/defer1.js', 'utf8'); const cut = src.indexOf('P.slims = true; T.step = 30;'); if (cut < 0) throw 'no'
new Function('require', 'process', src.slice(0, cut) + `
P.slims = true; T.step = 30; const t0 = Date.now(), H = 3600, l0 = P.loan.bind(P), r0 = P.repair.bind(P); P.loan = (...a) => { const t = Date.now(), z = l0(...a); console.log('  loan', !!z, Date.now() - t, 'ms'); P.repair = (...b) => { const t = Date.now(), ok = r0(...b); if (Date.now() - t > 500) console.log('  repair', ok, (b[0].T / H).toFixed(3), b[0].why && [b[0].why.kind, b[0].why.what, b[0].why.k, b[0].genes.length], 'limit', (b[1] / H).toFixed(2), 'fixes', b[3], Date.now() - t, 'ms'); return ok }; return z }
const z = P.clearing(p); console.log('clearing', z !== p, (p.T / H).toFixed(3), '->', (z.T / H).toFixed(3), JSON.stringify(P.dusted), Date.now() - t0, 'ms', 'genes', p.genes.length, z.genes.length)
`)(require, process)
