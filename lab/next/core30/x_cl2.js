'use strict'
module.exports = ({ P, p, T, out, H }) => {
  const l = P.clean(p), q = P.plan(l); const ins0 = P.packs_.bind(P); P.packs_ = (pl, k, i) => { const n = ins0(pl, k, i), x = pl.genes[k], st = pl.snap[pl.snap.length - 1][1]; if (n > 0) out('packs', n, 'for', k, x.a, JSON.stringify(x.u), 'e', x.e, 'gp', (pl.snap[k] || pl.snap[pl.snap.length - 1])[1].gp.toFixed(0), 'at', pl.why && pl.why.at ? [pl.why.at.gp.toFixed(0), pl.why.sec && pl.why.sec.toFixed(0)] : ''); return n }
  const ok = P.repair(q, 1.1 * p.T, 0, 300); out(ok, q.T / H)
  const run = []; q.genes.forEach((x, k) => { if (x.k === 'glove') { if (run.length && run[run.length - 1][1] === k - 1) run[run.length - 1][1] = k; else run.push([k, k]) } }); for (const [a, b] of run.slice(0, 12)) { const y = q.genes[b + 1]; out(a, b - a + 1, T.items[q.genes[a].i], 'before', y.a, y.c, JSON.stringify(y.u), 'gp', q.snap[a][1].gp.toFixed(0), 'dur', ((q.snap[b + 2][0] - q.snap[b + 1][0]) / H).toFixed(2)) }
}
