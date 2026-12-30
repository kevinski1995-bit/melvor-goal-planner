'use strict'
/* levels of some skills and rates of Bob along a plan */
module.exports = ({ P, p, T, I, out, H }) => {
  const N = p.genes.length, S = p.snap, key = P.keys.find(k => k.includes('BOB_THE_FARMER')); for (const f of (process.env.AT || '0.08,0.15,0.2,0.25,0.3,0.4,0.6,0.8,0.97').split(',').map(Number)) { const k = S.findIndex(z => z[0] >= f * p.T), st = S[k][1], a = P.tier(st, key); P.quote(st); const c = 0, gear = P.gearFor(st, a, c, ['gp', 0]), r = P.rec(st, a, c, gear), seed = P.item(r, 752); let v = r.gp; for (let m = 0; m < r.n; m++) if (r.iq[m] > 0) v += r.iq[m] * P.sell[r.it[m]]; out((S[k][0] / H).toFixed(0).padStart(4), 'h Thieving', P.level(st.xp[13]), 'Bob mastery', a.m >= 0 ? P.level(st.mxp[a.m]) : '-', 'Summoning', P.level(st.xp[12]), 'GP/h', (r.gp * H / 1000).toFixed(0) + 'k cash', (v * H / 1000).toFixed(0) + 'k all', 'seeds/h', (seed * H).toFixed(2), 'XP/h', (r.xp * H / 1000).toFixed(0) + 'k', JSON.stringify(gear).slice(0, 60)) }
}
