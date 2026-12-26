'use strict'
/* The fights of a long plan belong to its end: with the last levels, the best gear and full stocks a combat skill is trained up to three times as fast as when it is first asked for.
   node finale.js <goal> [seconds] [seed]
   The search changes one block at a time and never finds this, because one skill moved alone keeps the weak mix of fights. Here all of it is laid out anew at once: which fights, and how long each, is a small linear program
   (every fight gives experience in several skills and uses up prayer points, food, runes, arrows and potions, of which some are left over); what the plan needs before stays, up to some level. */
const fs = require('fs'), path = require('path'), luck = P => P.newest ? 0.15 + 0.85 * P.rng.next() : 1
/* min c x with A x >= b, x >= 0 and all c >= 0; few rows, many columns [c, [a0, a1, ..]]: dual simplex, begins with x = 0. Returns x per column, or null if there is no way */
const cover = (cols, b) => {
  const m = b.length, n = cols.length, B = [...b.keys()].map(i => n + i), I = b.map((_, i) => b.map((_, j) => i === j ? -1 : 0)), x = b.map(v => -v), y = new Float64Array(m), size = b.map(v => 1e-9 * (1 + Math.abs(v)))
  for (let turn = 0; turn < 60 * m; turn++) {
    let r = -1, low = 1e-7; for (let i = 0; i < m; i++) { const v = -x[i] / (1e-6 / 1e-9 * size[B[i] >= n ? B[i] - n : i]); if (v > low) { low = v; r = i } } if (r < 0) { const o = new Float64Array(n); for (let i = 0; i < m; i++) if (B[i] < n) o[B[i]] = Math.max(0, x[i]); return o }
    y.fill(0); for (let i = 0; i < m; i++) if (B[i] < n) { const c = cols[B[i]][0]; for (let j = 0; j < m; j++) y[j] += c * I[i][j] }
    const R = I[r], inside = new Set(B); let q = -1, best = Infinity; const look = (j, al, d) => { if (al < -1e-13) { const t = Math.max(0, d) / -al; if (t < best - 1e-15) { best = t; q = j } } }
    for (let j = 0; j < n; j++) if (!inside.has(j)) { const [c, a] = cols[j]; let al = 0, d = c; for (let i = 0; i < m; i++) { al += R[i] * a[i]; d -= y[i] * a[i] } look(j, al, d) } for (let i = 0; i < m; i++) if (!inside.has(n + i)) look(n + i, -R[i], y[i])
    if (q < 0) return null; const w = I.map(row => { if (q >= n) return -row[q - n]; const a = cols[q][1]; let s = 0; for (let j = 0; j < m; j++) s += row[j] * a[j]; return s }), pv = w[r]
    for (let j = 0; j < m; j++) R[j] /= pv; x[r] /= pv; for (let i = 0; i < m; i++) if (i !== r && w[i] !== 0) { const f = w[i], row = I[i]; for (let j = 0; j < m; j++) row[j] -= f * R[j]; x[i] -= f * x[r] } B[r] = q
  } return null
}
/* a fight with the prayers, potion, scroll, familiars, spell, aurora and curse that together give the most experience in skill s for all the time they cost: one kind of choice after the other, twice. [action, variant, rates], with and without a slayer task */
const dress = (P, st, a, c0, s, lam = 1) => {      // lam: how much the costs count, less where a lot is in stock
  const T = P.T, at = T.styles[a.style].at, lv = P.levels(st), eq = P.worn(st), all = l => l.map((_, n) => n), used = (r, i) => r.neg.some(n => r.it[n] === i && r.iq[n] < 0) && P.ci[i] < 1e15
  const val = c => { const r = P.fight(st, a, lv, eq, eq.k, P.finiteOpen, c); if (typeof r === 'string' || !P.vars[c].reqs.every(q => P.has(st, q) || q[0] === 2 && used(r, q[1]))) return null; let w = 1 + (r.need || 0) * P.cf + r.pp * P.cb; for (const n of r.neg) w += -r.iq[n] * Math.min(P.ci[r.it[n]], P.mat[r.it[n]] ? P.mat[r.it[n]] * P.cg : 1e18); const y = P.xpr(a, r, s); return y > 0 && w < 1e6 ? [y / (1 + lam * (w - 1)), c, r] : null }
  let b = val(c0); if (!b) return []; const kinds = [() => [[], ...P.pairs(st, at).map(c => P.vars[c].pr)].map(pr => ({ pr })), () => [-1, ...all(T.cpots)].map(pot => ({ pot })), () => [-1, ...all(T.ccons)].map(con => ({ con })), () => [[], ...all(T.cfam).map(n => [n]), ...T.csyn.map(y => [y.a, y.b])].map(fam => ({ fam }))]
  if (at === 'magic') kinds.unshift(() => [{ spl: -1 }, ...T.spells.flatMap((z, n) => z.id.endsWith('~') || z.level > lv[P.cs.indexOf(P.MAG)] ? [] : [{ spl: n, ...z.book ? { cur: -1 } : {} }])], () => [-1, ...all(T.auras)].map(aur => ({ aur })), () => [-1, ...all(T.curses)].map(cur => ({ cur })))
  for (let turn = 0; turn < 2; turn++) { const was = b[0]; for (const k of kinds) { const v = P.vars[b[1]]; for (const o of k()) { const z = val(P.vary(v, o)); if (z && z[0] > b[0] * 1.001) b = z } } if (b[0] < was * 1.002) break }
  return [b, val(P.vary(P.vars[b[1]], { task: P.vars[b[1]].task ? 0 : 1 }))].filter(Boolean).map(z => [a, z[1], z[2]])
}
/* the fights worth a look at a state: the best few of every style by a quick estimate, with all their variants that need nothing but what they use up, and the very best of them dressed up. [action, variant, rates] */
const arena = (P, st, few = 14, only = null) => {      // only: styles
  const T = P.T, S = P.live(st), by = new Map(), out = [], cost = r => 1 + (r.need || 0) * P.cf + r.pp * P.cb; if (!P.byItem) P.src(st, 'xp', P.STR)
  for (const a0 of P.fights_) { if (a0.event || only && !only.has(a0.style) || !a0.reqs.every(q => P.has(st, q))) continue; const v = P.quick(S, a0, false); if (!(v > 0)) continue; if (!by.has(a0.style)) by.set(a0.style, []); by.get(a0.style).push([v, a0]) }
  for (const [sid, l] of by) {
    const top = []; for (const [, a] of l.sort((x, y) => y[0] - x[0]).slice(0, few)) { let b = null; for (const [r, , rq, c] of P.fightsOf(S, a)) if (rq.every(q => P.has(st, q) || q[0] === 2 && r.neg.some(n => r.it[n] === q[1] && r.iq[n] < 0) && P.ci[q[1]] < 1e15)) { out.push([a, c, r]); const y = P.xpr(a, r, a.skill) / cost(r); if (y > 0 && (!b || y > b[0])) b = [y, a, c] } if (b && a.tasks === undefined && a.dung === undefined) top.push(b) }
    const age = sid + P.levels(st).map(l => Math.floor(l / 10)).join(), known = (P.dressed_ ||= new Map()).get(age); if (known) { for (const [a, c] of known) { const r = P.fight(st, a, P.levels(st), P.worn(st), P.worn(st).k, P.finiteOpen, c); if (typeof r !== 'string') out.push([a, c, r]) } continue } const mine = []; for (const [, a, c] of top.sort((x, y) => y[0] - x[0]).slice(0, 3)) for (const lam of [1, 0.3, 0.02]) for (const z of dress(P, st, a, c, a.skill, lam)) if (!mine.some(m => m[0] === a && m[1] === z[1])) mine.push(z); P.dressed_.set(age, mine.map(z => [z[0], z[1]])); out.push(...mine)
  } return out
}
const finale = (P, p, secs, found = p => P.publish?.(p), log = process.env.LOG, only = 0, polish = +process.env.POLISH || 0) => {      // only: the level up to which the training stays where it is, instead of several in turn
  const T = P.T, R = P.rng, end = Date.now() + secs * 1000, stat = { tried: 0, ok: 0, from: p.T }, PRAY = P.PRAY, SK = [P.ATT, P.STR, P.DEF, P.HP, P.RNG, P.MAG, PRAY, P.SLAY], goal = s => P.goal.xp.reduce((m, [z, x]) => z === s ? Math.max(m, x) : m, 0), want = SK.filter(s => goal(s) > P.X(60)); if (want.length < 2) return { p, stat }
  const NX = T.skills.length, level = x => P.level(x), dur = (q, k) => q.snap[k + 1][0] - q.snap[k][0], main = x => { const a = P.act(x.a); return a.kind === 'combat' && a.tasks === undefined ? a.skill : a.kind === 'combat' ? T.skills.indexOf(T.skills[a.skill]) : -1 }
  /* the plan without the training of some combat skills beyond a level: blocks for experience or for a time. What is bought for such a level (capes) comes along */
  const thin = (L, spells, set, SK5, j) => {      // j: where the fights will come in
    const x9 = L > 1 ? P.X(L) : 0, before = [], after = [], buys = []; let first = -1, gone = 0; const lost = new Map(), asks = x => (x.k === 'item' ? P.shop.get(x.i)?.[3] : x.k === 'buy' ? T.boosts[x.g]?.reqs : null)?.filter(q => q[0] === 0 && set.has(q[1]) && q[2] > x9) || []
    p.genes.forEach((x, k) => {
      const g = k < j ? before : after, l = first < 0 || k >= j ? [] : asks(x); if (l.length) return void buys.push([x, l]); if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'xp' && x.u[0] !== 'sec') return void g.push(x); const a = P.act(x.a), s = x.u[0] === 'xp' ? x.u[1] : a.skill, A = p.snap[k][1].xp, B = p.snap[k + 1][1].xp
      if (first >= 0 && x.u[0] === 'xp' && !SK5.includes(s) && SK.includes(s) && x.u[2] > x9) return; if (!set.has(s) || a.kind !== 'combat' && !(spells && s === P.MAG)) return void g.push(x)      // (what the fights bring along is only asked for at the end)
      if (B[s] <= x9) return void g.push(x); if (first < 0) first = Math.min(k, j); gone += dur(p, k); if (k < j) for (const z of SK) lost.set(z, (lost.get(z) || 0) + B[z] - A[z]); if (A[s] < x9 * 0.98 && k < j) g.push({ ...x, u: ['xp', s, x9] })
    }); return { before, after, first, gone, lost, buys }
  }
  /* where they come: at the end, or before the first purchase from some time on that takes slayer coins, or anywhere in the second half */
  const place = () => {
    const N = p.genes.length, w = R.next(); if (w < 0.4) return N; const t = p.T * (0.5 + 0.5 * R.next()); let k = 0; while (k < N && p.snap[k][0] < t) k++; if (w > 0.8) return k
    for (let i = k; i < N; i++) if (p.snap[i][1].items[T.coins] > p.snap[i + 1][1].items[T.coins] + 2e4) return i; return N
  }
  /* which fights, how long: experience still missing in every skill, what is in stock is free, more of it costs what it takes to make */
  const lay = (st, miss, fights) => {
    const goods = new Map(), rows = want.map(s => Math.max(0, miss(s))), nx = want.length, row = i => { if (!goods.has(i)) { goods.set(i, rows.length); rows.push(-(i === 'food' ? T.food.reduce((s, [j]) => s + st.items[j] * P.foodHeal[j], 0) : i === 'pray' ? T.bonepts.reduce((s, [j, h]) => s + st.items[j] * h, 0) : st.items[i])) } return goods.get(i) }
    const use = fights.map(([a, , r]) => { const o = new Map(), put = (i, v) => { const n = row(i); o.set(n, (o.get(n) || 0) + v) }; if (r.need > 0) put('food', -r.need); if (r.pp > 0) put('pray', -r.pp); for (let n = 0; n < r.n; n++) { const i = r.it[n], v = r.iq[n]; if (v > 0 && P.bonePt[i] > 0) { if (goods.has('pray')) put('pray', v * P.bonePt[i]) } else if (v < 0 && !(P.bonePt[i] > 0) && !T.food.some(f => f[0] === i)) put(i, v) } return o })
    const m = rows.length, cols = fights.map(([a, , r], n) => { const v = new Array(m).fill(0); want.forEach((s, k) => { v[k] = P.xpr(a, r, s) }); for (const [k, q] of use[n]) v[k] = q; return [1, v] })
    for (const [i, k] of goods) { const v = new Array(m).fill(0); v[k] = 1; const c = i === 'food' ? P.cf : i === 'pray' ? P.cb : Math.min(P.ci[i], P.mat[i] ? P.mat[i] * P.cg : 1e18); if (c < 1e15) cols.push([c, v]) }
    const x = cover(cols, rows); return x && fights.map((f, n) => [x[n], ...f]).filter(z => z[0] > 60)
  }
  let tries = 0; const seen = new Map()
  while (Date.now() < end) {
    if (P.newest) p = P.newest(p)
    const L = only || R.of([70, 80, 85, 90, 90, 93, 95, 95, 97]), spells = R.next() < 0.4, SK5 = SK.filter(s => want.includes(s) && T.acts.some(a => a.kind === 'combat' && a.skill === s)), set = new Set(R.next() < 0.2 || process.env.ALL ? SK5 : SK5.filter(() => R.next() < 0.35)), j = place(), { before, after, first, gone, lost, buys } = thin(L, spells, set, SK5, j); if (first < 0 || gone < 1800) { if (++tries > 40) break; continue }
    const y = p.genes[j] || p, E = P.copy(p.snap[j][1]); let fights = seen.get(y); if (!fights || Math.abs(fights.t - p.snap[j][0]) > 36000) { P.estimate(E); seen.set(y, fights = { E, t: p.snap[j][0], l: arena(P, E), c: P.priced() }) } else P.priced(fights.c)
    const l = lay(E, s => goal(s) - E.xp[s] + (lost.get(s) || 0), fights.l); if (!l) break; let left = buys.slice(); const bought = s => { left = left.map(([x, q]) => [x, q.filter(z => z[1] !== s || z[2] > goal(s))]); add.push(...left.filter(z => !z[1].length).map(z => z[0])); left = left.filter(z => z[1].length) }
    // one block after the other, skill by skill: up to the experience that leaves the rest to the next ones
    const of = new Map(); for (const z of l) { const s = z[1].skill; if (!of.has(s)) of.set(s, []); of.get(s).push(z) } const order = [...of.keys()].map(s => [R.next() + (of.get(s).some(z => T.styles[z[1].style].gain.length > 1) ? -1 : 0), s]).sort((a, b) => a[0] - b[0]).map(z => z[1]), add = []
    for (const s of order) { const f = of.get(s).sort(() => R.next() - 0.5); let top = goal(s); const q = []; for (let n = f.length - 1; n >= 0; n--) { const [t, a, c, r] = f[n]; q.unshift({ k: 'do', a: a.key, c, u: ['xp', s, top] }); top = Math.max(1, top - t * P.xpr(a, r, s)) } add.push(...q); bought(s) }
    for (const s of want) if (!of.has(s)) { const z = fights.l.map(([a, c, r]) => [P.xpr(a, r, s) / (1 + r.need * P.cf + r.pp * P.cb), a, c]).sort((x, y) => y[0] - x[0])[0]; if (z && z[0] > 0) { add.push({ k: 'do', a: z[1].key, c: z[2], u: ['xp', s, goal(s)] }); bought(s) } }      // only if the others leave something
    const q = P.clone(p); q.genes = [...before, ...add, ...after]; stat.tried++; const c0 = Date.now(), due = P.due; P.due = Math.min(end + 5000, c0 + 60000); let ok = P.repair(q, p.T * 1.05, first, 2000); P.due = due; const t1 = q.T; let o = q; if (ok) o = P.strip(q)
    if (log) { console.log('finale:', [...set].map(s => T.skills[s].split(':')[1].slice(0, 5)).join('+'), 'from level', L, spells ? 'and spells' : '', 'at', (p.snap[j][0] / 3600).toFixed(0), 'h,', (gone / 3600).toFixed(1), 'h of', (l.reduce((s, z) => s + z[0], 0) / 3600).toFixed(1), 'h,', ok ? ((t1 - p.T) / 3600).toFixed(2) + ' h' : (q.why?.kind + ' ' + (T.items[q.why?.what] || q.why?.what) + ' block ' + q.why?.k + ' of ' + q.genes.length), Date.now() - c0, 'ms'); if (log > 1) for (const [t, a, c, r] of l) console.log('  ', (t / 3600).toFixed(1).padStart(6), 'h', a.key, P.vars[c].name || '-', want.map(s => T.skills[s].split(':')[1].slice(0, 4) + ' ' + (P.xpr(a, r, s) * 3.6).toFixed(0)).filter(z => !/ 0$/.test(z)).join(' ')) }
    // the plan around it is still made for the old order: some rounds of what usually finds the rest, before it is judged
    if (ok && polish && o.T < p.T * 1.05) {
      const S = require('./spread.js'), near = P.newest, t0 = Date.now(), T0 = o.T; P.newest = null; const none = () => { }, steps = [n => P.forgo(o, n, none), n => S.trim(P, o, n, none), n => S.coins(P, o, n, none), n => S.later(P, o, n, none, 0)]; let w = polish / 8, line = ''
      for (let n = 0; Date.now() - t0 < polish * 1000 && Date.now() < end + polish * 500; n++) { const t = o.T, c = Date.now(), r = steps[n % steps.length](w); o = r.p || r; line += ` ${['forgo', 'trim', 'coins', 'later'][n % 4]} ${((o.T - t) / 3600).toFixed(1)}/${((Date.now() - c) / 1000).toFixed(0)}`; if (n >= 3 && o.T - p.T > 0.6 * (T0 - p.T) && T0 > p.T) break }
      P.newest = near; if (log) console.log('  polished', ((T0 - p.T) / 3600).toFixed(2), '->', ((o.T - p.T) / 3600).toFixed(2), 'h |' + line)
    }
    if (ok && P.score(o) < P.score(p) - 1e-3) { stat.ok++; p = o; found(p) }
  } return { p, stat }
}
/* the long fights of a plan with another enemy and all that goes with it (style, prayers, potion, spell, slayer task): what is best at the time of the block, by an estimate of all it costs and of what it brings along
   for later blocks; the first few are tried */
