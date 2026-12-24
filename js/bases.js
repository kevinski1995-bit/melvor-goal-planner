#!/usr/bin/env node
'use strict'
/* What a goal can stand on. Every stored plan is played, and from its end (long ones: from points on the way, too) the time that every other goal would still take is estimated with the prices of that moment. Where that is clearly less than
   the plan the goal has now, the goal is set behind it (nest.js `stand`): the search itself never changes what a plan is built on.
   node js/bases.js find <part/parts> [plan,plan]                  prints for every goal the best two of these plans: goal hours in all, plan, blocks (env OUT: into that file)
   node js/bases.js join <out.json> <file> ..                      what `find` printed, put together: { goal: [[hours in all, plan, blocks], ..the best eight] }
   node js/bases.js try <part/parts> [seconds per goal] [goal,goal]      those of js/bases.json, the most promising goals first; better plans go to runs/plans (env PLANS) */
const fs = require('fs'), path = require('path'), H = 3600, D = process.env.PLANS || path.join(__dirname, '../runs/plans'), read = f => { try { return JSON.parse(fs.readFileSync(f)) } catch { return null } }, [, , what, ...arg] = process.argv, LEAST = 0.93
if (what === 'join') {
  const B = {}; for (const f of arg.slice(1)) for (const l of fs.readFileSync(f, 'utf8').split('\n')) { const m = /^= (\S+) ([\d.]+) (\S+) (\d+)$/.exec(l); if (m) (B[m[1]] ||= []).push([+m[2], m[3], +m[4]]) }
  const out = {}; for (const g of Object.keys(B).sort()) out[g] = B[g].sort((a, b) => a[0] - b[0]).slice(0, 8); fs.writeFileSync(arg[0], JSON.stringify(out)); console.log(Object.keys(out).length, 'goals'); process.exit()
}
const { Search } = require('./search.js'), { Conv } = require('./convert.js'), { stand } = require('./nest.js'), { modelOf } = require('./core.js'), T = read(path.join(__dirname, 'tables.json')), C = new Conv(T), [i, n] = (arg[0] || '0/1').split('/').map(Number), log = (...l) => console.log(new Date().toISOString().slice(11, 19), ...l)
/* seconds that goal G still takes from the state st, by the prices of that moment; more than `top` does not matter */
const rest = (P, st, G, top = Infinity) => {
  const need = P.mneed(); let r = Math.max(0, (G.gp || 0) - st.gp) * P.cg; for (const [s, x] of G.xp) if (r < top && st.xp[s] < x) r += P.train_t(st, s, x)
  for (const [m, x] of G.mxp) if (r < top && st.mxp[m] < x) { const s = T.mskill[m], z = P.owntime(st, m, x) + (st.xp[s] < need[m] ? P.train_t(st, s, need[m]) : 0), f = z > 60 ? P.filler(st, m, x) : null; r += Math.min(z, f ? f[0] : z) }
  for (const o of G.own || []) if (r < top && !st.own[o]) r += P.price(o, st) + P.ulock(st, T.boosts[o].reqs); for (const [i, q] of G.items) if (r < top && st.items[i] < q) r += P.now(st, i, q - st.items[i]); return r
}
if (what === 'find') {
  T.play = true      // (every point gets its own prices)
  const has = new Map(); for (const f of fs.readdirSync(D)) if (f.endsWith('.json')) { const g = f.slice(0, -5), G = T.goals[g], s = G && /"seconds":([\d.e+]+)/.exec(fs.readFileSync(path.join(D, f), 'utf8')); if (s) has.set(g, +s[1]) }
  const P0 = new Search(T, T.goals.all50, 1), trust = new Map(); P0.estimate(); for (const [g, s] of has) trust.set(g, Math.max(1, Math.min(20, s / Math.max(60, rest(P0, P0.start_, T.goals[g])))))      // where the estimate from the start is far below the plan there is, it knows too little about that goal: what it says is taken that many times
  const names = Object.keys(T.goals).sort(), mine = arg[1] ? arg[1].split(',') : names.filter((_, k) => k % n === i), B = new Map(), t0 = Date.now()
  for (const h of mine) {
    const d = read(path.join(D, h + '.json')), G0 = T.goals[h]; if (!d || Math.floor(d.model) < Math.floor(modelOf(G0))) continue; const P = new Search(T, G0, 1); if (T.loot === undefined) P.loot = G0.loot ?? 1800; let p; try { p = P.plan(d.genes.map(x => C.from(x))); P.simulate(p) } catch (e) { log(h, 'does not play', e.kind || e); continue }
    const at = new Set([p.genes.length]); if (p.T > 50 * H) for (const f of G0.lib ? [0.3, 0.6, 0.85] : [0.1, 0.2, 0.3, 0.45, 0.6, 0.75, 0.9]) at.add(Math.max(1, p.snap.findIndex(z => z[0] >= f * p.T)))
    for (const k of [...at].sort((a, b) => a - b)) {
      const [t, st] = p.snap[k]; P.estimate(st)
      for (const [g, s] of has) {
        const G = T.goals[g], top = LEAST * s - t; if (g === h || !(top > 0) || (G0.pools || 1) > (G.pools || 1) || G.buy.length || G.lost?.length) continue; const f = trust.get(g), r = f * rest(P, st, G, top / f); if (!(r < top)) continue; if (!B.has(g)) B.set(g, []); const l = B.get(g), o = l.find(z => z[1] === h); if (!o) l.push([t + r, h, k]); else if (t + r < o[0]) { o[0] = t + r; o[2] = k }
      }
    } log(h, (p.T / H).toFixed(1), at.size, 'points', ((Date.now() - t0) / 1000).toFixed(0) + ' s')
  } const out = [...B].map(([g, l]) => l.sort((a, b) => a[0] - b[0]).slice(0, 2).map(([t, h, k]) => `= ${g} ${(t / H).toFixed(1)} ${h} ${k}\n`).join('')).join(''); if (process.env.OUT) fs.writeFileSync(process.env.OUT, out); else process.stdout.write(out); log('done,', B.size, 'goals')
} else if (what === 'try') {
  const B = read(process.env.BASES || path.join(__dirname, 'bases.json')) || {}, secs = +arg[1] || 90, own = g => /"seconds":([\d.e+]+)/.exec(fs.readFileSync(path.join(D, g + '.json'), 'utf8')), L = arg[2] ? arg[2].split(',') : Object.keys(B).filter(g => T.goals[g]).map(g => { let s = null; try { s = own(g) } catch { } return [s ? B[g][0][0] * H / +s[1] : 0, g] }).sort((a, b) => a[0] - b[0]).map(z => z[1]).filter((_, k) => k % n === i)
  for (const g of L) {
    const G = T.goals[g], f = path.join(D, g + '.json'), d = read(f), M = modelOf(G), t0 = Date.now(); if (!B[g] || !G) { log(g, 'nothing to stand on'); continue } const P = new Search(T, G, 1 + (Date.now() % 1000)); P.brisk = true; if (T.loot === undefined) P.loot = G.loot ?? 1800; let p = null; if (d && d.model >= M) try { p = P.plan(d.genes.map(x => C.from(x))); P.simulate(p) } catch { p = null }
    let r; try { r = stand(P, T, C, g, p, B[g].map(([h, b, k]) => [h * H, b, k]), secs, +process.env.LOG || 0) } catch (e) { log(g, 'ERROR', String(e.stack || e.kind || e).split('\n').slice(0, 3).join(' ').slice(0, 300)); continue }
    const was = p ? (p.T / H).toFixed(1) : '-', [q, from] = r; if (!q || p && !(q.T < p.T - 1)) { log(g, was, 'stays;', B[g][0][1], 'for', B[g][0][0], q ? 'came to ' + (q.T / H).toFixed(1) : 'does not work'); continue }
    let c = P.plan(q.genes.slice()); if (!P.repair(c, Infinity, 0, 60)) { log(g, 'does not play'); continue } c = P.strip(c); const now = read(f); if (now && now.model >= M && now.seconds <= c.T) { log(g, 'a better one is there'); continue }
    fs.writeFileSync(f + '.tmp' + process.pid, JSON.stringify({ goal: g, seconds: c.T, genes: c.genes.map(x => C.to(x)), ...G.lib ? {} : { events: C.events(P, c) }, way: C.way(P, c), by: 'js', model: M, time: new Date().toISOString() })); fs.renameSync(f + '.tmp' + process.pid, f); log(g, was, '->', (c.T / H).toFixed(1), 'h behind', from, c.genes.length, 'blocks', ((Date.now() - t0) / 1000).toFixed(0) + ' s')
  }
}
