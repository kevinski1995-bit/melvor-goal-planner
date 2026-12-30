'use strict'
/* quickpay on plan p with the reasons */
module.exports = ({ P, p, T, out, H }) => {
  const sh = i => T.items[i].split(':').pop(), nm = x => x.k === 'do' ? x.a.split(':').pop() + '>' + JSON.stringify(x.u) : x.k + (x.n || (x.g !== undefined ? T.boosts[x.g].key : '')); P.under = true
  for (const [k, x] of p.genes.entries()) { if (k > +(process.env.N || 30)) break; if (x.k !== 'do' || x.u[0] !== 'gp') continue; const [t, st] = p.snap[k], d = p.snap[k + 1][0] - t; if (d < 300) continue
    const l = P.during(st, () => P.src(st, 'gp', 0).filter(z => z[1] > 0 && z[2].every(q => P.has(st, q))).sort((a, b) => a[1] - b[1]).slice(0, 60).map(z => [P.do(z, x.u), z])), seen = new Set(); out('step', k, 'at', (t / H).toFixed(2), nm(x), (d / 60).toFixed(0), 'min; next:', p.genes.slice(k + 1, k + 6).map(nm).join(' | '))
    for (const [y, z] of l) { if (seen.has(y.a)) continue; seen.add(y.a); if (seen.size > 5) break; const q = P.clone(p); q.genes = p.genes.map(g => g === x ? y : g); const t0 = Date.now(), ok = P.repair(q, p.T + 60 + 3600 * (+process.env.MORE || 0), k, 40), w = q.why || P.why; const i = q.genes.indexOf(y); out('   ', y.a.split(':').pop(), y.c || '', (3.6 / z[1]).toFixed(0) + 'k/h', ok ? 'plan ' + ((q.T - p.T) / 60).toFixed(1) + ' min, step ' + ((q.snap[i + 1][0] - t) / 60).toFixed(0) + ' min' : 'fails: ' + (w ? w.kind + ' at ' + w.k + ' ' + (w.what !== undefined ? sh(w.what) || w.what : '') + ' ' + (w.amt || 0) + ' next ' + (q.genes[w.k] ? nm(q.genes[w.k]) : '') : '?'), Date.now() - t0, 'ms') } }
  out('quickpay', JSON.stringify((() => { const q = P.quickpay(p, 3); return { ...P.paying_, T: q.T } })()))
}
