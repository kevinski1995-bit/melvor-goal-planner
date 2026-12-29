// node [v8 flags] bpass.js <dist/> <n> <rounds> <goal=plan> ..: the same work several times in one process, each time with new tables (all caches empty): how fast is the code when it is warm?
const { state } = require('/tmp/m17/wk.js'), fs = require('fs'), H = 3600, all = JSON.parse(fs.readFileSync('/tmp/m17/ev/goalsq.json')), [, , D, n, rounds, ...jobs] = process.argv
const raw = fs.readFileSync(D + 'tables.json', 'utf8'), seeds = JSON.parse(fs.readFileSync(D + 'seeds.json')), self = { postMessage(m) { if (m.type === 'meta') self.ready() } }, code = fs.readFileSync(D + 'worker.js', 'utf8'), at = code.lastIndexOf('self.onmessage = e =>')
new Function('self', 'VAR', 'setInterval', code.slice(0, at) + 'self.api = { root, goalOf, from, GoalSearch, reserve, get T() { return T }, Core }; ' + code.slice(at))(self, '', () => {}); const api = self.api, main = async () => { const out = [], t00 = performance.now(), only = process.env.ONLYFIRST
for (let r = 0; r < +rounds; r++) { const row = []; for (const j of jobs) { const [name, file] = j.split('='), d = JSON.parse(fs.readFileSync(file)); const meta = new Promise(r => self.ready = r); self.onmessage({ data: { type: 'init', tables: JSON.parse(raw), seeds } }); await meta
  const T = api.T, m = { goals: all[name], state: state(T), loot: 1800 }; T.loot = T.stock = 1800; const goal = api.goalOf(m.goals), core = new api.Core(T, goal); api.reserve(1.4); const P = new api.GoalSearch(T, goal, 5, api.root(core, m.state)); P.occ = m.state.occ || 0; P.loot = 1800; let p = P.plan(api.from(d.genes)); 
  const c0 = process.cpuUsage(), t0 = performance.now(); P.estimate(); if (!P.repair(p, Infinity, 0, 80)) { console.log(name, 'does not play'); continue } let sum = 0; P.slims = false
  for (let k = 0; k < +n; k++) { const z = P.mutate(p); if (!z) continue; const q = z[1]; if (P.repair(q, p.T * 1.03, Math.min(z[2], q.snap.length - 1), 40)) { sum += q.T; if (q.T < p.T) p = q } }
  const c = process.cpuUsage(c0); row.push(`${((performance.now() - t0) / 1000).toFixed(2)}/${((c.user + c.system) / 1e6).toFixed(2)}`); if (!r) out.push(sum.toFixed(1)) }
  console.log('round', r, 'wall/cpu s:', row.join('  '), ' mem', (process.memoryUsage().rss / 1e6).toFixed(0)) }
console.log('sums', out.join(' '), 'all', ((performance.now() - t00) / 1000).toFixed(1)) }
main()
