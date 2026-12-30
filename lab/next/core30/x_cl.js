'use strict'
/* plan p cleaned (glove packs bought by the way) and mended */
module.exports = ({ P, p, T, out, H }) => {
  const c = q => { const M = {}; for (const x of q.genes) M[x.k] = (M[x.k] || 0) + 1; return JSON.stringify(M) }; out('before', (p.T / H).toFixed(2), p.genes.length, c(p)); for (let n = 0; n < 4; n++) { const t = Date.now(), l = P.clean(p), q = P.plan(l), ok = P.repair(q, 1.1 * p.T, 0, 300); out('clean', l.length, 'ok', ok, ok ? (q.T / H).toFixed(2) : JSON.stringify(q.why).slice(0, 200), q.genes.length, c(q), Date.now() - t + ' ms'); if (!ok || l.length >= p.genes.length) break; p = q }
}
