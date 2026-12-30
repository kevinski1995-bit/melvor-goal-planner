'use strict'
module.exports = ({ P, p, T, out, H }) => {
  const k = p.genes.findIndex((x, k) => x.k === 'do' && /Raw_Shark/.test(x.a) && p.snap[k + 1][0] - p.snap[k][0] > 3600), A = p.snap[k][1], B = p.snap[k + 1][1]; out(k, JSON.stringify(p.genes[k])); const nm = x => x.k === 'do' ? x.a + ' ' + JSON.stringify(x.u) : x.k + ' ' + (T.items[x.i] || '') + ' ' + JSON.stringify(x).slice(0, 90)
  for (const [u, lim] of [[['xp', 12, B.xp[12]], 5], [['xp', 12, B.xp[12]], 60], [['xp', 12, B.xp[12]], 600], [['xp', 12, B.xp[12] - 200], 600], [['xp', 12, B.xp[12] + 5], 600]]) { const q = P.clone(p); q.genes[k] = { ...p.genes[k], u }; const ok = P.repair(q, p.T + lim, k, 12); out(JSON.stringify(u), 'limit', lim, ok, (q.T - p.T).toFixed(1), 'step', (q.snap[k + 1][0] - q.snap[k][0]).toFixed(1), 'was', (p.snap[k + 1][0] - p.snap[k][0]).toFixed(1), ok ? '' : JSON.stringify(q.why).slice(0, 200)); const S = new Set(p.genes); if (ok) q.genes.forEach((x, j) => { if (!S.has(x)) out('    new', j, nm(x).slice(0, 160)) }) }
  out(nm(p.genes[188]), nm(p.genes[189]), nm(p.genes[190] || {}))
}
