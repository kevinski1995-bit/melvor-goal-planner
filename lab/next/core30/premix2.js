/* like premix.js, and the longest steps of every fitted stored plan ([TOP]) */
const base = require('/tmp/m17/premix.js')
module.exports = s => { s = base(s); const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(n + 'x ' + a.slice(0, 80)); s = s.replace(a, () => b) }
  const top = p => `if (${p}) { const p_ = ${p}, l_ = p_.genes.map((x, k) => [(p_.snap[k + 1][0] - p_.snap[k][0]) / 3600, k, x]).sort((a, b) => b[0] - a[0]).slice(0, 9).sort((a, b) => a[1] - b[1]); for (const [h, k, x] of l_) console.log('[TOP]', k, (p_.snap[k][0] / 3600).toFixed(1) + ' h +' + h.toFixed(1), x.a || x.k, x.c ? '#' + x.c : '', JSON.stringify(x.u || x.g || ''), (x.h ? 'h' : '') + (x.p ? 'p' : '')) }`
  rep("if (Array.isArray(g)) console.log('[MIX]'", top('p') + " if (Array.isArray(g)) console.log('[MIX]'"); rep("half = !!best; console.log('[MIX]'", "half = !!best; " + top('best') + " console.log('[MIX]'"); return s }
