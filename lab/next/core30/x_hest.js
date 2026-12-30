'use strict'
/* who calls estimate() inside harness: counts and seconds by caller; and how large the prices are */
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; const M = new Map(), now = () => performance.now(), f = P.estimate.bind(P); let ages = []
  P.estimate = (...a) => { const s = new Error().stack.split('\n').slice(2, 8).map(x => (x.match(/at (?:\w+\.)?(\w+)/) || [])[1]).filter(x => x && x !== 'wrap').slice(0, 4).join('<'), t = now(), r = f(...a), e = M.get(s) || M.set(s, [0, 0]).get(s); e[0]++; e[1] += now() - t; ages.push([(P.age(a[0] || P.start_) / 1e6).toFixed(1), s.split('<')[0]]); return r }
  let q = p; for (let n = 0; n < +(process.env.N || 3); n++) { const t = Date.now(); ages = []; const r = P.harness(q, Date.now() + 6000); out('call', n, (q.T / H).toFixed(1), '->', (r.T / H).toFixed(1), ((Date.now() - t) / 1000).toFixed(1) + ' s', 'ages', ages.map(x => x[0]).join(' ')); q = r }
  for (const [n, e] of [...M].sort((a, b) => b[1][1] - a[1][1]).slice(0, 12)) out(String(e[0]).padStart(5), (e[1] / 1000).toFixed(2).padStart(6), 's', n)
  out('entries', P.tariffs_ && P.tariffs_.length); if (P.tariffs_ && P.tariffs_[0]) { const v = require('v8'); let b = 0; for (const x of P.tariffs_[0].l) { try { b += v.serialize(x).length } catch (e) { out('no', e.message.slice(0, 60)) } } out('bytes of one', b) }
}
