'use strict'
/* where the first ways to GP at KS= come from: the fixed list of the estimate (S.gp), fights, earners */
module.exports = ({ P, p, T, out, H }) => { for (const K of (process.env.KS || '0').split(',')) {
  const kk = K.endsWith('h') ? Math.max(0, p.snap.findIndex(z => z[0] >= 3600 * parseFloat(K))) : +K, st = P.copy(p.snap[kk][1]), S = P.src_, ok = z => z[1] > 0 && (z[2] || []).every(q => P.has(st, q)), f = l => l.filter(ok).sort((a, b) => a[1] - b[1]).slice(0, 5).map(z => z[0].key.split(':').slice(-2).join(':') + (z[3] ? '+' + z[3] : '') + ' ' + (3.6 / z[1]).toFixed(0) + 'k').join(', ')
  out('at', (p.snap[kk][0] / H).toFixed(1), 'cg', (3.6 / P.cg).toFixed(0) + 'k/h | fixed:', f(S.gp), '| fights:', f(P.sources(P.live(st), 'gp', 0)), '| earners:', f(P.earners(st)), '| wage', P.wage ? (3.6 / P.wage()).toFixed(0) + 'k' : '-') } }
