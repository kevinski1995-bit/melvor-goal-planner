'use strict'
/* a long plan made better: HARN seconds of harness, then GRIND seconds of grind, the way it goes; OUT file for the plan */
module.exports = ({ P, p, T, out, nm, H, I, f, d }) => { const C = I.C();
  if (process.env.SEED) P.rng = new P.rng.constructor(+process.env.SEED); P.estimate(p.snap[0][1]); const t0 = Date.now(), el = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s', save = q => { if (process.env.OUT) require('fs').writeFileSync(process.env.OUT, JSON.stringify({ ...d, seconds: q.T, genes: q.genes.map(x => C.to(x)) })) }; let q = p
  if (P.serves) { q = P.serves(q); out('aims', (q.T / H).toFixed(2), 'blocks', q.genes.length, el()) }
  for (let left = +(process.env.HARN || 100); left > 1; left -= 50) { const was = q.T; q = P.harness(q, Date.now() + 1000 * Math.min(50, left)); const s = q.genes.reduce((t, x, k) => x.k === 'do' && x.u[0] === 'xp' && x.u[1] === P.SUM ? t + q.snap[k + 1][0] - q.snap[k][0] : t, 0); out('harness', (q.T / H).toFixed(2), 'steps for Summoning alone', (s / H).toFixed(1), 'h', el()); save(q); if (was - q.T < 1) break }
  for (let left = +(process.env.GRIND || 0), n = 0; left > 1; left -= 50) { const r = P.grind(q, Math.min(50, left)); q = r.p || r; out('grind', (q.T / H).toFixed(2), el()); save(q) }
  if (P.mill) out('jobs', Object.entries(P.mill.count).sort((a, b) => b[1][2] - a[1][2]).slice(0, 14).map(([m, c]) => m + ' ' + c.map(z => typeof z === 'number' ? z.toFixed(2) : z).join('/')).join(', '))
}
