'use strict'
/* fights as a way to GP at the start of plan p: rate the planner ranks by, coins and goods; TOP= */
module.exports = ({ P, p, T, out, H }) => {
  const st = p.snap[0][1], sh = i => T.items[i].split(':').pop(), pr = P.prices(st), l = (P.src(st, 'gp', 0) || []).filter(z => z[0].kind === 'combat').map(s => ({ s, ok: !(s[2] || []).some(r => !P.has(st, r)) })).sort((a, b) => a.s[1] - b.s[1]); let n = 0; const seen = new Set()
  for (const { s, ok } of l) { const a = s[0], k = a.key + s[3]; if (seen.has(k)) continue; seen.add(k); if (n++ >= +(process.env.TOP || 20)) break
    const r = P.fight(st, a, undefined, undefined, undefined, null, s[3] || 0); if (!r || typeof r === 'string') { out((3.6 / s[1]).toFixed(0) + 'k/h', a.key, ok ? '' : 'LOCKED', 'fight:', String(r)); continue }
    const it = []; let sales = 0; for (let z = 0; z < r.n; z++) if (r.iq[z] > 0) { const v = r.iq[z] * 3600 * pr[r.it[z]]; sales += v; it.push([r.it[z], r.iq[z] * 3600, v]) }
    out((3.6 / s[1]).toFixed(0).padStart(5) + 'k/h', ok ? '' : 'LOCKED', a.key.replace(/melvor\w:/g, '').slice(0, 34).padEnd(34), 'coins', (r.gp * 3.6).toFixed(0) + 'k goods', (sales / 1000).toFixed(0) + 'k |', it.sort((x, y) => y[2] - x[2]).slice(0, 5).map(([i, q, v]) => sh(i) + ' ' + (q >= 10 ? q.toFixed(0) : q.toPrecision(2)) + 'x' + pr[i]).join(', '), '| food', (r.need * 3600 || 0).toFixed(0)) }
}
