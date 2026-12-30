'use strict'
/* what P.earners costs: time of a full reckoning at the snapshots of p, and number of keys */
module.exports = ({ P, p, T, out, H }) => {
  P.src(p.snap[0][1], 'gp'); let t = 0, n = 0, top = 0; const old = new Map(); for (let k = 0; k < p.snap.length; k += Math.max(1, Math.floor(p.snap.length / 60))) { const st = p.snap[k][1]; P.earn_ = new Map(); const t0 = performance.now(); P.earners(st); const d = performance.now() - t0; t += d; n++; top = Math.max(top, d) } out(n, 'states, a full list takes', (t / n).toFixed(2), 'ms on average, at most', top.toFixed(1), 'ms')
  P.earn_ = new Map(); t = performance.now(); for (const [, st] of p.snap) P.earners(st); out('all', p.snap.length, 'snapshots with the cache', (performance.now() - t).toFixed(0), 'ms, lists', P.earn_.size)
  const G = new Set(); for (const a of T.acts) if (a.kind !== 'combat') for (const g of a.gear || []) G.add(g[0]); out('pieces of gear for skills', G.size)
}
