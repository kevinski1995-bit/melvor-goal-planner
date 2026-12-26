/* node chap.js <js/> <OUT file of trace1.js> <text>: the plan without the steps whose gene contains the text, repaired */
const [, , J, F, W] = process.argv, L = require('/tmp/m17/gamelib.js'), D = JSON.parse(require('fs').readFileSync(F)), G = L.load(J, D), H = 3600
const [a, p] = G.plan(D.new); console.log('as it is', a, a ? (p.T / H).toFixed(2) : JSON.stringify([p.why.k, p.why.kind, p.why.what, p.why.amt]))
const l = D.new.filter(g => !JSON.stringify(g.slice(1, 4)).includes(W)); console.log('left out', D.new.length - l.length); const [b, q] = G.plan(l, 200); console.log('without', b, b ? (q.T / H).toFixed(2) : JSON.stringify([q.why.k, q.why.kind, q.why.what, q.why.amt]), q.genes.length)
if (b) { let z = q; G.Q.offer && G.Q.offer(); const t = Date.now(); z = G.Q.grind(z, 20); console.log('after grind', (z.T / H).toFixed(2), z.genes.length); let y = p; y = G.Q.grind(y, 20); console.log('with, after grind', (y.T / H).toFixed(2), y.genes.length) }
