'use strict'
/* goes on with strive from a stored plan in slices of STEP seconds, as the worker does: SECS=100, prints the time after every slice that helped (SAVE2=<file>: keeps the genes as JSON). SLOG=1: the lines of the moves */
module.exports = ({ P, p, T, I, out, H }) => {
  const secs = +(process.env.SECS || 60), step = +(process.env.STEP || 8), t0 = Date.now(); let last = p.T, q = p; P.under = true; out('start', (p.T / H).toFixed(1), p.genes.length)
  while ((Date.now() - t0) / 1000 < secs) { q = P.strive(q, step); if (q.T < last - 360) { out('better', (q.T / H).toFixed(2), ((Date.now() - t0) / 1000).toFixed(0), q.genes.length); last = q.T } }
  out('end', (q.T / H).toFixed(2), ((Date.now() - t0) / 1000).toFixed(0), q.genes.length)
  { const c = P.lines && P.lines.count; if (c) out(Object.entries(c).sort((a, b) => b[1][2] - a[1][2]).slice(0, 14).map(([m, z]) => m + ' ' + z[0] + 'x ' + z[1].toFixed(1) + ' s ' + (z[2] * q.T / 3600).toFixed(1) + ' h').join(' | ')) }
  if (process.env.SAVE2) { const fs = require('fs'), K = I.C(), d = JSON.parse(fs.readFileSync(process.argv[4])), genes = q.genes.flatMap(x => { const a = K.to(x); return Array.isArray(a[0]) ? a : x.rank ? [[...a, ...[0, '', '', 0].slice(a.length - 4), x.note || null, x.rank]] : x.note ? [[...a, ...[0, '', '', 0].slice(a.length - 4), x.note]] : [a] }); fs.writeFileSync(process.env.SAVE2, JSON.stringify({ ...d, blocks: undefined, seconds: q.T, genes })) }
}
