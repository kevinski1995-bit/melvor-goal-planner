#!/usr/bin/env node
'use strict'
/* node twins.js <part/parts> <secs> [regex | goal,goal.. | @file with goals]: goals that differ only in the recipe (mastery of Earth Adept Wizard Robes 99 and of the Bottoms, a Rune Helmet and Rune Boots) should take about the same time, but each stored plan
   was searched for on its own: some trained the action itself, others let the mastery pool pay for everything. Here the plans of the goals that are alike are carried over: the action, what it makes and (second try) what it is made of are exchanged, amounts in proportion,
   then repaired and trimmed. The best ones are searched on, secs for every 100 blocks (a fifth at least). A better plan is stored.
   env PLANS (folder), LEAST (hours), TWINS (how many goals are tried, 14), DRY=1: nothing is written, SHOW=1: every try */
const fs = require('fs'), path = require('path'), H = 3600, D = process.env.PLANS || path.join(__dirname, '../runs/plans'), read = f => { try { return JSON.parse(fs.readFileSync(f)) } catch { return null } }, file = g => path.join(D, g + '.json')
const { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js'), T = read(path.join(__dirname, 'tables.json')), C = new Conv(T), [i, n] = (process.argv[2] || '0/1').split('/').map(Number), each = +process.argv[3] || 40, what = process.argv[4] || '^(mast_|item_)', MOST = +process.env.TWINS || 14
const log = (...l) => console.log(new Date().toISOString().slice(11, 19), ...l), have = fs.readdirSync(D).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).filter(g => T.goals[g]).sort(), MU = T.mids || [], IT = T.items, SK = T.skills
const listed = what[0] === '@' ? fs.readFileSync(path.resolve(__dirname, what.slice(1)), 'utf8').trim().split(/\s+/) : what.includes(',') || T.goals[what] ? what.split(',') : null, mine = (listed ? listed.filter(g => have.includes(g)) : have.filter(g => new RegExp(what).test(g))).filter((_, k) => k % n === i)
/* the one thing a goal wants: { kind, a: the action behind it, x }, null for other goals */
const byM = new Map(), byI = new Map(); for (const a of T.acts) if (a && a.key && a.skill !== undefined && a.m >= 0) { if (!byM.has(a.m)) byM.set(a.m, a); for (const [o] of a.out || []) if (!byI.has(o)) byI.set(o, a) }
const want = g => { const G = T.goals[g]; if (!G || G.gp || (G.xp || []).length || (G.own || []).length || (G.fill || []).length || G.pools || /_over$/.test(g)) return null; const M = G.mxp || [], I = G.items || []; if (M.length === 1 && !I.length) { const a = byM.get(M[0][0]); return a ? { kind: 'm', a, x: M[0][1], m: M[0][0] } : null } if (I.length === 1 && !M.length) { const a = byI.get(I[0][0]); return a ? { kind: 'i', a, x: I[0][1], i: I[0][0] } : null } return null }
const all = have.map(g => [g, want(g)]).filter(z => z[1]), plans = new Map(), planOf = g => { if (!plans.has(g)) plans.set(g, read(file(g))); return plans.get(g) }, inp = a => (a.inp || []).filter(z => z[1] > 0)
/* what stands for what when the plan of goal b (w2) is used for goal a (w1): actions, things [thing, factor], masteries; deep: what it is made of, too */
const swap = (w1, w2, deep) => {
  const A = new Map(), I = new Map(), M = new Map(), put = (a2, a1, f, depth) => { if (a2 === a1 || A.has(a2.key) || depth > 3) return; A.set(a2.key, a1); if (a2.m >= 0 && a1.m >= 0) M.set(a2.m, a1.m); const o2 = (a2.out || [])[0], o1 = (a1.out || [])[0]; if (o2 && o1 && o2[0] !== o1[0]) I.set(o2[0], [o1[0], f]); if (!deep) return
    const l2 = inp(a2), l1 = inp(a1).filter(z => !l2.some(y => y[0] === z[0])), r = l2.filter(z => !inp(a1).some(y => y[0] === z[0])); r.forEach((z, k) => { const y = l1[k]; if (!y || I.has(z[0])) return; const g = f * y[1] / z[1], b2 = byI.get(z[0]), b1 = byI.get(y[0]); I.set(z[0], [y[0], g]); if (b2 && b1 && b2.skill === b1.skill) put(b2, b1, g, depth + 1) }) }
  put(w2.a, w1.a, 1, 0); return { A, I, M }
}
const lvx = a => { const q = (a.reqs || []).find(z => z[0] === 0 && z[1] === a.skill); return q ? q[2] : 0 }
const carry = (genes, w1, w2, deep) => {
  const { A, I, M } = swap(w1, w2, deep), item = s => { const k = IT.indexOf(s), z = k >= 0 && I.get(k); return z ? [IT[z[0]], z[1]] : null }, mid = s => { const k = MU.indexOf(s), z = k >= 0 ? M.get(k) : undefined; return z === undefined ? s : MU[z] }, need = new Map(); for (const [k, a1] of A) { const a2 = T.acts.find(a => a && a.key === k), x2 = lvx(a2), x1 = lvx(a1); if (x2 && x1 !== x2) need.set(SK[a2.skill] + '|' + Math.round(x2), x1) }
  return genes.map(x => {
    x = JSON.parse(JSON.stringify(x)); if (x[0] === 'ord') { x[1] = mid(x[1]); return x } if (x[0] !== 'do' && x[0] !== 'item') return x
    if (x[0] === 'item') { const z = item(x[1]); if (z) { x[1] = z[0]; if (x[2] > 1) x[2] *= z[1] } return x }
    const a = A.get(x[1]); if (a) x[1] = a.key; const u = x[3]; if (Array.isArray(u)) { if (u[0] === 'mxp') u[1] = mid(u[1]); else if (u[0] === 'have') { const z = item(u[1]); if (z) { u[1] = z[0]; u[2] *= z[1] } } else if (u[0] === 'xp') { const y = need.get(u[1] + '|' + Math.round(u[2])); if (y) u[2] = y } } if (x.length > 8) x.length = 8; return x })
}
let sum = [0, 0, 0, 0]
for (const g of mine) {
  const G = T.goals[g], w = want(g), d = read(file(g)), M = modelOf(G); if (!w || !d || Math.floor(d.model) < Math.floor(M) || d.seconds < H * (+process.env.LEAST || 0) || d.genes.length > 300) continue
  try {
    const t0 = Date.now(), P = new Search(T, G, (+process.env.SEED || 1) + i); P.loot = d.loot ?? G.loot ?? 1800; P.brisk = true; P.anew = 2; P.estimate(); const cost = a => { let s = (a.ms || 3000) / 1000; for (const [j, q] of inp(a)) s += Math.min(1e6, P.unit(j) || 0) * q; return s }, c1 = cost(w.a)
    const l = all.filter(([h, z]) => h !== g && z.kind === w.kind && z.a.skill === w.a.skill && Math.abs(Math.log(z.x / w.x)) < 0.1 && z.a !== w.a).map(([h, z]) => { const e = planOf(h); return e && e.genes.length <= 300 && Math.floor(e.model) >= Math.floor(M) ? [h, z, e, Math.abs(Math.log(c1 / cost(z.a))) + Math.abs((z.a.level || 1) - (w.a.level || 1)) / 40] : null }).filter(z => z && z[2].seconds < 1.5 * d.seconds).sort((a, b) => a[3] - b[3])
    const near = l.slice(0, Math.ceil(MOST * 0.7)), low = l.slice(near.length).sort((a, b) => a[2].seconds - b[2].seconds).slice(0, MOST - near.length), tries = []; let top = d.seconds; const start = P.plan(d.genes.map(x => C.from(x))); P.slims = false; if (!P.repair(start, Infinity, 0, 60)) { log(g, 'does not play'); continue }
    const seen = new Set(); for (const [h, z, e] of [...near, ...low]) for (const deep of [true, false]) {
      let genes; try { const o = carry(e.genes, w, z, deep), k = JSON.stringify(o); if (seen.has(k)) continue; seen.add(k); genes = o.map(x => C.from(x)) } catch (e) { log(g, h, 'cannot be carried over', String(e.message || e).slice(0, 80)); continue }
      let q = P.plan(genes); P.due = Date.now() + 6000; let ok; try { ok = P.repair(q, 1.7 * top, 0, 200) } catch (e) { log(g, h, 'breaks', String(e.stack || e).split('\n').slice(0, 2).join(' ').slice(0, 200)); ok = null } finally { P.due = 0 } if (!ok) { if (process.env.SHOW) log(' ', h, deep ? 'with material' : '', 'no', q.why && q.why.kind, (q.T / H).toFixed(1)); continue } const was = q.T
      q = P.excess(q, 1); q = P.cutback(q, 1, 0.03); q = P.tidy(q, 0.6); if (process.env.SHOW) log(' ', h, (e.seconds / H).toFixed(2), deep ? 'with material' : '', (was / H).toFixed(2), '->', (q.T / H).toFixed(2)); tries.push([q, h]); top = Math.min(top, q.T)
    }
    tries.sort((a, b) => a[0].T - b[0].T); const good = tries.filter(z => z[0].T < 1.12 * d.seconds).slice(0, 2), one = good.length ? good[0][0].T : Infinity; sum[0]++; sum[1] += d.seconds; if (!good.length) { sum[2] += d.seconds; log(g, (d.seconds / H).toFixed(2), 'nothing', tries.length ? (tries[0][0].T / H).toFixed(2) + ' ' + tries[0][1] : ''); continue }
    const secs = each * Math.min(1.6, Math.max(0.2, d.genes.length / 100)), go = (p, s) => { const end = Date.now() + 1000 * s; let low = p; P.lines = null; while (Date.now() < end) { P.look(p); p = P.strive(p, Math.min(5, Math.max(0.2, (end - Date.now()) / 1000))); if (p.T < low.T) low = p } return low }
    for (const z of good) z[0] = go(z[0], secs / 3); good.sort((a, b) => a[0].T - b[0].T); good[0][0] = go(good[0][0], secs / 3); let c = P.plan(good[0][0].genes.slice()); if (!P.repair(c, Infinity, 0, 60)) { log(g, 'does not play'); continue } c = P.strip(c); const now = read(file(g)); sum[2] += Math.min(now.seconds, c.T)
    if (!(c.T < now.seconds - 1)) { log(g, (now.seconds / H).toFixed(2), 'stays', (c.T / H).toFixed(2), good[0][1], (one / H).toFixed(2)); continue }
    sum[3]++; log(g, (now.seconds / H).toFixed(2), '->', (c.T / H).toFixed(2), 'h,', c.genes.length, 'blocks, from', good[0][1], 'at the start', (one / H).toFixed(2), ((Date.now() - t0) / 1000).toFixed(0) + ' s'); if (process.env.DRY) continue
    fs.writeFileSync(file(g) + '.tmp' + process.pid, JSON.stringify({ goal: g, seconds: c.T, genes: c.genes.map(x => C.to(x)), ...G.lib ? {} : { events: C.events(P, c) }, way: C.way(P, c), by: 'js', model: M, time: new Date().toISOString() })); fs.renameSync(file(g) + '.tmp' + process.pid, file(g)); plans.delete(g)
  } catch (e) { log(g, 'ERROR', String(e.stack || e.kind || e).split('\n').slice(0, 3).join(' ').slice(0, 300)) }
}
log('done', sum[0], 'goals', sum[3], 'better', (sum[1] / H).toFixed(1), '->', (sum[2] / H).toFixed(1), 'h')
