'use strict'
module.exports = ({ P, p, T, out, H }) => {
  const k = +process.env.K, x = p.genes[k], [t, A] = p.snap[k], [e, B] = p.snap[k + 1], a = P.tier(A, x.a), c = a.combos[x.c || 0], sh = i => String(T.items[i] || i).split(':').pop()
  out('gene', JSON.stringify(x).slice(0, 200)); out('variant', x.c, JSON.stringify(c).slice(0, 500)); for (const [i] of c.tabs || []) out('tablet', sh(i), 'before', A.items[i], 'after', B.items[i]); for (const i of c.use || []) out('use', sh(i), 'before', A.items[i], 'after', B.items[i])
  out('uses', JSON.stringify(p.uses && p.uses[k] ? [...(p.uses[k].entries ? p.uses[k].entries() : Object.entries(p.uses[k]))].map(z => [sh(z[0]), z[1]]).slice(0, 12) : null)); out('log', JSON.stringify(p.logs && p.logs[k] || p.log && p.log[k] || null).slice(0, 700)); out('Summoning', A.xp[12], B.xp[12], 'wasteful', P.wasteful(A, a, x.c || 0, x.u), 'earns', P.earns(x.u))
  const net = P.earners ? P.earners(A).slice(0, 6).map(z => [z[0].key.split(':').pop(), z[3] || 0, (3.6 / z[1]).toFixed(0) + 'k/h']) : 0; out('earners', JSON.stringify(net).slice(0, 400))
}
