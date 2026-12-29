'use strict'
/* harness (tablets for the long steps) on a plan, SECS seconds, ROUNDS times */
module.exports = ({ P, p, T, out, H }) => {
  let q = p; const n = +(process.env.ROUNDS || 1), secs = +(process.env.SECS || 5)
  for (let i = 0; i < n; i++) { const t = Date.now(), r = P.harness(q, Date.now() + 1000 * secs); out('round', i, (q.T / H).toFixed(2), '->', (r.T / H).toFixed(2), 'h', r.genes.length, 'steps', ((Date.now() - t) / 1000).toFixed(1), 's'); if (r === q) break; q = r }
  if (process.env.OUT) { const { C } = P; void C }
}
