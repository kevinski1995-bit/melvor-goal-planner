'use strict'
/* the price of an experience point of every skill as the estimates see it (costs), against what the step that sets it took with its materials (outlay) and GP */
module.exports = ({ P, p, T, I, out, nm, H }) => {
  P.offer(); P.look(p); const k = 0; P.glance(p, k); const N = p.genes.length
  for (const at of (process.env.AT || '0').split(',').map(Number)) { P.glance(p, at); const c = P.costs(p, at); out('AT', at, 'GP worth', (3600 / c.gp / 1e6).toFixed(2) + 'M/h', 'full', (3600 / c.full / 1e6).toFixed(2) + 'M/h')
    for (const [s, [d, n]] of P.pr_.l) { const y = p.snap[n + 1][1].xp[s] - p.snap[n][1].xp[s], g = Math.max(0, P.funds(p.snap[n][1]) - P.funds(p.snap[n + 1][1])), o = P.outlay(p, n), v = c.xp.get(s); if (y > 0) out('  ', T.skills[s].split(':')[1].padEnd(12), 'step', n, nm(p.genes[n]).slice(0, 40).padEnd(40), (d / 60).toFixed(0) + ' min', 'estimate', (3.6 / v).toFixed(0) + 'k/h', 'bare', (y / d * 3.6).toFixed(0) + 'k/h', 'with materials', (y / o * 3.6).toFixed(0) + 'k/h', 'and GP', (y / (o + g * c.full) * 3.6).toFixed(0) + 'k/h') } }
}
