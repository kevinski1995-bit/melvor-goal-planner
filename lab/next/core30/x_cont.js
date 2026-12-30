'use strict'
/* goes on with strive from a stored plan in slices of STEP seconds, as the worker does: SECS=100, prints the time after every slice that helped (SAVE2=<file>: keeps the genes as JSON). SLOG=1: the lines of the moves */
module.exports = ({ P, p, T, I, out, H }) => {
  const secs = +(process.env.SECS || 60), step = +(process.env.STEP || 8), t0 = Date.now(); let last = p.T, q = p; P.under = true; out('start', (p.T / H).toFixed(1), p.genes.length)
  while ((Date.now() - t0) / 1000 < secs) { q = P.strive(q, step); if (q.T < last - 360) { out('better', (q.T / H).toFixed(2), ((Date.now() - t0) / 1000).toFixed(0), q.genes.length); last = q.T } }
  out('end', (q.T / H).toFixed(2), ((Date.now() - t0) / 1000).toFixed(0), q.genes.length)
  if (process.env.SAVE2) require('fs').writeFileSync(process.env.SAVE2, JSON.stringify(q.genes))
}
