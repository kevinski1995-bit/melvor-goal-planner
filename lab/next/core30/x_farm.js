'use strict'
/* the last seeds from the Master Farmer instead of Bob: CUT = share of the seeds that Bob brings from step FROM on */
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; const i = 752, N = p.genes.length, sEnd = p.snap[N][1], src = P.src(sEnd, 'item', i).filter(z => z[1] < 1e9).sort((a, b) => a[1] - b[1]).slice(0, 8); for (const z of src) out((3600 / z[1]).toFixed(2), 'per h', z[0].key || z[0].name, z[3] || 0, z[2].filter(q => !P.has(sEnd, q)).length, 'missing')
  const mf = p.genes.find(x => x.k === 'do' && /MasterFarmer/.test(x.a)); out('there', JSON.stringify(mf).slice(0, 200))
  for (const keep of (process.env.KEEP || '80,70,60,50').split(',').map(Number)) {
    const t = Date.now(), q = P.clone(p), G = []; let k0 = -1; p.genes.forEach((x, k) => { const a = p.snap[k][1].items[i], b = p.snap[k + 1][1].items[i]; if (x.k === 'do' && /BOB/.test(x.a) && b > keep + 1e-6 && b > a + 1e-6) { if (k0 < 0) k0 = k; if (a < keep - 0.5) G.push({ ...x, u: ['have', i, keep] }) } else G.push(x) }); const { e, h, f, b, u, sd, piece, ...m } = mf; G.push({ ...m, u: ['have', i, 100] }); q.genes = G; P.bold = true; let ok; try { ok = P.repair(q, 1.5 * p.T, k0, 1500) } finally { P.bold = false }
    if (!ok) { out(keep, 'no', q.why && q.why.kind); continue } const a = q.T; let y = P.excess(q, 1.5); const b1 = y.T; y = P.vend(y, 1.5); const c = y.T; y = P.forgo(y, 2, () => {}).p; out('Bob until', keep, 'seeds:', (p.T / H).toFixed(1), '->', (a / H).toFixed(1), 'excess', (b1 / H).toFixed(1), 'vend', (c / H).toFixed(1), 'forgo', (y.T / H).toFixed(1), ((Date.now() - t) / 1000).toFixed(1) + ' s'); if (process.env.DIFF) require('/tmp/m17/hours.js')(P, p, y, out); if (process.env.SAVE2) require('/tmp/m17/save2.js')(I, y)
  }
}
