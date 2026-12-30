'use strict'
module.exports = ({ P, p, T, I, out, H }) => {
  const S = p.snap, key = P.keys.find(k => k.includes(process.env.KEY || 'BOB_THE_FARMER')), k = S.findIndex(z => z[0] >= +(process.env.AT || 0.45) * p.T), st = S[k][1], a = P.tier(st, key); P.quote(st); const gear = P.gearFor(st, a, 0, ['gp', 0]), r = P.rec(st, a, 0, gear), L = []; for (let m = 0; m < r.n; m++) L.push([r.iq[m] * H, T.items[r.it[m]].split(':')[1], P.sell[r.it[m]]]); L.sort((x, y) => y[0] * y[2] - x[0] * x[2]); out((S[k][0] / H).toFixed(0), 'h Thieving', P.level(st.xp[13]), 'gear', gear.map(g => T.items[g[0]] ? T.items[g[0]].split(':')[1] : g[0]).join(',')); out(L.slice(0, 12).map(z => z[1] + ' ' + z[0].toFixed(1) + '/h x ' + z[2] + ' = ' + (z[0] * z[2] / 1000).toFixed(0) + 'k').join(' | '))
}
