'use strict'
/* the first attempt of refit with a stored plan (SEEDPLAN=<file>) from the state of the plan file, then sow on it, with what each tail of sow gave (SECS=) */
module.exports = ({ P, p: p0, T, out, H, I }) => { const C = I.C(), f = v => (v / H).toFixed(2), fs = require('fs'), t0 = Date.now(), el = () => ((Date.now() - t0) / 1000).toFixed(1) + ' s', secs = +(process.env.SECS || 40)
  const g = JSON.parse(fs.readFileSync(process.env.SEEDPLAN)).genes.map(x => C.from(x)); const sow = P.sow.bind(P), rep = P.repair.bind(P); let kept = null, on = false
  P.repair = (q, l, k, n, fr) => { const t = Date.now(), due = P.due, r = rep(q, l, k, n, fr); if (on && n >= 900) out('   repair', r ? f(q.T) : 'failed', r ? '' : JSON.stringify(q.why || P.why).slice(0, 140), 'genes', q.genes.length, ((Date.now() - t) / 1000).toFixed(1) + ' s', due ? 'of ' + ((due - t) / 1000).toFixed(1) : ''); return r }
  P.sow = (p, s) => { kept = p; out('sow called with', s, 's on', f(p.T), p.genes.length, 'genes', el()); on = true; const r = sow(p, s); on = false; out('sow gave', f(r.T), el(), [...P.sows_].map(z => z[0] + ' ' + f(z[1])).join(' | ')); throw new Error('enough') }
  try { P.refit(g, 60, q => out('say', f(q.T), q.genes.length, el())) } catch (e) { if (e.message !== 'enough') throw e }
  if (process.env.AGAIN) { P.sows_ = undefined; on = true; const r = sow(kept, +process.env.AGAIN); on = false; out('again', f(r.T), el()); global.kept_ = r } }
