'use strict'
/* node mkstored.js <js/ with the goals of the tasks in its tables> <folder of plans from tasksum.py> <out folder> [task id,..]: plans the worker made for tasks of the town (from a new character) as stored plans of the library:
   one thing: many_<Item>_<amount> (or item_<Item>), kills of a monster of a dungeon: dung_<Name>_<amount>, several things: task_<Id>t. Every plan is played by the core before it is written; kills:… ends become clears */
const fs = require('fs'), path = require('path'), [J, FROM, OUT, ONLY] = process.argv.slice(2), { Search } = require(path.join(J, 'search.js')), { Conv } = require(path.join(J, 'convert.js')), { modelOf } = require(path.join(J, 'core.js'))
const T = JSON.parse(fs.readFileSync(path.join(J, 'tables.json'))), C = new Conv(T), H = 3600, nick = x => x.split(':').pop(), DUNG = { Aeris: 'Air_God_Dungeon', Glacia: 'Water_God_Dungeon', Terran: 'Earth_God_Dungeon', Ragnar: 'Fire_God_Dungeon', Ahrenia: 'Into_the_Mist' }
const nameOf = d => { const g = d.goals, w = /^g(\d+)_(.*)$/.exec(d.id); if (w) return T.goals[`grp_${w[2]}_${w[1]}`] ? `grp_${w[2]}_${w[1]}` : null; if (g.length > 1) return T.goals['task_' + d.id + 't'] ? 'task_' + d.id + 't' : null; const [x] = g; if (x.t === 'item') return [`many_${nick(x.item)}_${x.qty}`, x.qty === 1 && 'item_' + nick(x.item)].find(n => T.goals[n]) || null; if (x.t === 'dungeon') return [`dung_${nick(x.dungeon)}_${x.qty}`, x.qty === 1 && 'dung_' + nick(x.dungeon)].find(n => T.goals[n]) || null
  if (x.t === 'kills') { const m = DUNG[nick(x.monster)]; return m && [`dung_${m}_${x.qty}`, x.qty === 1 && 'dung_' + m].find(n => T.goals[n]) || null } return null }
let n = 0, no = []
for (const f of fs.readdirSync(FROM).filter(f => f.endsWith('.json'))) {
  const d = JSON.parse(fs.readFileSync(path.join(FROM, f))); if (ONLY && !ONLY.split(',').includes(d.id)) continue; const g = nameOf(d); if (!g) { no.push(d.id); continue } const G = T.goals[g], P = new Search(T, G, 1); P.loot = G.loot ?? 1800; P.estimate()
  const l = d.genes.map(x => { const m = x[3]; if (Array.isArray(m) && m[0] === 'have' && String(m[1]).startsWith('kills:')) { const k = DUNG[nick(m[1])]; x = x.slice(); x[3] = k && T.items.includes('cleared:melvorF:' + k) ? ['have', 'cleared:melvorF:' + k, m[2]] : ['goal'] } return x })
  let p = null; try { p = P.plan(l.map(x => C.from(x))); if (!P.repair(p, Infinity, 0, 60)) p = null } catch (e) { console.log(g, 'ERROR', String(e.stack || e.kind || e).split('\n').slice(0, 2).join(' ').slice(0, 200)); continue }
  if (!p) { console.log(g, 'does not play', P.why ? P.why.kind : ''); continue } p = P.strip(p); fs.writeFileSync(path.join(OUT, g + '.json'), JSON.stringify({ goal: g, seconds: p.T, genes: p.genes.map(x => C.to(x)), way: C.way(P, p), by: 'js', model: modelOf(G), time: new Date().toISOString() }))
  n++; const z = p.T / d.seconds - 1; if (Math.abs(z) > 0.01) console.log(g, (d.seconds / H).toFixed(2), '->', (p.T / H).toFixed(2), 'h,', p.genes.length, 'steps')
}
console.log(n, 'plans written,', no.length, 'tasks without a goal of their own:', no.slice(0, 60).join(' '))