const refight = (P, p, secs, found = p => P.publish?.(p), log = process.env.LOG) => {
  const T = P.T, end = Date.now() + secs * 1000, stat = { tried: 0, ok: 0, from: p.T }, SK = [P.ATT, P.STR, P.DEF, P.HP, P.RNG, P.MAG, P.PRAY, P.SLAY], goal = s => P.goal.xp.reduce((m, [z, x]) => z === s ? Math.max(m, x) : m, 0), done = new Map(), by = s => new Set(Object.keys(T.styles).filter(n => T.styles[n].gain.some(z => z[0] === s)))
  while (Date.now() < end) {
    if (P.newest) p = P.newest(p); const N = p.genes.length, dur = k => p.snap[k + 1][0] - p.snap[k][0]; let b = -1, w = 0; p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI' || !['xp', 'sec', 'marks'].includes(x.u[0]) || P.act(x.a).kind !== 'combat' || dur(k) < 1800) return; const z = dur(k) * luck(P) / (1 + 4 * (done.get(x.a + x.u[0] + x.u[1]) || 0)); if (z > w) { w = z; b = k } }); if (b < 0) break
    const x = p.genes[b], id = x.a + x.u[0] + x.u[1]; done.set(id, (done.get(id) || 0) + 1); if (done.get(id) > 3) break; const [t0, s0] = p.snap[b], [t1, s1] = p.snap[b + 1], D = t1 - t0, a0 = P.act(x.a), s = x.u[0] === 'xp' ? x.u[1] : a0.skill, E = p.snap[N][1], st = P.copy(s0); P.estimate(st)
    const now = P.fight(st, a0, P.levels(st), P.worn(st), P.worn(st).k, P.finiteOpen, x.c || 0); if (typeof now === 'string') continue; const cost = P.costs(p, b), side = SK.filter(q => q !== s && goal(q) > 0).map(q => { let d = 0, e = 0; for (let k = b + 1; k < N; k++) { const y = p.genes[k]; if (y.k === 'do' && y.u[0] === 'xp' && y.u[1] === q) { d += dur(k); e += p.snap[k + 1][1].xp[q] - p.snap[k][1].xp[q] } } return [q, d, e, Math.max(0, E.xp[q] - goal(q))] })
    const coins = p.genes.reduce((o, y, k) => k > b && y.k === 'do' && y.u[0] === 'have' && y.u[1] === T.coins ? [o[0] + dur(k), o[1] + p.snap[k + 1][1].items[T.coins] - p.snap[k][1].items[T.coins], o[2]] : o, [0, 0, E.items[T.coins]]), v0 = P.xpr(a0, now, s), y0 = v0 * D; if (!(v0 > 0)) continue; const total = (a, r) => { const v = P.xpr(a, r, s); if (!(v > 0)) return Infinity; const d = y0 / v; let t = d * (1 + (r.need || 0) * P.cf + r.pp * P.cb - r.gp * cost.gp); for (const n of r.neg) t += -r.iq[n] * d * P.price_(p, cost, r.it[n], -r.iq[n] * d)
      for (const [q, dq, eq, more] of side) { const z = P.xpr(a, r, q) * d - P.xpr(a0, now, q) * D; if (z > 0) { if (eq > 0) t -= Math.min(1, z / eq) * dq } else t += Math.max(0, -z - more) / 20 } const z = P.item(r, T.coins) * d - P.item(now, T.coins) * D; return t + (z > 0 ? coins[1] > 0 ? -Math.min(1, z / coins[1]) * coins[0] : 0 : Math.max(0, -z - coins[2]) / 8) }
    const T0 = total(a0, now), l = arena(P, st, 14, by(s)).map(([a, c, r]) => [total(a, r), a, c, r]).filter(z => z[0] < T0 - 0.01 * D && !(z[1] === a0 && z[2] === (x.c || 0))).sort((y, z) => y[0] - z[0]), pick = [], kinds = new Map(); for (const z of l) { const n = kinds.get(z[1]) || 0; if (n < 2 && pick.length < 6) { pick.push(z); kinds.set(z[1], n + 1) } }
    let q9 = null; for (const [t, a, c, r] of pick) { if (Date.now() > end) break; const q = P.clone(p); q.genes[b] = { ...x, a: a.key, c, ...(x.u[0] === 'sec' ? { u: ['xp', s, s1.xp[s]] } : {}) }; stat.tried++; const c0 = Date.now(), ok = P.repair(q, (q9 || p).T, b, 60)
      if (log > 1 || log && ok) console.log('refight', b, `${(D / 3600).toFixed(1)} h`, x.a, P.vars[x.c || 0].name || '-', '->', a.key, P.vars[c].name || '-', `${(v0 * 3.6).toFixed(0)}k -> ${(P.xpr(a, r, s) * 3.6).toFixed(0)}k, hoped`, ((t - T0) / 3600).toFixed(1), 'h:', ok ? ((q.T - p.T) / 3600).toFixed(2) + ' h' : q.why?.kind, Date.now() - c0, 'ms'); if (ok && P.score(q) < P.score(q9 || p) - 1e-3) q9 = q }
    if (q9) { stat.ok++; p = q9; done.delete(id); found(p) }
  } return { p, stat }
}
module.exports = { finale, refight, cover, arena, dress }
if (require.main === module) {
  const { Search } = require('./search.js'), { Conv } = require('./convert.js'), g = process.argv[2], secs = +process.argv[3] || 60, D = process.env.PLANS || path.join(__dirname, '../runs/plans'), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T), d = JSON.parse(fs.readFileSync(path.join(D, g + '.json'))), P = new Search(T, T.goals[g], +process.argv[4] || 1)
  const p = P.plan(d.genes.map(x => C.from(x))); P.repair(p, Infinity, 0, 60); const r = process.env.FIN ? finale(P, p, secs, () => { }, process.env.LOG, +process.env.LEVEL || 0) : refight(P, p, secs, () => { }); console.log(g, (p.T / 3600).toFixed(2), '->', (r.p.T / 3600).toFixed(2), 'h', JSON.stringify(r.stat)); if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ ...d, seconds: r.p.T, genes: r.p.genes.map(x => C.to(x)), events: C.events(P, r.p), way: C.way(P, r.p), time: new Date().toISOString() }))
}
