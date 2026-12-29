/* node jil.js <js/> <OUT file of trace1.js>: what Search.jilt does with the plan */
const [, , J, F] = process.argv, L = require('/tmp/m17/gamelib.js'), D = JSON.parse(require('fs').readFileSync(F)), G = L.load(J, D), H = 3600, Q = G.Q
const [a, p] = G.plan(D.new); console.log('as it is', a, a ? (p.T / H).toFixed(2) : JSON.stringify([p.why.k, p.why.kind, p.why.what, p.why.amt]))
const old = Q.repair.bind(Q); Q.repair = (q, ...r) => { const t = Date.now(), n = q.genes.length, ok = old(q, ...r); console.log('  repair', ok, ok ? (q.T / H).toFixed(2) : JSON.stringify([q.why && q.why.k, q.why && q.why.kind, q.why && (G.T.items[q.why.what] || q.why.what), q.why && q.why.amt]), 'genes', n, q.genes.length, 'at', ok ? '' : (q.snap[q.snap.length - 1][0] / H).toFixed(2), Date.now() - t, 'ms', 'limit', (r[0] / H).toFixed(2), 'from', r[1], 'fixes', r[2]); return ok }
const z = Q.jilt(p, 4); console.log('jilt', (z.T / H).toFixed(2), JSON.stringify(Q.jilted))
