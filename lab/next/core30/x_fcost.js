'use strict'
/* AT=k: what the familiars cost and bring in the fight of step k, part by part, in minutes over the whole step */
module.exports = ({ P, p, T, I, out, nm, H }) => {
  P.offer(); const { SUMXP } = require('/tmp/m17/js57t/core.js')
  for (const k of (process.env.AT || '').split(',').map(Number)) {
    const x = p.genes[k], D = p.snap[k + 1][0] - p.snap[k][0], s = p.snap[k][1], a = P.act(x.a), lv = P.levels(s), eq = P.worn(s), ek = eq.join(','), v = P.vars[x.c || 0], own = x.u[0] === 'xp' ? x.u[1] : -1; P.look(p); P.glance(p, k); const cost = P.costs(p, k), now = P.fight(s, a, lv, eq, ek, 1, x.c || 0)
    out('STEP', k, nm(x).slice(0, 60), (D / 60).toFixed(0) + ' min', 'GP worth', (3600 / (cost.gp || 1e-9) / 1e6).toFixed(2) + 'M/h', 'full', (3600 / (cost.full || 1e-9) / 1e6).toFixed(2) + 'M/h', 'over', (cost.over / 1e6).toFixed(1) + 'M', 'Summ XP', (3600 / (cost.xp.get(P.SUM) || 1e-9) / 1000).toFixed(0) + 'k/h')
    T.cfam.forEach((f, n) => out('   tablet', f.id, 'marks', +(s.marks[f.mark] || 0).toFixed(1), 'price_', (P.price_(p, cost, f.i, 1000)).toFixed(3) + ' s', 'unit', P.unit(f.i).toFixed(3) + ' s', 'XP per charge', SUMXP(f.level).toFixed(2), '=> k XP/h of price', (SUMXP(f.level) / P.price_(p, cost, f.i, 1000) * 3.6).toFixed(0), 'made by', (l => l ? l[0].key + ' ' + l[1].toFixed(3) : '-')((P.choose(s, P.src(s, 'item', f.i), 1000) || null))))
  }
}
