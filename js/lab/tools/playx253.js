/* playx253.js: restyle on a stored plan with every try shown: which fight, from which style to which, how long the plan is then. SECS=8 */
const fs = require('fs')
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, +(E.SEED || 1), I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan?.loot === null ? Infinity : d.plan?.loot || 1800; P.t0 = d.plan?.begun || 0; P.reserve = +(E.RES || 1); P.estimate(); P.until = Infinity
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); const p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out('M does not play'); P.temp = 4
  out('M', (p.T / H).toFixed(2), 'h', p.genes.length, 'stylish', P.stylish(p)); const far = E.FAR ? +E.FAR : 0; const sh = s => String(s).replace(/melvor\w+:/g, ''), stat = { from: p.T, tried: 0, ok: 0, far, log: (T, z, q, p0, m) => out('M  ', z.k, sh(z.y), '<-', sh(p0.genes[z.k].a), JSON.stringify(p0.genes[z.k].u.slice(0, 3)).replace(/melvor\w+:/g, ''), ((p0.snap[z.k + 1][0] - p0.snap[z.k][0]) / H).toFixed(1) + ' h', 'with', m === null ? 'nothing' : sh(m), '->', T ? (T / H).toFixed(2) : 'no ' + (q.why ? q.why.kind + ' ' + q.why.what : 'longer'), 'from', (p0.T / H).toFixed(2)) }
  const t = Date.now(), q = P.restyle(p, +(E.SECS || 8), stat); out('M restyle', stat.tried, stat.ok, (q.T / H).toFixed(2), (Date.now() - t) + ' ms'); if (E.SAVE) fs.writeFileSync(E.SAVE, JSON.stringify({ state: d.state, goals: d.goals, plan: { genes: q.genes.map(x => WC.to(x)), seconds: q.T, loot: P.loot, begun: P.t0 } }))
}
