/* node oldrun.js <js/> <file with DUMP lines> <n> [fixes]: plays the rest of the running plan as the worker gets it, says where it fails and what the repair makes of it */
const [, , J, F, N, X] = process.argv, L = require('/tmp/m17/gamelib.js'), D = L.dump(F, +N || 0), G = L.load(J, D), H = 3600, Q = G.Q, T = G.T
const say = p => p.why ? JSON.stringify([p.why.k, p.why.kind, T.items[p.why.what] || T.mids[p.why.what] || p.why.what, p.why.amt]) : ''
console.log('was', (D.was / H).toFixed(2), 'seconds', (D.seconds / H).toFixed(2), 'genes', D.genes.length, 'pools', !!D.pools, 'bank', D.state.bank, 'occ', D.state.occ, 'gp', D.state.gp)
D.genes.slice(0, 12).forEach((g, k) => console.log('  ', k, G.sh(g)))
{ const [ok, p] = G.plan(D.genes, 0); console.log('plays', ok, ok ? (p.T / H).toFixed(2) : say(p), ok ? '' : 'at ' + (p.snap[p.snap.length - 1][0] / H).toFixed(2)) ; if (!ok) for (let k = Math.max(0, p.why.k - 2); k < p.why.k + 2 && k < p.genes.length; k++) console.log('   ', k, G.sh(D.genes[k] || ['?'])) }
for (const n of [1, 2, 5, 10, 60]) { const [ok, p] = G.plan(D.genes, n); console.log('fixes', n, ok, ok ? (p.T / H).toFixed(2) : say(p)); if (ok) break }
