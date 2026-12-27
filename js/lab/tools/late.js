// node --allow-natives-syntax late.js <dist/> <goal of goalsq> <plan> <n>: which properties the search object gets only while it runs
const { load } = require('/tmp/m17/wk.js'), fs = require('fs'), all = JSON.parse(fs.readFileSync('/tmp/m17/ev/goalsq.json')), [, , D, name, file, n] = process.argv
;(async () => {
  const { P, from, T } = await load(D, all[name], undefined, 1800, 5), d = JSON.parse(fs.readFileSync(file)); let has = new Set(Object.keys(P)), log = [['start', has.size, %HasFastProperties(P)]]
  const look = w => { const l = Object.keys(P).filter(k => !has.has(k)); if (l.length) { log.push([w, l.join(' '), %HasFastProperties(P)]); l.forEach(k => has.add(k)) } }
  let p = P.plan(from(d.genes)); P.estimate(); look('estimate'); P.repair(p, Infinity, 0, 80); look('repair')
  P.slims = false; for (let k = 0; k < +n; k++) { const z = P.mutate(p); look('mutate ' + k); if (!z) continue; P.repair(z[1], p.T * 1.03, Math.min(z[2], z[1].snap.length - 1), 40); look('repair ' + k) }
  const t = Date.now(); P.slims = true; P.strive(p, 20); look('strive'); for (const z of log) console.log(z.join(' | ').slice(0, 900)); const proto = []; for (let o = Object.getPrototypeOf(P); o && o !== Object.prototype; o = Object.getPrototypeOf(o)) proto.push(Object.getOwnPropertyNames(o).length); console.log('methods', proto.join(' '), 'own', Object.keys(P).length)
})()
