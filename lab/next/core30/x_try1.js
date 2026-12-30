'use strict'
module.exports = ({ P, p, T, out, nm, H, f }) => {
  P.estimate(p.snap[0][1]); const L = P.leash; P.leash = 0; const g = p.genes, n = g.length - 1, z = g[n]; out('item 722', T.items[722], '98', T.items[98], 'last', JSON.stringify(z).slice(0, 200), 'goal', JSON.stringify(P.goal).slice(0, 300))
  const tryit = (name, l, from) => { const q = P.clone(p); q.genes = l; const t = Date.now(); P.due = Date.now() + 2500; const ok = P.repair(q, Infinity, from, 200); P.due = undefined; process.stdout.write(""); out(name, ok, ok ? (q.T / H).toFixed(2) : (q.why && q.why.kind), q.genes.length, 'genes', Date.now() - t, 'ms'); return ok ? q : null }
  const { e, ...hard } = z
  tryit('last have, easy', [...g.slice(0, 22), { ...z, u: ['have', 98, 200] }], 22)
  tryit('last have, not easy', [...g.slice(0, 22), { ...hard, u: ['have', 98, 200] }], 22)
  tryit('last goal, not easy', [...g.slice(0, 22), { ...hard, u: ['goal'] }], 22)
  tryit('last gp, not easy', [...g.slice(0, 22), { ...hard }], 22)
  tryit('all, last have not easy', [...g.slice(0, n), { ...hard, u: ['have', 98, 200] }], 22)
  const q = tryit('without 7-9.., last have', [...g.slice(0, 8), { ...hard, u: ['have', 98, 200] }], 8)
}
