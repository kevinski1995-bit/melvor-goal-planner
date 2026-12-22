'use strict'
/* A good plan in short time, made of what the solved reference goals have taught (runs/ref):  node quick.js <goal>[,goal...] [seconds] [workers] [blind] [seed]
   Goals: a stored name or levels like wc99+mine99+agi80. blind = the test goals and the goal itself are not used, as if they had never been solved, and the result is compared with the stored reference time.
   1. Starts: the goal is put together from solved ones, in the ways whose parts take the least time; larger solved goals without what is not needed; for few skills also another skill first.
   2. All workers improve the best starts, after every round the good ones go on and the others are dropped. */
const { isMainThread, parentPort, Worker, workerData } = require('worker_threads'), { SKIP, Solver, load, stored, covers, skillsOf, aimed, T, C } = require('./solve.js'), RG = require('./refgoals.js')
class Quick extends Solver {
  constructor(g, seed) { super(g, seed); const L = [...this.S]; this.parts = stored().filter(h => h !== g && !T.goals[h].mxp.length && !T.goals[h].items.length && !T.goals[h].gp && skillsOf(h).size && [...skillsOf(h)].every(([s, x]) => this.S.has(s) && x >= this.S.get(s) - 1)).map(h => ({ h, t: this.until(h), s: new Set(skillsOf(h).keys()) })) }
  /* the time a stored plan needs for the levels of this goal */
  until(h) { const d = load(h); if ([...skillsOf(h)].every(([s, x]) => x <= this.S.get(s) + 1)) return d.seconds; let r = 0; for (const [s, x] of skillsOf(h)) r = Math.max(r, Math.min(1, (this.S.get(s) / x) ** 0.6)); return d.seconds * r }
  capped(h) { const l = aimed(h); return l && l.map(x => x.k === 'do' && x.u[0] === 'xp' && this.S.get(x.u[1]) < x.u[2] ? { ...x, u: ['xp', x.u[1], this.S.get(x.u[1])] } : x) }
  /* ways to put the goal together, the ones first whose parts take the least time; what two parts both bring is paid twice, about half of it comes back */
  ways(n) {
    const R = this.R, seen = new Map(), one = new Map(); for (const p of this.parts) if (p.s.size === 1) { const [s] = p.s; one.set(s, Math.min(one.get(s) ?? Infinity, p.t)) }
    for (let k = 0; k < 3000; k++) {
      const left = new Set(this.S.keys()), o = []; let t = 0; while (left.size) { const c = this.parts.filter(p => [...p.s].some(s => left.has(s))); if (!c.length) { o.length = 0; break } const w = c.map(p => { let a = 0, b = 0; for (const s of p.s) { const x = one.get(s) ?? p.t / p.s.size; b += x; if (left.has(s)) a += x } return (a / p.t) ** (k % 2 ? 6 : 2) * (0.2 + a / b) }), p = this.P.weighted(c, w); let twice = 0; for (const s of p.s) if (!left.delete(s)) twice += one.get(s) ?? 0; o.push(p.h); t += p.t - 0.5 * Math.min(twice, p.t) }
      if (!o.length) break; const key = o.slice().sort().join(); if (!seen.has(key)) seen.set(key, [t, o])
    } return [...seen.values()].sort((a, b) => a[0] - b[0]).slice(0, n).map(z => z[1])
  }
  /* starts number i, i + n, ... */
  starts(secs, i = 0, n = 1) {
    const t0 = Date.now(), left = () => secs - (Date.now() - t0) / 1000, L = [], put = (p, from) => { if (p && !L.some(z => Math.abs(z[0].T - p.T) < 1)) L.push([p, from]) }, m = this.S.size, jobs = []
    if (load(this.g) && !SKIP.has(this.g)) jobs.push(() => put(this.play(this.read(this.g), 300), 'stored'))
    const W = this.ways(8), big = stored().filter(h => h !== this.g && covers(h, this.g) && !T.goals[h].mxp.length && skillsOf(h).size <= Math.max(4, 2 * m)).sort((a, b) => this.until(a) - this.until(b)).slice(0, 3)
    W.forEach((l, k) => jobs.push(() => { this.cap = 1; const p = this.join(l, k < 2 ? Math.min(6, secs * 0.4) : 1); put(p, this.from) })); big.forEach(h => jobs.push(() => { const l = this.capped(h), p = l && this.play(l, 600); if (p) put(this.strip(this.clean(p), secs * 0.4), 'from ' + h) }))
    /* on one part: the ones that bring most of the goal first; the best whole is often one that no sum of parts comes near to */
    const B = this.parts.filter(p => p.s.size < m).map(p => [p.h, p.t * (0.5 + p.s.size / m)]).sort((a, b) => b[1] - a[1]).slice(0, Math.max(4, n)); const at = Math.min(W.length, 1); jobs.splice(jobs.length - big.length - W.length + at, 0, ...B.map(([h]) => () => { this.cap = 1; const p = this.on(h, secs * 0.8); if (p) put(this.strip(p, secs * 0.1), 'on ' + h) }))
    if (m < 3) for (let k = 0; k < 2; k++) jobs.push(() => { this.secs = secs; const p = this.after(secs * 0.7); put(p, 'after ' + this.from) }); if (!W.length && !big.length) jobs.push(() => put(this.P.race(Math.max(3, left()), 1500, 8), 'search'))
    for (let k = i; k < jobs.length && left() > 0; k += n) try { jobs[k]() } catch (e) { if (!e.kind) throw e } L.sort((a, b) => a[0].T - b[0].T); return L.slice(0, 3)
  }
  better(p, secs, heat = 0.004) { return secs < 0.5 ? p : this.improve(p, secs, heat) }
}
if (!isMainThread) {
  const { g, seed, i, n, skip, old } = workerData; SKIP.old = old; for (const x of skip) SKIP.add(x); const Q = new Quick(g, seed * 100 + i)
  parentPort.on('message', m => {
    if (m.starts) return parentPort.postMessage({ i, L: Q.starts(m.starts, i, n).map(([p, from]) => [p.T, p.genes.map(x => C.to(x)), from]) })      // variants of fights have other numbers in every worker, so plans travel by names
    let p = Q.play(m.genes.map(x => C.from(x)), 200); if (!p) return parentPort.postMessage({ i, T: Infinity }); p = Q.better(p, m.secs, m.heat); const q = Q.play(p.genes, 60); parentPort.postMessage({ i, T: q ? q.T : Infinity, genes: q ? q.genes.map(x => C.to(x)) : null, from: m.from })
  }); parentPort.postMessage({ i, ready: 1 })
}
/* one plan with n workers: { T, genes, from, first, secs } */
const quick = (g, secs, n, { seed = 1, blind = false, old = true } = {}) => new Promise((ok, bad) => {
  const t0 = Date.now(), left = () => secs - (Date.now() - t0) / 1000, skip = blind ? [...Object.keys(RG.TEST), g] : [], W = [...Array(n)].map((_, i) => new Worker(__filename, { workerData: { g, seed, i, n, skip, old }, resourceLimits: { maxOldGenerationSizeMb: 1500 } })); let pool = [], got = 0, phase = 0, first, rounds = 4, round = 0
  const end = () => { for (const w of W) w.terminate(); pool.sort((a, b) => a[0] - b[0]); ok(pool.length ? { T: pool[0][0], genes: pool[0][1], from: pool[0][2], first, secs: (Date.now() - t0) / 1000 } : null) }
  const next = () => { got = 0; pool.sort((a, b) => a[0] - b[0]); const o = []; for (const z of pool) if (!o.some(y => Math.abs(y[0] - z[0]) < 1)) o.push(z); pool = o; if (phase === 1) { first = pool[0]?.[0]; if (!pool.length) return end() } if (round === rounds || left() < 1) return end(); const keep = pool.slice(0, Math.max(1, Math.ceil(n / 2 ** (round + (n > 1 ? 0 : 1))))), s = Math.max(1, left() / (rounds - round) - 0.4); round++; phase = 2; W.forEach((w, i) => { const z = keep[i % keep.length]; w.postMessage({ genes: z[1], from: z[2], secs: s, heat: [0.003, 0.01, 0.001, 0.03][i % 4] }) }) }
  for (const w of W) { w.on('error', bad); w.on('message', m => { if (m.ready) { if (++got === n) { got = 0; phase = 1; for (const x of W) x.postMessage({ starts: Math.max(2, secs * 0.2) }) } return } if (m.L) pool.push(...m.L); else if (m.genes) pool.push([m.T, m.genes, m.from]); if (++got === n) next() }) }
})
module.exports = { Quick, quick }
if (isMainThread && require.main === module) (async () => {
  const [, , goals, secs = '60', n = '4', blind, seed = '1'] = process.argv, h = x => (x / 3600).toFixed(1), rel = []
  for (const g of goals.split(',')) { const r = await quick(g, +secs, +n, { seed: +seed, blind: blind === 'blind' }), ref = load(g); if (!r) { console.log(g, 'no plan'); continue } if (ref) rel.push(r.T / ref.seconds - 1); console.log(g.padEnd(11), 'start', h(r.first), 'plan', h(r.T), 'h in', r.secs.toFixed(0), 's', ref ? `reference ${h(ref.seconds)} h, ${(100 * (r.T / ref.seconds - 1)).toFixed(1)} % longer` : '', '|', r.from) }
  if (rel.length > 1) console.log(`within 5 %: ${rel.filter(x => x <= 0.05).length} of ${rel.length}, mean ${(100 * rel.reduce((s, x) => s + x, 0) / rel.length).toFixed(1)} %`)
})()
