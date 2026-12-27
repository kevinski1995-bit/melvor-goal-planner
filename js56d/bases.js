#!/usr/bin/env node
'use strict'
/* What a goal can stand on. Every stored plan is played, and from its end (long ones: from points on the way, too) the time that every other goal would still take is estimated with the prices of that moment. Where that is clearly less than
   the plan the goal has now, the goal is set behind it (nest.js `stand`): the search itself never changes what a plan is built on.
   node js/bases.js find <part/parts> [plan,plan]                  prints for every goal the best of these plans (two, with less than 50 parts eight): goal hours in all, plan, blocks (env OUT: into that file, ONLY: goals that match)
   node js/bases.js join <out.json> <file> ..                      what `find` printed, put together: { goal: [[hours in all, plan, blocks], ..the best eight] }
   node js/bases.js try <part/parts> [seconds per goal] [goal,goal]      those of js/bases.json that still promise something, the most promising goals of the part first; better plans go to runs/plans (env PLANS) */
const fs = require('fs'), path = require('path'), H = 3600, D = process.env.PLANS || path.join(__dirname, '../runs/plans'), read = f => { try { return JSON.parse(fs.readFileSync(f)) } catch { return null } }, LEAST = 0.93
/* seconds that goal G still takes from the state st, by the prices of that moment; more than `top` does not matter */
const rest = (P, st, G, top = Infinity) => {
  const T = P.T, need = P.mneed(); let r = Math.max(0, (G.gp || 0) - (P.funds ? P.funds(st) : st.gp)) * P.cg; for (const [s, x] of G.xp) if (r < top && st.xp[s] < x) r += P.train_t(st, s, x)
  for (const [m, x] of G.mxp) if (r < top && st.mxp[m] < x) { const s = T.mskill[m], z = P.owntime(st, m, x) + (st.xp[s] < need[m] ? P.train_t(st, s, need[m]) : 0), f = z > 60 ? P.filler(st, m, x) : null; r += Math.min(z, f ? f[0] : z) }
  for (const o of G.own || []) if (r < top && !st.own[o]) r += P.price(o, st) + P.ulock(st, T.boosts[o].reqs); for (const [i, q] of G.items) if (r < top && st.items[i] < q) r += P.now(st, i, q - st.items[i])
  for (const [s, x] of G.fill || []) if (r < top && st.pool[s] < x) { let z = 1e15; for (const f of P.fill_ && P.fill_[s] || []) z = Math.min(z, f[0] * (x - st.pool[s]) + P.ulock(st, f[2])); r += z } return r
}
/* the goals that have a plan: goal -> seconds */
const known = (T, dir = D) => {
  const has = new Map(), b = Buffer.alloc(400); for (const f of fs.readdirSync(dir)) if (f.endsWith('.json') && T.goals[f.slice(0, -5)]) { const h = fs.openSync(path.join(dir, f)), n = fs.readSync(h, b, 0, 400, 0); fs.closeSync(h); const m = /"seconds": ?([\d.e+]+)/.exec(b.toString('utf8', 0, n)); if (m) has.set(f.slice(0, -5), +m[1]) } return has
}
/* where the estimate from the start is far below the plan there is, it knows too little about that goal: what it says is taken that many times. P: any Search, at its start; keep: Map for the estimates */
const trusts = (P, T, has, keep = new Map()) => { const r = new Map(); if (!keep.size) P.estimate(); for (const [g, s] of has) { if (!keep.has(g)) keep.set(g, rest(P, P.start_, T.goals[g])); r.set(g, Math.max(1, Math.min(20, s / Math.max(60, keep.get(g))))) } return r }
/* what could stand on the plan p of the goal h, from its end or from points on the way: goal -> [seconds in all by the estimate, blocks of p; 9999 = all of them, however many there are when it is used] */
const offers = (P, T, h, p, has, trust, ends = false) => {
  const G0 = T.goals[h], at = new Set([p.genes.length]), out = new Map(); if (!ends && p.T > 50 * H) for (const f of G0.lib ? [0.3, 0.6, 0.85] : [0.1, 0.2, 0.3, 0.45, 0.6, 0.75, 0.9]) at.add(Math.max(1, p.snap.findIndex(z => z[0] >= f * p.T)))
  for (const k of [...at].sort((a, b) => a - b)) {
    const [t, st] = p.snap[k]; P.estimate(st); { let c = P.cg; for (const z of P.earners(st)) c = Math.min(c, z[1]); P.cg = c }      // (the estimate leaves out what a thief wears: at Thieving 99 money is up to five times cheaper)
    for (const [g, s] of has) { const G = T.goals[g], top = LEAST * s - t; if (g === h || !(top > 0) || (G0.pools || 1) > (G.pools || 1) || G.buy.length || G.lost?.length) continue; const f = trust.get(g), r = f * rest(P, st, G, top / f), o = out.get(g); if (r < top && !(o && o[0] <= t + r)) out.set(g, [t + r, k === p.genes.length ? 9999 : k]) }
  } return out
}
/* the goal g behind the beginnings of other plans, l = [[seconds in all by the estimate, plan, blocks]]; a better plan is stored. Returns { was, now (seconds), from, note } */
const attempt = (T, C, g, l, secs, dir = D, say = 0) => {
  const { Search } = require('./search.js'), { stand } = require('./nest.js'), { modelOf } = require('./core.js'), G = T.goals[g], f = path.join(dir, g + '.json'), d = read(f), M = modelOf(G), P = new Search(T, G, 1 + (Date.now() % 1000)); P.brisk = true; if (T.loot === undefined) P.loot = G.loot ?? 1800
  let p = null; if (d && d.model >= M) try { p = P.plan(d.genes.map(x => C.from(x))); P.simulate(p) } catch { p = null } const out = { was: p && p.T }, [q, from] = stand(P, T, C, g, p, l, secs, say, { read: h => read(path.join(dir, h + '.json')) }); if (!q || p && !(q.T < p.T - 1)) return { ...out, note: q ? 'came to ' + (q.T / H).toFixed(1) : 'does not work' }
  let c = P.plan(q.genes.slice()); if (!P.repair(c, Infinity, 0, 60)) return { ...out, note: 'does not play' }; c = P.strip(c); const now = read(f); if (now && now.model >= M && now.seconds <= c.T) return { ...out, note: 'a better one is there' }
  fs.writeFileSync(f + '.tmp' + process.pid, JSON.stringify({ goal: g, seconds: c.T, genes: c.genes.map(x => C.to(x)), ...G.lib ? {} : { events: C.events(P, c) }, way: C.way(P, c), by: 'js', model: M, time: new Date().toISOString() })); fs.renameSync(f + '.tmp' + process.pid, f); return { ...out, now: c.T, from, blocks: c.genes.length }
}
module.exports = { rest, known, trusts, offers, attempt, LEAST }

