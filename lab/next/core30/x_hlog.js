'use strict'
/* harness on plan p, call after call (S= seconds each), and what every attempt cost and brought */
module.exports = ({ P, p, T, out, H }) => {
  P.under = true; const S = (process.env.S || '8,8,8').split(',').map(Number); let q = p; const all = []; out('start', (p.T / H).toFixed(2))
  for (const s of S) { const L = globalThis.HL = [], t = Date.now(), r = P.harness(q, Date.now() + 1000 * s); out('after', ((Date.now() - t) / 1000).toFixed(1), 's', (r.T / H).toFixed(2), 'steps', r.genes.length, P.hind_ ? 'behind ' + (P.hind_.q.T / H).toFixed(1) + (P.hind_.over ? ' over' : '') : '')
    out('  attempts', L.length, 'time in put', (L.reduce((a, z) => a + z[0], 0) / 1000).toFixed(1), 'won', L.filter(z => z[2] > 0).length, 'hours', (L.reduce((a, z) => a + z[2], 0) / H).toFixed(1), 'time in the won', (L.filter(z => z[2] > 0).reduce((a, z) => a + z[0], 0) / 1000).toFixed(1), 'over 500 ms', L.filter(z => z[0] > 500).length)
    if (process.env.FULL) for (const z of L) out('   ', String(z[0]).padStart(5), 'ms est', (z[1] / H).toFixed(2).padStart(6), 'got', (z[2] / H).toFixed(2).padStart(6), 'k', z[5], (z[6] / H).toFixed(1) + ' h', T.names?.[z[3]] || z[3], String(z[4]).slice(0, 40))
    if (P.score(r) < P.score(q) - 1e-6) q = r }
}
