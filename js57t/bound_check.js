'use strict'
/* checks the assumption behind bound.js: for random sets of bonuses an action is never better than base + the sum of the largest gains.
   node bound_check.js goal,goal.. [sets per action]     prints the worst violations */
const fs = require('fs'), path = require('path'), { Bound } = require('./bound.js'), T = JSON.parse(fs.readFileSync(__dirname + '/tables.json'))
for (const g of (process.argv[2] || 'wc40').split(',')) {
  const B = new Bound(T, T.goals[g]), N = +process.argv[3] || 20, bad = new Map(); let n = 0
  B.probe = ({ a, L, g0, base, mine, parts, combos, slot3, used, least }) => {
    for (let k = 0; k < N; k++) {
      const p = Math.random(), S = [], slots = new Set(), have = new Set(), m = mine.length && Math.random() < 0.8 ? Math.floor(Math.random() * (mine.length + 1)) : 0; for (let i = 0; i < m; i++) S.push(mine[i][2])
      const P = parts.filter(z => z[0] === 'p'), np = Math.floor(Math.random() * (P.length + 1)); P.slice(0, np).forEach(z => S.push(z[2])); const own = new Set(parts.filter(z => z[0] === 'b' && !z[3] && Math.random() < p).map(z => z[1]))
      for (const g of [...own]) for (const h of T.boosts[g].anc) own.add(h)
      for (const z of parts) { if (z[0] === 'p') continue; if (z[0] === 'b' && !z[3]) { if (own.has(z[1])) S.push(z[2]); continue } if (Math.random() > p || slots.has(z[3]) || S.includes(z[2])) continue; slots.add(z[3]); S.push(z[2]) }
      for (const c of combos.slice().sort(() => Math.random() - 0.5)) { const q = 'c' + slot3(c); if (Math.random() > p || slots.has(q)) continue; slots.add(q); S.push(c.mods) }
      const r = B.per(a, [...g0, ...S], L), sum = f => S.reduce((s, l) => s + f(used.get(l) || { t: 0, xp: 0, gp: 0, mk: 0, items: new Map() }), 0), put = (w, x, b) => { if (x > 1e-6 * (1 + Math.abs(b))) { const k = a.kind + ' ' + w, o = bad.get(k); if (!o || x / Math.max(1e-9, Math.abs(b)) > o[0]) bad.set(k, [x / Math.max(1e-9, Math.abs(b)), a.key, L, JSON.stringify(S).slice(0, 400)]) } }; n++
      put('time', Math.max(base.t - sum(o => o.t), least - 0.025) - r.t, r.t); put('xp', r.xp - base.xp - sum(o => o.xp), r.xp); put('gp', r.gp - base.gp - sum(o => o.gp), r.gp); put('mastery', r.mk - base.mk - sum(o => o.mk), r.mk)
      for (const [i, q] of r.items) put('item ' + T.items[i], q - (base.items.get(i) || 0) - sum(o => o.items.get(i) || 0), q)
    }
  }
  const pl = JSON.parse(fs.readFileSync(path.join(__dirname, '../runs/plans', g + '.json'))); B.program(T.goals[g], pl.seconds, {}); console.log(g, n, 'sets', bad.size ? '' : 'no violation'); for (const [k, v] of bad) console.log('  ', k, (100 * v[0]).toFixed(2) + ' %', ...v.slice(1))
}
