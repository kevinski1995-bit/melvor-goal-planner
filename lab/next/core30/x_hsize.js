'use strict'
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; const v = require('v8'), names = ['tab', 'ci', 'cm', 'mat', 'cg', 'cf', 'cb', 'src_', 'mway', 'fill_', 'mcost', 'finite', 'finiteOpen', 'byItem_', 'age_', 'live_']
  P.harness(p, Date.now() + 6000); const L = P.tariffs_; out('entries', L.length)
  for (const z of L.slice(0, 3)) out(names.map((n, i) => { let b = -1; try { b = v.serialize(z.l[i]).length } catch (e) { } return n + ' ' + (b / 1024).toFixed(0) + 'k' }).join(' '))
  const shared = names.map((n, i) => { const s = new Set(L.map(z => z.l[i])); return n + ':' + s.size }).join(' '); out('different objects', shared)
  if (global.gc) { gc(); const m0 = process.memoryUsage().heapUsed; P.tariffs_ = []; P.pr_ = null; P.glanced_ = null; gc(); gc(); const m1 = process.memoryUsage().heapUsed; out('heap freed by dropping them', ((m0 - m1) / 1048576).toFixed(1), 'MB') } else out('no gc')
  const x = L[0].l; const t = x[0]; out('tab', Object.prototype.toString.call(t), t && t.length, t && t.constructor.name, t && t[5] && Object.keys(t[5]).slice(0, 12).join(','))
  const s = x[7]; out('src_', s && s.constructor.name, s && (s.size ?? Object.keys(s).length))
}
