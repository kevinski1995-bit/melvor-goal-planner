'use strict'
/* how much air the plots have: what is asked for, when it is ripe, and what they do all the time */
module.exports = ({ P, p, T, out, H }) => { const F = P.farm; if (!F) return out('no plots'); const N = p.genes.length, E = p.snap[N][1], m = E.fm, all = F.start.f.reduce((s, x) => s + Math.max(0, E.hr - x), 0); let used = 0; for (const z of F.of.values()) for (let k = 0; k < m.n[z.j]; k++) used += z.S[k]; P.furrow(p)
  out((p.T / H).toFixed(1), 'h, plots busy', (100 * used / all).toFixed(0) + ' %', 'tilth', P.tilth); const l = []; for (let o = m.o; o; o = o[0]) l.push(o); let air = Infinity; for (const o of l) { o.air = air = Math.min(air, o[6] - o[5]) } l.reverse(); const f = x => (x / H).toFixed(0)
  for (const o of l) if (o[3] > 3) out('  ', T.items[o[1]].slice(8, -5), Math.round(o[2]), 'herbs', o[3], 'crops', f(o[4]) + '-' + f(o[5]), 'asked', f(o[6]), 'air', f(o[6] - o[5]), 'later', f(o.air)) }
