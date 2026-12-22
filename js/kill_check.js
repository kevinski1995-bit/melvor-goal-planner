'use strict'
/* checks bound.js for fights: with random levels and random pieces no real fight is faster or brings more than the best case of Bound.kill
   node kill_check.js [sets of pieces] [seed] */
const T = JSON.parse(require('fs').readFileSync(__dirname + '/tables.json')), { Bound } = require('./bound.js'), { Planner } = require('./planner.js'), N = +process.argv[2] || 30
const goal = T.goals.all99, B = new Bound(T, goal), P = new Planner(T, goal, +process.argv[3] || 1), R = P.rng, sids = Object.keys(T.styles); let n = 0, bad = 0, near = 0
for (let k = 0; k < N; k++) {
  const st = P.root(), hi = 10 + R.int(90), lv = T.skills.map(() => 99); for (const s of P.cs) { const L = s === P.HP ? Math.max(10, hi) : Math.max(1, hi - R.int(15)); st.xp[s] = P.X(L); lv[s] = L } st.cm = undefined
  const share = R.next(), have = new Set(); for (const e of T.eq) if (R.next() < share) { have.add(e.i); st.items[e.i] = 1e6 } for (const [i] of T.food) { st.items[i] = 1e6; have.add(i) } for (const p of T.cpots) { have.add(p.i); st.items[p.i] = 1e6 } for (const [i] of T.bonepts) st.items[i] = 1e6; for (const i of P.runes) st.items[i] = 1e6
  const eq = P.worn(st), lvA = P.levels(st), pr = T.prayers.map((p, i) => i).filter(i => T.prayers[i].level <= lv[P.PRAY]), c = P.variant(pr.length > 1 ? [R.of(pr), R.of(pr)].filter((x, i, l) => l.indexOf(x) === i) : [], R.next() < 0.5 ? R.int(T.cpots.length) : -1, 0); B.cmods = null
  for (const a of T.acts) {
    if (a.kind !== 'combat' || a.dung !== undefined || R.next() > 0.15) continue; const f = P.fight(st, a, lvA, eq, undefined, null, c); if (typeof f === 'string') continue
    const o = B.kill(a.mon, a.style, lv, have); n++; const say = (w, x, y) => { bad++; if (bad < 25) console.log(a.key, hi, w, x.toFixed(4), 'best case', y.toFixed(4)) }
    if (!o) { say('lost in the best case', 0, 0); continue } if (1 / f.aps < o.t * (1 - 1e-6)) say('time', 1 / f.aps, o.t); if (1 / f.aps < 1.3 * o.t) near++
    for (const [s, x] of [[a.skill, f.xp], ...f.xp2]) if (x / f.aps > ((o.xp.get(s) || 0) + (o.drain ? (1 / f.aps - o.t) * (o.drain.get(s) || 0) : 0)) * (1 + 1e-6)) say('xp ' + T.skills[s], x / f.aps, o.xp.get(s) || 0); if (f.gp / f.aps > o.gp * (1 + 1e-6)) say('gp', f.gp / f.aps, o.gp)
  }
}
console.log(n, 'fights,', bad, 'better than the best case,', near, 'within 30 %')
