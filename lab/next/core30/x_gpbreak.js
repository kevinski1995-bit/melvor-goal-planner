'use strict'
/* every way to GP at the start of plan p (kko's state): coins and sales apart, what the sales are made of, how rare they are; TOP= ONLY=<name part> */
module.exports = ({ P, p, T, out, H }) => {
  const st = p.snap[0][1], sh = i => T.items[i].split(':').pop(), nm = c => c ? P.combo(c).map(i => sh(i)).join('+') : '-', pr = P.prices(st)
  const l = (P.src(st, 'gp', 0) || []).map(s => ({ s, ok: !(s[2] || []).some(r => !P.has(st, r)) })).filter(z => z.ok).sort((a, b) => a.s[1] - b.s[1]), seen = new Set(); let n = 0
  out('rate = what the search ranks by | coins = GP that fall as coins | sales = goods at their shop price, all of them | of these rare = less than one piece per hour | kept = goods that the rules do not let it sell')
  for (const { s } of l) {
    const a = s[0], k = a.key + '|' + (s[3] || 0); if (seen.has(k) || process.env.ONLY && !new RegExp(process.env.ONLY, 'i').test(k)) continue; seen.add(k); if (n++ >= +(process.env.TOP || 24)) break
    const gear = P.gearFor(st, a, s[3] || 0, ['gp', 0, 1]), r = P.rec(st, a, s[3] || 0, gear); if (!r) { out(a.key, 'no rate'); continue }
    const it = []; for (let z = 0; z < r.n; z++) if (r.iq[z]) it.push([r.it[z], r.iq[z] * 3600, r.iq[z] * 3600 * pr[r.it[z]]]); let sales = 0, rare = 0, cost = 0, kept = 0; for (const [i, q, v] of it) if (q > 0) { sales += v; if (q < 1) rare += v; if (P.enough[i] === 0 || P.keep[i] > 0) kept += v } else cost += v
    out((3600 / s[1] / 1000).toFixed(0).padStart(5) + 'k/h', a.key.replace(/melvor\w:/g, '').padEnd(26).slice(0, 26), 'c' + (s[3] || 0), (a.combos && a.combos[s[3] || 0] || {}).name || '-', '| coins', (r.gp * 3.6).toFixed(0) + 'k sales', (sales / 1000).toFixed(0) + 'k rare', (rare / 1000).toFixed(0) + 'k', 'used', (cost / 1000).toFixed(0) + 'k', 'food', (r.need * 3600 || 0).toFixed(0), 'HP/h |', it.filter(z => z[1] > 0).sort((x, y) => y[2] - x[2]).slice(0, 7).map(([i, q, v]) => sh(i) + ' ' + (q >= 10 ? q.toFixed(0) : q.toPrecision(2)) + 'x' + pr[i] + '=' + (v / 1000).toFixed(1) + 'k').join(', '), '| gear', gear.map(g => sh(g[0])).join('+')) }
}
