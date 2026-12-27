'use strict'
/* what rounds does in the first 'r' move */
module.exports = ({ P, p, T, I, out, nm, H, f }) => { P.show = null
  const L = P.vends(p).filter(z => z[1][0] === 'r'), z = L[+(process.env.N || 0)], h = p.genes.slice(), a = z[2](h), q = P.clone(p); q.genes = h; let n = 0; const ro = P.rounds, fx = P.fix, M = +(process.env.MAX || 40), sk = +(process.env.SKIP || 0)
  P.fix = function (pl, e) { const g0 = pl.genes.length, k0 = e.k, x = pl.genes[e.k], r = fx.call(this, pl, e); if (++n > sk && n < sk + M) out('fix', n, e.kind, e.what, 'amt', e.amt && e.amt.toPrecision(6), 'k', k0, 'on', e.on, x && nm(x).slice(0, 40), '->', r, 'genes', g0, pl.genes.length, pl.genes.slice(Math.max(0, r - 1), r + 3).map(nm).join(' ; ').slice(0, 180)); return r }
  P.rounds = function (pl, e) { const on = e.on ?? e.k, s = pl.snap[on][1], i = pl.genes[on].i, had = i === undefined ? 0 : s.items[i], r = ro.call(this, pl, e); if (n + 1 > sk && n < sk + M) out('   rounds', r, 'on', on, 'charges', had.toFixed(0), 'funds', P.funds(s).toFixed(0)); return r }
  P.leash = 0; const ok = P.repair(q, p.T * 1.05, a, +(process.env.FIX || 400)); if (process.env.DIFF && ok) { const D = p => { const m = new Map(); p.genes.forEach((x, k) => { const d = (p.snap[k + 1][0] - p.snap[k][0]) / H, n = x.k === 'do' ? nm(x).split('>')[0] + '>' + x.u[0] : x.k; m.set(n, (m.get(n) || 0) + d) }); return m }, A = D(p), B = D(q); out([...new Set([...A.keys(), ...B.keys()])].map(k => [k, (B.get(k) || 0) - (A.get(k) || 0)]).filter(z => Math.abs(z[1]) > 0.15).sort((a, b) => a[1] - b[1]).map(z => z[0] + ' ' + z[1].toFixed(1)).join('; ')); if (process.env.GL) { require('./x_glcount.js')({ P, p: q, T, I, out, nm, H, f }) } }
  out('ok', ok, 'fixes', n, (q.T / H).toFixed(2), q.why && q.why.kind)
}
