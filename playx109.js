/* how often a stored plan jumps between the goals (P.lineage of the build it runs with): all steps, and only those of at least a minute; when the goals are reached on average, and how many hours of a group are for a later goal only */
const { labels, jumps } = require('/tmp/m17/series1.js')
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals), goals = d.goals.map(g => goalOf([g])); WT.farm = d.state.farm || null; WT.found = d.state.found || null; WT.pools = d.pools; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; P.t0 = d.plan.begun || 0; P.reserve = +(process.env.RES || (d.plan.genes.length < 300 ? 1.4 : 1)); P.finals = goals
  const g0 = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g0.filter(x => x.k === 'slots')); let q = P.plan(g0); P.slims = false; if (!P.repair(q, Infinity, 0, 40)) return out('ORD does not play')
  const S = P.lineage(q), R = P.attained(q), o = R.map((t, j) => [t, j]).sort((a, b) => a[0] - b[0]).map(z => z[1]), l = labels(S, o), seen = new Set(); let n = 0, w = null, early = 0, m = Infinity; const D = k => q.snap[k + 1][0] - q.snap[k][0]
  l.forEach((x, k) => { if (D(k) < 60) return; if (x !== w) { if (seen.has(x)) n++; seen.add(x); w = x } }); for (let k = l.length - 1; k >= 0; k--) { m = Math.min(m, l[k]); if (l[k] > m) early += D(k) }
  out('ORD', (q.T / H).toFixed(2), 'h', q.genes.length, 'steps', goals.length, 'goals jumps', jumps(l), 'long', n, 'mean', (R.reduce((s, x) => s + x, 0) / R.length / H).toFixed(2), 'h early', (early / H).toFixed(2), 'h')
}
