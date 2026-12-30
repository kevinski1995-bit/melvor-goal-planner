'use strict'
/* AT=k,k: price_ of every tablet as the estimates see it against what it costs with ingredients that have to be made (unit) and what is left over at the end */
module.exports = ({ P, p, T, I, out, nm, H }) => {
  P.offer(); const N = p.genes.length, e = p.snap[N][1]
  for (const k of (process.env.AT || '').split(',').map(Number)) { const s = p.snap[k][1]; P.look(p); P.glance(p, k); const cost = P.costs(p, k), L = P.levels(s), lv = P.level(s.xp[P.SUM]); out('STEP', k, nm(p.genes[k]).slice(0, 50), 'Summoning', lv, 'worth of a XP 1/' + (3.6 / (cost.xp.get(P.SUM) || 1e-9)).toFixed(0) + 'k/h')
    for (const a of T.acts) { if (a.skill !== P.SUM || !a.out.length || a.level > lv || a.key.includes('#')) continue; const i = a.out[0][0], alts = T.acts.filter(b => b.skill === P.SUM && b.out.length && b.out[0][0] === i); let b0 = null; for (const b of alts) { const q = b.inp.filter(([j]) => !/Summoning_Shard/.test(T.items[j])).map(([j, c]) => [c / b.out[0][1] * P.unit(j), T.items[j].split(':')[1], c / b.out[0][1] * (2 * P.sell[j] * cost.gp), (e.items[j] / (c / b.out[0][1]))]); const w = q.reduce((t, z) => t + z[0], 0); if (!b0 || w < b0[0]) b0 = [w, q.map(z => z[1]).join(), q.reduce((t, z) => t + z[2], 0), Math.min(...q.map(z => z[3]))] }
      out('  ', T.items[i].split(':')[1].replace('Summoning_Familiar_', '').padEnd(16), 'price_', P.price_(p, cost, i, 1000).toFixed(3).padStart(8), 'unit', (P.unit(i) < 1e9 ? P.unit(i).toFixed(3) : 'inf').padStart(9), 'costof', (c => c < 1e9 ? c.toFixed(3) : 'inf')(P.costof(p, i)), ' cheapest thing', b0 ? b0[1] + ' ' + (b0[0] < 1e9 ? b0[0].toFixed(3) : 'inf') + ' s, by 2x sale ' + b0[2].toFixed(3) + ' s, left at the end for ' + b0[3].toFixed(0) + ' tablets' : '-') }
  }
}
