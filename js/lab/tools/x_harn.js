'use strict'
/* harness on plan p for S= seconds, call after call: how long the plan gets */
module.exports = ({ P, p, T, out, H }) => {
  P.under = true; const S = (process.env.S || '4,4,4,4,4,4').split(',').map(Number); let q = p; out('start', (p.T / H).toFixed(2), 'drilled', P.drilled ? P.drilled(p).toFixed(3) : '-')
  for (const s of S) { const t = Date.now(); const r = P.harness(q, Date.now() + 1000 * s); out('after', ((Date.now() - t) / 1000).toFixed(1), 's', (r.T / H).toFixed(2), 'steps', r.genes.length, 'drilled', P.drilled ? P.drilled(r).toFixed(3) : '-', P.hind_ ? 'behind ' + (P.hind_.q.T / H).toFixed(1) + (P.hind_.over ? ' over' : '') : ''); if (P.score(r) < P.score(q) - 1e-6) q = r }
}
