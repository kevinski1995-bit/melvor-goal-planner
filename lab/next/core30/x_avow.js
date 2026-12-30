'use strict'
/* what the time blocks of a plan are for (p73b), then harness for S= s each */
module.exports = ({ P, p, T, out, H }) => {
  P.under = true; const t = Date.now(), blind = p => p.genes.reduce((t, x, k) => x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'sec' && !x.u[1] && x.u.length < 4 ? t + p.snap[k + 1][0] - p.snap[k][0] : t, 0) / H, b0 = blind(p), q0 = P.avow(p); out('blind', b0.toFixed(1), '->', blind(q0).toFixed(1), 'h, T', (p.T / H).toFixed(2), '->', (q0.T / H).toFixed(2), 'in', Date.now() - t, 'ms'); q0.genes.forEach((x, k) => { if (x !== p.genes[k]) out('  ', k, ((q0.snap[k + 1][0] - q0.snap[k][0]) / H).toFixed(1), 'h', x.a.replace(/^.*:/, ''), x.u[0], (x.u[0] === 'xp' ? T.skills[x.u[1]] : x.u[0] === 'have' ? T.items[x.u[1]] : x.u[0] === 'mxp' ? T.mids[x.u[1]] : x.u[1]), Math.round(x.u[2])) })
  let q = q0; for (const s of (process.env.S || '').split(',').filter(Boolean).map(Number)) { const t = Date.now(), r = P.harness(q, Date.now() + 1000 * s); out('after', ((Date.now() - t) / 1000).toFixed(1), 's', (r.T / H).toFixed(2), 'steps', r.genes.length, 'drilled', P.drilled(r).toFixed(3)); if (P.score(r) < P.score(q) - 1e-6) q = r }
}
