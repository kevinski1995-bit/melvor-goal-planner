/* node cmpgrind.js <js/> <plan of trace2k.js> <secs> [seed]: what `grind` makes of one and the same first plan (put together from several plans of the library): hours after 15, 30, .. s */
const [, , J, F, S, SEED = 1] = process.argv, L = require('/tmp/m17/gamelib.js'), H = 3600, D = JSON.parse(require('fs').readFileSync(F)); D.genes = D.new
const G = L.load(J, D), P = G.Q; P.T.step = 30; const [ok, p] = G.plan(D.genes, 200); if (!ok) { console.log(F, 'does not play'); process.exit() }
P.rng.s = +SEED * 7919; P.merged = true; P.beyond = false; let b = p; const t0 = Date.now(), out = []; for (let n = 1; (Date.now() - t0) / 1000 < +S; ) { b = P.grind(b, 8); if ((Date.now() - t0) / 1000 >= 15 * n) { out.push((b.T / H).toFixed(1)); n++ } }
console.log(J.split('/').filter(x => x).pop(), F.split('/').pop(), SEED, (p.T / H).toFixed(1), '|', out.join(' '))
