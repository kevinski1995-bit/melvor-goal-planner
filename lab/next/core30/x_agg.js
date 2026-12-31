/* hours per action (with gear) of a plan from hour FROM on, written to OUT_ as JSON (and the state there) */
module.exports = ({ P, p, T, out, nm, H, f }) => {
  const fs = require('fs'); let ok = true; try { ok = P.repair(p, Infinity, 0, 0) } catch (e) { out('ERR', String(e.stack).slice(0, 300)) }
  const from = +(process.env.FROM || 0) * H, K = p.genes.findIndex((g, k) => p.snap[k + 1][0] > from + 1), agg = {}, sk = {}
  for (let k = Math.max(0, K); k < p.genes.length; k++) { const g = p.genes[k]; if (g.k !== 'do') continue; let a = p.snap[k][0], b = p.snap[k + 1][0]; a = Math.max(a, from); const key = (Array.isArray(g.a) ? g.a.join('&') : String(g.a)).replace(/melvor\w:/g, ''); agg[key] = (agg[key] || 0) + (b - a) / H }
  const st = p.snap[K][1], items = {}; for (let i = 0; i < P.nI; i++) if (st.items[i] > 1e-6) items[T.items[i]] = +st.items[i].toFixed(2)
  out('repair', ok, (p.T / H).toFixed(2), 'K', K, 'at', (p.snap[K][0] / H).toFixed(2), 'genes', p.genes.length)
  fs.writeFileSync(process.env.OUT_, JSON.stringify({ T: p.T / H, K, at: p.snap[K][0] / H, agg, items, gp: st.gp, xp: Array.from(st.xp), marks: Array.from(st.marks || []) }))
}
