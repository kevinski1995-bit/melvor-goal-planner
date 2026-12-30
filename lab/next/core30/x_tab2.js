'use strict'
/* step K= with A= instead: every fix of the repair with the stock at that time and all steps from FROM= with their tablets */
module.exports = ({ P, p, T, out, H }) => {
  const nm = x => x.k === 'do' ? x.a.split(':').slice(-1)[0] + (x.c ? '#' + x.c : '') + '>' + JSON.stringify(x.u).slice(0, 44) : x.k; P.under = true
  if (process.env.GL) p = P.gloveless(p); const k = +process.env.K, x = p.genes[k], [t, st] = p.snap[k], z = P.during(st, () => P.src(st, 'gp', 0)).filter(z => z[0].key.includes(process.env.A) && z[2].every(q => P.has(st, q))).sort((a, b) => a[1] - b[1])[0], y = P.do(z, x.u), q = P.clone(p); q.genes = p.genes.map(g => g === x ? y : g)
  let n = 0; const F = P.simulate; P.simulate = function (pl, from, lim) { try { return F.call(this, pl, from, lim) } catch (e) { n++; if (n <= +(process.env.M || 20)) { const s = pl.snap[Math.min(e.k, pl.snap.length - 1)]; out('fail', n, 'from', from, 'at', e.k, e.kind, e.what === undefined ? '' : e.kind === 'item' ? T.items[e.what].split(':').pop() : e.what, (e.amt || 0).toFixed(1), nm(pl.genes[e.k] || { k: 'end' }), 'at h', (s[0] / H).toFixed(2), 'gp', s[1].gp.toFixed(0), 'mole', s[1].items[34].toFixed(0), 'octo', s[1].items[35].toFixed(0), 'genes', pl.genes.length) } throw e } }
  const ok = P.repair(q, p.T + 360000, k, 60); out(ok, (q.T / H).toFixed(2), n)
}
