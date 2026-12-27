'use strict'
/* AT=k: the estimate of extras_ for the familiars, part by part, minutes over the whole step */
module.exports = ({ P, p, T, I, out, nm, H }) => {
  P.offer(); const OPEN = Object.assign(() => true, { open: true })
  for (const k of (process.env.AT || '').split(',').map(Number)) {
    const x = p.genes[k], D = p.snap[k + 1][0] - p.snap[k][0], s = p.snap[k][1], a = P.act(x.a), lv = P.levels(s), eq = P.worn(s), ek = eq.join(','), v = P.vars[x.c || 0], own = x.u[0] === 'xp' ? x.u[1] : -1; P.look(p); P.glance(p, k); const cost = P.costs(p, k)
    const fights = c => P.fight(s, a, lv, eq, ek, OPEN, c); let now = fights(x.c || 0); const v0 = P.worth(a, now, x.u), had = P.sides(now, D, own), room = cost.room.get(P.SUM) || 0
    out('STEP', k, nm(x).slice(0, 60), (D / 60).toFixed(0) + ' min', 'worth now', v0.toFixed(4))
    const L = [[], [2], [3], [0, 2], [0, 3], [2, 3]].flatMap(f => f.length === 2 ? [{ fam: f }, { fam: f, apart: 1 }] : [{ fam: f }])
    for (const z of L) { const n = P.vary(v, z), r = fights(n), nam = (z.fam.map(f => T.cfam[f].id).join('+') || 'none') + (z.apart ? ' apart' : ''); if (typeof r === 'string') { out('   ', nam, r); continue } const y = P.worth(a, r, x.u), D1 = D * v0 / y; let c = '', sum = 0; for (const q of r.neg) if (q !== r.fd) { const m = -r.iq[q] * P.price_(p, cost, r.it[q], -r.iq[q] * D1) * D1 / 60; sum += m; if (Math.abs(m) > 1) c += ' ' + T.items[r.it[q]].split(':')[1] + ' ' + m.toFixed(0) } const g = P.gainBy(cost, cost.xp, P.sides(r, D1, own), had) / 60, ul = P.ulock(s, [...P.vars[n].reqs, ...z.fam.flatMap(f => [[0, P.SUM, P.X(T.cfam[f].level) - room], [3, T.cfam[f].mark, 1]])]) / 60
      out('   ', nam.padEnd(26), 'time', (D1 / 60).toFixed(0), 'food', ((r.need || 0) * P.cf * D1 / 60).toFixed(0), 'prayer', (r.pp * P.cb * D1 / 60).toFixed(0), 'gp', (r.gp * cost.gp * D1 / 60).toFixed(0), 'items', sum.toFixed(0), '(' + c.trim() + ')', 'gain of XP', g.toFixed(0), 'unlock', ul > 1e9 ? 'inf' : ul.toFixed(0), '= ', ((D1 * (1 + (r.need || 0) * P.cf + r.pp * P.cb - r.gp * cost.gp)) / 60 + sum - g + ul).toFixed(0)) }
  }
}
