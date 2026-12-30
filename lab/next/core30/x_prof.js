'use strict'
/* strive on plan p for SECS seconds in slices of STEP: what each kind of move cost and brought (hours) */
module.exports = ({ P, p, T, out, H }) => {
  P.under = true; const secs = +process.env.SECS || 100, step = +process.env.STEP || 20; let q = p; const tot = new Map(); out('start', (p.T / H).toFixed(1))
  for (let t = 0; t < secs; t += step) { const S = P.offer(), was = {}; for (const m in S.count) was[m] = S.count[m].slice(); const T0 = q.T; q = P.strive(q, step); const S1 = P.offer(), L = []; for (const m in S1.count) { const a = was[m] || [0, 0, 0], b = S1.count[m], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; if (d[1] > 0.05) { L.push([m, ...d]); const z = tot.get(m) || [0, 0, 0]; for (let i = 0; i < 3; i++) z[i] += d[i]; tot.set(m, z) } }
    L.sort((a, b) => b[3] - a[3]); out('t', t + step, (q.T / H).toFixed(1), 'side', S1.side.length, L.slice(0, 9).map(z => `${z[0]} ${z[2].toFixed(1)}s ${(100 * z[3]).toFixed(1)}%`).join(' | ')) }
  out('all:'); for (const [m, z] of [...tot].sort((a, b) => b[1][2] - a[1][2])) out('  ', m.padEnd(10), 'n', String(z[0]).padStart(4), z[1].toFixed(1).padStart(6), 's', (100 * z[2]).toFixed(1).padStart(5), '%', (100 * z[2] / Math.max(0.1, z[1])).toFixed(2), '%/s'); global.kept_ = q
}
