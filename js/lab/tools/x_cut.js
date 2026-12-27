'use strict'
/* without the genes CUT=a-b,c-d (all at once), then repair: how long. GEN=1 lists the genes of the plan first */
module.exports = ({ P, p, T, out, nm, H, f }) => {
  if (process.env.GEN) p.genes.forEach((x, k) => out(k, (p.snap[k][0] / H).toFixed(2), ((p.snap[k + 1][0] - p.snap[k][0]) / 60).toFixed(1), 'gp', Math.round(P.funds(p.snap[k + 1][1])), nm(x).slice(0, 110)))
  P.estimate(p.snap[0][1]); const L = P.leash; P.leash = 0
  if (process.env.TRACE) { const fx = P.fix.bind(P); let n = 0; P.fix = (pl, z, ...r) => { const k0 = z.k, x = pl.genes[k0], len = pl.genes.length, a = fx(pl, z, ...r); if (n++ < +process.env.TRACE) out('   fix', n, z.kind, z.what !== undefined && z.kind !== 'gp' ? (T.items[z.what] || z.what) : '', z.amt !== undefined ? (+z.amt).toFixed(1) : '', 'at', k0, x ? nm(x).slice(0, 46) : '', '->', a, 'genes', len, '->', pl.genes.length, a >= 0 && pl.genes[a] ? nm(pl.genes[a]).slice(0, 60) : ''); return a } }
  for (const w of (process.env.CUT || '').split(';').filter(Boolean)) { const no = new Set(w.split(',').flatMap(z => { const [a, b] = z.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i) })), q = P.clone(p); q.genes = p.genes.filter((x, k) => !no.has(k)); const t = Date.now(); let ok = false; try { ok = P.repair(q, Infinity, Math.min(...no), 400) } catch (e) { out(String(e.stack).slice(0, 300)) } out('without', w, ok, (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2), 'h', q.genes.length, 'genes', Date.now() - t, 'ms'); if (process.env.SHOW) q.genes.forEach((x, k) => out('   ', k, (q.snap[k][0] / H).toFixed(2), ((q.snap[k + 1][0] - q.snap[k][0]) / 60).toFixed(1), 'gp', Math.round(P.funds(q.snap[k + 1][1])), nm(x).slice(0, 110))) }
  P.leash = L
}
