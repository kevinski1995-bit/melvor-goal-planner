'use strict'
/* A good plan in short time, made of what the solved reference goals have taught (runs/ref):  node quick.js <goal>[,goal...] [seconds] [seed] [blind]
   Goals: a stored name or levels like wc99+mine99+agi80. blind = the test goals and the goal itself are not used, as if they had never been solved; the result is compared with the stored reference time.
   1. Starts: every way to put the goal together from solved ones (parts one after the other in the best order), and larger solved goals with what is not needed taken out.
   2. The best starts are improved, half of the time together, then the best one alone. */
const { SKIP, Solver, load, stored, covers, skillsOf, aimed, T } = require('./solve.js'), RG = require('./refgoals.js')
class Quick extends Solver {
  starts(secs) {
    const t0 = Date.now(), left = () => secs - (Date.now() - t0) / 1000, L = [], put = (p, from) => { if (p && !L.some(z => Math.abs(z[0].T - p.T) < 1)) L.push([p, from]) }, n = this.S.size
    if (load(this.g) && !SKIP.has(this.g)) put(this.play(this.read(this.g), 300), 'stored'); const big = stored().filter(g => g !== this.g && covers(g, this.g)).sort((a, b) => skillsOf(a).size - skillsOf(b).size).slice(0, 2)
    for (const g of big) { if (skillsOf(g).size > 2 * n + 1) break; const p = this.over(g, secs * 0.2); put(p, 'from ' + g) }
    const seen = new Set(); for (let k = 0; k < 60 && left() > 0 && n > 1; k++) { const l = this.split(); if (!l) break; const key = l.slice().sort().join(); if (seen.has(key)) continue; seen.add(key); const p = this.join(l, Math.max(0.5, secs * 0.15)); put(p, this.from) }
    if (!L.length) put(this.P.race(Math.max(3, left()), 1500, 8), 'search'); return L.sort((a, b) => a[0].T - b[0].T)
  }
  quick(secs) {
    const t0 = Date.now(), left = () => secs - (Date.now() - t0) / 1000, L = this.starts(secs * 0.3), first = L[0]?.[0].T; if (!L.length) return null; const m = Math.min(L.length, 3), each = left() / 2 / m, M = L.slice(0, m).map(([p, f]) => [this.better(p, each), f]).sort((a, b) => a[0].T - b[0].T)
    let [p, from] = M[0]; p = this.better(p, left()); const q = this.play(p.genes, 60); return q && { p: q, first, from, starts: L.length, secs: (Date.now() - t0) / 1000 }
  }
  better(p, secs) { return secs < 0.5 ? p : this.improve(p, secs, 0.004) }
}
module.exports = { Quick }
if (require.main === module) {
  const [, , goals, secs = '60', seed = '1', blind] = process.argv, h = x => (x / 3600).toFixed(1); SKIP.old = true
  for (const g of goals.split(',')) {
    SKIP.clear(); if (blind) { for (const t of Object.keys(RG.TEST)) SKIP.add(t); SKIP.add(g) } const r = new Quick(g, +seed).quick(+secs), ref = load(g); if (!r) { console.log(g, 'no plan'); continue }
    console.log(g.padEnd(11), 'start', h(r.first), 'plan', h(r.p.T), 'h in', r.secs.toFixed(0), 's', ref ? `reference ${h(ref.seconds)} h, ${(100 * (r.p.T / ref.seconds - 1)).toFixed(1)} % longer` : '', `| ${r.starts} starts, best ${r.from}`)
  }
}
