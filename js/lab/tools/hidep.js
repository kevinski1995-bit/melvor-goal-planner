const { load } = require('/tmp/m17/wk.js'), fs = require('fs'), H = 3600, all = JSON.parse(fs.readFileSync('/tmp/m17/ev/goalsq.json')), [, , D, name, file, hours] = process.argv
;(async () => { const { P, from, T } = await load(D, all[name], undefined, 1800, 5), d = JSON.parse(fs.readFileSync(file)); let p = P.plan(from(d.genes)); P.estimate(); P.repair(p, Infinity, 0, 80)
  for (const h of hours.split(',')) { let k = 0; while (k < p.genes.length && p.snap[k][0] < h * H) k++; const st = p.snap[k][1]; P.estimate(); P.prices(st); const O = P.earners(st)
    console.log('hour', h, 'cg', P.cg.toExponential(3), ['Leather', 'Green_Dragonhide', 'Blue_Dragonhide', 'Red_Dragonhide'].map(n => { const i = T.items.findIndex(z => z.endsWith(':' + n)); return n + ' unit ' + P.unit(i).toFixed(3) + ' mat ' + P.mat[i] }).join(' | '))
    console.log('   ', O.slice().sort((a, b) => a[1] - b[1]).slice(0, 9).map(([a, c, , v]) => a.key.split('&').map(y => y.split(':').pop()).join('&') + '#' + v + ' ' + (3.6 / c).toFixed(0) + 'k/h').join(', ')) }
  process.exit() })()
