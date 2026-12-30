'use strict'
module.exports = ({ P, p, T, out, nm, H, f }) => { P.estimate(p.snap[0][1]); const t = Date.now(), le = P.leash; P.leash = 0; const st = {}; const q = P.ration(p, +process.env.SECS || 8, st); P.leash = le; out(f.split('/').pop(), (p.T / H).toFixed(3), '->', (q.T / H).toFixed(3), Date.now() - t, 'ms', JSON.stringify(st).slice(0, 300)) }
