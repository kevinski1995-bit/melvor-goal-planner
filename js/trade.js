'use strict'
/* Small exchanges that the linear program (flow.js, engine/parts.py) finds in the rest of a plan, put into the plan one after the other: blocks that lose time, new blocks where their goods were made before. The changed list is played on credit
   (loan) and repaired with the plan as its origin; what makes the plan shorter stays, and the next exchange goes into that one.
   node trade.js <goal> <plan.json> <out.json> <phases> <from hour> <minutes> [seed]      env CARE (0.2), LEAST (0.15), DELTA (2,4,8,16), JOBS (12), TO (hour), KEEP (file for the exchanges), USE (such a file: no program is solved) */
const fs = require('fs'), path = require('path'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), { model, solve, parts, cutsOf, fixedBlocks, KIND, isFixed, several, hrs } = require('./flow.js'), { tasksOf } = require('./weave.js'), H = 3600
const [, , goal, file, out, K = 4, from = 0, mins = 20, seed0 = 1] = process.argv, env = process.env, T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T), d = JSON.parse(fs.readFileSync(file)), G = T.goals[goal], P = new Search(T, G, +seed0), nm = s => String(s).replace(/melvor[A-Za-z]*:/g, ''), t0 = Date.now(), sec = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s'
P.loot = d.loot ?? G.loot ?? 1800; let p = P.plan(d.genes.map(x => C.from(x))); P.start_ = P.root(); if (!P.repair(p, Infinity, 0, 60)) { console.log('does not play'); process.exit(1) } P.estimate(); const p0 = p, first = p.T, save = () => fs.writeFileSync(out, JSON.stringify({ goal, seconds: p.T, genes: p.genes.map(x => C.to(x)), events: [], by: 'js', model: d.model, ...(d.loot ? { loot: d.loot } : {}), time: new Date().toISOString() }))
const k0 = Math.max(0, p.snap.findIndex(z => z[0] >= +from * H)), to = p.snap.findIndex(z => z[0] >= (+env.TO || Infinity) * H), cuts = cutsOf(P, p, k0, +K, to > k0 ? to : p.genes.length), S0 = p0.snap, secs = k => S0[k + 1][0] - S0[k][0], free = k => { const x = p0.genes[k]; return x.k === 'do' && x.a !== 'AGI' && !isFixed(P, x) && secs(k) > 1 }
console.log(goal, (p.T / H).toFixed(2), 'h, phases from', cuts.map(k => hrs(S0[k][0])).join(' '))
let M = null; const tmp = '/tmp/trade' + process.pid, jobs = []; let seed = +seed0 * 1000
const more = () => {      // the next exchanges
  if (!M) { M = model(P, p0, cuts, fixedBlocks(P, p0, k0)); const X = solve(M, tmp, 300, null, 0, +(env.CARE || 0.2)); if (env.KEEPX) fs.writeFileSync(env.KEEPX, JSON.stringify({ ...X, x: undefined, ownl: [...X.own], near: [], price: X.price.map(z => Object.fromEntries(z)) })); let fr = 0; for (let k = k0; k < cuts[cuts.length - 1]; k++) if (!isFixed(P, p0.genes[k])) fr += secs(k); console.log(`free ${hrs(fr)} h in the plan, ${hrs(X.value)} h in the program, ${sec()}`) }
  const D = (env.DELTA || '2,4,8,16').split(',').map(Number), l = []; for (let n = 0; n < +(env.JOBS || 12); n++) l.push({ delta: D[n % D.length], seed: seed++, care: +(env.LEAST || 0.15), base: null }); const Y = parts(M, tmp, l, 0); console.log(l.length, 'exchanges,', sec())
  for (const y of Y) { const o = { K: y.K, cuts: y.cuts, used: y.used, job: y.job, value: y.value, rate: y.rate, miss: y.miss }; jobs.push(o); if (env.KEEP) fs.appendFileSync(env.KEEP, JSON.stringify(o) + '\n') }
}
if (env.USE) for (const l of fs.readFileSync(env.USE, 'utf8').split('\n')) if (l) jobs.push(JSON.parse(l))
const gain = (k, key) => { const A = S0[k][1], B = S0[k + 1][1]; return key === 'gp' ? P.funds(B) - P.funds(A) : key[0] === 'i' ? B.items[+key.slice(1)] - A.items[+key.slice(1)] : key[0] === 'x' ? B.xp[+key.slice(1)] - A.xp[+key.slice(1)] : 0 }
const gene = (t, st) => {
  if (t.kind === KIND.fight) { P.estimate(st); const b = P.sources(P.live(st), 'item', t.a).reduce((b, y) => !y[2].length && (!b || y[1] < b[1]) ? y : b, null); P.estimate(); return b ? P.do(b, ['have', t.a, st.items[t.a] + t.n]) : null }
  const a = P.act(t.a), l = a.m >= 0 && !several(a) ? ['mxp', a.m] : ['xp', a.skill]; return { k: 'do', a: t.a, c: t.c, u: ['sec', t.kind === KIND.G ? 1 : 0, t.s, ...l], p: t.p, ...(t.w ? { w: t.w } : {}) }
}
const stat = { tried: 0, late: 0, none: 0, better: 0, gone: 0 }
const put = (X, bare) => {      // an exchange goes into the plan: the shorter plan, or null
  const at = new Map(p.genes.map((x, k) => [x, k])), share = new Map(), cut = []; for (const u of X.used) if (u.kind === KIND.own) share.set(u.j, Math.min(1, u.x / u.w)); let all = 0, miss = 0
  for (let k = X.cuts[0]; k < X.cuts[X.K]; k++) if (free(k)) { const s = share.get(k) || 0; if (s > 0.995) continue; const t = (1 - s) * secs(k); all += t; const j = at.get(p0.genes[k]); if (j === undefined) { miss += t; continue } cut.push([k, s, t, j]) }
  if (!cut.length || miss > 0.4 * all) { stat.gone++; return null }
  const L = new Map(), low = Math.min(...cut.map(z => z[3])); const text = []; let add = 0
  if (!bare) tasksOf(P, X).forEach((l, f) => { for (const t of l.values()) {
    const w = cut.filter(z => z[0] >= X.cuts[f] && z[0] < X.cuts[f + 1]), c = w.length ? w : cut; let b = null; for (const z of c) { let v = 0; for (const [key, q] of t.E) if (q > 0) { const g = gain(z[0], key) * (1 - z[1]); if (g > 0) v += Math.min(1, g / q) } v += 1e-4 * z[2] / H; if (!b || v > b[0]) b = [v, z] }
    const j = b[1][3], x = gene(t, p.snap[j][1]); if (!x) continue; if (!L.has(j)) L.set(j, []); L.get(j).push(x); add += t.s; text.push('+' + (t.kind === KIND.fight ? nm(T.items[t.a]) : nm(t.a)) + ' ' + hrs(t.s)) } })
  const less = new Map(cut.map(z => [z[3], z[1]])), g = []; p.genes.forEach((x, j) => { if (L.has(j)) g.push(...L.get(j)); if (!less.has(j)) g.push(x); else if (less.get(j) > 0.02) g.push(P.bit(x, less.get(j) * (p.snap[j + 1][0] - p.snap[j][0]))) }); for (const z of cut.sort((x, y) => y[2] - x[2]).slice(0, 6)) text.push('-' + nm(p0.genes[z[0]].a) + ' ' + hrs(z[2]))
  stat.tried++; const over = P.fresh_, temp = P.temp, was = P.score(p); let z = null, cr = 0; P.fresh_ = true; P.temp = 16; P.due = Date.now() + 90000; try { z = P.loan(g, 1500, p, low); if (z) { cr = z.from ? z.from.T : z.T; if (!P.repair(z, p.T + Math.max(60, 0.004 * p.T), low, 30 + 6 * (cut.length + text.length))) { stat[z.why && z.why.kind === 'late' ? 'late' : 'none']++; z = null } } } finally { P.fresh_ = over; P.temp = temp; P.due = 0 }
  if (z && P.score(z) < was - 1) { stat.better++; console.log(`${sec()} ${bare ? 'bare ' : ''}delta ${X.job.delta}: ${(p.T / H).toFixed(2)} -> ${(z.T / H).toFixed(2)} h (credit ${((cr - p.T) / H).toFixed(2)}), cut ${hrs(all)} new ${hrs(add)}: ${text.join(' | ').slice(0, 260)}`); return z }
  if (+env.LOG > 1) console.log(`${sec()} ${bare ? 'bare ' : ''}delta ${X.job.delta}: credit ${((cr - p.T) / H).toFixed(2)}, ${z ? 'repaired ' + ((z.T - p.T) / H).toFixed(2) : 'fails'}, cut ${hrs(all)} new ${hrs(add)}: ${text.join(' | ').slice(0, 200)}`); return null
}
let n = 0; while (Date.now() - t0 < +mins * 60000) { if (n >= jobs.length) { if (env.USE && !env.MORE) break; more(); P.estimate() } const X = jobs[n++]; for (const bare of [false, true]) { const z = put(X, bare); if (z) { p = z; save(); break } } }
console.log(goal, (first / H).toFixed(2), '->', (p.T / H).toFixed(2), 'h', JSON.stringify(stat), sec())