if (require.main === module) {
const [, , what, ...arg] = process.argv
if (what === 'join') {
  const B = {}; for (const f of arg.slice(1)) for (const l of fs.readFileSync(f, 'utf8').split('\n')) { const m = /^= (\S+) ([\d.]+) (\S+) (\d+)$/.exec(l); if (m) (B[m[1]] ||= []).push([+m[2], m[3], +m[4]]) }
  const out = {}; for (const g of Object.keys(B).sort()) out[g] = B[g].sort((a, b) => a[0] - b[0]).slice(0, 8); fs.writeFileSync(arg[0], JSON.stringify(out)); console.log(Object.keys(out).length, 'goals'); process.exit()
}
const { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js'), T = read(path.join(__dirname, 'tables.json')), C = new Conv(T), [i, n] = (arg[0] || '0/1').split('/').map(Number), log = (...l) => console.log(new Date().toISOString().slice(11, 19), ...l)
if (what === 'find') {
  T.play = true      // (every point gets its own prices)
  const O = process.env.ONLY && new RegExp(process.env.ONLY), has = new Map([...known(T)].filter(([g]) => !O || O.test(g))), trust = trusts(new Search(T, T.goals.all50, 1), T, has), names = Object.keys(T.goals).sort(), mine = (arg[1] ? arg[1].split(',') : names).filter((_, k) => k % n === i), B = new Map(), t0 = Date.now()
  for (const h of mine) {
    const d = read(path.join(D, h + '.json')), G0 = T.goals[h]; if (!d || Math.floor(d.model) < Math.floor(modelOf(G0))) continue; const P = new Search(T, G0, 1); if (T.loot === undefined) P.loot = G0.loot ?? 1800; let p; try { p = P.plan(d.genes.map(x => C.from(x))); P.simulate(p) } catch (e) { log(h, 'does not play', e.kind || e); continue }
    for (const [g, [s, k]] of offers(P, T, h, p, has, trust)) { if (!B.has(g)) B.set(g, []); B.get(g).push([s, h, k]) } log(h, (p.T / H).toFixed(1), ((Date.now() - t0) / 1000).toFixed(0) + ' s')
  } const out = [...B].map(([g, l]) => l.sort((a, b) => a[0] - b[0]).slice(0, n < 50 ? 8 : 2).map(([t, h, k]) => `= ${g} ${(t / H).toFixed(1)} ${h} ${k}\n`).join('')).join(''); if (process.env.OUT) fs.writeFileSync(process.env.OUT, out); else process.stdout.write(out); log('done,', B.size, 'goals')
} else if (what === 'try') {
  const B = read(process.env.BASES || path.join(__dirname, 'bases.json')) || {}, secs = +arg[1] || 90, own = g => /"seconds":([\d.e+]+)/.exec(fs.readFileSync(path.join(D, g + '.json'), 'utf8')), L = arg[2] ? arg[2][0] === '@' ? fs.readFileSync(path.join(__dirname, arg[2].slice(1)), 'utf8').trim().split('\n').filter((_, k) => k % n === i) : arg[2].split(',') : Object.keys(B).filter(g => T.goals[g]).filter((_, k) => k % n === i).map(g => { let s = null; try { s = own(g) } catch { } return [s ? B[g][0][0] * H / +s[1] : 0, g] }).filter(z => z[0] < LEAST).sort((a, b) => a[0] - b[0]).map(z => z[1])
  for (const g of L) {
    if (!B[g] || !T.goals[g]) { log(g, 'nothing to stand on'); continue } const t0 = Date.now(); let r; try { r = attempt(T, C, g, B[g].map(([h, b, k]) => [h * H, b, k]), secs, D, +process.env.LOG || 0) } catch (e) { log(g, 'ERROR', String(e.stack || e.kind || e).split('\n').slice(0, 3).join(' ').slice(0, 300)); continue }
    const was = r.was ? (r.was / H).toFixed(1) : '-'; if (r.now) log(g, was, '->', (r.now / H).toFixed(1), 'h behind', r.from, r.blocks, 'blocks', ((Date.now() - t0) / 1000).toFixed(0) + ' s'); else log(g, was, 'stays;', B[g][0][1], 'for', B[g][0][0], r.note)
  }
}
}
