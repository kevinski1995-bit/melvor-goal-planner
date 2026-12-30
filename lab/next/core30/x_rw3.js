'use strict'
/* as x_rw2.js for one place (AT=): the hours of every action before and after, and the steps that were put in */
module.exports = ({ P, p, T, out, H }) => {
  const nm = s => String(s).replace(/melvor[A-Za-z]*:/g, ''), it = T.items.findIndex(x => x.endsWith(':' + (process.env.I || 'Ring_Of_Wealth'))), G = p.genes, k0 = G.findIndex((x, k) => p.snap[k][1].items[it] < 0.999 && p.snap[k + 1][1].items[it] >= 0.999), k = +process.env.AT, q = P.clone(p); const a = P.act('melvorF:COURT_JESTER'); out('needs', JSON.stringify(a.reqs), 'level here', P.level(p.snap[k][1].xp[13]), 'at the old place', P.level(p.snap[k0][1].xp[13]))
  q.genes = G.filter((z, j) => j !== k0); q.genes.splice(k, 0, { ...G[k0] }); const ok = P.repair(q, 1.1 * p.T, Math.min(k, k0), 60); if (!ok) return out('no', q.why && q.why.kind); out('T', (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2))
  const old = new Set(G), sum = p => { const m = new Map(); p.genes.forEach((x, j) => { if (x.k !== 'do') return; const c = P.act(x.a).combos, n = nm(x.a) + ' ' + (c ? (c[x.c || 0].tabs || []).map(z => T.items[z[0]].replace(/.*Familiar_/, '')).join('+') : ''); m.set(n, (m.get(n) || 0) + (p.snap[j + 1][0] - p.snap[j][0]) / H) }); return m }, A = sum(p), B = sum(q)
  out([...new Set([...A.keys(), ...B.keys()])].map(n => [n, (B.get(n) || 0) - (A.get(n) || 0)]).filter(z => Math.abs(z[1]) > 0.3).sort((a, b) => b[1] - a[1]).map(z => z[0] + ' ' + (z[1] > 0 ? '+' : '') + z[1].toFixed(1)).join(' | '))
  q.genes.forEach((x, j) => { const d = (q.snap[j + 1][0] - q.snap[j][0]) / H; if (!old.has(x) && d > 0.05) out('  new', j, (q.snap[j][0] / H).toFixed(1), d.toFixed(2) + ' h', x.k, nm(x.a), x.c, JSON.stringify(x.u)) })
}
