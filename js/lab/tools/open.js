// open.js <js/> <plan> <block> <Skill> [n]: which masteries of a skill are still open before a block, what is missing, the pool, and what each action of the skill would bring per hour there
const J = process.argv[2], fs = require('fs'), { Search } = require(J + 'search.js'), { Conv } = require(J + 'convert.js'), T = JSON.parse(fs.readFileSync(J + 'tables.json')), C = new Conv(T), H = 3600
const d = JSON.parse(fs.readFileSync(process.argv[3])), G = T.goals[d.goal ?? process.env.GOAL], P = new Search(T, G, 1); P.loot = d.loot ?? G.loot ?? 1800
const p = P.plan(d.genes.map(x => C.from(x))); if (!P.repair(p, Infinity, 0, 0)) { console.log('does not play', p.why && p.why.kind); process.exit(1) }
const nm = x => String(x).replace(/melvor[A-Za-z]*:/g, ''), k = +process.argv[4] < 0 ? p.genes.length + +process.argv[4] : +process.argv[4], s = T.skills.findIndex(x => nm(x) === process.argv[5]), n = +process.argv[6] || 40
const st = p.snap[k][1], g = p.genes[k]; console.log('block', k, (p.snap[k][0] / H).toFixed(1) + ' h of', (p.T / 3600).toFixed(1), nm(g.a || g.k), JSON.stringify(g.u), 'pool', st.pool[s].toExponential(3), 'of', (T.nm[s] * 5e5).toExponential(2), 'level', P.level(st.xp[s]))
const ms = P.masteries(s), miss = ms.map(({ m }) => ({ m, x: st.mxp[m], l: P.level(st.mxp[m]), q: Math.max(0, 13034431 - st.mxp[m]) })).sort((a, b) => b.q - a.q)
console.log('masteries', ms.length, 'open', miss.filter(z => z.q > 0).length, 'missing', miss.reduce((a, z) => a + z.q, 0).toExponential(3))
for (const z of miss.slice(0, n)) if (z.q > 0) console.log(nm(T.mids[z.m]), z.m, 'level', z.l, 'missing', z.q.toExponential(2))
