// node bsame.js <dist/> <goal of goalsq> <plan> <n> [seed]: always the same work (n random changes with repair, no clock), for comparing the speed of two cores and that they give the same
const { load } = require('/tmp/m17/wk.js'), fs = require('fs'), H = 3600, all = JSON.parse(fs.readFileSync('/tmp/m17/ev/goalsq.json')), [, , D, name, file, n, seed = 5] = process.argv
;(async () => {
  const { P, from, T } = await load(D, all[name], undefined, 1800, +seed), d = JSON.parse(fs.readFileSync(file)); let p = P.plan(from(d.genes)); P.estimate(); if (!P.repair(p, Infinity, 0, 80)) { console.log('does not play'); process.exit() }
  let calls = 0; const f = P.fight_; P.fight_ = function (...a) { calls++; return f.apply(this, a) }
  let sum = 0, ok = 0, tried = 0; const c0 = process.cpuUsage(), t0 = performance.now(); P.slims = false
  for (let k = 0; k < +n; k++) { const z = P.mutate(p); if (!z) continue; tried++; const q = z[1], r = P.repair(q, p.T * 1.03, Math.min(z[2], q.snap.length - 1), 40); if (r) { ok++; sum += q.T; if (q.T < p.T) p = q } else sum += 1e-3 * k }
  const c = process.cpuUsage(c0); console.log(`${D.split('/').slice(-2)[0]} ${name} tried ${tried} ok ${ok} end ${(p.T / H).toFixed(4)} h sum ${sum.toFixed(5)} fights ${calls} main+gc cpu ${((c.user + c.system) / 1e6).toFixed(2)} s wall ${((performance.now() - t0) / 1000).toFixed(2)} s`)
})()
