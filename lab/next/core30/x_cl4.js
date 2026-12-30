'use strict'
/* harness as strive calls it, with what cleft gives */
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; const c0 = P.cleft.bind(P), t0 = Date.now(); P.cleft = (o, s) => { const t = Date.now(), y = c0(o, s); out('  cleft', ((t - t0) / 1000).toFixed(1), (o.T / H).toFixed(1), '->', y ? (y.T / H).toFixed(1) : null, ((Date.now() - t) / 1000).toFixed(1) + ' s'); return y }
  let q = p; for (let n = 0; n < +(process.env.N || 6); n++) { const t = Date.now(), r = P.harness(q, Date.now() + 6000); out('call', n, (q.T / H).toFixed(1), '->', (r.T / H).toFixed(1), ((Date.now() - t) / 1000).toFixed(1) + ' s', 'hind', P.hind_ ? (P.hind_.q.T / H).toFixed(1) + (P.hind_.over ? ' over' : '') + (P.hind_.cut ? ' cut' : '') : '-', 'drilled', P.drilled(r).toFixed(2), 'wish', P.wish_); q = r }
  require('/tmp/m17/save2.js')(I, q)
}
