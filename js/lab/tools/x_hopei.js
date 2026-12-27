'use strict'
/* For the long steps of a plan (MIN minutes) the best TOP other actions by the estimate (instead), each tried alone with a repaired whole plan: what was hoped for and what came out */
module.exports = ({ P, p, T, I, out, nm, H }) => {
  P.offer(); const min = +(process.env.MIN || 60), top = +(process.env.TOP || 2), t0 = Date.now(), secs = +(process.env.SECS || 60), rows = []; P.look(p)
  const O = p.genes.map((x, k) => k).filter(k => { const x = p.genes[k]; if (x.k !== 'do' || x.a === 'AGI') return false; return P.act(x.a).kind !== 'combat' && p.snap[k + 1][0] - p.snap[k][0] > 60 * min }).sort((a, b) => (p.snap[b + 1][0] - p.snap[b][0]) - (p.snap[a + 1][0] - p.snap[a][0]))
  for (const k of O) {
    if (Date.now() - t0 > 1000 * secs) break; const x = p.genes[k], D = p.snap[k + 1][0] - p.snap[k][0], l = P.instead(p, k).filter(z => z[0] > 60).sort((a, b) => b[0] - a[0]).slice(0, top)
    for (const [w, a, c, y] of l) { const c0 = Date.now(), q = P.clone(p), n = { ...x, a, c, e: undefined }; let g = [n]; if (y < 1) g = [P.bit(x, D * (1 - y)), n]; q.genes.splice(k, 1, ...g); P.bold = true; let ok; try { ok = P.repair(q, p.T + 7200, k, 60) } finally { P.bold = false } rows.push([k, w, ok ? p.T - q.T : -Infinity, Date.now() - c0, (P.act(a).combos ? P.act(a).combos[c].name : '') + (y < 1 ? ' ' + y.toFixed(2) : ''), nm(x), D, a]) }
  }
  const f = m => m > -1e9 ? (m / 60).toFixed(0) : '-'; for (const r of rows.slice(0, +(process.env.SHOW || 40))) out('  ', String(r[0]).padStart(4), 'hope', f(r[1]).padStart(5), 'real', f(r[2]).padStart(5), (r[3] / 1000).toFixed(1) + ' s', (r[6] / 60).toFixed(0) + ' min', r[5].slice(0, 44), '->', r[7].split(':')[1].slice(0, 24), r[4].slice(0, 40))
  const g = rows.filter(r => r[2] > 0); out('tries', rows.length, 'hope', f(rows.reduce((t, r) => t + r[1], 0)), 'better', g.length, 'real gains', f(g.reduce((t, r) => t + r[2], 0)), 'min, best', f(Math.max(0, ...rows.map(r => r[2]))), 'seconds', (rows.reduce((t, r) => t + r[3], 0) / 1000).toFixed(1))
}
