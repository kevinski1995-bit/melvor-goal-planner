/* the plan with its making steps ended by pieces (pieced), saved to OUT= */
const fs = require('fs')
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; P.t0 = 0
  const p = P.plan(d.plan.genes.map(x => WC.from(x))); if (!P.repair(p, Infinity, 0, 0)) return out('PIECED does not play'); const t0 = Date.now(), q = P.pieced(p), ms = Date.now() - t0; let n = 0, m = 0; const L = []; q.genes.forEach((x, k) => { const y = p.genes[k]; if (y && x.u && y.u && x.u[0] !== y.u[0]) { n++; if (L.length < (+process.env.LL || 4)) L.push(k + ' ' + x.a.split(':')[1] + ' ' + JSON.stringify(y.u) + ' -> ' + Math.round(x.u[2]) + ' ' + T.items[x.u[1]].split(':')[1]) } })
  const Q = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); Q.occ = P.occ; Q.loot = P.loot; Q.t0 = 0; const z = Q.plan(q.genes.map(x => WC.from(WC.to(x)))), ok = Q.repair(z, Infinity, 0, 0); out('PIECED', p.genes.length, 'steps,', n, 'changed,', ms, 'ms,', (p.T / H).toFixed(3), '->', (q.T / H).toFixed(3), 'again', ok, (z.T / H).toFixed(3), L.join('; '))
  if (ok) fs.writeFileSync(process.env.OUT, JSON.stringify({ ...d, plan: { ...d.plan, genes: q.genes.map(x => WC.to(x)), seconds: q.T } }))
}
