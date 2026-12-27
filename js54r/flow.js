'use strict'
/* The rest of a long plan as one linear program, and a plan that is built from it.
   A plan is cut into phases. In every phase the state (upgrades, obstacles, levels, pool steps, total mastery) is the one of the plan, so all rates are fixed numbers. The program decides how long each action with each
   variant runs in each phase: masteries, materials, tablets, potions, money and mastery pools are balanced from phase to phase. This sees all dependencies at once, which changing one block at a time cannot.
   Fights, the agility course and purchases stay where they are in the plan: the program only makes what they need.
   roll() builds a plan: solve, play the first phase, solve again from the state that is really reached, and so on. Nothing is repaired in a dear way: what cannot be done is left to the next program.
   node flow.js <goal> <plan.json> <out.json> <phases> [from hour] */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { Short } = require('./core.js')
const X99 = 13034431, SEG = [0, 547953, 1629200, 3972294, 7195629, X99].map(x => x / X99), nP = SEG.length - 1, STEP = [0, 0.1, 0.25, 0.5, 0.95], NOGEAR = []      // parts of a mastery: up to the levels 66, 78, 87 and 99
const KIND = { P: 0, D: 1, W: 2, G: 3, pay: 4, two: 5, sell: 6, shop: 7, fight: 8, stock: 9, glove: 10, money: 11, pool: 12, xp: 13, done: 14, eat: 15, own: 16 }      // P action, D action that trains a part of its mastery, W two trees or rocks in turns, G everything made is sold, eat: food for thieves
const hrs = s => (s / 3600).toFixed(1)
const BREW = [4470, 101333, 5346332], ROOT = [547953, 1629200, 3972294], topOf = (P, s) => (Math.max(1, P.brim[s]) - 0.95) * P.cap[s], lastOf = (P, s) => { const t = topOf(P, s); let L = 99; while (L > 2 && P.X(L) - P.X(L - 1) > t) L--; return L }      // lastOf: up to this level the pool can pay any mastery of the skill, above it only a part of each level, to the running action
const segOf = (P, m) => { const s = P.T.mskill[m], c = (P.segs_ ||= new Map()); let r = c.get(s); if (!r) { const L = lastOf(P, s), brew = P.T.skills[s] === 'melvorD:Herblore'; c.set(s, r = [0, ...[...(brew ? BREW : ROOT), L < 99 ? P.X(L) : 7195629].sort((x, y) => x - y), X99].map(x => x / X99)) } return r }
const paysOf = (P, m, j) => { const s = P.T.mskill[m], G = segOf(P, m), a = G[j] * X99, b = G[j + 1] * X99, t = topOf(P, s); let q = 0; for (let L = 2; L <= 99; L++) { const u = Math.max(a, P.X(L - 1)), v = Math.min(b, P.X(L)); if (v > u + 1) q += Math.min(v - u, t) } return b > a ? Math.min(1, q / (b - a)) : 1 }      // share of this part of a mastery that the pool can pay
      // potions change their tier at the masteries 20, 50 and 90

/* blocks that stay as they are: purchases, fights, the course, marks, and single pieces of equipment that are made */
const isFixed = (P, x) => x.k === 'buy' || x.k === 'item' || x.k === 'slots' || x.k === 'raze' || x.k === 'do' && (x.a === 'AGI' || P.act(x.a).kind === 'combat' || x.u[0] === 'marks' || x.u[0] === 'have' && x.u[2] <= 5 && (P.gearItem[x.u[1]] || P.eqItem[x.u[1]]) > 0)
/* state of the plan in the middle of the blocks a to b */
const middle = (P, p, a, b) => { const t = (p.snap[a][0] + p.snap[b][0]) / 2; let k = a; while (k < b && p.snap[k + 1][0] <= t) k++; return p.snap[k][1] }

/* obstacles of a state, and a state with other ones */
const courseOf = (P, st) => P.T.boosts.map((b, n) => n).filter(n => st.bt[n] & 128)
const setCourse = (P, st, l) => { for (let n = 0; n < P.nB; n++) st.bt[n] &= 127; for (const n of l) st.bt[n] |= 128; P.relink(st); P.sync(st); return st }
/* two trees at once or rocks in turns; gear of a block, w = what it is chosen for (planner.js: garb) */
const several = a => a.two || a.turns || null
const wear = (P, st, a, c, u, w = 0) => { if (!a.gear.length) return NOGEAR; const o = P.garb; P.garb = w; try { return P.gearFor(st, a, c, u) } finally { P.garb = o } }
/* value of a second of a column by the prices of its phase, with the state st */
const worthOf = (P, u, st, price) => {
  const T = P.T, a0 = P.act(u.what), m = several(a0) ? -1 : a0.m, x0 = m >= 0 ? st.mxp[m] : 0; if (m >= 0) st.mxp[m] = u.kind === KIND.D ? (segOf(P, m)[u.j] + segOf(P, m)[u.j + 1]) / 2 * X99 : u.j ? X99 + 1 : x0
  const a = T.tiers[u.what].length < 2 || m < 0 ? a0 : P.tier(st, u.what), s = a.skill, y = k => price.get(k) || 0, give = a.combos[u.c].use.filter(i => st.items[i] < 1); for (const i of give) st.items[i] += 1
  const r = P.at(P.ctx(st, a, u.c, wear(P, st, a, u.c, m >= 0 ? ['mxp', m] : ['xp', s], u.w)), st), sold = u.kind === KIND.G; let v = r.gp * y('gp') + r.pool * (y('p' + s) + y('k' + s)) + r.xp * y('x' + s); for (const z of r.xp2) v += z[1] * y('x' + z[0])
  if (r.hurt > 0) v -= r.need * y('h'); for (let n = 0; n < r.n; n++) { if (r.hurt > 0 && (n === r.fd || n === r.wd)) continue; const i = r.it[n], q = r.iq[n]; v += q < 0 && P.mat[i] ? q * P.mat[i] * y('gp') : sold && q > 0 ? q * P.sell[i] * y('gp') : q * y('i' + i) } if (u.kind === KIND.D) v += r.mxp * y('m' + m + '.' + u.j); if (r.per) for (const [k, x] of r.per) v += x * y('w' + k)
  for (const i of give) st.items[i] -= 1; if (m >= 0) st.mxp[m] = x0; return v
}
/* the obstacles with which the work l of a phase is worth most, slot by slot; cost(n) = what it costs to build one. st: state of the phase */
const bestCourse = (P, st0, l, price, cost = () => 0, log = 0) => {
  const T = P.T, st = P.copy(st0), slots = Object.values(T.obst).filter(z => z && z.length), sum = () => { let v = 0; for (const u of l) v += u.s * worthOf(P, u, st, price); return v }, had = new Set(courseOf(P, st0)); let now = sum(), first = now
  for (let n = 0, more = true; more && n < 4; n++) { more = false; for (const z of slots) { const old = z.find(o => st.bt[o] & 128), rest = courseOf(P, st).filter(o => o !== old), go = o => setCourse(P, st, o === undefined ? rest : [...rest, o]); let b = old, v = now - (old === undefined || had.has(old) ? 0 : cost(old)); for (const o of z) if (o !== old && T.boosts[o].ok && T.boosts[o].reqs.every(q => P.has(st, q))) { go(o); const w = sum() - (had.has(o) ? 0 : cost(o)); if (w > v + 1) { v = w; b = o } } go(b); if (b !== old) { now = sum(); more = true; if (log) console.log('   slot', slots.indexOf(z), old === undefined ? '-' : T.boosts[old].key.slice(12), '->', T.boosts[b].key.slice(12), hrs(now - first), 'h') } } }
  return { course: courseOf(P, st), gain: now - first }
}

/* what a state has of an item, and its money. Goods that were made for money (st.free) count as money at once, even where recipes could use up any amount of them */
const held = (P, st, i) => P.enough[i] < 1e12 ? st.items[i] : st.items[i] - Math.min(st.items[i], st.free[i]), purse = (P, st) => { let v = st.gp; for (const i of P.sellL) if (!(P.enough[i] < 1e12) && st.free[i] > 0) v += Math.min(st.items[i], st.free[i]) * P.sell[i]; return v }
/* every block that stays, with what it uses (it < 0) and gives */
const fixedBlocks = (P, p, k0) => {
  const T = P.T, out = []
  for (let k = k0; k < p.genes.length; k++) {
    const g = p.genes[k]; if (!isFixed(P, g)) continue
    const a = p.snap[k][1], b = p.snap[k + 1][1], it = new Map(), pool = [], xp = []; let gp = purse(P, b) - purse(P, a)
    for (let i = 0; i < P.nI; i++) { const q = held(P, b, i) - held(P, a, i); if (q > 1e-9 || q < -1e-9) it.set(i, q) }
    for (const [w, i, x] of p.logs[k]) if (w === 'sell' && P.enough[i] < 1e12) { it.set(i, (it.get(i) || 0) + x); gp -= x * P.sell[i] }
    for (let s = 0; s < T.skills.length; s++) { if (b.pool[s] !== a.pool[s]) pool.push([s, b.pool[s] - a.pool[s]]); if (b.xp[s] > a.xp[s]) xp.push([s, b.xp[s] - a.xp[s]]) }
    const act = g.k === 'do' && g.a !== 'AGI' ? P.act(g.a) : null, m = act ? act.m : -1, r = { k, g, sec: p.snap[k + 1][0] - p.snap[k][0], t: p.snap[k + 1][0], it, gp, pool, xp, m, gain: m >= 0 ? Math.max(0, b.mxp[m] - a.mxp[m]) : 0 }
    r.chain = g.a === 'AGI' || g.k === 'raze' || g.k === 'buy' && T.boosts[g.g].kind === 'agility' ? 'A' : g.k === 'do' ? 'C' : 'B' + k      // blocks of one chain stay in their order
    if (act && act.kind === 'combat') { let v = 0; for (const [i, h] of T.food) if (it.get(i) < 0 && a.items[i] * h > v) { v = a.items[i] * h; r.food = i } }
    out.push(r)
  }
  return out
}

