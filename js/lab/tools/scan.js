// scan.js <js dir/> <folder> <i/n> [goals]: every stored plan played, looked at for what a player would shake the head at: long steps for one rare piece the goal does not ask for, tools bought later than they could be, purchases without use
const J = process.argv[2], D = process.argv[3], fs = require('fs'), { Search } = require(J + 'search.js'), { Conv } = require(J + 'convert.js'), T = JSON.parse(fs.readFileSync(J + 'tables.json')), C = new Conv(T), [i, n] = process.argv[4].split('/').map(Number), H = 3600; let k = -1
const sh = s => String(s).replace(/melvor\w+:/g, ''), cnt = {}, tot = {}
for (const f of (process.argv[5] ? process.argv[5].split(',').map(g => g + '.json') : fs.readdirSync(D).filter(f => f.endsWith('.json')).sort())) {
  if (++k % n !== i) continue; let d; try { d = JSON.parse(fs.readFileSync(D + '/' + f)) } catch { continue } const G = d.goal && T.goals[d.goal]; if (!G || !d.genes) continue
  const P = new Search(T, G, 1); P.loot = d.loot ?? G.loot ?? 1800; const p = P.plan(d.genes.map(x => C.from(x))); if (!P.repair(p, Infinity, 0, 0)) { console.log('does not play', d.goal); continue }
  const asked = new Set(P.goal.items.map(z => z[0])), sum = new Map(); let any = 0; p.genes.forEach((x, g) => { if (x.k !== 'do') return; const u = x.u, it = u[0] === 'have' ? [u[1], u[2]] : u[0] === 'sec' && u[3] === 'have' ? [u[4], u[5]] : null; if (!it || asked.has(it[0])) return; const z = sum.get(it[0]) || [0, 0, x.a, g]; z[0] += p.snap[g + 1][0] - p.snap[g][0]; z[1] = Math.max(z[1], it[1]); sum.set(it[0], z) })
  for (const [i, [t, q, a, g]] of sum) if (q <= 3.01 && t > 0.08 * p.T && t > 600) { console.log('RARE', d.goal, (p.T / H).toFixed(2), 'h', sh(T.items[i]), q.toFixed(2), 'by', sh(a), (t / H).toFixed(2), 'h', (100 * t / p.T).toFixed(0) + '%', 'at', (p.snap[g][0] / H).toFixed(2)); any = 1 } if (any) cnt.rare = (cnt.rare || 0) + 1
}
console.log('end', JSON.stringify(cnt))
