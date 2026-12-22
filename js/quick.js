'use strict'
/* A good plan in short time, made of what the solved reference goals have taught (runs/ref):  node quick.js <goal>[,goal...] [seconds] [workers] [blind] [seed]
   Goals: a stored name or levels like wc99+mine99+agi80. blind = the test goals and the goal itself are not used, as if they had never been solved, and the result is compared with the stored reference time.
   1. Starts: the goal is put together from solved ones, in the ways whose parts take the least time; larger solved goals without what is not needed; for few skills also another skill first.
   2. All workers improve the best starts, after every round the good ones go on and the others are dropped. */
const fs = require('fs'), os = require('os'), path = require('path'), { isMainThread, parentPort, threadId, Worker, workerData } = require('worker_threads'), { SKIP, Solver, load, save, stored, covers, skillsOf, aimed, T, C, D } = require('./solve.js'), { Search } = require('./search.js'), RG = require('./refgoals.js')
const WAY = (() => { try { return JSON.parse(fs.readFileSync(path.join(D, 'library.json'))).at || {} } catch { return {} } })()      // when every solved plan reaches which experience (estimate.js learn)
class Quick extends Solver {
  constructor(g, seed) {
    super(g, seed); const n = new Map(); this.parts = stored().filter(h => h !== g && !T.goals[h].mxp.length && !T.goals[h].items.length && !T.goals[h].gp && skillsOf(h).size && !covers(h, g) && this.fits(h)).map(h => ({ h, t: this.until(h), s: new Set(skillsOf(h).keys()) })).sort((a, b) => a.t - b.t)
      .filter(p => { if (p.s.size > 1) return true; const [s] = p.s; n.set(s, (n.get(s) || 0) + 1); return n.get(s) < 4 })      // of the plans for one skill up to different levels the ones that are there first
  }
  /* a solved goal can be a part of this one if it brings more skills that are needed than others */
  fits(h) { let n = 0; for (const [s, x] of skillsOf(h)) if (this.S.has(s)) { if (!(x >= this.S.get(s) - 1)) return false; n++ } return n > skillsOf(h).size / 2 }
  /* the time a stored plan needs for the levels of this goal: it only runs until the last one of them is reached */
  until(h) {
    const d = load(h), l = [...skillsOf(h)].filter(([s]) => this.S.has(s)), w = WAY[h]; if (l.length === skillsOf(h).size && l.every(([s, x]) => x <= this.S.get(s) + 1)) return d.seconds; let r = 0; for (const [s, x] of l) {
      const y = Math.min(x, this.S.get(s)), c = w?.[s]; if (!c) { r = Math.max(r, Math.min(1, (y / x) ** 0.6)); continue } let k = 0; while (k < c.length - 1 && c[k][0] < y - 2) k++; const [x1, t1] = c[k], [x0, t0] = k ? c[k - 1] : [0, 0]; r = Math.max(r, t0 + (t1 - t0) * Math.min(1, (y - x0) / (x1 - x0)))
    } return d.seconds * r
  }
  /* a stored plan as a part of this goal. Every other worker cuts it off where all its levels that are needed here are reached, so nothing is paid for what comes later, and may use the plans for lower levels;
     the others only take reference plans and leave everything in, because what was bought for a higher level often pays here too (four goals with mixed levels: once this, once that way was better) */
  capped(h) {
    const l = aimed(h); if (!l) return null; const need = [...skillsOf(h)].filter(([s]) => this.S.has(s)).map(([s, x]) => [s, Math.min(x, this.S.get(s)) - 1]); if (need.length === skillsOf(h).size && need.every(([s, x]) => x >= skillsOf(h).get(s) - 2)) return l
    const Q = new Search(T, RG.goalOf(T, h), 1), q = Q.plan(l.slice()); let G = l; if (this.seed % 2 === 0 && Q.repair(q, Infinity, 0, 600)) { const k = q.snap.findIndex(z => need.every(([s, x]) => z[1].xp[s] >= x)); G = k > 0 ? q.genes.slice(0, k) : q.genes } return G.map(x => x.k === 'do' && x.u[0] === 'xp' && this.S.get(x.u[1]) < x.u[2] ? { ...x, u: ['xp', x.u[1], this.S.get(x.u[1])] } : x)
  }
  /* ways to put the goal together, the ones first whose parts take the least time; what two parts both bring is paid twice, about half of it comes back */
  ways(n) {
    const R = this.R, seen = new Map(), one = new Map(); for (const p of this.parts) if (p.s.size === 1) { const [s] = p.s; one.set(s, Math.min(one.get(s) ?? Infinity, p.t)) }
    for (let k = 0; k < 3000; k++) {
      const left = new Set(this.S.keys()), o = []; let t = 0; while (left.size) { const c = this.parts.filter(p => [...p.s].some(s => left.has(s))); if (!c.length) { o.length = 0; break } const w = c.map(p => { let a = 0, b = 0; for (const s of p.s) { const x = one.get(s) ?? p.t / p.s.size; if (!this.S.has(s)) continue; b += x; if (left.has(s)) a += x } return (a / p.t) ** (k % 2 ? 6 : 2) * (0.2 + a / b) }), p = this.P.weighted(c, w); let twice = 0; for (const s of p.s) if (!left.delete(s) && this.S.has(s)) twice += one.get(s) ?? 0; o.push(p.h); t += p.t - 0.5 * Math.min(twice, p.t) }
      if (!o.length) break; const key = o.slice().sort().join(); if (!seen.has(key)) seen.set(key, [t, o])
    } return [...seen.values()].sort((a, b) => a[0] - b[0]).slice(0, n).map(z => z[1])
  }
  /* what worker i of n tries first: all of them look for the best order of the parts that take the least time, then every one has its own starts */
  starts(secs, i = 0, n = 1) {
    const t0 = Date.now(), left = () => secs - (Date.now() - t0) / 1000, L = [], put = (p, from) => { if (p && !L.some(z => Math.abs(z[0].T - p.T) < 1)) L.push([p, from]) }, m = this.S.size, jobs = [], R = this.R; this.cap = 1; this.secs = secs
    if (i === 0 && load(this.g) && !SKIP.has(this.g)) put(this.play(this.read(this.g), 300), 'stored')
    const W = this.ways(8), mix = l => { const o = l.slice(); for (let k = o.length - 1; k > 0; k--) { const j = R.int(k + 1); [o[k], o[j]] = [o[j], o[k]] } return o }, big = stored().filter(h => h !== this.g && covers(h, this.g) && !T.goals[h].mxp.length && skillsOf(h).size <= Math.max(4, 2 * m)).sort((a, b) => this.until(a) - this.until(b)).slice(0, 3)
    const extra = l => l.some(h => [...skillsOf(h).keys()].some(s => !this.S.has(s))), joined = (l, t) => { const p = this.join(l, t); if (p) put(extra(l) ? this.strip(p, secs * 0.15) : p, this.from) }; if (W.length) joined(i ? mix(W[i % Math.min(2, W.length)]) : W[0], secs * (m > 3 ? 0.55 : 0.2))
    /* on one part: the ones that bring most of the goal first; the best whole is often one that no sum of parts comes near to */
    const B = this.parts.filter(p => [...p.s].filter(s => this.S.has(s)).length < m).map(p => [p.h, p.t * (0.5 + p.s.size / m)]).sort((a, b) => b[1] - a[1]).slice(0, Math.max(4, n)), on = h => () => { const p = this.on(h, secs * 0.7); if (p) put(this.strip(p, secs * 0.1), 'on ' + h) }, over = h => () => { const l = this.capped(h), p = l && this.play(l, 600); if (p) put(this.strip(this.clean(p), secs * 0.4), 'from ' + h) }
    if (m < 9) jobs.push(...B.map(([h]) => on(h))); jobs.splice(1, 0, ...big.map(over)); if (m < 3) for (let k = 0; k < 2; k++) jobs.splice(2 * k, 0, () => put(this.after(secs * 0.7), 'after ' + this.from)); jobs.push(...W.slice(2).map(l => () => joined(l, 1)))
    if (!W.length && !big.length) jobs.unshift(...[...Array(n)].map(() => () => put(this.P.race(Math.max(3, left()), 1500, 8), 'search')))
    for (let k = i; k < jobs.length && left() > secs * 0.1; k += n) try { jobs[k]() } catch (e) { if (!e.kind) throw e } L.sort((a, b) => a[0].T - b[0].T); return L.slice(0, 3)
  }
  /* all workers on one plan that lies in a file: whoever finds something better puts it there, the others take it over and put their own finds into it */
  share(p, secs, file) {
    const rd = () => { try { return JSON.parse(fs.readFileSync(file)) } catch { return null } }; let base = 0; return this.C.together(p, secs, () => { const n = rd(); if (!n || n.T === base) return null; base = n.T; return n.genes.map(x => C.from(x)) },
      q => { const n = rd(); if (n && n.T !== base) return false; const z = this.play(q.genes.slice(), 60); if (!z || n && z.T >= n.T - 1e-6) return false; put(file, z.T, z.genes.map(x => C.to(x))); base = z.T; return true }, +process.env.SLICE || 0.25, (process.env.MIX || '0.03,0.97').split(',').map(Number))
  }
}
const put = (file, t, genes) => { const f = file + '.' + process.pid + '_' + threadId; fs.writeFileSync(f, JSON.stringify({ T: t, genes })); fs.renameSync(f, file) }
if (!isMainThread) {
  const { g, seed, i, n, skip, old } = workerData; SKIP.old = old || i % 2 === 1; for (const x of skip) SKIP.add(x); const Q = new Quick(g, seed * 100 + i)
  parentPort.on('message', m => {
    if (m.starts) return parentPort.postMessage({ i, L: Q.starts(m.starts, i, n).map(([p, from]) => [p.T, p.genes.map(x => C.to(x)), from]) })      // variants of fights have other numbers in every worker, so plans travel by names
    let p = Q.play(m.genes.map(x => C.from(x)), 200); if (!p) return parentPort.postMessage({ i, T: Infinity }); p = m.file ? Q.share(p, m.secs, m.file) : Q.improve(p, m.secs, m.heat); const q = Q.play(p.genes, 60); parentPort.postMessage({ i, T: q ? q.T : Infinity, genes: q ? q.genes.map(x => C.to(x)) : null, from: m.from })
  }); parentPort.postMessage({ i, ready: 1 })
}
/* one plan with n workers: { T, genes, from, first, secs }.  A fifth of the time for the starts, a fifth for the best of them side by side, the rest for the best one together.
   target = what the goal should take (reference or estimate from the solved goals): as long as the plan takes more than 5 % longer, it goes on for up to twice the time */
