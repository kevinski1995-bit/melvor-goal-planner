'use strict'
/* x_plan.js <js/> <plan file> [MIN minutes]: a stored plan (new game) at a glance */
const [, , J, F] = process.argv, fs = require('fs'), { Search } = require(J + 'search.js'), { Conv } = require(J + 'convert.js'), T = JSON.parse(fs.readFileSync(J + 'tables.json')), H = 3600, C = new Conv(T); T.loot = T.stock = 1800
const d = JSON.parse(fs.readFileSync(F)), G = T.goals[d.goal], P = new Search(T, G, 1); P.loot = d.loot ?? G.loot ?? 1800; const p = P.plan(d.genes.map(x => C.from(x))); P.simulate(p)
const short = s => String(s).replace(/melvor[A-Z]\w*:/g, ''), I = i => short(T.items[i] || i), nm = x => x.k === 'do' ? (x.a === 'AGI' ? 'AGI' : short(P.act(x.a).key)) + (x.c ? '+' + x.c : '') + '>' + JSON.stringify(x.u) : x.k + ' ' + short(x.g !== undefined ? T.boosts[x.g]?.key : x.i !== undefined ? I(x.i) : x.n)
console.log(d.goal, JSON.stringify(G).slice(0, 200), (p.T / H).toFixed(2), 'h', p.genes.length, 'genes'); require(process.env.XP || './x_view.js')({ P, p, T, out: (...l) => console.log(...l), nm, H, d })
