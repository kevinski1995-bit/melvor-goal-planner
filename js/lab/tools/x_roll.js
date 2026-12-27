'use strict'
/* the whole plan made anew from the linear program (flow.js roll), then repair and a few seconds of strive. K phases, SECS strive, OUT file */
module.exports = ({ P, p, T, out, nm, H, f, d }) => {
  const F = require(process.argv[3] + 'flow.js'), t0 = Date.now(), K = +process.env.K || 5
  const pl0 = P.play.bind(P); P.play = (...a) => { try { return pl0(...a) } catch (e) { e.stk ||= new Error('x').stack; throw e } }; let q; try { q = F.roll(P, p, 0, K, { log: +process.env.LOG || 1, secs: 60 }) } catch (e) { out('roll failed', e.kind, e.what, e.k, String(e.stk || e.stack || '').slice(0, 900)); return }
  out(f.split('/').pop(), 'plan', (p.T / H).toFixed(2), 'made anew', q ? (q.T / H).toFixed(2) : null, q ? q.genes.length : '', ((Date.now() - t0) / 1000).toFixed(1), 's'); if (!q) return
  P.estimate(q.snap[0][1]); P.lines = null; const secs = +process.env.SECS || 0; if (secs) { const g = P.plan(q.genes.slice()); P.estimate(g.snap[0][1]); const r = P.strive(g, secs) || g; out('   after', secs, 's of strive', (r.T / H).toFixed(2)); q = r }
  if (process.env.OUT) require('fs').writeFileSync(process.env.OUT, JSON.stringify({ ...d, genes: q.genes }))
  if (process.env.GEN) q.genes.forEach((x, k) => out('   ', k, (q.snap[k][0] / H).toFixed(2), ((q.snap[k + 1][0] - q.snap[k][0]) / 60).toFixed(1), 'gp', Math.round(P.funds(q.snap[k + 1][1])), nm(x).slice(0, 110)))
}
