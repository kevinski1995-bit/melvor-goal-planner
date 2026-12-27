'use strict'
/* node polish.js <part/parts> <secs> [regex | goal,goal.. | @file with goals] [new]: the stored plans of single goals, searched on with the search of the mod (search.js). Beginnings: the stored plan, the plans of the levels next to it and what js/bases.json names
   (long plans are set behind those bases, nest.js `stand`, a third of the time, when the estimate promises something).
   Up to LONG blocks launch and strive, secs for every 100 blocks (a fifth at least); above that, or when it takes over 400 h, the stored plan is worked on in pieces (grind) for secs in all. With a regex plans of more than MAX (LONG) blocks are left out, goals that are named are always done.
   new: a plan of its own from the start (race, a quarter of the time) instead of the stored one. A better plan is stored. env SEED, PLANS (folder), MAX, DRY=1: nothing is written */
const fs = require('fs'), path = require('path'), H = 3600, D = process.env.PLANS || path.join(__dirname, '../runs/plans')
const read = f => { try { return JSON.parse(fs.readFileSync(f)) } catch { return null } }, file = g => path.join(D, g + '.json')
const { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js'), { stand } = require('./nest.js')
const [i, n] = (process.argv[2] || '0/1').split('/').map(Number), each = +process.argv[3] || 40, list = process.argv[4] || '.', what = list[0] === '@' ? fs.readFileSync(path.resolve(__dirname, list.slice(1)), 'utf8').trim().split(/\s+/).join(',') + ',' : list, T = read(path.join(__dirname, 'tables.json')), C = new Conv(T), B = read(process.env.BASES || path.join(__dirname, 'bases.json')) || {}, LONG = 300
const log = (...l) => console.log(new Date().toISOString().slice(11, 19), ...l), have = new Set(fs.readdirSync(D).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)))
/* the plans of the next lower and the next two higher levels of the same thing */
const beside = g => { const m = /^(\D*(?:\D|\D\d+\D+))(\d+)$/.exec(g); if (!m) return []; const l = [...have].filter(x => x.startsWith(m[1]) && /^\d+$/.test(x.slice(m[1].length))).map(x => +x.slice(m[1].length)).sort((a, b) => a - b), k = l.indexOf(+m[2]); return [l[k + 1], l[k - 1], l[k + 2]].filter(x => x !== undefined).map(x => m[1] + x) }
const named = what.includes(',') || have.has(what), MAX = +process.env.MAX || (named ? 1e9 : LONG), names = Object.keys(T.goals).filter(g => have.has(g) && !/^all|^dung_|_over$/.test(g)).sort(), mine = named ? what.split(',').filter(g => have.has(g)).filter((_, k) => k % n === i) : names.filter(g => new RegExp(what).test(g)).filter((_, k) => k % n === i); let sum = [0, 0, 0, 0]
for (const g of mine) {
  const G = T.goals[g], d = read(file(g)), M = modelOf(G); if (!d || Math.floor(d.model) < Math.floor(M) || d.genes.length > MAX) continue
  try {
    const t0 = Date.now(), P = new Search(T, G, (+process.env.SEED || 1) + i), from = l => { const o = []; for (const x of l) o.push(C.from(x)); return o }; P.brisk = true; P.anew = 2; if (T.loot === undefined) P.loot = G.loot ?? 1800
    const seeds = [d.genes]; for (const b of beside(g)) { const x = read(file(b)); if (x && x.genes.length <= MAX) seeds.push(x.genes) } const L = (B[g] || []).filter(z => z[0] * H < 0.97 * d.seconds), long = d.genes.length > LONG || d.seconds > 1.5e6; if (!long) for (const [, b, k] of (L.length ? L : B[g] || []).slice(0, L.length ? 4 : 2)) { const x = read(file(b)); if (x && Math.min(k, x.genes.length) <= MAX) seeds.push(x.genes.slice(0, k)) }
    const fresh = process.argv[5] === 'new', secs = long ? each : each * Math.min(1.6, Math.max(0.2, d.genes.length / 100)), left = () => secs - (Date.now() - t0) / 1000; let p = null; if (fresh) { P.estimate(); p = P.race(secs / 4, 400) } else if (long) {
      P.estimate(); for (const s of seeds) { const q = P.plan(from(s)); if (P.repair(q, p ? p.T : Infinity, 0, 200)) p = q }
      if (p && L.length) { const old = p.T, [q, h] = stand(P, T, C, g, p, L.slice(0, 6).map(([t, b, k]) => [t * H, b, k]), secs * 0.35, 0, { read: h => read(file(h)) }); if (q && q.T < p.T) { p = q; log(g, (old / H).toFixed(1), 'behind', h, (q.T / H).toFixed(1)) } P.estimate() }
    } else {
      const l = seeds.map(from); if (L.length && d.seconds > 2e5 && L[0][0] * H < 0.9 * d.seconds) { P.estimate(); const c = P.plan(from(d.genes)); if (P.repair(c, Infinity, 0, 200)) { const [q, h] = stand(P, T, C, g, c, L.slice(0, 6).map(([t, b, k]) => [t * H, b, k]), secs * 0.3, 0, { read: h => read(file(h)) }); if (q) { l.unshift(q.genes); log(g, (c.T / H).toFixed(1), 'behind', h, (q.T / H).toFixed(1)) } } }
      p = P.launch(secs * (l.length > seeds.length ? 0.15 : 0.25), 400, l)
    }
    if (!p) { log(g, 'no plan', P.why && P.why.kind); continue } const one = p.T; let low = p; while (left() > 0) { P.look(p); p = p.genes.length > LONG || p.T > 1.5e6 ? P.grind(p, Math.min(8, Math.max(0.3, left())), { strive: [6, (q, s) => P.strive(q, s)] }) : P.strive(p, Math.min(5, Math.max(0.2, left()))); if (p.T < low.T) low = p }
    let c = P.plan(low.genes.slice()); if (!P.repair(c, Infinity, 0, 60)) { log(g, 'does not play'); continue } c = P.strip(c); const now = read(file(g)); sum[0]++; sum[1] += now.seconds; sum[2] += Math.min(now.seconds, c.T); if (!(c.T < now.seconds - 1)) { log(g, (now.seconds / H).toFixed(2), 'stays', (c.T / H).toFixed(2)); continue }
    sum[3]++; log(g, (now.seconds / H).toFixed(2), '->', (c.T / H).toFixed(2), 'h,', c.genes.length, 'blocks, at the start', (one / H).toFixed(2), P.mill ? Object.entries(P.mill.count).filter(z => z[1][2] > 1e-3).sort((a, b) => b[1][2] - a[1][2]).map(([m, [k, s, x]]) => m + ' ' + k + 'x ' + s.toFixed(0) + 's ' + (100 * x).toFixed(1) + '%').join(', ') : ''); if (process.env.DRY) continue
    fs.writeFileSync(file(g) + '.tmp' + process.pid, JSON.stringify({ goal: g, seconds: c.T, genes: c.genes.map(x => C.to(x)), ...G.lib ? {} : { events: C.events(P, c) }, way: C.way(P, c), by: 'js', model: M, time: new Date().toISOString() })); fs.renameSync(file(g) + '.tmp' + process.pid, file(g))
  } catch (e) { log(g, 'ERROR', String(e.stack || e.kind || e).split('\n').slice(0, 3).join(' ').slice(0, 300)) }
}
log('done', sum[0], 'goals', sum[3], 'better', (sum[1] / H).toFixed(1), '->', (sum[2] / H).toFixed(1), 'h')
