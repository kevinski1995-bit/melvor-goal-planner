/* like premix2.js, and when beside/blend begin and end ([T]) */
const base = require('/tmp/m17/premix2.js')
module.exports = s => { s = base(s); const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(n + 'x ' + a.slice(0, 80)); s = s.replace(a, () => b) }
  rep("const q = Q.launch(Math.min(5, 1.5 + 0.7 * g.rest.length)", "console.log('[T] beside', el().toFixed(1), g.rest.length, 'best', (best.T / 3600).toFixed(1), 'secs', ((g.secs || 0) / 3600).toFixed(1)); const q = Q.launch(Math.min(5, 1.5 + 0.7 * g.rest.length)")
  rep("const l = q.genes.map(x => C.to(x)), cash = q.genes", "console.log('[T] launched', el().toFixed(1), (q.T / 3600).toFixed(1)); const l = q.genes.map(x => C.to(x)), cash = q.genes")
  rep("let p = tried(o); if (!p) continue; p = P.vend(P.excess(p, 1), 2);", "let p = tried(o); console.log('[T] tried', el().toFixed(1), p && (p.T / 3600).toFixed(1)); if (!p) continue; p = P.vend(P.excess(p, 1), 2); console.log('[T] polished', el().toFixed(1), (p.T / 3600).toFixed(1));")
  rep("if (!q) continue; blend(q, 0, true) }", "if (!q) continue; console.log('[T] blend', el().toFixed(1), typeof q); blend(q, 0, true); console.log('[T] blended', el().toFixed(1), (best.T / 3600).toFixed(1)) }"); return s }
