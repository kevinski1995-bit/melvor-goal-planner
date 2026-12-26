/* node js/pace.js [folder with plans]: how soon every level of every skill is reached in the stored plans, the best of all of them, in seconds from the start of a new character. Written to tables.json as `pace` (a list of 100 times per skill, 0 = nobody trains it). The planner takes it as what training costs at most (Planner.lt): the prices of a moment only know the fights that can be won and the bonuses that are there at that moment. Run it again after extend.js and when the plans have become a good deal shorter */
const fs = require('fs'), path = require('path'), FILE = path.join(__dirname, 'tables.json'), { LEVELS } = require('./convert.js')
function pace(T, dir) {
  const nS = T.skills.length, X = L => Math.floor(Array.from({ length: L - 1 }, (_, n) => Math.floor(n + 1 + 300 * 2 ** ((n + 1) / 7))).reduce((a, b) => a + b, 0) / 4), best = Array.from({ length: nS }, () => LEVELS.map(() => Infinity)); let plans = 0
  for (const f of fs.readdirSync(dir)) { if (!f.endsWith('.json')) continue; let d; try { d = JSON.parse(fs.readFileSync(path.join(dir, f))) } catch { continue } if (!d.way || !T.goals[d.goal]) continue; plans++; d.way.xp.forEach((l, s) => l.forEach((t, k) => { if (t >= 0 && t < best[s][k]) best[s][k] = t })) }
  for (const l of best) for (let k = l.length - 2; k >= 0; k--) if (l[k] > l[k + 1]) l[k] = l[k + 1]
  T.pace = best.map(l => { const o = new Array(100).fill(0); if (l[l.length - 1] === Infinity) return o; let k = 0; for (let L = 2; L <= 99; L++) { while (LEVELS[k] < L) k++; const a = k ? LEVELS[k - 1] : 1, b = LEVELS[k], ta = k ? l[k - 1] : 0, tb = l[k]; o[L] = Math.round(ta + (tb - ta) * (X(L) - X(a)) / (X(b) - X(a))) } return o }); return plans
}
/* the order in which the pool pays masteries comes from what they cost a new character (Planner.fixedCost). It is written down once, without `pace`: a plan for masteries would no longer play as it was stored if the estimates changed */
const order = raw => { const T = JSON.parse(raw); if (T.mfix) return T.mfix; delete T.pace; const { Search } = require('./search.js'); return Array.from(new Search(T, Object.values(T.goals)[0], 1).fixedCost()) }
module.exports = { pace, order }
if (require.main === module) {
  const raw = fs.readFileSync(FILE), T = JSON.parse(raw), mfix = order(raw), n = pace(T, process.argv[2] || path.join(__dirname, '../runs/plans')), s = JSON.stringify({ ...T, mfix }); fs.writeFileSync(FILE + '.tmp', s); fs.renameSync(FILE + '.tmp', FILE); fs.writeFileSync(FILE + '.gz', require('zlib').gzipSync(s, { level: 9 }))
  console.log(n, 'plans;', T.skills.map((x, s) => x.replace(/^.*:/, '') + ' ' + (T.pace[s][99] / 3600).toFixed(0) + ' h').join(', '))
}
