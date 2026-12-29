'use strict'
const f = require('./x_endow2.js')
module.exports = o => { const { P, T, out, H } = o; f(o); const q = global.kept_; const L = x => { let l = 1; while (l < 120 && P.X(l + 1) <= x + 1) l++; return l }
  q.genes.forEach((x, k) => { if (x.k === 'do' && x.u[0] === 'xp' && x.u[1] === P.SUM && q.snap[k + 1] && q.snap[k + 1][0] - q.snap[k][0] > 600) { const s = q.snap[k], e = q.snap[k + 1]; out('train', k, 'from', (s[0] / H).toFixed(1), 'h for', ((e[0] - s[0]) / H).toFixed(1), 'h', x.a, P.act(x.a).combos[x.c || 0].name, 'level', L(s[1].xp[P.SUM]), '->', L(e[1].xp[P.SUM]), 'gp', Math.round(s[1].gp), 'marks', T.acts.filter(a => a.skill === P.SUM && a.out.length && P.tierOk?.(a) !== false).map(a => 0).length) } })
  q.genes.forEach((x, k) => { if (x.k === 'do' && x.u[0] === 'marks' && q.snap[k + 1] && q.snap[k + 1][0] - q.snap[k][0] > 3600) { const s = q.snap[k], e = q.snap[k + 1]; out('marks', k, 'from', (s[0] / H).toFixed(1), 'h for', ((e[0] - s[0]) / H).toFixed(1), 'h', x.a, JSON.stringify(x.u)) } })
}
