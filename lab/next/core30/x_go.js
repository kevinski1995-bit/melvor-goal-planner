'use strict'
/* the search goes on from a plan as in the worker (strive in pieces of 3 s): SECS in all; every 20 s how long the plan is, at the end what each kind of work took and gained */
module.exports = ({ P, p, T, out, nm, H }) => {
  P.under = true; const t0 = Date.now(), secs = +(process.env.SECS || 60), S0 = P.offer(); let q = p, next = 20; const line = []
  if (process.env.CALM) S0.calm = true; if (process.env.SLOT === undefined && P.early) P.slotsBy = p.early
  while (Date.now() - t0 < 1000 * secs) { P.due = Date.now() + 9000; q = P.strive(q, 3); const s = (Date.now() - t0) / 1000; if (s >= next) { line.push(s.toFixed(0) + ':' + (q.T / H).toFixed(2)); next += 20 } }
  out('GO', process.env.TAG || '', (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2), 'score', (P.score(p) / H).toFixed(2), '->', (P.score(q) / H).toFixed(2), line.join(' '), q.genes.length)
  const S = P.lines; if (process.env.STAT) out('  ', Object.entries(S.count).sort((a, b) => b[1][1] - a[1][1]).slice(0, 24).map(([m, c]) => m + ' ' + c[0] + 'x ' + c[1].toFixed(1) + 's ' + (c[2] * q.T / H).toFixed(2) + 'h').join(', '))
}
