'use strict'
/* herbscan.js <js/> <plans> <part/parts> [goals, comma]: the stored plans whose steps for money brew a potion that nothing in the plan trains for (rule of p61d: herbal), looked at with the state of the moment */
const [, , J, D, part = '0/1', only] = process.argv, fs = require('fs'), { Search } = require(J + 'search.js'), { Conv } = require(J + 'convert.js'), T = JSON.parse(fs.readFileSync(J + 'tables.json')), H = 3600; T.loot = T.stock = 1800
const C = new Conv(T), [i, n] = part.split('/').map(Number), W = only && new Set(only.split(',')); let all = 0, bad = 0, no = 0
fs.readdirSync(D).filter(f => f.endsWith('.json')).sort().forEach((f, k) => { if (W ? !W.has(f.slice(0, -5)) : k % n !== i) return; const d = JSON.parse(fs.readFileSync(D + '/' + f)), s = JSON.stringify(d.genes); all++
  const G = T.goals[d.goal], P = new Search(T, G, 1); P.loot = d.loot ?? G.loot ?? 1800; let p = P.plan(d.genes.map(x => C.from(x))); if (!P.repair(p, Infinity, 0, 0)) { no++; console.log('NO', f, JSON.stringify(P.why || p.why || '').slice(0, 120)); return }
  const l = p.genes.map((x, j) => [x, p.snap[j][1], p.snap[j + 1][0] - p.snap[j][0], j]).filter(([x, st]) => x.k === 'do' && x.a !== 'AGI' && P.act(x.a).skill === P.brewer && (x.u[0] === 'gp' || x.h === 1 || x.s === 1 || x.u[0] === 'goal' && G.gp > 0) && !P.herbal(st, P.act(x.a)))
  if (l.length) { bad++; console.log('BREW', f, h(p.T), l.length, h(l.reduce((s, z) => s + z[2], 0)), l.slice(0, 3).map(z => z[3] + ':' + z[0].a.replace(/melvor.:/g, '') + ':' + z[0].u.join('/').slice(0, 30)).join(' ')) } })
function h(x) { return (x / H).toFixed(2) }
console.log('plans', all, 'brewed', bad, 'do not play', no)
