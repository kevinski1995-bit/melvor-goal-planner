'use strict'
/* checks bound.js for fights: with random levels and random pieces no real fight is faster or brings more than the best case of Bound.kill
   node kill_check.js [sets of pieces] [seed] */
const T = JSON.parse(require('fs').readFileSync(__dirname + '/tables.json')), { Bound } = require('./bound.js'), { Planner } = require('./planner.js'), N = +process.argv[2] || 30
const goal = T.goals.all99, B = new Bound(T, goal), P = new Planner(T, goal, +process.argv[3] || 1), R = P.rng, sids = Object.keys(T.styles); let n = 0, bad = 0, near = 0
for (let k = 0; k < N; k++) {
  const st = P.root(), hi = 10 + R.int(90), lv = T.skills.map(() => 99); for (const s of P.cs) { const L = s === P.HP ? Math.max(10, hi) : Math.max(1, hi - R.int(15)); st.xp[s] = P.X(L); lv[s] = L } st.cm = undefined; st.ok = 0
  const share = R.next(), have = new Set(); for (const e of T.eq) if (R.next() < share) { have.add(e.i); st.items[e.i] = 1e6 } for (const [i] of T.food) { st.items[i] = 1e6; have.add(i) } for (const p of T.cpots) { have.add(p.i); st.items[p.i] = 1e6 } for (const [i] of T.bonepts) st.items[i] = 1e6; for (const i of P.runes) st.items[i] = 1e6; for (const z of T.ccons) { have.add(z.i); st.items[z.i] = 1e6 }
  for (const f of T.cfam) if (R.next() < 0.5 + share / 2) { have.add(f.i); st.items[f.i] = 1e6 } st.marks.fill(99); st.xp[P.SLAY] = P.X(99); lv[P.SLAY] = 99; const own = T.cfam.map((f, n) => n).filter(n => have.has(T.cfam[n].i)), pairs = T.csyn.filter(y => own.includes(y.a) && own.includes(y.b)), fam = R.next() < 0.7 && pairs.length ? (y => [y.a, y.b])(R.of(pairs)) : R.next() < 0.5 && own.length ? [R.of(own)] : [], task = R.next() < 0.5 ? 1 : 0
  const cast = l => { const z = l.map((_, n) => n).filter(n => l[n].level <= lv[P.MAG] && !(l[n].item >= 0 && !have.has(l[n].item))); return R.next() < 0.3 && z.length ? R.of(z) : -1 }, aur = cast(T.auras), cur = cast(T.curses)
  const eq = P.worn(st), lvA = P.levels(st), pr = T.prayers.map((p, i) => i).filter(i => T.prayers[i].level <= lv[P.PRAY]), c = P.variant(pr.length > 1 ? [R.of(pr), R.of(pr)].filter((x, i, l) => l.indexOf(x) === i) : [], R.next() < 0.5 ? R.int(T.cpots.length) : -1, task, fam, aur, cur, R.next() < 0.3 ? -1 : R.int(T.ccons.length)); B.cmods = null
  for (const a of T.acts) {
    if (a.kind !== 'combat' || a.dung !== undefined || a.tasks !== undefined || a.event || R.next() > 0.15) continue; const f = P.fight(st, a, lvA, eq, undefined, null, c); if (typeof f === 'string') continue
    const o = B.kill(a.mon, a.style, lv, have); n++; const say = (w, x, y) => { bad++; if (bad < 25) console.log(a.key, hi, w, x.toFixed(4), 'best case', y.toFixed(4)) }
    if (!o) { say('lost in the best case', 0, 0); continue } if (1 / f.aps < o.t * (1 - 1e-6)) say('time', 1 / f.aps, o.t); if (1 / f.aps < 1.3 * o.t) near++
    for (const [s, x] of [[a.skill, f.xp], ...f.xp2]) if (x / f.aps > ((o.xp.get(s) || 0) + (s === P.SUM ? o.side.xp / f.aps : 0) + (o.drain ? (1 / f.aps - o.t) * (o.drain.get(s) || 0) : 0)) * (1 + 1e-6)) say('xp ' + T.skills[s], x / f.aps, o.xp.get(s) || 0); { const x = f.gp / f.aps, y = o.gp + o.side.gp / f.aps + (o.drain ? (1 / f.aps - o.t) * o.drainGp : 0); if (x > y * (1 + 1e-6)) say('gp ' + P.vars[c].name, x, y) } { const x = P.item(f, T.coins) / f.aps, y = o.items.get(T.coins) || 0; if (x > y * (1 + 1e-6) + 1e-9) say('coins ' + P.vars[c].name, x, y) }
  }
}
console.log(n, 'fights,', bad, 'better than the best case,', near, 'within 30 %')
