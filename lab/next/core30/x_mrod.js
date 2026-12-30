'use strict'
/* a rod before the long fishing step, paid by a step for GP right before it: what does the plan make of it? TOOL=Mithril_Fishing_Rod ACT=Raw_Poison_Fish GPA=MAN */
module.exports = ({ P, p, T, out, nm, H }) => {
  const B = T.boosts, g = B.findIndex(b => b.key.endsWith(':' + (process.env.TOOL || 'Mithril_Fishing_Rod'))), k = p.genes.findIndex(x => x.k === 'buy' && x.g === g), i = p.genes.findIndex((x, n) => n < k && x.k === 'do' && x.a.endsWith(process.env.ACT || 'Raw_Poison_Fish')), S = p.snap; out('buy at', k, (S[k][0] / H).toFixed(2), 'h; step', i, (S[i][0] / H).toFixed(2), 'h', p.genes[i].a, 'funds there', Math.round(P.funds(S[i][1])), 'cost', B[g].gp)
  const show = q => q.genes.slice(Math.max(0, i - 3), k + 4).map((x, n) => { const j = Math.max(0, i - 3) + n; return `${j} ${(q.snap[j][0] / H).toFixed(2)}h ${((q.snap[j + 1][0] - q.snap[j][0]) / 60).toFixed(1)}m ${x.k === 'do' ? nm(x.a) + ' ' + JSON.stringify(x.u.slice(0, 3)) : x.k === 'buy' ? 'BUY ' + nm(B[x.g].key) : x.k + ' ' + (x.n || '')} gp ${Math.round(q.snap[j + 1][1].gp)}` })
  show(p).forEach(l => out('  ', l)); const cost = B[g].gp, less = l => { for (let j = i; j < k; j++) if (l[j].k === 'do' && l[j].u[0] === 'gp') l[j] = { ...l[j], u: ['gp', 0, Math.max(0, l[j].u[2] - cost), ...l[j].u.slice(3)] }; return l }
  const gps = p.genes.filter(x => x.k === 'do' && x.u[0] === 'gp'), man = gps.find(x => x.a.includes(process.env.GPA || 'MAN'))
  for (const [name, add] of [['purchase only', [p.genes[k]]], ['with a step for GP', [{ ...man, u: ['gp', 0, 1.0002 * cost] }, p.genes[k]]]]) for (const cut of [1, 0]) {
    const rest = p.genes.slice(); rest.splice(k, 1); const l = cut ? less(rest.slice()) : rest.slice(); l.splice(i, 0, ...add); const q = P.plan(l), t0 = Date.now(), ok = P.repair(q, 1.02 * p.T, i, 200); out(name, cut ? 'later GP steps shorter' : '', ok ? ((q.T - p.T) / 60).toFixed(1) + ' min' : 'fails ' + JSON.stringify(q.why || P.why).slice(0, 200), (Date.now() - t0) + ' ms'); if (ok && process.env.SHOWQ) show(q).forEach(l => out('     ', l))
  }
}
