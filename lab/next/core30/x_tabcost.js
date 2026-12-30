'use strict'
/* AT=k: how a tablet of each familiar would be made at step k: every recipe with the seconds and the parts */
module.exports = ({ P, p, T, I, out, nm, H }) => {
  P.offer(); const k = +process.env.AT, s = p.snap[k][1]; P.look(p); P.glance(p, k); const cost = P.costs(p, k), only = (process.env.FAM || '3').split(',').map(Number)
  for (const n of only) { const f = T.cfam[n]; out(f.id, 'price_', P.price_(p, cost, f.i, 1000).toFixed(3), 'unit', P.unit(f.i).toFixed(3), 'now', P.now(s, f.i, 1000).toFixed(0), 'costof', P.costof(p, f.i).toFixed(3))
    for (const a of T.acts.filter(b => b.kind === 'artisan' && b.out && b.out[0] && b.out[0][0] === f.i)) { const q = P.tier(s, a.key); if (!q) continue; out('   ', q.key, (q.ms / 1000).toFixed(1) + ' s for', q.out[0][1], 'reqs', JSON.stringify(q.reqs).slice(0, 80), q.inp.map(([i, c]) => T.items[i].split(':')[1] + ' ' + c + ' (have ' + Math.floor(s.items[i]) + ', unit ' + P.unit(i).toFixed(2) + ' s, shop ' + (P.shop.has(i) ? JSON.stringify(P.shop.get(i)[4]).slice(0, 40) : '-') + ')').join(' + ').slice(0, 330)) }
  }
}