/* the program. cuts: block numbers of the plan. opt.start: real state at the first cut; opt.pend: blocks from before that still have to be done; opt.pred: masteries at the start, in the middle and at the end of each phase; opt.strict: the first phase is short, so there only the part of a mastery that comes next is trained */
const model = (P, p, cuts, fixed, opt = {}) => {
  const T = P.T, K = cuts.length - 1, st0 = opt.start || p.snap[cuts[0]][1], PAIR = [...new Set(P.keys.map(k => k === 'AGI' ? null : P.act(k)).filter(a => a && several(a)).map(a => a.skill))], nS = T.skills.length, nI = P.nI, nM = T.mids.length, isP = s => P.cap[s] > 0 && s !== P.AGI
  const cost = [], lo = [], up = [], meta = [], flow = [], I = [], J = [], V = [], rhs = [], rname = []
  const row = (n, r = 0) => { rhs.push(r); rname.push(n); return rhs.length - 1 }, put = (c, l, u, m) => { cost.push(c); lo.push(l); up.push(u); meta.push(m); return cost.length - 1 }, set = (j, r, v) => { if (v && r >= 0) { I.push(r); J.push(j); V.push(v) } }, col = (c, l, u, m, e) => { const j = put(c, l, u, m); for (const [r, v] of e) set(j, r, v); return j }
  // things in a flow: items, money, pools, experience, mastery (parts), mastery of a tree
  const GP = nI, PO = nI + 1, XP = PO + nS, MA = XP + nS, TW = MA + nM * nP, HP = TW + nM, MK = HP + 1, NK = MK + T.fam.length
  // widths of the parts of every mastery that is still open
  const need = new Map(), goalM = new Set(P.goal.mxp.map(z => z[0])); T.mids.forEach((_, m) => { if (T.mskill[m] === P.AGI) return; const G = segOf(P, m); for (let j = 0; j < nP; j++) { const a = Math.max(st0.mxp[m], G[j] * X99), b = G[j + 1] * X99; if (b > a + 1) need.set(m * nP + j, [a, b]) } })
  const pred = opt.pred || cuts.slice(1).map((b, f) => ({ begin: p.snap[cuts[f]][1].mxp, mid: middle(P, p, cuts[f], b).mxp, end: p.snap[b][1].mxp }))
  const acc = new Float64Array(NK), hit = [], plus = (k, v) => { if (!v) return; if (acc[k] === 0) hit.push(k); acc[k] += v; if (acc[k] === 0) acc[k] = 1e-300 }
  const flowOf = (r, w, s) => { for (let n = 0; n < r.n; n++) { if (r.hurt > 0 && (n === r.fd || n === r.wd)) continue; const i = r.it[n], q = r.iq[n] * w; if (q < 0 && P.mat[i]) plus(GP, q * P.mat[i]); else plus(i, q) } if (r.hurt > 0) plus(HP, -r.need * w); plus(GP, r.gp * w); if (isP(s)) plus(PO + s, r.pool * w); plus(XP + s, r.xp * w); for (const z of r.xp2) plus(XP + z[0], z[1] * w); for (const z of r.marks) plus(MK + z[0], z[1] * w) }
  const take = n => { const k = Int32Array.from(hit), v = new Float64Array(k.length); for (let z = 0; z < k.length; z++) { v[z] = acc[k[z]] / n; acc[k[z]] = 0 } hit.length = 0; return [k, v] }
  // gates: a level that a block of the plan asks for, or a step of a pool, that the plan reaches inside a phase, at the end of block e. What the program moves must not come too late for the blocks behind it
  const gates = Array.from({ length: K }, () => []), asks = (x, st) => x.k === 'do' ? x.a === 'AGI' ? [] : (a => [...a.reqs, ...(a.kind === 'combat' ? P.vars[x.c || 0].reqs : a.combos[x.c || 0].reqs)])(T.tiers[x.a].length > 1 ? P.tier(st, x.a) : P.act(x.a)) : x.k === 'buy' ? T.boosts[x.g].reqs : x.k === 'item' && P.shop.has(x.i) ? P.shop.get(x.i)[3] : []
  if (opt.own !== false && opt.gates !== false) for (let f = 0; f < K; f++) {
    const A = p.snap[cuts[f]][1], seen = new Set(), reach = get => { let e = cuts[f]; while (e < cuts[f + 1] && !get(p.snap[e + 1][1])) e++; return e }
    for (let k = cuts[f]; k < cuts[f + 1]; k++) for (const [t, s, x] of asks(p.genes[k], p.snap[k][1])) { if (t !== 0 || !(A.xp[s] < x - 1e-6) || seen.has(s + ' ' + x)) continue; seen.add(s + ' ' + x); const e = reach(S => S.xp[s] >= x - 1e-6); if (e < k) gates[f].push({ i: XP + s, s, e, x, k }) }
    for (let s = 0; s < nS; s++) if (isP(s)) for (const z of STEP) { const x = z * P.cap[s]; if (!(z > 0) || A.pool[s] >= x) continue; const e = reach(S => S.pool[s] >= x); if (e < cuts[f + 1] - 1 && p.genes.slice(e + 1, cuts[f + 1]).some(g => g.k === 'do' && g.a !== 'AGI' && P.act(g.a).skill === s)) gates[f].push({ i: PO + s, s, e, x, k: e + 1 }) }
  }
  const raw = [], states = [], w0 = Date.now(), keys = P.keys.filter(k => k !== 'AGI' && !['combat', 'agility', 'course'].includes(P.act(k).kind)), openAt = (v, s) => P.mOf[s].some(m => v[m] < X99 - 1)
  for (let f = 0; f < K; f++) {
    const S0 = f ? p.snap[cuts[f]][1] : st0, M = opt.course && opt.course[f] ? setCourse(P, P.copy(middle(P, p, cuts[f], cuts[f + 1])), opt.course[f]) : middle(P, p, cuts[f], cuts[f + 1]), mid = middle(P, p, cuts[f], cuts[f + 1]), st = P.copy(M), Q = pred[f]; st.cm = undefined; st.ok = 0
    for (let s = 0; s < nS; s++) st.xp[s] = M.xp[s] >= X99 && S0.xp[s] < X99 ? M.xp[s] : Math.max(S0.xp[s], st0.xp[s])
    for (let m = 0; m < nM; m++) st.mxp[m] = Math.max(st0.mxp[m], T.mskill[m] === P.AGI ? M.mxp[m] : Q.mid[m])
    // a pool that has reached a step keeps it until its skill is finished
    for (let s = 0; s < nS; s++) if (isP(s)) { if (!openAt(Q.begin, s)) { st.pool[s] = Math.min(M.pool[s], st0.pool[s]); continue } let top = st0.pool[s] / P.cap[s]; for (let k = cuts[0]; k <= cuts[f + 1] && p.snap[k][1] !== mid; k += 5) top = Math.max(top, p.snap[k][1].pool[s] / P.cap[s]); st.pool[s] = Math.max(M.pool[s], Math.min(1, top) * P.cap[s] * 1.000001) }
    const can = q => q[0] === 3 ? P.has(M, q) : q[0] === 2 ? P.shop.has(q[1]) || P.glove.has(q[1]) || P.has(M, q) : P.has(q[0] === 0 ? st : M, q)
    states.push(st)
    for (const key of keys) {
      const l = T.tiers[key], a0 = T.acts[l[0]], s = a0.skill, m = a0.m, two = several(a0); if (!a0.reqs.every(q => q[0] === 1 || can(q))) continue
      const own = m >= 0 && !two ? st.mxp[m] : 0, high = st.pool[s], step = gates[f].some(g => g.i === PO + s), setM = x => { if (m >= 0 && !two) st.mxp[m] = x }, tier = () => l.length < 2 || m < 0 ? a0 : P.tier(st, key), gears = new Map(), full = m < 0 || (goalM.size ? Q.end : Q.mid)[m] >= X99 - 1
      const gearOf = (a, c, w) => { const k = ((a.idx || 0) * 2 + (a.combos[c].gl ? 1 : 0)) * 4 + w; let g = gears.get(k); if (!g) { g = wear(P, st, a, c, m >= 0 && !two ? ['mxp', m] : ['xp', s], w); g.id_ = g.map(z => z[0]).sort((x, y) => x - y).join(); gears.set(k, g) } return g }
      // points of the mastery at which rates are taken: finished or as in the middle of the phase, and two in each open part
      const pts = [[-1, full ? X99 + 1 : own, 1]]; if (two) pts[0][1] = 0; else if (m >= 0) for (let j = 0; j < nP; j++) { const w = need.get(m * nP + j); if (w && f === 0 && opt.strict && j && need.has(m * nP + j - 1)) break; if (w) for (let y = 0; y < 2; y++) pts.push([j, w[0] + (w[1] - w[0]) * (y + .5) / 2, (w[1] - w[0]) / 2]) }
      const sv = two ? two.map(b => [b.m, st.mxp[b.m]]) : null, open = two && two.some(b => st0.mxp[b.m] < X99 - 1); if (two) for (const b of two) if (st0.mxp[b.m] < X99 - 1) st.mxp[b.m] = goalM.size ? 0.5 * X99 : Q.mid[b.m]      // without a goal for masteries they are where the plan has them
      for (const early of step ? [1, 0] : [0]) {      // where a step of the pool is reached inside the phase, there are blocks before it, which help to reach it, and blocks behind it, which have its bonus
      if (step) { st.pool[s] = early ? S0.pool[s] : high; st.cm = undefined; st.ok = 0; gears.clear() }
      a0.combos.forEach((c, ci) => {
        if (!c.reqs.every(can)) return; const give = c.use.filter(i => st.items[i] < 1); for (const i of give) st.items[i] += 1
        const both = gearOf(tier(), ci, 0).id_ === gearOf(tier(), ci, 1).id_ ? 1 : 2      // gear for the rate alone, and if it is another one also gear that spares materials
        for (let g = 0; g < both; g++) for (let z = 0; z < pts.length;) {
          const j = pts[z][0]; if (j < 0) { setM(pts[z][1]); const a = tier(), r = P.at(P.ctx(st, a, ci, gearOf(a, ci, g)), st); z++; if (r.die > 0) continue; flowOf(r, 1, s); if (open) for (const [m, x] of r.per) if (st0.mxp[m] < X99 - 1) plus(TW + m, x); raw.push([f, open ? KIND.W : KIND.P, key, ci, full || two ? 1 : 0, ...take(1), g, early]); continue }
          let t = 0, w = 0; for (; z < pts.length && pts[z][0] === j; z++) { setM(pts[z][1]); const a = tier(), r = P.at(P.ctx(st, a, ci, gearOf(a, ci, g)), st), dt = pts[z][2] / r.mxp; if (!(r.mxp > 0) || r.die > 0) continue; t += dt; w += pts[z][2]; flowOf(r, dt, s) }
          if (t > 0) { plus(MA + m * nP + j, w); raw.push([f, KIND.D, key, ci, j, ...take(t), g, early]) } else take(1)
        }
        for (const i of give) st.items[i] -= 1
      })
      }
      if (sv) for (const [m, v] of sv) st.mxp[m] = v; setM(own)
    }
  }
  // the blocks of the plan itself, with what they did there: so the program can always do at least what the plan does
  if (opt.own !== false) for (let f = 0; f < K; f++) for (let k = cuts[f]; k < cuts[f + 1]; k++) {
    const g = p.genes[k], sec = p.snap[k + 1][0] - p.snap[k][0], left = sec - (opt.spent && opt.spent.get(k) || 0); if (g.k !== 'do' || g.a === 'AGI' || isFixed(P, g) || !(left > 1)) continue; const act = P.act(g.a), a = p.snap[k][1], b = p.snap[k + 1][1], s = act.skill, two = several(act), it = new Map(); let gp = purse(P, b) - purse(P, a), pool = b.pool[s] - a.pool[s]
    for (let i = 0; i < nI; i++) { const q = held(P, b, i) - held(P, a, i); if (q > 1e-9 || q < -1e-9) it.set(i, q) } for (const [w, i, x] of p.logs[k]) if (w === 'sell' && P.enough[i] < 1e12) { it.set(i, (it.get(i) || 0) + x); gp -= x * P.sell[i] } for (const [i, q] of it) plus(i, q); plus(GP, gp); for (let z = 0; z < nS; z++) if (b.xp[z] > a.xp[z]) plus(XP + z, b.xp[z] - a.xp[z]); for (let z = 0; z < T.fam.length; z++) if (b.marks[z] > a.marks[z]) plus(MK + z, b.marks[z] - a.marks[z])
    for (const m of P.mOf[s] || []) { const d = b.mxp[m] - a.mxp[m]; if (!(d > 0)) continue; const tree = two && two.some(z => z.m === m); if (tree) { plus(TW + m, d); continue } if (m !== act.m) { pool += d; continue } for (let j = 0; j < nP; j++) { const w = need.get(m * nP + j); if (w) plus(MA + m * nP + j, Math.max(0, Math.min(w[1], b.mxp[m]) - Math.max(w[0], a.mxp[m]))) } } if (isP(s)) plus(PO + s, pool)
    raw.push([f, KIND.own, g.a, g.c || 0, k, ...take(sec), left])
  }
  // things that something uses up, and what the blocks that stay do in each phase
  const used = new Set(); for (const z of raw) for (let n = 0; n < z[5].length; n++) if (z[5][n] < nI && z[6][n] < 0) used.add(z[5][n])
  const stay = cuts.slice(1).map((b, f) => [...(f ? [] : opt.pend || []), ...fixed.filter(r => r.k >= cuts[f] && r.k < b && !(r.g.k === 'item' && used.has(r.g.i)))]), own = new Float64Array(nM)
  const fix = stay.map(l => { const d = { it: new Float64Array(nI), gp: 0, pool: new Float64Array(nS), xp: new Float64Array(nS), t: 0 }; for (const r of l) { d.t += r.sec; d.gp += r.gp; for (const [i, q] of r.it) d.it[i] += q; for (const [s, q] of r.pool) d.pool[s] += q; for (const [s, q] of r.xp) d.xp[s] += q; if (r.m >= 0) own[r.m] += r.gain } return d })
  for (const d of fix) for (let i = 0; i < nI; i++) if (d.it[i] < -1e-6) used.add(i)
  // a program for a part of the plan: at its end there is at least what the plan has there and still uses up later
  const E = cuts[K] < p.genes.length ? p.snap[cuts[K]][1] : null, rest = new Float64Array(NK); if (E) {
    const min = Float64Array.from(E.items, (_, i) => held(P, E, i)); let low = Infinity; for (let k = cuts[K]; k < p.snap.length; k++) { const x = p.snap[k][1]; for (let i = 0; i < nI; i++) { const h = held(P, x, i); if (h < min[i]) min[i] = h } low = Math.min(low, purse(P, x)) }
    for (let i = 0; i < nI; i++) { rest[i] = held(P, E, i) - min[i]; if (rest[i] > 1e-6) used.add(i); else rest[i] = 0 } rest[GP] = purse(P, E) - low
  }
  const eats = raw.some(z => z[5].includes(HP)), made = new Set(); if (eats) { for (const z of raw) for (let n = 0; n < z[5].length; n++) if (z[5][n] < nI && z[6][n] > 0) made.add(z[5][n]); for (const [i] of T.food) if (made.has(i) || st0.items[i] > 1) used.add(i) }      // food for thieves: whatever can be made
  // rows of each phase: what comes from before, is made and is used
  const at = [], keepR = [], ord = Array.from({ length: K }, () => new Map())
  // least that stays in each pool at the end of a phase. Where a skill is finished it may be used up, but only at the very end: so it pays for the last part of masteries, not for their slow first levels (rows k)
  const over = (f, s) => isP(s) && p.snap[cuts[f + 1]][1].pool[s] >= 0.95 * P.cap[s] - 1      // rule of kko (23.12.): the pool pays only what is above 95 %, without exception
  const low = states.map((S, f) => T.skills.map((_, s) => { if (isP(s) && f + 1 === K && E) return Math.min(P.cap[s], E.pool[s]) * (1 - 1e-9); if (over(f, s)) return 0.95 * P.cap[s] * (1 - 1e-9); if (!isP(s) || f + 1 === K || !openAt(pred[f].end, s)) return 0; const x = STEP[P.poolStep(S, s)] * P.cap[s]; return p.snap[cuts[f + 1]][1].pool[s] >= x - 1 || st0.pool[s] >= x - 1 ? x : 0 }))
  for (let f = 0; f < K; f++) {
    const d = fix[f], r = new Int32Array(NK).fill(-1), kr = new Int32Array(nS).fill(-1); at.push(r); keepR.push(kr); let gp = d.gp + (f ? 0 : purse(P, st0)); const end = f + 1 === K; for (const i of used) r[i] = row('i' + i + '|' + f, -d.it[i] - (f ? 0 : held(P, st0, i)) + (end ? rest[i] : 0)); for (let i = 0; i < nI; i++) if (r[i] < 0 && d.it[i] > 0 && P.enough[i] < 1e12) gp += Math.max(0, d.it[i] - 1) * P.sell[i]; r[GP] = row('gp|' + f, -gp + (end ? rest[GP] : 0))
    for (let s = 0; s < nS; s++) { if (isP(s)) { r[PO + s] = row('p' + s + '|' + f, -d.pool[s] - (f ? 0 : st0.pool[s])); const n = P.poolStep(states[f], s); if (low[f][s] === 0 && n > 0) kr[s] = row('k' + s + '|' + f, STEP[n] * P.cap[s] - d.pool[s] - (f ? 0 : st0.pool[s])) } r[XP + s] = row('x' + s + '|' + f, -d.xp[s] - (f ? 0 : st0.xp[s])) }
    for (const s of PAIR) for (const m of P.mOf[s]) r[TW + m] = row('w' + m + '|' + f); if (eats) r[HP] = row('h|' + f)
  }
  // progress of every part of a mastery, phase by phase: a later part never gets ahead of an earlier one
  const doneC = new Map(); for (const [k, w] of need) {
    const m = Math.floor(k / nP), j = k % nP, W = w[1] - w[0], d = Math.min(own[m], W), nx = j + 1 < nP ? need.get(k + 1) : null; own[m] -= d; for (let f = 0; f < K; f++) at[f][MA + k] = row('m' + m + '.' + j + '|' + f, f ? 0 : -d)
    for (let f = 0; f < K; f++) { const c = col(0, f + 1 < K ? 0 : E ? Math.max(0, Math.min(W, E.mxp[m] - w[0])) * (1 - 1e-9) : goalM.has(m) ? W : 0, W, [f, KIND.done, m, 0, j], [[at[f][MA + k], -1], [f + 1 < K ? at[f + 1][MA + k] : -1, 1]]); if (!f) doneC.set(k, []); doneC.get(k).push(c); if (j) { const o = ord[f].get(k); if (o >= 0) set(c, o, -1 / W) } if (nx && f + 1 < K) { const o = row('o' + m + '.' + j + '|' + f); ord[f].set(k + 1, o); set(c, o, 1 / W) } }
  }
  gates.forEach((l, f) => { for (const g of l) { let x = g.x - (f ? 0 : g.i >= XP ? st0.xp[g.s] : st0.pool[g.s]); for (const r of stay[f]) if (r.k <= g.e) for (const [s, q] of g.i >= XP ? r.xp : r.pool) if (s === g.s) x -= q; g.r = row('ogate' + g.i + '.' + g.e + '|' + f, x) } })
  // the same for goods and money: where the plan has just used up what it had of something (block e) and makes more of it only later, the later blocks do not help what is before. New blocks can always come in time
  const goods = Array.from({ length: K }, () => new Map()); if (opt.own !== false && opt.goods !== false) for (let f = 0; f < K; f++) {
    const by = new Map(), note = (i, k, q, left) => { let l = by.get(i); if (!l) by.set(i, l = []); l.push([k, q, left]) }
    for (let k = cuts[f]; k < cuts[f + 1]; k++) { const a = p.snap[k][1], b = p.snap[k + 1][1], sold = new Map(); let gp = purse(P, b) - purse(P, a); for (const [w, i, x] of p.logs[k]) if (w === 'sell' && P.enough[i] < 1e12) { sold.set(i, (sold.get(i) || 0) + x); gp -= x * P.sell[i] } if (gp > 1 || gp < -1) note(GP, k, gp, purse(P, b)); for (const i of used) { const q = held(P, b, i) - held(P, a, i) + (sold.get(i) || 0); if (q > 1e-9 || q < -1e-9) note(i, k, q, held(P, b, i)) } }
    for (const [i, l] of by) {
      let all = 0; for (const [, q] of l) if (q > 0) all += q; if (!(all > 0)) continue; let come = all, since = 0; const es = []
      l.forEach(([k, q, left], n) => { if (q > 0) { come -= q; since += q } else if (n + 1 < l.length && l[n + 1][1] > 0 && left < 0.05 * come) { if (es.length && since < 0.05 * all) es.pop(); else since = 0; es.push(k) } }); if (!es.length) continue
      goods[f].set(i, es.map(e => { let x = f ? 0 : i === GP ? purse(P, st0) : held(P, st0, i); for (const r of stay[f]) if (r.k <= e) { if (i !== GP) { for (const [z, q] of r.it) if (z === i) x += q } else { x += r.gp; for (const [z, q] of r.it) if (q > 0 && at[f][z] < 0 && P.enough[z] < 1e12) x += q * P.sell[z] } } return { e, r: row('og' + (i === GP ? 'p' : i) + '.' + e + '|' + f, -x) } }))
    }
  }
  const good = (c, f, i, v, j = -1) => { const l = goods[f].get(i); if (l) for (const g of l) if (j <= g.e && (j >= 0 || v > 0)) set(c, g.r, v) }
  /* What else ties blocks together: the level of a mastery or the marks that a block asks for, the first piece of something that is worn from then on, and for a block of the plan the mastery that the plan had gained for it before (the share of the block that stays needs that share of it).
     Rows of a phase: what was done by the end of the phase before and what comes in this one up to block e; rows over all phases (all): marks and pieces */
  const late = new Map(), tie = (i, o) => { let l = late.get(i); if (!l) late.set(i, l = []); l.push(o) }, ties = (c, f, i, v, j = -1) => { const l = late.get(i); if (l) for (const o of l) if (f === o.f ? j <= o.e : o.all && f < o.f) set(c, o.r, v) }
  if (opt.own !== false && opt.ties !== false) {
    const fixGain = (m, f, e) => { let x = 0; for (let g = 0; g <= f; g++) for (const r of stay[g]) if (r.m === m && r.k <= e) x += r.gain; return x }, mast = (m, x, f, e, name) => {      // row: mastery m has gained what it takes to be at x
      let sum = -fixGain(m, f, e); const l = []; for (let j = 0; j < nP; j++) { const w = need.get(m * nP + j); if (w && x > w[0]) { sum += Math.min(x, w[1]) - w[0]; l.push(m * nP + j) } } if (!(sum > 1)) return -1
      const r = row(name + m + '.' + e + '|' + f, sum); for (const k of l) { if (f) set(doneC.get(k)[f - 1], r, 1); tie(MA + k, { f, e, r }) } return r }
    for (let f = 0; f < K; f++) {
      const A = p.snap[cuts[f]][1], seen = new Set(), reach = get => { let e = cuts[f]; while (e < cuts[f + 1] && !get(p.snap[e + 1][1])) e++; return e }
      for (let k = cuts[f]; k < cuts[f + 1]; k++) {
        for (const [t, i, x] of asks(p.genes[k], p.snap[k][1])) {
          if (t !== 1 && t !== 3 || seen.has(t + ' ' + i + ' ' + x)) continue; seen.add(t + ' ' + i + ' ' + x)
          if (t === 1) { if (T.mskill[i] === P.AGI || !(A.mxp[i] < x - 1e-6)) continue; const e = reach(S => S.mxp[i] >= x - 1e-6); if (e < k) mast(i, x, f, e, 'om') }
          else { if (!(A.marks[i] < x - 1e-6)) continue; const e = reach(S => S.marks[i] >= x - 1e-6); if (e < k) tie(MK + i, { f, e, all: 1, r: row('ok' + i + '.' + e + '|' + f, x - st0.marks[i]) }) }
        }
      }
    }
    if (E) for (let i = 0; i < T.fam.length; i++) if (E.marks[i] > st0.marks[i] + 1e-6) tie(MK + i, { f: K - 1, e: cuts[K], all: 1, r: row('ok' + i + '.' + cuts[K] + '|' + (K - 1), (E.marks[i] - st0.marks[i]) * (1 - 1e-9)) })
    for (const [f, kind, key, , k, , , w] of raw) { if (kind !== KIND.own) continue; const a = P.act(key), m = a.m; if (m < 0 || several(a) || T.mskill[m] === P.AGI) continue; const x = p.snap[k][1].mxp[m]; if (P.level(x) < P.level(st0.mxp[m]) + 3) continue; const r = mast(m, x, f, k - 1, 'oh'); if (r >= 0) { raw.tie ||= new Map(); raw.tie.set(k, [r, rhs[r] / w]); rhs[r] = 0 } }
    for (let i = 0; i < nI; i++) { if (!(P.eqItem[i] || T.auto.some(z => z.k === 'item' && z.i === i)) || st0.items[i] >= 1 - 1e-9) continue; let e = -1; for (let k = cuts[0]; k < cuts[K]; k++) { const q = p.snap[k + 1][1].items[i]; if (q >= 1 - 1e-9) { if (e < 0) e = k } else if (e >= 0) { e = -2; break } } if (e < 0) continue
      let f = 0; while (cuts[f + 1] <= e) f++; let x = 1 - 1e-9 - st0.items[i], n = 0; for (let g = 0; g <= f; g++) for (const r of stay[g]) if (r.k <= e) for (const [z, q] of r.it) if (z === i) x -= q; for (const z of raw) if (z[1] === KIND.own && z[4] <= e && z[5].includes(i)) n++; if (x > 1e-9 && n) tie(i, { f, e, all: 1, r: row('of' + i + '.' + e + '|' + f, x) }) }
  }
  const gate = (c, f, kind, key, j, k, v, early) => { for (const g of gates[f]) { if (kind === KIND.own ? j > g.e : g.i >= XP ? P.act(key).reqs.some(q => q[0] === 0 && q[1] === g.s && q[2] >= g.x) : !early) continue; const n = k.indexOf(g.i); if (n >= 0) set(c, g.r, v[n]) } }
  for (const [f, kind, key, ci, j, k, v, w, early = 0] of raw) {
    const r = at[f], kr = keepR[f], c = put(1, 0, kind === KIND.own ? w : Infinity, [f, kind, key, ci, j, w, early]); flow[c] = [k, v]; gate(c, f, kind, key, j, k, v, early); let gp = 0, all = 0; if (late.size) for (let n = 0; n < k.length; n++) ties(c, f, k[n], v[n], kind === KIND.own ? j : -1); if (kind === KIND.own && raw.tie && raw.tie.has(j)) { const [z, q] = raw.tie.get(j); set(c, z, -q) }
    for (let n = 0; n < k.length; n++) { const i = k[n], q = v[n]; if (i === GP) { gp += q; all += q } else if (i < nI) { if (q > 0) all += q * P.sell[i]; if (r[i] >= 0) { set(c, r[i], q); good(c, f, i, q, kind === KIND.own ? j : -1) } else if (P.enough[i] < 1e12) gp += q * P.sell[i] } else if (i < MK) { set(c, r[i], q); if (i < XP && kr[i - PO] >= 0) set(c, kr[i - PO], q) } }
    set(c, r[GP], gp); good(c, f, GP, gp, kind === KIND.own ? j : -1)
    if (kind === KIND.P && all > 50 && all > gp * 1.0001) { const c = put(1, 0, Infinity, [f, KIND.G, key, ci, j, w, early]); flow[c] = [k, v]; gate(c, f, kind, key, j, k, v, early); for (let n = 0; n < k.length; n++) { const i = k[n], q = v[n]; if (i < nI && q < 0 || i > GP && i < MA) { set(c, r[i], q); if (i < XP && kr[i - PO] >= 0) set(c, kr[i - PO], q) } } set(c, r[GP], all); good(c, f, GP, all) }
  }
  for (const [k, w] of need) { const m = Math.floor(k / nP), j = k % nP, s = T.mskill[m], share = paysOf(P, m, j), most = share < 1 - 1e-9 ? row('q' + m + '.' + j, -share * (w[1] - w[0])) : -1; for (let f = 0; f < K; f++) { const r = at[f]; if (over(f, s)) ties(col(0, 0, Infinity, [f, KIND.pay, m, 0, j], [[r[MA + k], 1], [r[PO + s], -1], [j < nP - 1 ? keepR[f][s] : -1, -1], [most, -1]]), f, MA + k, 1); if (PAIR.includes(s)) col(0, 0, Infinity, [f, KIND.two, m, 0, j], [[r[MA + k], 1], [r[TW + m], -1]]) } }
  for (let f = 0; f < K; f++) {
    const r = at[f], n = at[f + 1], S1 = p.snap[cuts[f + 1]][1]
    for (const i of used) { if (P.sell[i] > 0 && P.enough[i] < 1e12) good(col(0, 0, Infinity, [f, KIND.sell, i, 0, 0], [[r[i], -1], [r[GP], P.sell[i]]]), f, GP, P.sell[i]); if (P.glove.has(i)) { const n = P.glove.get(i)[2], gp = P.glovePrice(states[f], i); good(col(0, 0, Infinity, [f, KIND.glove, i, 0, 0], [[r[i], n], [r[GP], -gp]]), f, i, n) } }
    for (const [i, [, gp, q, rq, c]] of P.shop) if (used.has(i) && !P.mat[i] && rq.every(z => P.has(states[f], z)) && c.every(([j]) => P.mat[j] || used.has(j))) { const e = new Map([[r[i], q]]); let g = -gp; for (const [j, x] of c) if (P.mat[j]) g -= x * P.mat[j]; else e.set(r[j], (e.get(r[j]) || 0) - x); e.set(r[GP], g); good(col(1e-3, 0, Infinity, [f, KIND.shop, i, 0, 0], e), f, i, q) }
    if (eats) { const big = 0.8 * P.level(states[f].xp[T.skills.indexOf('melvorD:Hitpoints')]); for (const [i] of T.food) if (r[i] >= 0) { const h = Math.max(1, Math.min(P.foodHeal[i], big)); col(0, 0, Infinity, [f, KIND.eat, i, 0, 0, h], [[r[i], -1], [r[HP], h]]) } }      // a meal gives at most what is missing
    P.estimate(states[f]); for (const i of used) { const l = P.sources(P.live(states[f]), 'item', i); if (!l.length) continue; let b = null; for (const z of l) if (!z[2].length && (!b || z[1] < b[1])) b = z; if (b && b[1] < 1e7) good(col(b[1], 0, Infinity, [f, KIND.fight, i, 0, 0], [[r[i], 1]]), f, i, 1) }
    // what is left goes to the next phase
    if (n) { for (const i of used) good(col(0, 0, Infinity, [f, KIND.stock, i, 0, 0], [[r[i], -1], [n[i], 1]]), f + 1, i, 1); good(col(0, 0, Infinity, [f, KIND.money, 0, 0, 0], [[r[GP], -1], [n[GP], 1]]), f + 1, GP, 1) }
    for (let s = 0; s < nS; s++) {
      if (isP(s)) col(0, Math.min(low[f][s], P.cap[s]), P.cap[s] * Math.max(1, P.brim[s]), [f, KIND.pool, s, 0, 0], [[r[PO + s], -1], ...(n ? [[n[PO + s], 1], [keepR[f + 1][s], 1], ...gates[f + 1].filter(g => g.i === PO + s).map(g => [g.r, 1])] : [])])
      col(0, n || E ? Math.min(S1.xp[s], X99) * (1 - 1e-9) : P.gXp[s] || 0, Infinity, [f, KIND.xp, s, 0, 0], [[r[XP + s], -1], ...(n ? [[n[XP + s], 1], ...gates[f + 1].filter(g => g.i === XP + s).map(g => [g.r, 1])] : [])])
    }
  }
  const name = k => k < nI ? 'i' + k : k === GP ? 'gp' : k < XP ? 'p' + (k - PO) : k < MA ? 'x' + (k - XP) : k < TW ? 'm' + Math.floor((k - MA) / nP) + '.' + (k - MA) % nP : k < HP ? 'w' + (k - TW) : k === HP ? 'h' : 'k' + (k - MK)
  return { K, cuts, cost, lo, up, meta, flowOf: j => flow[j] && [...flow[j][0]].map((k, n) => [name(k), flow[j][1][n]]), I, J, V, rhs, rname, stay, fix, states, used, gates: gates.map(l => l.map(g => ({ pool: g.i < XP ? 1 : 0, s: g.s, e: g.e, x: g.x, k: g.k }))), ms: Date.now() - w0 }
}

