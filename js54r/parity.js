const fs = require('fs'), path = require('path'), { Planner } = require('./planner.js'), { Conv } = require('./convert.js')
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T), D = path.join(__dirname, '../runs/plans'); let bad = 0, n = 0
for (const f of fs.readdirSync(D).filter(f => f.endsWith('.json') && f !== 'index.json')) {
  const p = JSON.parse(fs.readFileSync(path.join(D, f))), g = p.goal; if (!T.goals[g] || process.argv[2] && process.argv[2] !== g) continue
  const P = new Planner(T, T.goals[g]), pl = P.plan(p.genes.map(x => C.from(x))); let r; try { r = P.simulate(pl) } catch (e) { r = e.kind ? `Short ${e.k} ${e.kind} ${e.kind === 'item' ? T.items[e.what] : e.what} ${e.amt}` : e.stack }
  n++; if (typeof r === 'string' || Math.abs(r / p.seconds - 1) > 1e-3) { bad++; if (bad < 30) console.log(g.padEnd(9), p.seconds.toFixed(1), typeof r === 'string' ? r : r.toFixed(1)) }
} console.log(n, 'plans,', bad, 'differ')
