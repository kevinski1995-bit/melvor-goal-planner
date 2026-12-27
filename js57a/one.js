'use strict'
/* node one.js <part/parts> <secs> <method,..> [@file with goals | goal,goal..]: single kinds of change of the search (quest, armour, campaign, vend ..) on the stored plans, secs for each kind. A better plan is stored.
   env PLANS (folder), LEAST (hours: shorter plans are left out), DRY=1: nothing is written */
const fs = require('fs'), path = require('path'), H = 3600, D = process.env.PLANS || path.join(__dirname, '../runs/plans'), read = f => { try { return JSON.parse(fs.readFileSync(f)) } catch { return null } }, file = g => path.join(D, g + '.json')
const { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js'), T = read(path.join(__dirname, 'tables.json')), C = new Conv(T), [i, n] = (process.argv[2] || '0/1').split('/').map(Number), secs = +process.argv[3] || 10, how = process.argv[4].split(','), list = process.argv[5]
const log = (...l) => console.log(new Date().toISOString().slice(11, 19), ...l), all = list ? (list[0] === '@' ? fs.readFileSync(path.resolve(__dirname, list.slice(1)), 'utf8').trim().split(/\s+/) : list.split(',')) : fs.readdirSync(D).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).sort(), sum = [0, 0, 0, 0]
for (const g of all.filter((_, k) => k % n === i)) {
  const G = T.goals[g], d = read(file(g)); if (!G || !d || Math.floor(d.model) < Math.floor(modelOf(G)) || d.seconds < H * (+process.env.LEAST || 0)) continue
  try {
    const P = new Search(T, G, 1 + i); P.loot = d.loot ?? G.loot ?? 1800; P.estimate(); let p = P.plan(d.genes.map(x => C.from(x))); P.slims = false; if (!P.repair(p, Infinity, 0, 60)) { log(g, 'does not play'); continue } const one = p.T, said = []
    for (const m of how) { const was = p.T, stat = { tried: 0, ok: 0, list: [] }; P.mill ||= { count: {}, all: 1e9 }; p = (m === 'banks' ? P.banks(p, secs / 3) : P[m](p, secs, stat)) || p; if (p.T < was - 1) said.push(m + ' ' + ((was - p.T) / H).toFixed(2)) }
    if (p.T < one - 1) p = P.excess(p, Math.min(8, secs)); let c = P.plan(p.genes.slice()); if (!P.repair(c, Infinity, 0, 60)) { log(g, 'does not play afterwards'); continue } c = P.strip(c); const now = read(file(g)); sum[0]++; sum[1] += now.seconds; sum[2] += Math.min(now.seconds, c.T); if (!(c.T < now.seconds - 1)) continue
    sum[3]++; log(g, (now.seconds / H).toFixed(2), '->', (c.T / H).toFixed(2), 'h,', c.genes.length, 'blocks:', said.join(', ')); if (process.env.DRY) continue
    fs.writeFileSync(file(g) + '.tmp' + process.pid, JSON.stringify({ goal: g, seconds: c.T, genes: c.genes.map(x => C.to(x)), ...d.loot === undefined ? {} : { loot: d.loot }, ...G.lib ? {} : { events: C.events(P, c) }, way: C.way(P, c), by: 'js', model: modelOf(G), time: new Date().toISOString() })); fs.renameSync(file(g) + '.tmp' + process.pid, file(g))
  } catch (e) { log(g, 'ERROR', String(e.stack || e.kind || e).split('\n').slice(0, 3).join(' ').slice(0, 300)) }
}
log('done', sum[0], 'goals', sum[3], 'better', (sum[1] / H).toFixed(1), '->', (sum[2] / H).toFixed(1), 'h')
