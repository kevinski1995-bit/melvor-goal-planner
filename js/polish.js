'use strict'
/* node polish.js <part/parts> <secs per goal> [regex | goal,goal..]: the stored plans of single goals, searched on with the quick search of the mod (launch and strive in search.js). Beginnings: the stored plan, the plans of the levels next to it and what js/bases.json names.
   A better plan is stored. env SEED, PLANS (folder), MAX (blocks, 400), DRY=1: nothing is written */
const fs = require('fs'), path = require('path'), H = 3600, D = process.env.PLANS || path.join(__dirname, '../runs/plans')
const read = f => { try { return JSON.parse(fs.readFileSync(f)) } catch { return null } }, file = g => path.join(D, g + '.json')
const { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js')
const [i, n] = (process.argv[2] || '0/1').split('/').map(Number), secs = +process.argv[3] || 40, what = process.argv[4] || '.', T = read(path.join(__dirname, 'tables.json')), C = new Conv(T), B = read(process.env.BASES || path.join(__dirname, 'bases.json')) || {}, MAX = +process.env.MAX || 400
const log = (...l) => console.log(new Date().toISOString().slice(11, 19), ...l), have = new Set(fs.readdirSync(D).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)))
/* the plans of the next lower and the next two higher levels of the same thing */
const beside = g => { const m = /^(\D*(?:\D|\D\d+\D+))(\d+)$/.exec(g); if (!m) return []; const l = [...have].filter(x => x.startsWith(m[1]) && /^\d+$/.test(x.slice(m[1].length))).map(x => +x.slice(m[1].length)).sort((a, b) => a - b), k = l.indexOf(+m[2]); return [l[k + 1], l[k - 1], l[k + 2]].filter(x => x !== undefined).map(x => m[1] + x) }
const names = Object.keys(T.goals).filter(g => have.has(g) && !/^all|^dung_|_over$/.test(g)).sort(), mine = what.includes(',') || have.has(what) ? what.split(',').filter((_, k) => k % n === i) : names.filter(g => new RegExp(what).test(g)).filter((_, k) => k % n === i); let sum = [0, 0, 0, 0]
for (const g of mine) {
  const G = T.goals[g], d = read(file(g)), M = modelOf(G); if (!d || Math.floor(d.model) < Math.floor(M) || d.genes.length > MAX) continue
  try {
    const t0 = Date.now(), P = new Search(T, G, (+process.env.SEED || 1) + i), from = l => { const o = []; for (const x of l) o.push(C.from(x)); return o }; P.brisk = true; P.anew = 2; if (T.loot === undefined) P.loot = G.loot ?? 1800
    const seeds = [d.genes]; for (const b of beside(g)) { const x = read(file(b)); if (x && x.genes.length <= MAX) seeds.push(x.genes) } for (const [, b, k] of (B[g] || []).slice(0, 2)) { const x = read(file(b)); if (x && Math.min(k, x.genes.length) <= MAX) seeds.push(x.genes.slice(0, k)) }
    let p = P.launch(secs * 0.25, 400, seeds.map(from)); if (!p) { log(g, 'no plan', P.why && P.why.kind); continue } const one = p.T; while (Date.now() - t0 < 1000 * secs) { P.look(p); p = P.strive(p, Math.min(5, Math.max(0.2, secs - (Date.now() - t0) / 1000))) }
    let c = P.plan(p.genes.slice()); if (!P.repair(c, Infinity, 0, 60)) { log(g, 'does not play'); continue } c = P.strip(c); const now = read(file(g)); sum[0]++; sum[1] += now.seconds; sum[2] += Math.min(now.seconds, c.T); if (!(c.T < now.seconds - 1)) { log(g, (now.seconds / H).toFixed(2), 'stays', (c.T / H).toFixed(2)); continue }
    sum[3]++; log(g, (now.seconds / H).toFixed(2), '->', (c.T / H).toFixed(2), 'h,', c.genes.length, 'blocks, after launch', (one / H).toFixed(2)); if (process.env.DRY) continue
    fs.writeFileSync(file(g) + '.tmp' + process.pid, JSON.stringify({ goal: g, seconds: c.T, genes: c.genes.map(x => C.to(x)), ...G.lib ? {} : { events: C.events(P, c) }, way: C.way(P, c), by: 'js', model: M, time: new Date().toISOString() })); fs.renameSync(file(g) + '.tmp' + process.pid, file(g))
  } catch (e) { log(g, 'ERROR', String(e.stack || e.kind || e).split('\n').slice(0, 3).join(' ').slice(0, 300)) }
}
log('done', sum[0], 'goals', sum[3], 'better', (sum[1] / H).toFixed(1), '->', (sum[2] / H).toFixed(1), 'h')
