#!/usr/bin/env node
'use strict'
/* What another stored plan has reached on its way before a goal's own plan gets there: the goal takes the beginning of that plan, which is made lean then (clean, forgo, omit, unload). The search of a goal never looks at the plans of other
   goals by itself, except behind them (nest.js), so a find for one goal reached the others only by chance: Gods Enhancement III Augmented stood at 1542 h while another plan had it after 993.
   (A plan with a larger mastery pool, _over, is no beginning for a goal without it.)
   node js/ahead.js [seconds per goal, 20] [goals at most, 12] [goal,goal]      Every plan is played once to see what it reaches (about 0.4 s each), later only those that have changed */
const fs = require('fs'), os = require('os'), path = require('path'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js'), { share } = require('./spread.js')
const D = process.env.PLANS || path.join(__dirname, '../runs/plans'), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T), H = 3600, secs = +process.argv[2] || 20, most = +process.argv[3] || 12, just = process.argv[4] && process.argv[4].split(',')
const memo = path.join(os.tmpdir(), 'ahead.json'), known = (() => { try { return JSON.parse(fs.readFileSync(memo)) } catch { return {} } })(), save = () => { fs.writeFileSync(memo + '.tmp' + process.pid, JSON.stringify(known)); fs.renameSync(memo + '.tmp' + process.pid, memo) }, load = g => { try { return JSON.parse(fs.readFileSync(path.join(D, g + '.json'))) } catch { return null } }
const met = (G, s) => G.xp.every(([i, x]) => s.xp[i] + 1e-6 >= x) && G.items.every(([i, x]) => s.items[i] + 1e-6 >= x) && G.mxp.every(([m, x]) => s.mxp[m] + 1e-6 >= x) && (G.own || []).every(b => s.own[b])
const names = fs.readdirSync(D).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).filter(g => T.goals[g]), goals = names.filter(g => !T.goals[g].gp && !T.goals[g].fill), plans = {}, t0 = Date.now(), all = Object.keys(T.goals).filter(g => !T.goals[g].gp && !T.goals[g].fill); let t1 = t0
if (known[''] !== all.length) { for (const h in known) delete known[h]; known[''] = all.length }      // other goals than last time: what the plans reach has to be looked up again
for (const h of names) {      // what each plan reaches: { goal: [seconds, blocks] }
  const d = load(h); if (!d || !d.genes || d.model !== modelOf(T.goals[h])) continue; plans[h] = d.seconds; if (known[h] && known[h].seconds === d.seconds) continue
  const P = new Search(T, T.goals[h], 1), p = P.plan(d.genes.map(x => C.from(x))), reach = {}; try { P.simulate(p) } catch { known[h] = { seconds: d.seconds, reach }; continue }
  if (Math.abs(p.T - d.seconds) > 0.5) {      // the time that is written down is not what the plan plays: put right
    const now = load(h); if (now && now.seconds === d.seconds) { fs.writeFileSync(path.join(D, h + '.json.tmpa'), JSON.stringify({ ...d, seconds: p.T, events: C.events(P, p), way: C.way(P, p) })); fs.renameSync(path.join(D, h + '.json.tmpa'), path.join(D, h + '.json')); console.log(h, 'plays', p.T.toFixed(1), 's, not', d.seconds.toFixed(1)); plans[h] = d.seconds = p.T }
  } const S = p.snap, N = p.genes.length
  for (const g of all) { const G = T.goals[g]; if (g === h || !met(G, S[N][1])) continue; let a = 0, b = N; while (a < b) { const m = a + b >> 1; if (met(G, S[m][1])) b = m; else a = m + 1 } reach[g] = [S[a][0], a] } known[h] = { seconds: d.seconds, reach }; if (Date.now() - t1 > 60000) { save(); t1 = Date.now() }
}
save(); const list = []
for (const g of goals) { if (just && !just.includes(g) || !plans[g]) continue; let best = null; for (const h in plans) { const z = !(h.endsWith('_over') && !g.endsWith('_over')) && known[h] && known[h].reach[g]; if (z && (!best || z[0] < best[0])) best = [...z, h] } if (best && best[0] < 0.998 * plans[g] - 30) list.push([plans[g] - best[0], g, ...best]) }
list.sort((a, b) => b[0] - a[0]); console.log(`${names.length} plans looked at in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${list.length} goals reached earlier elsewhere`)
for (const [, g, t, k, h] of list.slice(0, most)) {
  const G = T.goals[g], P = new Search(T, G, Date.now() % 1e6), was = plans[g], src = load(h); if (!src || src.seconds !== plans[h]) continue; share(P, C, g, D, modelOf(G)); let q = P.plan(src.genes.slice(0, k).map(x => C.from(x)).map(x => x.k === 'do' && x.u[0] === 'goal' ? null : x).filter(Boolean)); P.due = Date.now() + 1000 * Math.max(20, secs); let ok; try { ok = P.repair(q, was, 0, 2000) } finally { P.due = 0 }
  if (!ok) { console.log(g, (was / H).toFixed(1), 'the beginning of', h, 'does not do:', q.why && q.why.kind); continue } const w = P.plan(P.clean(q)); if (P.repair(w, q.T + 1, 0, 60)) q = w; const first = q.T; P.publish(q)
  q = P.forgo(q, secs * 0.5).p; q = P.omit(q, secs * 0.25).p; if (P.loot < Infinity) q = P.unload(q, secs * 0.25); P.publish(q); console.log(g, (was / H).toFixed(1), '->', (first / H).toFixed(1), '->', (q.T / H).toFixed(1), `h, the beginning of ${h} (${(t / H).toFixed(1)} h, ${k} blocks)`)
}
