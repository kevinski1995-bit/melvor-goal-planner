'use strict'
module.exports = ({ P, p, T, I, out, H }) => {
  const S = p.snap, key = P.keys.find(k => k.includes('BOB_THE_FARMER')), k = S.findIndex(z => z[0] >= 0.45 * p.T), st0 = S[k][1], val = (st, a) => { const g = P.gearFor(st, a, 0, ['gp', 0]), r = P.rec(st, a, 0, g); let v = r.gp; for (let m = 0; m < r.n; m++) if (r.iq[m] > 0) v += r.iq[m] * P.sell[r.it[m]]; const bag = T.items.findIndex(x => /:Basic_Bag$/.test(x)); return [(r.gp * H / 1000).toFixed(0), (v * H / 1000).toFixed(0), (P.item(r, 752) * H).toFixed(2), 'bags', (P.item(r, bag) * H).toFixed(0)].join('/') }
  for (const l of [84, 85, 86, 87, 88, 89, 90, 92, 95, 99]) { const st = P.copy(st0); st.xp[13] = P.X(l); st.cm = undefined; st.ok = 0; P.sync(st); const a = P.tier(st, key); out(l, val(st, a), 'missing', a.reqs.filter(q => !P.has(st, q)).length, 'variant of the tier', a.idx, a.name || '') }
  const e = S[p.genes.length][1]; out('own thieving boosts', T.boosts.map((b, n) => [b, n]).filter(([b, n]) => e.own[n] && /hiev|teal/i.test(JSON.stringify(b))).map(([b, n]) => n + ':' + (b.name || b.id || '')).join(' | ').slice(0, 900))
  out('tiers', (T.tiers[key] || []).length, JSON.stringify(T.acts[T.tiers[key][0]]).slice(0, 900))
}