/* solves the program with engine/flow.py. near: columns that were good last time. Returns the columns that are used, with their amounts, and the prices */
const colKey = z => z[1] + '|' + z[2] + '|' + z[3] + '|' + z[4] + '|' + (z[5] || 0) + (z[6] ? 'e' : '')
// care > 0: only exchanges that save a good part of the time they change. New blocks cost 1 + care times their time, blocks of the plan give back only 1 - care of theirs
const solve = (M, file, secs = 300, near = null, log = 0, care = 0) => {
  const b = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength), inf = l => Float64Array.from(l, x => x === Infinity ? 1e30 : x), first = []; if (near) M.meta.forEach((z, j) => { if (z[1] <= KIND.G && near.has(colKey(z))) first.push(j) })
  fs.writeFileSync(file + '.bin', Buffer.concat([b(Int32Array.from(M.I)), b(Int32Array.from(M.J)), b(Float64Array.from(M.V)), b(Float64Array.from(M.cost, (c, j) => { const k = M.meta[j][1]; return c * (k === KIND.own ? 1 - care : k <= KIND.G || k === KIND.fight ? 1 + care : 1) })), b(inf(M.lo)), b(inf(M.up)), b(Float64Array.from(M.rhs)), b(Int32Array.from(M.meta, z => z[0])), b(Int32Array.from(M.meta, z => z[1])), b(Int32Array.from(first))]))
  fs.writeFileSync(file + '.json', JSON.stringify({ nnz: M.V.length, n: M.cost.length, m: M.rhs.length, first: first.length, K: M.K, kinds: KIND, rows: M.rname, care }))
  const o = execFileSync('python3', [path.join(__dirname, '../engine/flow.py'), file, String(secs)], { maxBuffer: 1e8 }).toString(); if (log > 1) console.log(o.trim()); const rd = (e, A) => { const b = fs.readFileSync(file + e); return new A(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)) }
  const good = new Set(); for (const j of rd('.near', Int32Array)) good.add(colKey(M.meta[j]))
  return { ...solution(M, rd('.x', Float64Array), rd('.y', Float64Array)), near: good, miss: +(o.match(/not covered (\S+)/) || [0, 0])[1] }
}
/* the columns that are used, with their amounts, and the prices */
const solution = (M, x, y = null) => {
  const price = Array.from({ length: M.K }, () => new Map()), used = []
  if (y) M.rname.forEach((n, r) => { if (y[r] > 1e-12 && n.includes('|')) { const [k, f] = n.split('|'); price[f].set(k, y[r]) } }); let value = 0; for (let j = 0; j < x.length; j++) { value += x[j] * M.cost[j]; if (x[j] > 1e-9) used.push({ f: M.meta[j][0], kind: M.meta[j][1], what: M.meta[j][2], c: M.meta[j][3], j: M.meta[j][4], w: M.meta[j][5] || 0, early: M.meta[j][6] || 0, x: x[j], s: x[j] * M.cost[j], flow: M.flowOf(j) || null }) }
  return { K: M.K, cuts: M.cuts, gates: M.gates, own: new Set(M.meta.filter(z => z[1] === KIND.own).map(z => z[4])), used, price, value }
}
/* small exchanges: the best that a few hours of change bring (engine/parts.py). jobs: [{ delta, seed, care, base }] -> solutions */
const parts = (M, file, jobs, log = 0) => {
  jobs.forEach((j, n) => { j.out = file + '.part' + n }); const o = execFileSync('python3', [path.join(__dirname, '../engine/parts.py'), file], { input: jobs.map(j => JSON.stringify(j)).join('\n') + '\n', maxBuffer: 1e8 }).toString().trim().split('\n'); if (log > 1) console.log(o[0])
  return jobs.map((j, n) => { const b = fs.readFileSync(j.out); fs.unlinkSync(j.out); const x = new Float64Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); return { ...solution(M, x), x, job: j, ...JSON.parse(o[n + 1]) } })
}
/* masteries at the end of each phase of a solution */
const course = (P, X, start) => { const V = start.mxp.slice(), out = [V.slice()]; for (let f = 0; f < X.K; f++) { for (const u of X.used) if (u.f === f) { if (u.kind === KIND.pay || u.kind === KIND.two) V[u.what] += u.x; else if (u.kind === KIND.D) V[P.act(u.what).m] += u.flow.reduce((t, [k, v]) => k[0] === 'm' ? t + v * u.s : t, 0) } for (let m = 0; m < V.length; m++) V[m] = Math.min(X99, V[m]); out.push(V.slice()) } return out }

