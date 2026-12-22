'use strict'
/* Masteries at 99: which ones are trained directly and which ones the mastery pool pays for.   node spread.js <goal> [seconds] [seed]
   A trained action earns mastery for itself AND for the pool, an action that is at 99 already only for the pool. So a skill that ends with one long block for the pool usually has masteries that are
   cheaper to train directly, as long as their ingredients are cheap. The search changes one block at a time and rarely finds this; here every mastery is tried: trained before the long pool block, or left to the pool. */
const X99 = 13034431
/* improves p (a played plan of the search P) for some seconds; found(p) is called after every success */
const spread = (P, p, secs, found = () => { }) => {
  const end = Date.now() + secs * 1000, T = P.T, R = P.rng, dur = (q, k) => q.snap[k + 1][0] - q.snap[k][0], last = new Map(), stat = { tried: 0, ok: 0, from: p.T }
  const long = x => x.k === 'do' && (x.u[0] === 'pool' || x.u[0] === 'xp' && x.u[2] > X99 && P.masteries(x.u[1]))      // experience beyond level 99 is only good for the pool
  /* a block up to an amount of experience does not notice that another mastery was trained before it: take off what the pool no longer has to pay */
  const less = (q, x, m, F, k) => {
    const j = q.genes.indexOf(x), a = p.snap[k][1], b = p.snap[k + 1][1], open = s => T.mskill.reduce((n, z, i) => n + (z === F && s.mxp[i] < X99 - 1 ? 1 : 0), 0), n = open(a) - open(b); if (j < 0 || n < 2) return true
    const at = q.snap[j][1].xp[F] + (b.xp[F] - a.xp[F]) * (1 - Math.min(0.9, 1.5 * (1 - a.mxp[m] / X99) / n)); q.genes[j] = { ...x, u: ['xp', F, at] }; return P.repair(q, p.T * 1.03, j, 60)
  }
  const pools = q => { const m = new Map(); q.genes.forEach((x, k) => { if (long(x) && x.u[1] !== P.AGI) { const o = m.get(x.u[1]) || [0, k]; m.set(x.u[1], [o[0] + dur(q, k), R.next() * (o[2] = (o[2] || 0) + dur(q, k)) < dur(q, k) ? k : o[1], o[2]]) } }); return [...m].filter(z => z[1][0] > 600) }
  let priced = null
  while (Date.now() < end) {
    const L = pools(p); if (!L.length) break; let w = R.next() * L.reduce((s, z) => s + z[1][0], 0), z = L[0]; for (z of L) if ((w -= z[1][0]) < 0) break
    const [F, [, k]] = z, st = p.snap[k][1]; if (priced !== p.genes[k]) { P.estimate(st); priced = p.genes[k] }      // prices of the time of the pool block
    let c = []; const add = (kind, m, i) => { const id = kind + m, l = last.get(id); c.push([l ? (l.d < 0.02 * z[1][0] ? 1 : 0.15) / (1 + l.n) : 3, id, kind, m, i]) }
    T.mskill.forEach((s, m) => { if (s === F && st.mxp[m] < X99 - 1) add('in', m, k) }); p.genes.forEach((x, i) => { if (x.k === 'do' && x.u[0] === 'mxp' && T.mskill[x.u[1]] === F && x.u[2] >= X99 - 1 && dur(p, i) > 60) { add('out', x.u[1], i); add('other', x.u[1], i) } if (x.k === 'do' && x.u[0] === 'xp' && x.u[1] === F && long(x) && dur(p, i) > 600) add('end', i, i) })
    if (!c.length) break; let u = R.next() * c.reduce((s, x) => s + x[0], 0), t = c[0]; for (t of c) if ((u -= t[0]) < 0) break
    const [, id, kind, m, i] = t, q = P.clone(p); let from = i
    if (kind === 'end') q.genes[i] = { ...q.genes[i], u: ['pool', F, 0] }; else if (kind === 'out') q.genes.splice(i, 1); else { let y = null; try { y = P.mast(m, 1) } catch { } if (!y) { last.set(id, { n: 9, d: Infinity }); continue } y = { ...y, u: ['mxp', m, X99] }; if (kind === 'in') q.genes.splice(i, 0, y); else q.genes[i] = { ...p.genes[i], ...y } }
    stat.tried++; const o = last.get(id) || { n: 0, d: 0 }, xpk = kind === 'in' && p.genes[k].u[0] === 'xp', ok = P.repair(q, p.T * (xpk ? 1.1 : 1.03), from, 60) && (!xpk || less(q, p.genes[k], m, F, k)), d = ok ? q.T - p.T : Infinity; last.set(id, { n: o.n + 1, d })
    if (ok && P.score(q) < P.score(p) - 1e-3) { stat.ok++; p = q; last.delete(id); found(p) }
  }
  return { p, stat }
}
module.exports = { spread }
if (require.main === module) {
  const fs = require('fs'), path = require('path'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js'), D = process.env.PLANS || path.join(__dirname, '../runs/plans'), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T)
  const g = process.argv[2] || 'all99m', secs = +process.argv[3] || 60, P = new Search(T, T.goals[g], +process.argv[4] || 1 + Date.now() % 1e6), f = path.join(D, g + '.json'), load = () => JSON.parse(fs.readFileSync(f)), d = load(), p = P.plan(d.genes.map(x => C.from(x)))
  P.start_ = P.root(); if (!P.repair(p, Infinity, 0, 60)) { console.log(g, 'not playable'); process.exit(1) }
  const r = spread(P, p, secs), q = P.plan(r.p.genes); if (!P.repair(q, Infinity, 0, 60)) { console.log(g, 'not repeatable'); process.exit(1) }
  const now = load(), m = modelOf(T.goals[g]), t = f + '.tmp' + process.pid; if (now.model === m && q.T < now.seconds - 1e-6) { fs.writeFileSync(t, JSON.stringify({ goal: g, seconds: q.T, genes: q.genes.map(x => C.to(x)), events: C.events(P, q), by: 'js', model: m, time: new Date().toISOString() })); fs.renameSync(t, f) }
  console.log(new Date().toISOString().slice(11, 19), 'spread', g, `${(r.stat.from / 3600).toFixed(1)} -> ${(q.T / 3600).toFixed(1)} h, ${r.stat.ok} of ${r.stat.tried} changes`)
}
