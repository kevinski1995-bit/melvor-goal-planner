// sur1.js <js/> <plan json>...: money that is left over after the last GP block, and where that block is
const J = process.argv[2], fs = require('fs'), { Search } = require(J + 'search.js'), { Conv } = require(J + 'convert.js')
for (const f of process.argv.slice(3)) {
  const T = JSON.parse(fs.readFileSync(process.env.TAB || J + 'tables.json')), C = new Conv(T), d = JSON.parse(fs.readFileSync(f)), G = T.goals[d.goal], P = new Search(T, G, 1); P.loot = d.loot ?? G.loot ?? 1800
  const p = P.plan(d.genes.map(x => C.from(x))); if (!P.repair(p, Infinity, 0, 0) && !P.repair(p, Infinity, 0, 60)) { console.log(f, 'does not play', JSON.stringify(p.why).slice(0, 100)); continue }
  const N = p.genes.length, F = p.snap.map(z => P.funds(z[1])); let low = F[N], n = 0
  for (let k = N - 1; k >= 0 && n < 4; k--) { const g = p.genes[k]; if (g.k === 'do' && (g.u[0] === 'gp')) { console.log(d.goal, (p.T / 3600).toFixed(2), 'h: gp block', k, g.a.slice(0, 40), 'at', (p.snap[k][0] / 3600).toFixed(1), 'h for', ((p.snap[k + 1][0] - p.snap[k][0]) / 3600).toFixed(2), 'h makes', ((F[k + 1] - F[k]) / 1e6).toFixed(2), 'M, least left later', (low / 1e6).toFixed(3), 'M, at the end', (F[N] / 1e6).toFixed(2), 'M'); n++ } low = Math.min(low, F[k]) }
}