/* plays blocks from k on without asking for the goal and without repair */
const run = (P, q, k, limit = Infinity) => {
  try { for (; k < q.genes.length; k++) { const [t, s0] = q.snap[k], st = P.copy(s0); st.cm = s0.cm; P.did = 0; const t2 = P.play(st, t, q.genes[k], k, limit, null); q.snap.push([t2, st]); q.logs.push(st.log); q.n.push(P.did); q.uses.push(P.usl) } return true } catch (e) { if (!(e instanceof Short)) throw e; return e }
}

/* plays what the solution X does in its first phase, at the end of the plan q. stay: blocks that stay as they are. Returns what could not be done */
const stage = (P, q, X, stay, tm, opt = {}) => {
  const T = P.T, S = () => q.snap[q.genes.length][1], now = () => q.snap[q.genes.length][0], S0 = S(), t0 = now(), log = opt.log || 0, pr = X.price[0], price = k => pr.get(k) || 0
  const add = (g, limit) => { const k = q.genes.length; q.genes.push(...(Array.isArray(g) ? g : [g])); const e = run(P, q, k, limit); if (e !== true) { q.genes.length = k; q.snap.length = k + 1; q.logs.length = q.n.length = q.uses.length = k } return e }
  // what is to be done: amounts of the whole phase
  const meals = X.used.filter(u => u.kind === KIND.eat && !u.f), heals = meals.reduce((s, u) => s + u.x * u.w, 0), tasks = new Map(), pay = Array.from({ length: X.K }, () => new Map()), inc = Array.from({ length: X.K }, () => new Map())
  for (const u of X.used) {
    if (u.kind === KIND.pay) pay[u.f].set(u.what, (pay[u.f].get(u.what) || 0) + u.x); if (u.kind === KIND.D) { const a = P.act(u.what); let g = 0; for (const [k, v] of u.flow) if (k === 'p' + a.skill) g += v * u.s; inc[u.f].set(a.m, (inc[u.f].get(a.m) || 0) + g) }
    if (u.f || !(u.kind <= KIND.G || u.kind === KIND.fight || u.kind === KIND.own) || u.s < 1) continue
    const id = u.kind + '|' + u.what + '|' + u.c + '|' + u.w + '|' + (u.kind === KIND.own ? u.j : ''), G = u.kind === KIND.own ? opt.genes[u.j] : null; let t = tasks.get(id); if (!t) tasks.set(id, t = { kind: u.kind, a: u.what, c: u.c, w: G ? G.w || 0 : u.w, G, k: G ? u.j : -1, s: 0, gain: 0, E: new Map(), n: 0 }); t.s += u.s; if (u.kind === KIND.fight) { t.n += u.x; t.E.set('i' + u.what, t.n); continue }
    for (const [k, v] of u.flow) if (k[0] === 'm') t.gain += v * u.s; else if (k === 'h') { for (const z of meals) t.E.set('i' + z.what, (t.E.get('i' + z.what) || 0) + v * u.s * z.x / heals) } else t.E.set(k, (t.E.get(k) || 0) + v * u.s)
  }
  const todo = [...tasks.values()]; let lp = 0; for (const t of todo) { t.full = t.s; lp += t.s; if (t.kind !== KIND.fight) { const a = P.act(t.a); t.m = t.kind === KIND.D || t.kind === KIND.own && !several(a) && a.m >= 0 && t.gain > 0 ? a.m : -1; t.own = P.supplies(a, t.c); t.name = `${T.pname[t.a] || t.a} ${a.combos[t.c].name}` } else t.name = 'fight ' + T.items[t.a] }
  // what a second of a task is worth by the prices of the solution: about 1 for all that is used
  const worth = (a, r, st) => { const s = a.skill; let v = r.gp * price('gp') + r.pool * (price('p' + s) + price('k' + s)) + r.xp * price('x' + s); for (let n = 0; n < r.n; n++) v += r.iq[n] < 0 && P.mat[r.it[n]] ? r.iq[n] * P.mat[r.it[n]] * price('gp') : r.iq[n] * price('i' + r.it[n]); if (a.m >= 0 && !several(a)) for (let j = 0; j < nP; j++) if (st.mxp[a.m] < SEG[j + 1] * X99 - 1) { v += r.mxp * price('m' + a.m + '.' + j); break } return v }
  const rate = (t, gone, st) => { const a = P.tier(st, t.a), c = gone.size ? P.what(st, a, t.c, gone, a.m >= 0 && !several(a) ? ['mxp', a.m] : ['xp', a.skill]) : t.c; return worth(a, P.rec(st, a, c, NOGEAR), st) }
  { const st = P.copy(S0); for (let i = 0; i < P.nI; i++) st.items[i] = Math.max(1, st.items[i]); for (const t of todo) if (t.kind !== KIND.fight) { const x = t.m >= 0 ? st.mxp[t.m] : 0; if (t.m >= 0) st.mxp[t.m] = Math.min(X99, x + (pay[0].get(t.m) || 0)); const w = rate(t, new Set(), st); t.loss = new Map(); for (const i of t.own) if (!P.glove.has(i)) t.loss.set(i, w > 0 ? Math.min(1, Math.max(0, 1 - rate(t, new Set([i]), st) / w)) : 0.1); if (t.m >= 0) st.mxp[t.m] = x } }
  // who is waiting for what: the time of all tasks that depend on an item, directly or through others
  const avail = (st, k, res) => { if (k === 'gp') return P.funds(st) - res.gp; if (k[0] !== 'i') return Infinity; const i = +k.slice(1); return P.shop.has(i) || P.glove.has(i) ? Infinity : st.items[i] - (res.it.get(i) || 0) }
  const waiting = (st, res, l0 = []) => {      // l0: blocks that stay and lack something
    const by = new Map(), made = new Map(), V = todo.map(t => t.s); for (const t of todo) for (const [k, v] of t.E) if (v > 0) made.set(k, (made.get(k) || 0) + v)
    const L = todo.map(t => { const l = []; for (const [k, v] of t.E) if (v < -1e-6) { const f = 1 - Math.max(0, avail(st, k, res)) / -v; if (f > 0.02) { const i = k[0] === 'i' ? +k.slice(1) : -1, w = t.loss && t.loss.has(i) ? t.loss.get(i) : 1; l.push([k, w * Math.min(1, f)]) } } return l })
    for (let n = 0; n < 4; n++) { by.clear(); for (const r of l0) { if (r.gp < 0 && P.funds(st) < -r.gp) by.set('gp', (by.get('gp') || 0) + 1e5); for (const [i, q] of r.it) if (q < 0 && st.items[i] < -q) by.set('i' + i, (by.get('i' + i) || 0) + 1e5 * (1 + st.items[i] / q)) } L.forEach((l, z) => { for (const [k, w] of l) by.set(k, (by.get(k) || 0) + w * V[z]) }); todo.forEach((t, z) => { let v = t.s; for (const [k, x] of t.E) if (x > 0 && by.has(k)) v += by.get(k) * x / made.get(k); V[z] = v }) } return by
  }
  // order in which the pools pay: first for what others wait for, then so that the training they open brings the next payment soon
  { const wait = waiting(S0, { gp: 0, it: new Map() }, stay), V = S0.mxp.slice(), l = [], w = new Map(); for (const t of todo) if (t.m >= 0) { let v = 0; for (const [k, x] of t.E) if (x > 0 && wait.has(k)) v += wait.get(k); w.set(t.m, (w.get(t.m) || 0) + v) }
    for (let f = 0; f < X.K; f++) { const g = m => inc[f].get(m) || 0, rank = ([m, c]) => { const v = f ? 0 : (w.get(m) || 0) / 3600; return v > 5 ? [0, -v / Math.max(1e5, c)] : g(m) >= c ? [1, c] : [2, -g(m)] }; for (const [m, c] of [...pay[f]].filter(z => z[1] > 100).map(z => [z, rank(z)]).sort((a, b) => a[1][0] - b[1][0] || a[1][1] - b[1][1]).map(z => z[0])) { V[m] = Math.min(X99, V[m] + c); l.push([m, V[m]]) } for (const u of X.used) if (u.f === f && (u.kind === KIND.D || u.kind === KIND.two)) { const m = u.kind === KIND.two ? u.what : P.act(u.what).m; V[m] = Math.min(X99, V[m] + (u.kind === KIND.two ? u.x : u.flow.reduce((t, [k, v]) => k[0] === 'm' ? t + v * u.s : t, 0))) } }
    if (l.length) add({ k: 'ord', l }) }
  const due = new Map(); for (const [m, c] of pay[0]) if (c > 100) due.set(m, Math.min(X99, S0.mxp[m] + c))
  // blocks that stay: each as soon as its things are there. What they need is kept for them
  const chains = new Map(); for (const r of stay) { r.late = r.chain === 'A' && r.t > tm; r.wait = null; if (!chains.has(r.chain)) chains.set(r.chain, []); chains.get(r.chain).push(r) } let fixT = 0
  const keep = () => { const res = { gp: 0, it: new Map() }; for (const l of chains.values()) for (const r of l) { if (r.gp < 0) res.gp -= r.gp; for (const [i, q] of r.it) if (q < 0) res.it.set(i, (res.it.get(i) || 0) - q) } return res }
  const lacks = (r, st) => { if (r.gp < 0 && P.funds(st) < -r.gp * 0.999) return true; for (const [i, q] of r.it) if (q < 0 && !P.shop.has(i) && !P.glove.has(i) && !(r.food === i) && st.items[i] < -q * 0.98 - 1e-6) return true; return false }
  const fixedNow = (late, any) => { for (let more = true; more;) { more = false; for (const [c, l] of chains) for (let z = 0; z < l.length && (late || !l[z].late);) { const r = l[z], st = S(), skip = any && c === 'C'; if (lacks(r, st) || r.wait && !(r.wait[0] === 'item' ? st.items[r.wait[1]] > r.wait[2] : now() > r.wait[3])) { if (skip) { z++; continue } break } const t = now(), e = add(r.food >= 0 ? { ...r.g, f: r.food } : r.g); if (e !== true) { r.wait = [e.kind, e.what, e.kind === 'item' ? st.items[e.what] : 0, t]; if (e.kind === 'item') r.it.set(e.what, Math.min(r.it.get(e.what) || 0, -(st.items[e.what] + e.amt))); if (e.kind === 'gp') r.gp = Math.min(r.gp, -(P.funds(st) + e.amt)); if (skip) { z++; continue } break } fixT += now() - t; l.splice(z, 1); more = true } } }
  const gene = (t, part) => { const st = S(), e = t.c ? { e: 1 } : {}; if (t.kind === KIND.fight) { P.estimate(st); const b = P.sources(P.live(st), 'item', t.a).reduce((b, y) => !y[2].length && (!b || y[1] < b[1]) ? y : b, null); return b ? P.do(b, ['have', t.a, st.items[t.a] + t.n * part]) : null } if (t.G) return { ...t.G, u: ['sec', t.G.u[0] === 'gp' || t.G.u[0] === 'sec' && t.G.u[1] ? 1 : 0, t.s * part], n: undefined }; return { k: 'do', a: t.a, c: t.c, u: t.kind === KIND.D ? ['mxp', t.m, Math.min(X99, st.mxp[t.m] + t.gain * part)] : ['sec', t.kind === KIND.G ? 1 : 0, t.s * part], p: 1, ...e, ...(t.w ? { w: t.w } : {}) } }
  const most = opt.most || Infinity; let left = 0, lossT = 0; const miss = []
  for (let guard = 0; todo.length && guard < 4000; guard++) {
    if (now() - t0 - fixT > most && guard) break; fixedNow(false); const st = S(), res = keep(), wait = waiting(st, res, [...chains.values()].flat()); let b = null
    for (const t of todo) {
      let h = 1, r = 1, why = '', loss = 0; for (const [k, v] of t.E) if (v < -1e-6) { const f = Math.max(0, avail(st, k, res)) * 1.003 / -v, i = k[0] === 'i' ? +k.slice(1) : -1; if (f < r) { r = f; why = k } if (t.loss && t.loss.has(i)) { if (f < 0.999) loss += t.loss.get(i) * (1 - f) } else h = Math.min(h, f) }
      const lot = Math.min(1, Math.max(0.2 * t.full, 1800) / t.s), blocked = t.m >= 0 && due.has(t.m) && st.mxp[t.m] < due.get(t.m) - 1; let gives = 0; for (const [k, v] of t.E) if (v > 0 && wait.has(k)) gives += wait.get(k); if (blocked) loss += 0.3; gives /= t.s
      const how = !blocked && r >= 0.995 ? 3 : !blocked && r >= lot ? 2 : h >= lot ? 1 : 0; if (!how) { t.why = why; continue }
      const part = how === 3 ? 1 : Math.min(1, how === 2 ? r : Math.min(h, lot)), v = how === 3 ? (gives > 0 ? 3e9 + gives : 1e9) : how === 2 ? (gives > 0 ? 2e9 + gives : 0) : -1e9 + (gives > 0 ? gives : 0) - 1e3 * loss; if (!b || v > b.v) b = { t, how, part: 1 - part < 0.03 ? 1 : part, v, loss, why, gives, blocked }
    }
    if (!b) break; const { t, how, part } = b; if (how === 1 && b.loss > 0.03 && !(b.gives > 0.3) && now() - t0 - fixT > 0.5 * Math.min(lp, most)) { miss.push([t, b.why]); left += t.s; todo.splice(todo.indexOf(t), 1); continue }      // better in the next program, which has the missing things made first
    const g = gene(t, part); if (!g) { todo.splice(todo.indexOf(t), 1); continue }
    if (t.kind !== KIND.fight) for (const [k, v] of t.E) if (v < 0 && k[0] === 'i') { const i = +k.slice(1), n = -v * part * 1.01 - S().items[i]; if (n > 0) if (P.glove.has(i)) for (let z = Math.ceil(n / P.glove.get(i)[2]); z > 0; z--) { if (add({ k: 'glove', i }) !== true) break } else if (P.shop.has(i) && P.shop.get(i)[3].every(q => P.has(S(), q))) add({ k: 'item', i, n: Math.ceil(S().items[i] + n) }) }
    const t1 = now(); let e = add(g, t1 + 600 + (how === 1 ? 3 : 1.5) * t.s * part); for (let z = 0; z < 3 && e !== true && e.kind === 'glove'; z++) { if (add({ k: 'glove', i: e.what }) !== true) break; e = add(g, t1 + 600 + 3 * t.s * part) }
    if (e !== true) { const g2 = { ...g, u: ['sec', t.kind === KIND.G ? 1 : 0, t.s * part * 0.97] }; if (t.kind !== KIND.fight) e = add(g2); if (e !== true) { miss.push([t, e.kind === 'item' ? 'i' + e.what : e.kind]); left += t.s; todo.splice(todo.indexOf(t), 1); continue } }
    const got = now() - t1; if (t.G && opt.spent) opt.spent.set(t.k, (opt.spent.get(t.k) || 0) + t.s * part); if (how === 1) lossT += b.loss * got; if (log > 2) console.log(`    ${hrs(t1)} ${t.name} kind ${t.kind} ${hrs(t.s * part)} -> ${hrs(got)} how ${how} part ${part.toFixed(2)}${b.blocked ? ' waits for the pool' : ''}${b.gives ? ' gives ' + b.gives.toFixed(1) : ''}${b.why ? ' lacks ' + (b.why[0] === 'i' ? T.items[+b.why.slice(1)] : b.why) : ''}`)
    if (part < 1) { const w = 1 - part; t.s *= w; t.gain *= w; t.n *= w; for (const [k, v] of t.E) t.E.set(k, v * w); if (t.s < Math.min(120, 0.02 * t.full)) todo.splice(todo.indexOf(t), 1) } else todo.splice(todo.indexOf(t), 1)
  }
  const more = todo.length > 0 && now() - t0 - fixT > most; if (!more) { for (const t of todo) { left += t.s; miss.push([t, t.why]) } fixedNow(true, true) }
  const pend = [...chains.values()].flat().sort((a, b) => a.k - b.k); if (log > 1) { miss.sort((a, b) => b[0].s - a[0].s); if (miss.length) console.log('   not done', miss.slice(0, 6).map(([t, w]) => `${t.name} ${hrs(t.s)} h (${w && w[0] === 'i' && !isNaN(w.slice(1)) ? T.items[+w.slice(1)].slice(8) : w})`).join(', ')); if (pend.length) console.log('   blocks that wait', pend.length, pend.slice(0, 8).map(r => { const n = r.g.a || T.boosts[r.g.g]?.key || T.items[r.g.i], st = S(), l = []; if (r.gp < 0 && P.funds(st) < -r.gp) l.push('GP'); for (const [i, q] of r.it) if (q < 0 && st.items[i] < -q) l.push(T.items[i].slice(8) + ' ' + Math.round(st.items[i]) + '/' + Math.round(-q)); return n + ' [' + l.join(' ') + (r.wait ? ' ' + r.wait[0] + ' ' + (r.wait[0] === 'item' ? T.items[r.wait[1]] : r.wait[1]) : '') + ']' }).join(', ')) }
  return { lp, done: now() - t0 - fixT, fixT, left, pend, lossT, more }
}

