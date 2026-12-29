// hat.js <js/> <folder> <goal> <plan,plan+plan,..> <secs>: the goal set behind other goals' plans (one or several, one after the other), repaired, then the search of one plan for some seconds
const J = process.argv[2], D = process.argv[3], fs = require('fs'), { Search } = require(J + 'search.js'), { Conv } = require(J + 'convert.js'), T = JSON.parse(fs.readFileSync(J + 'tables.json')), C = new Conv(T), H = 3600, g = process.argv[4], secs = +process.argv[6]
const G = T.goals[g]; console.log(g, 'gp', G.gp, 'items', JSON.stringify(G.items).slice(0, 100))
for (const b of process.argv[5].split(',')) {
  const t0 = Date.now(), P = new Search(T, G, 5); P.loot = 1800; P.estimate(); const genes = []; for (const f of b.split('+').filter(Boolean)) genes.push(...JSON.parse(fs.readFileSync(D + '/' + f + '.json')).genes.map(x => C.from(x)))
  let p = P.plan(genes), ok = false; const over = P.fresh_; P.fresh_ = true; try { ok = P.repair(p, Infinity, 0, 2000, { kept: [], far: 0.1, least: 3600 }) } catch (e) { console.log(b, 'throws', e.kind || e.message) } P.fresh_ = over
  if (!ok) { console.log(b.padEnd(24), 'does not work:', p.why && p.why.kind); continue } const t1 = p.T
  const show = q => { const l = q.genes.map((x, k) => [(q.snap[k + 1] ? q.snap[k + 1][0] : q.T) - q.snap[k][0], x, k]).filter(z => z[1].k === 'do').sort((a, c) => c[0] - a[0]).slice(0, 5); return l.map(z => z[1].a.replace(/melvor[DF]:/g, '').slice(0, 24) + ' ' + z[1].u[0] + ' ' + (z[0] / H).toFixed(0) + 'h').join(', ') }
  console.log(b.padEnd(24), 'set behind', (t1 / H).toFixed(1), 'h, blocks', p.genes.length, ((Date.now() - t0) / 1000).toFixed(0) + ' s |', show(p))
  const end = Date.now() + 1000 * secs; let n = 0; while (Date.now() < end) { const q = P.strive(p, Math.min(20, (end - Date.now()) / 1000)); if (q && q.T < p.T) p = q; if (++n % 2 === 0) console.log('   after', ((Date.now() - t0) / 1000).toFixed(0) + ' s', (p.T / H).toFixed(1)) }
  console.log(b.padEnd(24), 'after', secs, 's', (p.T / H).toFixed(1), 'h |', show(p)); if (process.env.OUT) fs.writeFileSync(process.env.OUT + b.replace(/\+/g, '_') + '.json', JSON.stringify({ goal: g, seconds: p.T, loot: 1800, genes: p.genes.map(x => C.to(x)) }))
}
