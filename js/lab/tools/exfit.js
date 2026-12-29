/* node exfit.js <js/> <secs> <files with DUMP lines ..>: the repaired rest of the running plan, and after a short excess / tidy: how much of the extra time is only material that nobody needs any more */
const [, , J, S, ...F] = process.argv, L = require('/tmp/m17/gamelib.js'), H = 3600, fs = require('fs')
for (const f of F) { const n = fs.readFileSync(f, 'utf8').split('\n').filter(l => l.startsWith('DUMP H')).length; for (let i = 0; i < n; i++) try {
  const D = L.dump(f, i); if (!D.genes) continue; const G = L.load(J, D), P = G.Q; const t0 = Date.now(), [ok, p] = G.plan(D.genes, 200); if (!ok) { console.log(f.split('-').pop(), i, 'false'); continue }
  const t1 = Date.now(), a = P.excess(p, +S), t2 = Date.now(), b = P.tidy(P.cutback(a, +S, 0.03), +S), t3 = Date.now()
  console.log(f.split('-').pop(), i, 'was', (D.was / H).toFixed(2), 'repair', (p.T / H).toFixed(2), ((t1 - t0) / 1000).toFixed(1) + 's', 'excess', (a.T / H).toFixed(2), ((t2 - t1) / 1000).toFixed(1) + 's', 'cutback+tidy', (b.T / H).toFixed(2), ((t3 - t2) / 1000).toFixed(1) + 's')
} catch (e) { console.log(f, i, String(e.message).slice(0, 80)) } }