/* ends of the phases: about the same time of free blocks in each, and where obstacles change if that is near. k1: the program ends there, and the rest of the plan stays */
const cutsOf = (P, p, k0, K, k1 = p.genes.length) => {
  const N = k1, T = P.T, sum = [0], at = []; let last = -1e9; for (let k = k0; k < N; k++) { const x = p.genes[k], d = p.snap[k + 1][0] - p.snap[k][0]; sum.push(sum[sum.length - 1] + (isFixed(P, x) ? 0.1 : 1) * d); if (x.k === 'buy' && T.boosts[x.g].kind === 'agility') { if (p.snap[k][0] - last > 36000) at.push(k); last = p.snap[k][0] } }
  const c = [k0], all = sum[sum.length - 1]; for (let f = 1; f < K; f++) { let b = -1, far = Infinity; const A = new Set(at); for (let k = c[c.length - 1] + 1; k < N; k++) { const d = Math.abs(sum[k - k0] - all * f / K) + (A.has(k) ? 0 : 0.25 * all / K); if (d < far) { far = d; b = k } } if (b > 0 && sum[b - k0] > sum[c[c.length - 1] - k0] + 0.2 * all / K) c.push(b) } c.push(N); return c
}
/* solve, play the first phase, solve again from there ... */
const roll = (P, p, k0, K, opt = {}) => {
  const T = P.T, log = opt.log || 0, file = opt.file || '/tmp/flow' + process.pid, cuts = opt.cuts || cutsOf(P, p, k0, K), N = cuts.length - 1, fixed = fixedBlocks(P, p, k0), q = P.plan(p.genes.slice(0, k0)); q.snap = p.snap.slice(0, k0 + 1); q.logs = p.logs.slice(0, k0); q.n = p.n.slice(0, k0)
  const spent = new Map(); let f = 0, again = 0, pend = [], rest = fixed, near = null, pred = null, ends = 0, first = Infinity; const S = () => q.snap[q.genes.length][1], now = () => q.snap[q.genes.length][0], open = () => { let o = 0; for (const [m, v] of P.goal.mxp) if (T.mskill[m] !== P.AGI) o += Math.max(0, v - S().mxp[m]); return o }
  if (log) console.log('phases of the plan from', cuts.map(k => (p.snap[k][0] / 3600).toFixed(0)).join(' '))
  while (true) {
    const ph = []; if (f < N) { for (let z = f, d = 1, n = 0; z < N; z += d) { ph.push(z); if (++n >= 3) d *= 2 } ph.push(N) } else { ph.push(N, N); if (ends++ > 5 || !(open() > 1000)) break }
    const C = ph.map(z => cuts[z]), S0 = S(), w0 = Date.now(), at = k => { if (!pred) return null; const z = pred.at; let n = 0; while (n + 1 < z.length && z[n + 1] <= k) n++; if (n + 1 >= z.length) return pred.V[n]; const w = (k - z[n]) / (z[n + 1] - z[n]), a = pred.V[n], b = pred.V[n + 1]; return a.map((v, m) => v + w * (b[m] - v)) }
    const Q = pred && C.slice(1).map((b, n) => { const x = at(ph[n]), y = at(ph[n + 1]), beg = x.map((v, m) => Math.max(v, S0.mxp[m])), end = y.map((v, m) => Math.max(v, S0.mxp[m])); return { begin: n ? beg : S0.mxp, mid: end.map((v, m) => (v + (n ? beg[m] : S0.mxp[m])) / 2), end } })
    const M = model(P, p, C, rest, { start: S0, pend, pred: Q, spent, own: f < N, strict: f < N && first < 150 * 3600 }), w1 = Date.now(), X = solve(M, file, opt.secs || 300, near, log), w2 = Date.now(), V = course(P, X, S0); near = X.near; pred = { at: ph, V }; if (opt.save) fs.writeFileSync(opt.save, JSON.stringify({ ...X, KIND, near: [], price: X.price.map(z => Object.fromEntries(z)) }))
    const by = X.used.reduce((o, u) => { if (u.kind <= KIND.G || u.kind === KIND.fight || u.kind === KIND.own) o[u.f] += u.s; return o }, new Float64Array(X.K)), todo = M.fix.reduce((s, d) => s + d.t, 0), t0 = now(), tm = f < N ? (p.snap[C[0]][0] + p.snap[C[1]][0]) / 2 : Infinity, r = stage(P, q, X, M.stay[0].slice(), tm, { log, genes: p.genes, spent, most: opt.most || 250 * 3600 }); pend = r.pend; rest = rest.filter(z => z.k >= C[1])
    if (log) console.log(`phase ${f}${again ? '.' + again : ''} at ${hrs(t0)} h: program ${hrs(X.value)} (${[...by].map(hrs).join(' ')}) + fixed ${hrs(todo)} = end at ${hrs(t0 + X.value + todo)}${X.miss > 0.01 ? ' NOT COVERED ' + X.miss : ''}; played ${hrs(r.done)} of ${hrs(r.lp)}, fixed ${hrs(r.fixT)}, not done ${hrs(r.left)}, lost ${hrs(r.lossT)}, waiting ${pend.length}; blocks ${q.genes.length}, open ${(open() / 1e6).toFixed(0)} M; model ${((w1 - w0) / 1000).toFixed(0)} s, solve ${((w2 - w1) / 1000).toFixed(0)} s, build ${((Date.now() - w2) / 1000).toFixed(0)} s`)
    const redo = f < N && (r.more || r.left > 0.08 * r.lp && r.left > 20 * 3600 && again < 2 && r.done > 0.2 * r.lp); first = redo ? by[0] - r.done : by[1] ?? 0; if (redo) again += r.more ? 0 : 1; else if (f < N) { f++; again = 0 }
  }
  // what is still open, blocks that could not be done first
  P.exact = false; for (const r of pend) q.genes.push(r.g); q.snap.length = Math.min(q.snap.length, q.genes.length - pend.length + 1); P.estimate(S()); const at = q.genes.length - pend.length, ok = P.repair(q, Infinity, at, 600); if (log) console.log(ok ? 'whole plan ' + hrs(q.T) + ' h, before ' + hrs(p.T) : 'no goal: ' + q.why?.kind + ' ' + q.why?.what, q.genes.length, 'blocks'); return ok ? q : null
}
module.exports = { hrs, several, model, solve, parts, stage, roll, bestCourse, courseOf, setCourse, worthOf, course, fixedBlocks, cutsOf, isFixed, middle, SEG, KIND, run }
if (require.main === module) {
  const { weave } = require('./weave.js'), WEAVE = process.argv[2] === 'weave'; if (WEAVE) process.argv.splice(2, 1); const { Search } = require('./search.js'), { Conv } = require('./convert.js'), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T), [, , g, file, out, K, H, N] = process.argv, d = JSON.parse(fs.readFileSync(file)), P = new Search(T, T.goals[g], 1); let p = P.plan(d.genes.map(x => C.from(x))); P.start_ = P.root(); P.repair(p, Infinity, 0, 60)
  if (WEAVE) {
    const t = Date.now(), log = +(process.env.LOG || 1), save = q => fs.writeFileSync(out, JSON.stringify({ goal: g, seconds: q.T, genes: q.genes.map(x => C.to(x)), events: [], by: 'js', model: d.model, time: new Date().toISOString() }))
    // the whole way to the solution, or a part of it: the best of several step lengths
    const diff = q => { const by = new Map(), add = (r, w) => r.genes.forEach((x, k) => { const n = x.k === 'do' ? x.a.replace(/melvor..?:/g, '') : x.k; by.set(n, (by.get(n) || 0) + w * (r.snap[k + 1][0] - r.snap[k][0]) / 3600) }); add(q, 1); add(p, -1); console.log('  differences (hours):', [...by].sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 24).map(([n, v]) => n + ' ' + v.toFixed(1)).join(' | ')) }
    const best = X => { let b = null; for (const step of (process.env.STEP || '1').split(',').map(Number)) { const w = Date.now(), q = weave(P, p, X, { log, secs: 240, step }); console.log(`step ${step}: ${q ? hrs(q.T) + ' h, ' + (q.T < p.T ? 'shorter by ' : 'longer by ') + (Math.abs(q.T - p.T) / 3600).toFixed(2) + ' h' : 'no plan'}, ${((Date.now() - w) / 1000).toFixed(0)} s`); if (q && log > 1) diff(q); if (q && q.T < (b || p).T - 1) save(b = q) } return b }
    if (process.env.X) { const X = JSON.parse(fs.readFileSync(process.env.X)); X.own = new Set(X.ownl); X.price = X.price.map(z => new Map(Object.entries(z))); best(X); process.exit(0) }
    let near = null; for (let n = 0; n < (+N || 1); n++) {
      const k0 = Math.max(0, p.snap.findIndex(z => z[0] >= (+H || 0) * 3600)), to = p.snap.findIndex(z => z[0] >= (+process.env.TO || Infinity) * 3600), cuts = cutsOf(P, p, k0, +K || 8, to > k0 ? to : p.genes.length), M = model(P, p, cuts, fixedBlocks(P, p, k0)), cares = (process.env.CARE || '0').split(',').map(Number); let fr = 0, b = null; if (log) console.log('phases from', cuts.map(k => hrs(p.snap[k][0])).join(' ')); for (let k = k0; k < cuts[cuts.length - 1]; k++) if (!isFixed(P, p.genes[k])) fr += p.snap[k + 1][0] - p.snap[k][0]
      for (const care of cares) {
        const t1 = Date.now(), X = solve(M, '/tmp/weave' + process.pid, 300, near, log, care), sum = (f, g) => X.used.reduce((s, u) => s + (f(u) ? g(u) : 0), 0); near = X.near
        console.log(`round ${n}, care ${care}: free ${hrs(fr)} h in the plan, ${hrs(X.value)} h in the program (${hrs(sum(u => u.kind === KIND.own, u => u.s))} h of them blocks of the plan), solved after ${((Date.now() - t1) / 1000).toFixed(0)} s, ${((Date.now() - t) / 1000).toFixed(0)} s in all`); if (process.env.KEEPX) fs.writeFileSync(process.env.KEEPX + care, JSON.stringify({ ...X, ownl: [...X.own], near: [], price: X.price.map(z => Object.fromEntries(z)) }))
        if (process.env.NOWEAVE) continue
        // DELTA: small exchanges one after the other, those that make the plan shorter stay
        if (process.env.DELTA) {
          const file = '/tmp/weave' + process.pid, base = file + '.base'; let kept = false, seed = +(process.env.SEED || 0)
          for (const delta of process.env.DELTA.split(',').map(Number)) {
            const w = Date.now(), [Y] = parts(M, file, [{ delta, seed: seed++, care: +(process.env.LEAST || 0.1), base: kept ? base : null }], log), w1 = Date.now(), q = weave(P, p, Y, { log, secs: 240, step: 1 }), old = (b || p).T
            console.log(`exchange of ${delta} h: program ${hrs(fr)} -> ${hrs(Y.value * 3600)} h (gain per hour ${(-Y.rate).toFixed(3)}, ${Y.s} s, missing ${Y.miss.toFixed(1)}); plan ${q ? hrs(q.T) + ' h, ' + (q.T < old ? 'shorter by ' : 'longer by ') + (Math.abs(q.T - old) / 3600).toFixed(2) + ' h' : 'none'}; ${((w1 - w) / 1000).toFixed(0)} + ${((Date.now() - w1) / 1000).toFixed(0)} s`)
            if (process.env.KEEPX) fs.writeFileSync(process.env.KEEPX + '.d' + seed, JSON.stringify({ ...Y, x: undefined, ownl: [...Y.own], near: [], price: Y.price.map(z => Object.fromEntries(z)) }))
            if (q && log > 1) diff(q)
            if (q && q.T < old - 1) { save(b = q); fs.writeFileSync(base, Buffer.from(Y.x.buffer)); kept = true }
          }
          continue
        }
        const q = best(X); if (q && (!b || q.T < b.T)) save(b = q)
      }
      if (!b) break; p = b
    }
    process.exit(0)
  }
  const t = Date.now(), k0 = Math.max(0, p.snap.findIndex(z => z[0] >= (+H || 0) * 3600)), q = roll(P, p, k0, +K || 8, { log: +(process.env.LOG || 2), save: out + '.sol.json' }); console.log(((Date.now() - t) / 60000).toFixed(1), 'min')
  if (q) { const r = P.plan(q.genes.slice()); console.log('again', P.repair(r, Infinity, 0, 60), hrs(r.T)); fs.writeFileSync(out, JSON.stringify({ goal: g, seconds: r.T, genes: r.genes.map(x => C.to(x)), events: [], by: 'js', model: d.model, time: new Date().toISOString() })) }
}
