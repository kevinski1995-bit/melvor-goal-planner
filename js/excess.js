'use strict'
/* node excess.js <part/parts> <secs> [regex | goal,goal.. | @file with goals]: cuts from the stored plans what they gather and earn without ever using it (search.js, `excess`) and makes one step of steps with the same action that follow each other (`knit`), up to secs seconds for each. A shorter plan is stored. env PLANS (folder), DRY=1: nothing is written */
const fs = require('fs'), path = require('path'), H = 3600, D = process.env.PLANS || path.join(__dirname, '../runs/plans')
const read = f => { try { return JSON.parse(fs.readFileSync(f)) } catch { return null } }, file = g => path.join(D, g + '.json')
const { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js')
const [i, n] = (process.argv[2] || '0/1').split('/').map(Number), secs = +process.argv[3] || 6, list = process.argv[4] || '.', T = read(path.join(__dirname, 'tables.json')), C = new Conv(T), have = fs.readdirSync(D).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).filter(g => T.goals[g]).sort()
const what = list[0] === '@' ? fs.readFileSync(path.resolve(__dirname, list.slice(1)), 'utf8').trim().split(/\s+/) : list.includes(',') ? list.split(',') : have.filter(g => new RegExp(list).test(g)), log = (...l) => console.log(new Date().toISOString().slice(11, 19), ...l); const sum = [0, 0, 0, 0]
for (const g of what.filter(g => have.includes(g)).filter((_, k) => k % n === i)) {
  const G = T.goals[g], d = read(file(g)), M = modelOf(G); if (!d || Math.floor(d.model) < Math.floor(M)) continue
  try {
    const P = new Search(T, G, 1 + i), from = l => { const o = []; for (const x of l) o.push(C.from(x)); return o }; if (T.loot === undefined) P.loot = G.loot ?? 1800; let p = P.plan(from(d.genes)); if (!P.repair(p, Infinity, 0, 0)) { log(g, 'does not play', P.why && P.why.kind); continue }
    P.estimate(); const one = p.T; p = P.excess(p, secs); const e = P.exceeded; p = P.knit(p, secs); const w = P.knits; let c = P.plan(p.genes.slice()); if (!P.repair(c, Infinity, 0, 60)) { log(g, 'does not play afterwards'); continue } c = P.strip(c); sum[0]++; sum[1] += one; sum[2] += Math.min(one, c.T); if (!(c.T < Math.min(one, d.seconds) - 1)) continue
    sum[3]++; log(g, (one / H).toFixed(2), '->', (c.T / H).toFixed(2), 'h,', d.genes.length, '->', c.genes.length, 'blocks', e.ok + '/' + e.tried, w.ok + '/' + w.tried); if (process.env.DRY) continue
    fs.writeFileSync(file(g) + '.tmp' + process.pid, JSON.stringify({ goal: g, seconds: c.T, genes: c.genes.map(x => C.to(x)), ...G.lib ? {} : { events: C.events(P, c) }, way: C.way(P, c), by: 'js', model: M, time: new Date().toISOString() })); fs.renameSync(file(g) + '.tmp' + process.pid, file(g))
  } catch (e) { log(g, 'ERROR', String(e.stack || e.kind || e).split('\n').slice(0, 3).join(' ').slice(0, 300)) }
}
log('done', sum[0], 'goals', sum[3], 'better', (sum[1] / H).toFixed(1), '->', (sum[2] / H).toFixed(1), 'h')