const quick = (g, secs, n, { seed = 1, blind = false, old = false, target = 0 } = {}) => new Promise((ok, bad) => {
  let budget = secs, again = target ? 2 : 0; const t0 = Date.now(), left = () => budget - (Date.now() - t0) / 1000, skip = blind ? [...Object.keys(RG.TEST), g] : [], file = path.join(os.tmpdir(), `quick_${process.pid}_${t0}.json`), W = [...Array(n)].map((_, i) => new Worker(__filename, { workerData: { g, seed, i, n, skip, old }, resourceLimits: { maxOldGenerationSizeMb: 1500 } })); let pool = [], got = 0, phase = 0, first, from
  const end = () => { for (const w of W) w.terminate(); try { const z = JSON.parse(fs.readFileSync(file)); pool.push([z.T, z.genes, from]); fs.unlinkSync(file) } catch { } pool.sort((a, b) => a[0] - b[0]); ok(pool.length ? { T: pool[0][0], genes: pool[0][1], from: pool[0][2], first, secs: (Date.now() - t0) / 1000 } : null) }
  const next = () => {
    got = 0; phase++; pool.sort((a, b) => a[0] - b[0]); const o = []; for (const z of pool) if (!o.some(y => Math.abs(y[0] - z[0]) < 1)) o.push(z); pool = o; if (!pool.length) return end(); if (phase === 2) first = pool[0][0]
    if (phase > 3 || left() < 2) { if (!again || pool[0][0] <= 1.05 * target) return end(); again--; budget = (Date.now() - t0) / 1000 + secs / 2 }
    if (phase === 2 && pool.length > 1 && n > 1 && pool[1][0] < 1.12 * pool[0][0]) { const keep = pool.slice(0, Math.max(2, n >> 1)), s = Math.max(1, 0.25 * left()); W.forEach((w, i) => { const z = keep[i % keep.length]; w.postMessage({ genes: z[1], from: z[2], secs: s, heat: [0.003, 0.01, 0.001, 0.03][i % 4] }) }) } else { phase = 3; from = pool[0][2]; put(file, pool[0][0], pool[0][1]); for (const w of W) w.postMessage({ genes: pool[0][1], from, secs: Math.max(1, left() - 2.5), file }) }
  }
  for (const w of W) { w.on('error', bad); w.on('message', m => { if (m.ready) { if (++got === n) { got = 0; phase = 1; for (const x of W) x.postMessage({ starts: Math.max(2, secs * 0.2) }) } return } if (m.L) pool.push(...m.L); else if (m.genes) pool.push([m.T, m.genes, m.from]); if (++got === n) next() }) }
})
module.exports = { Quick, quick }
if (isMainThread && require.main === module) (async () => {
  const [, , goals, secs = '60', n = '4', blind, seed = '1'] = process.argv, h = x => (x / 3600).toFixed(1), rel = [], { Estimate } = require('./estimate.js'), E = new Estimate(undefined, blind === 'blind' ? [...Object.keys(RG.TEST), ...goals.split(',')] : [])
  for (const g of goals.split(',')) {
    RG.goalOf(T, g); const about = skillsOf(g).size ? E.of(g) : null; if (about) console.log(g, `about ${h(about)} h by the solved goals, searching ${secs} s`); const ref = load(g), r = await quick(g, +secs, +n, { seed: +seed, blind: blind === 'blind', target: ref && blind !== 'blind' ? ref.seconds : about || 0 }); if (!r) { console.log(g, 'no plan'); continue } if (process.env.KEEP) { const S = new Solver(g, 1), q = S.play(r.genes.map(x => C.from(x)), 60); if (q) save(g, S.P, q, 'quick') }
    const to = (t, what) => `${what} ${h(t)} h, ${(100 * Math.abs(r.T / t - 1)).toFixed(1)} % ${r.T > t ? 'longer' : 'shorter'}`; if (ref) rel.push(r.T / ref.seconds - 1); console.log(g.padEnd(11), 'start', h(r.first), 'plan', h(r.T), 'h in', r.secs.toFixed(0), 's |', ref ? to(ref.seconds, 'reference') : about ? to(about, 'estimate') : '', '|', r.from)
  }
  if (rel.length > 1) console.log(`within 5 % of the reference: ${rel.filter(x => x <= 0.05).length} of ${rel.length}, mean ${(100 * rel.reduce((s, x) => s + x, 0) / rel.length).toFixed(1)} %`)
})()
