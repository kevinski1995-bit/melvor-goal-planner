'use strict'
/* harness (SECS), then leavings (LS) and what it tries */
module.exports = ({ P, p, T, out, nm, H, f }) => { P.estimate(p.snap[0][1]); let q = +process.env.SECS ? P.harness(p, Date.now() + 1000 * +process.env.SECS) : p; const t = Date.now(), st = { from: q.T, tried: 0, ok: 0, hoped: 0 }, z = P.leavings(q, +(process.env.LS || 2), st); out(f.split('/').pop(), (p.T / H).toFixed(2), 'harness', (q.T / H).toFixed(2), 'leavings', (z.T / H).toFixed(2), JSON.stringify(st).slice(0, 200), Date.now() - t, 'ms') }
