'use strict'
/* step K= of plan p with the way to money A= instead: which later steps take longer or shorter then */
module.exports = ({ P, p, T, out, H }) => {
  const nm = x => x.k === 'do' ? x.a.split(':').slice(-1)[0] + (x.c ? '#' + x.c : '') + '>' + JSON.stringify(x.u).slice(0, 60) : x.k + (x.n || (x.g !== undefined ? T.boosts[x.g].key : x.i !== undefined ? ' ' + T.items[x.i].split(':').pop() : '')); P.under = true
  const k = +process.env.K, x = p.genes[k], [t, st] = p.snap[k], z = P.during(st, () => P.src(st, 'gp', 0)).filter(z => z[0].key.includes(process.env.A) && z[2].every(q => P.has(st, q))).sort((a, b) => a[1] - b[1])[0]; if (!z) return out('not open')
  const y = P.do(z, x.u), q = P.clone(p); q.genes = p.genes.map(g => g === x ? y : g); const ok = P.repair(q, p.T + 36000, k, 60); out(nm(x), '->', nm(y), ok ? ((q.T - p.T) / 60).toFixed(1) + ' min for the plan' : 'no'); if (!ok) return
  const D = (p, m) => { const M = new Map(); p.genes.forEach((g, i) => M.set(g, p.snap[i + 1][0] - p.snap[i][0])); return M }, a = D(p), b = D(q), L = []; for (const [g, d] of a) { const e = g === x ? b.get(y) : b.get(g); if (e === undefined) L.push([-d, 'gone ' + nm(g), d, 0]); else if (Math.abs(e - d) > 90) L.push([e - d, nm(g) + (g === x ? ' (the step)' : ''), d, e]) } for (const [g, e] of b) if (!a.has(g) && g !== y) L.push([e, 'new ' + nm(g), 0, e])
  L.sort((x, y) => Math.abs(y[0]) - Math.abs(x[0])); for (const [w, n, d, e] of L.slice(0, +(process.env.N || 22))) out((w > 0 ? '+' : '') + (w / 60).toFixed(1).padStart(7), 'min', n, (d / 60).toFixed(0) + ' -> ' + (e / 60).toFixed(0))
  const S = p.snap[p.genes.length][1], E = q.snap[q.genes.length][1]; out('at the end', T.skills.map((s, i) => [s.split(':').pop(), P.level(S.xp[i]), P.level(E.xp[i])]).filter(z => z[1] !== z[2]).map(z => z.join(' ')).join(', '), '| gp', (P.funds(S) / 1e3).toFixed(0) + 'k -> ' + (P.funds(E) / 1e3).toFixed(0) + 'k')
}
