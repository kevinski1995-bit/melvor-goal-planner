'use strict'
/* what the search makes of a plan in SECS seconds (strive, three seconds at a time, as the worker does): GENES= a json list of stored genes (x_build SAVE=), else the plan itself */
const fs = require('fs')
module.exports = ({ P, p, C, T, out, H }) => {
  P.under = true; let q = global.kept_ || p; if (process.env.GENES) { const g = JSON.parse(fs.readFileSync(process.env.GENES)); q = P.plan(g.map(x => (C || global.C_).from(x))); if (!P.repair(q, 3 * p.T, 0, 2000)) { out('does not play', JSON.stringify(q.why)); return } }
  const t0 = Date.now(), end = t0 + 1000 * +(process.env.SECS || 60); let s = '', n = 0; s += (q.T / H).toFixed(1); let next = t0 + 10000; while (Date.now() < end) { q = P.strive(q, 3); n++; if (Date.now() >= next) { s += ' ' + (q.T / H).toFixed(1); next += 10000; out('at', Math.round((Date.now() - t0) / 1000), 's', (q.T / H).toFixed(1)) } } out('every 10 s:', s, '| end', (q.T / H).toFixed(1), 'steps', q.genes.length, 'rounds', n)
  if (process.env.SAVEX) fs.writeFileSync(process.env.SAVE, JSON.stringify(q.genes.map(x => (C || global.C_).to({ ...x, c: x.c || 0 })).flatMap(a => Array.isArray(a[0]) ? a : [a])))
  const D = k => q.snap[k + 1][0] - q.snap[k][0], m = new Map(); q.genes.forEach((x, k) => { const key = x.k !== 'do' ? x.k : x.a.split(':').pop() + (P.act(x.a).combos && x.c ? P.act(x.a).combos[x.c].name : ''); m.set(key, (m.get(key) || 0) + D(k)) }); out([...m].sort((a, b) => b[1] - a[1]).slice(0, 24).map(([k, t]) => k + ' ' + (t / H).toFixed(1)).join(', '))
}
