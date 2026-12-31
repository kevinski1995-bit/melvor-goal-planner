'use strict'
/* node surplus.js <js/> <plans> <part/parts> <out.json> [min hours]: money that nobody needs any more at the end of a plan, although steps for GP stood before: [goal, hours, hours of GP steps, GP left at the end, hours of GP steps that would earn just that] */
const [, , J, D, part, out, min] = process.argv, fs = require('fs'), { Search } = require(J + 'search.js'), { Conv } = require(J + 'convert.js'), T = JSON.parse(fs.readFileSync(J + 'tables.json')), H = 3600; T.loot = T.stock = 1800; const C = new Conv(T), [i, N] = part.split('/').map(Number), R = []
for (const f of fs.readdirSync(D).filter(f => f.endsWith('.json')).sort().filter((f, n) => n % N === i)) {
  const d = JSON.parse(fs.readFileSync(`${D}/${f}`)), G = T.goals[d.goal]; if (!G || !d.genes || d.seconds < H * (min || 0)) continue
  try { const P = new Search(T, G, 1); P.loot = d.loot ?? G.loot ?? 1800; P.estimate(); const p = P.plan(d.genes.map(x => C.from(x))); if (!P.repair(p, Infinity, 0, 300)) { R.push([d.goal, 0, 'broken']); continue }
    const E = p.snap[p.genes.length][1], left = Math.max(0, P.funds(E) - (G.gp || 0)); let h = 0, pot = 0, rest = left; for (let k = p.genes.length - 1; k >= 0; k--) { const x = p.genes[k]; if (x.k !== 'do' || x.u[0] !== 'gp') continue; const t = p.snap[k + 1][0] - p.snap[k][0], g = P.funds(p.snap[k + 1][1]) - P.funds(p.snap[k][1]); h += t; if (g > 0) { const y = Math.min(g, rest); pot += t * y / g; rest -= y } }
    R.push([d.goal, +(p.T / H).toFixed(2), +(h / H).toFixed(2), Math.round(left), +(pot / H).toFixed(2)]) } catch (e) { R.push([d.goal, 0, String(e && e.message || e && e.kind || e).slice(0, 80)]) }
}
fs.writeFileSync(out, JSON.stringify(R)); console.log(part, R.length)
