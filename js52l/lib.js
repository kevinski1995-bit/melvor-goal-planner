#!/usr/bin/env node
'use strict'
/* The library: stored plans for single things a player may want (a piece of an item, a mastery at 50 or 99, an upgrade), so that the mod does not have to find the way to them within seconds. js/lib.json has the names, extend.js puts the
   goals into the tables (T.goals[..].lib = 1).
   node js/lib.js <part/parts> [seconds per goal] [goal,goal]      first plans for those that have none yet, or one of an older model. All machines share the list (js/flags.json "check"); afterwards batch.js works on them like on all others */
//   node js/lib.js goals      puts them into the tables that are there
if (process.argv[2] === 'goals') { const fs = require('fs'), f = require('path').join(__dirname, 'tables.json'), T = require('./extend.js').library(JSON.parse(fs.readFileSync(f))), s = JSON.stringify(T); fs.writeFileSync(f + '.tmp', s); fs.renameSync(f + '.tmp', f); fs.writeFileSync(f + '.gz', require('zlib').gzipSync(s, { level: 9 })); console.log(Object.keys(T.goals).length, 'goals,', Object.values(T.goals).filter(g => g.lib).length, 'of them in the library'); process.exit() }
const fs = require('fs'), path = require('path'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), { quick } = require('./nest.js'), { modelOf } = require('./core.js'), D = process.env.PLANS || path.join(__dirname, '../runs/plans')
const read = f => { try { return JSON.parse(fs.readFileSync(f)) } catch { return null } }, T = read(path.join(__dirname, 'tables.json')), C = new Conv(T), F = read(path.join(__dirname, 'firsts.json')) || {}, [i, n] = (process.argv[2] || '0/1').split('/').map(Number), secs = +process.argv[3] || 120, H = 3600
const L = process.argv[4] ? process.argv[4].split(',') : Object.keys(T.goals).filter(g => T.goals[g].lib).filter((_, k) => k % n === i), log = (...l) => console.log(new Date().toISOString().slice(11, 19), ...l)
/* the stored plan that has it first, up to there */
const first = G => { const m = G.items.length ? F.items?.[T.items[G.items[0][0]]] : G.own?.length ? F.own?.[T.boosts[G.own[0]].key] : G.mxp.length ? F.mast?.[T.mids[G.mxp[0][0]]]?.[G.lib] : null, d = m && read(path.join(D, m[0] + '.json')); if (!d) return []; try { return [[d.genes.slice(0, m[1]).map(x => C.from(x)), m[0], m[2]]] } catch { return [] } }
for (const g of L) {
  const G = T.goals[g], M = modelOf(G), f = path.join(D, g + '.json'), old = read(f); if (!G) { log(g, 'is no goal'); continue } if (old && old.model >= M && !process.env.AGAIN) continue; const t0 = Date.now(), P = new Search(T, G, 1 + (Date.now() % 1000)); P.brisk = true; let p = null
  try { if (+process.env.LOG) log(g); p = quick(P, T, C, g, secs, +process.env.LOG || 0, undefined, first(G), true); if (p) { p = P.plan(p.genes.slice()); if (!P.repair(p, Infinity, 0, 60)) p = null } } catch (e) { log(g, 'ERROR', String(e.stack || e.kind || e).split('\n').slice(0, 3).join(' ').slice(0, 300)); continue }
  if (!p) { log(g, 'none', P.why ? P.why.kind : ''); continue } p = P.strip(p); const now = read(f); if (now && now.model >= M && now.seconds <= p.T) { log(g, 'a better one is there'); continue }
  fs.writeFileSync(f + '.tmp' + process.pid, JSON.stringify({ goal: g, seconds: p.T, genes: p.genes.map(x => C.to(x)), way: C.way(P, p), by: 'js', model: M, time: new Date().toISOString() })); fs.renameSync(f + '.tmp' + process.pid, f); log(g, (p.T / H).toFixed(2), 'h', p.genes.length, 'blocks', ((Date.now() - t0) / 1000).toFixed(0) + ' s')
}
