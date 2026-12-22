'use strict'
/* Lower bound for a goal: a linear program that every real plan satisfies.
   Unit of a column is ONE action (or kill) in one level band of its skill. Each coefficient on its own is the best any plan can reach
   (all bonuses at once, exclusive slots counted once): least time, most XP/GP/items, least material. A real plan is therefore always a
   feasible point with at most its own time, and the optimum of the program is a proven lower bound.
   node bound.js <goal> writes the program as JSON; engine/lp_bound.py solves it with HiGHS. */
const { Core, BIG } = require('./core.js')
const LOW = new Set(['skillInterval', 'flatSkillInterval', 'miningNodeRespawnInterval', 'smithingCoalCost', 'flatSmithingCoalCost', 'flatSummoningShardCost', 'flatTier1SummoningShardCost', 'flatTier2SummoningShardCost', 'flatTier3SummoningShardCost', 'thievingStunInterval', 'flatCraftingDragonhideCost'])   // less is better
const SWITCH = ['perfectCookChance', 'cannotFishJunk', 'fishingSpecialChance', 'bonusFishingSpecialChance', 'thievingAutoSellPrice', 'summoningSynergy_Ent_Leprechaun', 'woodcuttingJewelryChance']                                    // good for one thing, bad for another: both ways are looked at
class Bound extends Core {
  /* best value of every modifier an action can have; L = highest own level (requirements above it are out) */
  most(a, L, ml = 99) {
    const T = this.T, S = Object.create(null), sp = new Map(), x = this.X(L + 1 > 99 ? 99 : L + 1) - (L >= 99 ? -1e12 : 1)
    const reach = rq => rq.every(q => !(q[0] === 0 && q[1] === a.skill && q[2] > x)), put = (o, l, n = 1) => { for (const m of l) { const k = m.length === 3 ? m[0] + '|' + m[2] : m[0], v = m[1] * n; if (LOW.has(m[0]) ? v < 0 : v > 0) o[k] = (o[k] || 0) + v } }
    const best = ls => { const o = Object.create(null); for (const l of ls) { const p = Object.create(null); put(p, l); for (const k in p) if (o[k] === undefined || Math.abs(p[k]) > Math.abs(o[k])) o[k] = p[k] } for (const k in o) S[k] = (S[k] || 0) + o[k] }
    const gr = new Map(); for (const [g, l] of a.boost) { const b = T.boosts[g]; if (!b.ok || !reach(b.reqs)) continue; if (b.kind === 'agility' && b.group) { if (!gr.has(b.group)) gr.set(b.group, []); gr.get(b.group).push(l) } else put(S, l) } for (const l of gr.values()) best(l)
    for (const [L0, sl, mx, l] of a.mast) if (ml >= L0) put(S, l, sl ? Math.floor((Math.min(ml, mx) - L0) / sl) + 1 : 1); for (const p of a.pool) put(S, p[1])
    best((a.combos || []).filter(c => reach(c.reqs)).map(c => c.mods)); const sl = new Map(); for (const g of a.gear) if (reach(g[3])) { if (!sl.has(g[1])) sl.set(g[1], []); sl.get(g[1]).push(g[2]) } for (const l of sl.values()) best(l)
    const s = Object.create(null), pr = []; for (const k in S) { const [n, j] = k.split('|'); if (j !== undefined) pr.push([n, S[k], +j]); else s[n] = S[k] } return [s, pr]
  }
  /* one action at its best: {t seconds, xp, gp, out, inp (least), xp2, mk mastery units, xp0 least XP} */
  action(a, L, ml = 99) {
    const [S, sp] = this.most(a, L, ml), on = SWITCH.filter(k => S[k]), o = { t: BIG, xp: 0, gp: 0, items: new Map(), xp2: new Map(), marks: new Map(), mk: 0, xp0: 0 }, keep = this.sums
    for (let n = 0; n < 1 << on.length; n++) {
      const s = { ...S }; delete s.halveWoodcuttingDoubleChance; on.forEach((k, i) => { if (n >> i & 1) delete s[k] }); this.sums = () => [s, sp]; const r = this.rates(a, null, [], null, ml, 9, L), f = 1 / r.aps
      o.t = Math.min(o.t, f); o.xp = Math.max(o.xp, r.xp * f); o.gp = Math.max(o.gp, r.gp * f); for (const [k, x] of r.xp2) o.xp2.set(k, Math.max(o.xp2.get(k) || 0, x * f)); for (const [k, x] of r.marks) o.marks.set(k, Math.max(o.marks.get(k) || 0, x * f * 2.5)); o.mk = Math.max(o.mk, r.mk * f)
      const m = new Map(); for (let z = 0; z < r.n; z++) m.set(r.it[z], r.iq[z] * f); for (const [i, q] of m) o.items.set(i, n && o.items.has(i) ? Math.max(o.items.get(i), q) : n && q < 0 ? 0 : Math.max(q, o.items.get(i) ?? -BIG)); for (const [i, q] of o.items) if (q < 0 && !m.has(i)) o.items.set(i, 0)
    }
    if (S.flatCoalGainedOnCookingFailure) o.items.set(this.T.coal, Math.max(0, o.items.get(this.T.coal) || 0) + 0.3 * S.flatCoalGainedOnCookingFailure)
    this.sums = () => [Object.create(null), []]; const r0 = this.rates(a, null, [], null, 0, 0, 1); o.xp0 = r0.xp / r0.aps / (a.kind === 'cooking' || a.kind === 'thieving' ? 1 : 1); if (a.fish) o.xp0 = Math.min(o.xp0, 0); this.sums = keep
    // tablets can bring Summoning XP with every action
    let sx = 0; for (const c of a.combos || []) { let x = 0; for (const [, cons, l] of c.tabs) if (cons) x += o.t * l / ((l + 10) / 10); sx = Math.max(sx, x) } if (sx) o.xp2.set(this.SUM, Math.max(sx * 1.0001, o.xp2.get(this.SUM) || 0)); return o
  }
  // ---- value of one action with a given set of modifiers, per action
  per(a, lists, L, ml = 0, ps = 0) {
    const S = Object.create(null), sp = []; for (const l of lists) for (const m of l) if (m.length === 3) sp.push(m); else S[m[0]] = (S[m[0]] || 0) + m[1]
    const keep = this.sums; this.sums = () => [S, sp]; const r = this.rates(a, null, [], null, ml, ps, L); this.sums = keep; const f = 1 / r.aps, o = { t: f, xp: r.xp * f, gp: r.gp * f, mk: r.mk * f, items: new Map(), xp2: r.xp2.map(([k, x]) => [k, x * f]), marks: r.marks.map(([k, x]) => [k, x * f]) }
    for (let n = 0; n < r.n; n++) o.items.set(r.it[n], r.iq[n] * f); return o
  }
  /* best gain of a modifier list: alone or on top of all others (products grow, capped sums shrink, so one of the two is the largest) */
  gain(a, l, base, S, L, before = [], after = null) {
    const all = after ? this.full_.filter(z => !after.has(z)) : this.full_, wo = all.map(z => z === l ? [] : z), A = this.per(a, [...this.gift_, ...before, l], L), Z = all.includes(l) ? all : [...all, l], F = this.per(a, Z, L), W = this.per(a, wo, L); if (before.length) base = this.per(a, [...this.gift_, ...before], L); const up = (x, y, u, v) => Math.max(0, x - y, u - v), o = { t: up(base.t, A.t, W.t, F.t), xp: up(A.xp, base.xp, F.xp, W.xp), gp: up(A.gp, base.gp, F.gp, W.gp), mk: up(A.mk, base.mk, F.mk, W.mk), items: new Map(), xp2: new Map() }
    for (const i of new Set([...A.items.keys(), ...F.items.keys()])) { const g = q => q.items.get(i) || 0, d = up(g(A), g(base), g(F), g(W)); if (d > 1e-9) o.items.set(i, d) } for (const [k, x] of A.xp2) if (x > 0) o.xp2.set(k, x * 1.5); if (o.t > 0) o.t += 0.025; return o
  }
}
/* sparse program: min c x, rows lo <= A x <= hi */
Bound.prototype.good = function (l) { return l.filter(m => LOW.has(m[0]) ? m[1] < 0 : m[1] > 0) }
class LP {
  constructor() { this.c = []; this.ub = []; this.int = []; this.name = []; this.rows = []; this.at = []; this.cur = -1 }
  v(name, c = 0, ub = null, int = 0) { this.c.push(c); this.ub.push(ub); this.int.push(int); this.name.push(name); this.at.push(this.cur); return this.c.length - 1 }
  row(t, lo, hi, kind = 0) { const m = new Map(); for (const [j, x] of t) if (x) m.set(j, (m.get(j) || 0) + x); this.rows.push([[...m.keys()], [...m.values()], lo, hi, kind]) }      // kind 1: a balance over time, 2: only at the end
  /* the same program in the order of time. The stages are the level bands of the goal skill, which any plan passes one after the other.
     Every quantity is split by the stage in which it is made or used; what is used up to a stage must have been made up to that stage, and
     upgrades, equipment and levels ("state") are only there from the stage on in which they were paid for. at[j] >= 0: column belongs to that stage. */
  staged(n, goalZ) {
    const Q = new LP(), state = this.name.map(s => /^(z|own|buy|mas|pool|spend):/.test(s)), col = this.name.map((s, j) => { const l = []; for (let t = 0; t < n; t++) { if (this.at[j] >= 0 && this.at[j] !== t) { l.push(-1); continue } const g = goalZ.get(j); l.push(Q.v(s + '@' + t, this.c[j], g !== undefined && g > t ? 0 : this.ub[j], this.int[j] && g === undefined ? 1 : 0)) } return l })
    state.forEach((x, j) => { if (x) for (let t = 1; t < n; t++) Q.row([[col[j][t], 1], [col[j][t - 1], -1]], 0, null) })
    for (const [js, xs, lo, hi, kind] of this.rows) for (let t = kind === 2 ? n - 1 : 0; t < n; t++) {
      const l = []; let now = false; js.forEach((j, k) => { if (kind && !state[j]) { for (let q = 0; q <= t; q++) if (col[j][q] >= 0) { l.push([col[j][q], xs[k]]); if (q === t) now = true } } else if (col[j][t] >= 0) { l.push([col[j][t], xs[k]]); now = true } })
      if (!now) continue; const a = kind === 1 && lo > 0 && t < n - 1 ? 0 : lo; Q.row(l, a, hi)
    }
    return Q
  }
}
/* program of a goal; UB = seconds of a known plan */
Bound.prototype.program = function (goal, UB, opt = {}) {
  const T = this.T, P = new LP(), NS = this.nS, st0 = this.root(), item = new Map(), gpRow = [], it = i => { let r = item.get(i); if (!r) item.set(i, r = []); return r }, GP = 1e-3
  // highest level a skill can reach within UB: best XP per second at any level it can have
  const acts = T.acts.filter(a => a.kind !== 'combat' && !a.reqs.some(q => q[0] === 9) && a.kind !== 'agility'), bySkill = T.skills.map((_, s) => acts.filter(a => a.skill === s)), req = a => Math.max(0, ...a.reqs.filter(q => q[0] === 0 && q[1] === a.skill).map(q => q[2]))
  const top = T.skills.map((_, s) => { if (this.cs.includes(s)) return 99; let L = this.level(st0.xp[s]); for (; L < 99; L++) { let r = 0; for (const a of bySkill[s]) if (req(a) <= this.X(L) + 1) { const o = this.action(a, L); r = Math.max(r, o.xp / o.t) } r *= 1.0; const extra = s === this.SUM ? 3 : s === T.skills.indexOf('melvorD:Firemaking') ? 20 : 0; if (st0.xp[s] + (r + extra) * UB < this.X(L + 1)) break } return L })
  this.reachCombat(UB, top)
  const single = goal.xp.length === 1 && !goal.items.length && !goal.gp && !goal.mxp.length ? goal.xp[0] : null; if (single) top[single[0]] = Math.min(top[single[0]], Math.max(this.level(st0.xp[single[0]]), this.level(single[1] + 1) - 1))      // the plan ends at this level
  // what can exist at all within UB
  const have = new Set(T.mat.map(z => z[0])), okRq = rq => rq.every(q => q[0] === 0 ? this.level(q[2] + 1) <= top[q[1]] : q[0] === 2 ? have.has(q[1]) : true);
  const drops = this.kills(top, null); for (const c of drops) c.ready = T.acts.find(a => a.key === c.key).reqs.filter(q => q[0] === 2).map(q => q[1])
  const can = new Set(); for (let old = -1; old !== have.size + can.size;) {
    old = have.size + can.size; for (const [i, l] of T.open) if (have.has(i)) for (const [o] of l) have.add(o); for (const [i, , , rq, cost] of T.shop) if (okRq(rq) && cost.every(c => have.has(c[0]))) have.add(i); for (const [i] of T.gloves) have.add(i); T.boosts.forEach((b, g) => { if (b.ok && !this.noBuy[g] && okRq(b.reqs) && b.cost.every(c => have.has(c[0])) && b.anc.every(h => can.has('b' + h))) can.add('b' + g) })
    for (const c of drops) if (c.ready.every(i => have.has(i))) for (const i of c.items.keys()) have.add(i)
    for (const a of acts) if (!can.has(a) && this.level(req(a) + 1) <= top[a.skill] && okRq(a.reqs) && a.inp.every(i => have.has(i[0]))) { can.add(a); for (const L of [top[a.skill]]) for (const [i, q] of this.action(a, L).items) if (q > 0) have.add(i) }
  }
  const okC = c => okRq(c.reqs) && c.tabs.every(t => have.has(t[0])) && (!c.pot || have.has(c.pot[0]))
  // level bands: the end of a band is a level where something of this skill is unlocked
  const only = goal.xp.map(z => z[0]).filter(x => this.cs.includes(x)), meleeOnly = only.length && only.every(x => x === this.ATT || x === this.STR), rngOnly = only.length && only.every(x => x === this.RNG), styles = Object.keys(T.styles).filter(z => meleeOnly ? T.styles[z].at === 'melee' : rngOnly ? T.styles[z].at === 'ranged' : true)     // other styles then only bring loot (idle time), their skills are taken as trained
  const goalXp = new Map(goal.xp), fightGoal = goal.xp.some(([s, x]) => this.cs.includes(s) && s !== this.MAG && x > st0.xp[s]), bands = T.skills.map((_, s) => { const x0 = st0.xp[s], c = new Set(); const put = x => { if (x > x0 + 1 && x < this.X(Math.min(99, top[s] + 1))) c.add(x) }; if (!bySkill[s].length && !this.cs.includes(s) || fightGoal && (meleeOnly && s === this.RNG || rngOnly && (s === this.ATT || s === this.STR))) return null; if (this.cs.includes(s) && fightGoal) { for (let L = 5; L < 99; L += 5) put(this.X(L)); if (s === this.PRAY) for (const p of T.prayers) put(this.X(p.level)) } for (const a of bySkill[s]) if (can.has(a)) put(req(a)); for (const [g, b] of T.boosts.entries()) if (can.has('b' + g)) for (const q of b.reqs) if (q[0] === 0 && q[1] === s) put(q[2]); if (s === this.THIEV) for (let L = 5; L < 99; L += 5) put(this.X(L)); if (goalXp.has(s) && !single) put(goalXp.get(s)); const l = [x0, ...[...c].sort((a, b) => a - b)], o = []; for (const x of l) if (!o.length || x - o[o.length - 1] > 1) o.push(x); const mx = opt.bands ? opt.bands(s) : this.cs.includes(s) && fightGoal ? (goalXp.has(s) ? opt.cb || 8 : 4) : goalXp.has(s) ? 20 : fightGoal ? 3 : 5, g = goalXp.get(s); while (o.length > mx) { let k = -1, w = Infinity; for (let n = 1; n < o.length; n++) { if (Math.abs(o[n] - g) < 2) continue; const d = Math.log((o[n] + 300) / (o[n - 1] + 300)); if (d < w) { w = d; k = n } } o.splice(k, 1) } return o })     // coarser bands only make the bound weaker
  const stop = (s, b) => b + 1 < bands[s].length ? bands[s][b + 1] : single && single[0] === s ? single[1] : Infinity      // XP at the end of a band
  const Z = [], fill = []; T.skills.forEach((_, s) => { if (!bands[s]) return; Z[s] = bands[s].map((x, b) => P.v(`z:${T.skills[s]}:${this.level(x + 1)}`, 0, 1, b ? 1 : 0)); fill[s] = bands[s].map(() => []) })
  const lowOf = (s, x) => { let b = 0; while (b + 1 < bands[s].length && bands[s][b + 1] <= x + 1) b++; return b }                 // band that starts at or below x
  const needXp = (j, s, x) => { if (x <= st0.xp[s] + 1) return; if (!bands[s]) return; if (this.level(x + 1) > top[s]) { P.ub[j] = 0; return } P.row([[j, 1], [Z[s][lowOf(s, x)], -1]], null, 0) }
  // things owned: upgrades and pieces of equipment
  const Y = new Map(), own = i => { let y = Y.get('i' + i); if (y === undefined) { const c0 = P.cur; P.cur = -1; y = P.v('own:' + T.items[i], 0, 1, 1); P.cur = c0; Y.set('i' + i, y); it(i).push([y, -1]) } return y }, mast = new Map(), mrow = m => { let r = mast.get(m); if (!r) mast.set(m, r = []); return r }, Mreq = []
  const boost = g => { let y = Y.get(g); if (y !== undefined) return y; const b = T.boosts[g]; const c0 = P.cur; P.cur = -1; y = P.v('buy:' + b.key, 0, 1, 1); P.cur = c0; Y.set(g, y); for (const h of b.anc) P.row([[y, 1], [boost(h), -1]], null, 0); if (b.gp) gpRow.push([y, -b.gp]); for (const [i, q] of b.cost) it(i).push([y, -q]); for (const q of b.reqs) if (q[0] === 0) needXp(y, q[1], q[2]); else if (q[0] === 2) P.row([[y, 1], [own(q[1]), -1]], null, 0); else if (q[0] === 1 && q[2] > 0) Mreq.push([y, q[1], q[2]]); return y }
  if (opt.log) console.log('top', T.skills.map((n, s) => n.slice(8) + ':' + top[s] + (bands[s] ? '/' + bands[s].length : '')).join(' '), 'actions', [...can].filter(z => z.key).length, 'boosts', [...can].filter(z => !z.key).length, 'items', have.size)
  /* skills worked out in detail (every bonus has to be bought or made): those of the goal and those that make their materials.
     Everything else is only a source: each action has all bonuses at once for nothing, but still needs its level and materials. */
  const detail = new Set(goal.xp.map(z => z[0])); for (const [m] of goal.mxp) detail.add(T.mskill[m]); { const w = new Set(goal.items.map(z => z[0])); for (const s of detail) for (const a of bySkill[s]) if (can.has(a)) for (const [i] of a.inp) w.add(i); for (const i of w) { let best = null; for (const a of acts) if (can.has(a)) { const o = this.action(a, top[a.skill]), q = o.items.get(i) || 0; if (q > 0 && (!best || o.t / q < best[0])) best = [o.t / q, a.skill] } if (best && opt.wide !== 0) detail.add(best[1]) } }
  const poolIn = [], spent = [], spend = new Map(), reachd = new Map(), made = new Map()       // mastery milestones: levels and pool shares that have to be earned first
  const floor = T.skills.map(() => []), secondary = T.skills.map(() => []), slackXp = []
  for (let s = 0; s < NS; s++) {
    if (!bands[s]) continue; const B = bands[s]
    for (const a of bySkill[s]) if (can.has(a)) for (let b = 0; b < B.length; b++) {
      const hi = stop(s, b); if (req(a) > hi - 1.5) continue; const L = hi === Infinity ? top[s] : Math.max(1, this.level(hi) - (hi <= this.X(this.level(hi)) + 1 ? 1 : 0)), L0 = this.level(B[b] + 1), reach = rq => rq.every(q => !(q[0] === 0 && q[1] === s && q[2] > hi - 1.5)) && rq.every(q => !(q[0] === 0 && this.level(q[2] + 1) > top[q[1]]))
      if (!detail.has(s)) {
        const o = this.action(a, L), n = P.v(`n:${a.key}:${b}`, o.t, 1.05 * UB / o.t); P.row([[n, o.t / (1.05 * UB)], [Z[s][b], -1]], null, 0); fill[s][b].push([n, o.xp]); if (o.gp) gpRow.push([n, o.gp]); for (const [i, q] of o.items) it(i).push([n, q]); for (const [k, x] of o.xp2) secondary[k].push([n, x])
        if (a.m >= 0) { const mm = this.mtop(a, UB, L); mrow(a.m).push([n, mm.mk * mm.rate]) } continue
      }
      const gift = fightGoal || opt.gift ? a.boost.filter(([g]) => can.has('b' + g) && T.boosts[g].kind === 'astro' && reach(T.boosts[g].reqs)).map(z => this.good(z[1])) : []      // small bonuses taken as given, to keep the program small
      const base = this.per(a, gift, L), low = this.per(a, [], L0); this.full_ = []; const parts = []
      for (const [g, l] of a.boost) { const bo = T.boosts[g]; if (!can.has('b' + g) || gift.length && bo.kind === 'astro' || !reach(bo.reqs) || bo.gp > 1e18) continue; parts.push(['b', g, l, bo.kind === 'agility' ? bo.group : null]) }
      const sl = new Map(); for (const g of a.gear) if (have.has(g[0]) && reach(g[3])) parts.push(['g', g[0], g[2], g[1]])
      // milestones of mastery and pool: free here (bounded below by what mastery can be reached)
      const ms = []; for (const [M0, st, mx, l] of a.mast) for (let k = M0; k <= mx; k += st || 1000) { ms.push([k, l]); if (!st) break } const mm = this.mtop(a, UB, L); const ch = new Map(); for (const [k, l] of ms) if (k <= mm.ml) { const c = k < 10 ? k : k - k % 20 < 20 ? 10 : k - k % 20; if (!ch.has(c)) ch.set(c, [k, []]); ch.get(c)[0] = Math.min(k, ch.get(c)[0]); ch.get(c)[1].push(...l) } for (const [k, l] of ch.values()) parts.push(['m', k, l, null]); a.pool.forEach(([p, l], k) => { if (p <= mm.pool) parts.push(['p', k, l, null]) })
      const combos = (a.combos || []).filter(c => c.name && reach(c.reqs) && okC(c)); this.gift_ = gift; this.full_ = [...gift, ...parts.map(p => p[2])]; const big = Object.create(null); for (const c of combos) for (const m of c.mods) { const k = m.length === 3 ? m[0] + '|' + m[2] : m[0]; if (!big[k] || Math.abs(big[k][1]) < Math.abs(m[1])) big[k] = m } this.full_.push(...Object.values(big).map(m => [m]))
      P.cur = single && single[0] === s ? b : -1
      const n = P.v(`n:${a.key}:${b}`, base.t), M = [n]; const cap = low.xp > 0 && hi < Infinity ? (hi - B[b]) / (low.xp) + 1 : 1.2 * UB / Math.max(0.25, base.t * 0.2); P.ub[n] = cap; if (low.xp > 0) (floor[s][b] ||= []).push([n, low.xp]); P.row([[n, 1 / cap], [Z[s][b], -1]], null, 0); for (const q of a.reqs) if (q[0] === 0 && q[1] !== s) needXp(Z[s][b], q[1], 0)
      fill[s][b].push([n, base.xp]); const apply = (j, o, sign = 1) => { if (o.gp) gpRow.push([j, o.gp]); for (const [i, q] of o.items) it(i).push([j, q]); for (const [k, x] of o.xp2) secondary[k].push([j, x]) }; apply(n, base); const mx = mm.rate; if (a.m >= 0) mrow(a.m).push([n, base.mk * mx]); const tl = [[n, -base.t]]
      const groups = new Map(), use = (name, l, g, bef, aft) => { const o = this.gain(a, l, base, null, L, bef, aft); if (!(o.t > 1e-9 || o.xp > 1e-9 || o.gp > 1e-9 || o.mk > 1e-9 || o.items.size || o.xp2.size)) return -1; const u = P.v(`u:${name}:${a.key}:${b}`, -o.t); tl.push([u, o.t]); if (o.xp) fill[s][b].push([u, o.xp]); if (o.mk && a.m >= 0) mrow(a.m).push([u, o.mk * mx]); apply(u, o); if (g) { if (!groups.has(g)) groups.set(g, [[n, -1]]); groups.get(g).push([u, 1]) } else P.row([[u, 1], [n, -1]], null, 0); return u }
      const tiers = parts.filter(p => p[0] === 'm'), pools = parts.filter(p => p[0] === 'p'), R0 = mm.rate * mm.mk, inc = R0 * (top[s] >= 99 ? 0.5 : 0.25) + this.unl[s][top[s]] / 18500 * this.cap[s] * 0.0015
      if (a.m >= 0) { (poolIn[s] ||= []).push([n, inc]); if (!spend.has(a.m)) { const c0 = P.cur; P.cur = -1; spend.set(a.m, P.v('spend:' + a.key, 0)); P.cur = c0; (spent[s] ||= []).push([spend.get(a.m), 1]) } }
      for (const pt of parts) { const [k, g, l, gr] = pt; let bef, aft; if (k === 'm' || k === 'p') { const c = k === 'm' ? tiers : pools, n0 = c.indexOf(pt); bef = c.slice(0, n0).map(z => z[2]); aft = new Set(c.slice(n0 + 1).map(z => z[2])) } else if (k === 'b' && !gr) { const up = T.boosts[g].anc; if (up.length) bef = parts.filter(z => z[0] === 'b' && up.includes(z[1])).map(z => z[2]); const dn = parts.filter(z => z[0] === 'b' && T.boosts[z[1]].anc.includes(g)).map(z => z[2]); if (dn.length) aft = new Set(dn) }
        const u = use(k + g, l, gr, bef, aft); if (u < 0) continue; if (k === 'b') P.row([[u, 1 / cap], [boost(g), -1]], null, 0); if (k === 'g') { P.row([[u, 1 / cap], [own(g), -1]], null, 0) } if ((k === 'm' && g > 1 || k === 'p') && a.m >= 0) { const id = k === 'm' ? 'mas:' + a.key + ':' + g : 'pool:' + T.skills[s] + ':' + a.pool[g][0]; let w = reachd.get(id); if (!w) { const c0 = P.cur; P.cur = -1; reachd.set(id, w = { v: P.v(id, 0, 1, 1), u: [], need: k === 'm' ? this.X(g) : a.pool[g][0] / 100 * this.cap[s], s, m: k === 'm' ? a.m : -1, n: new Set() }); P.cur = c0 } P.row([[u, 1 / cap], [w.v, -1]], null, 0); w.u.push([u, -(k === 'm' ? R0 : inc)]) } if (k === 'm' && a.m >= 0) (made.get(a.m) || made.set(a.m, new Map()).get(a.m)).set(n, R0) }
      for (const c of combos) { const u = use('c' + c.name, c.mods, 'combo'); let j = u; if (u < 0) { if (!c.tabs.some(t => t[1])) continue; j = P.v(`u:c${c.name}:${a.key}:${b}`, 0); if (!groups.has('combo')) groups.set('combo', [[n, -1]]); groups.get('combo').push([j, 1]) } for (const [i, cons, l] of c.tabs) if (cons) { it(i).push([j, -0.2]); secondary[this.SUM].push([j, base.t * l / ((l + 10) / 10)]) } if (c.pot) it(c.pot[0]).push([j, -1 / (c.pot[1] * 6)]); for (const i of c.use) it(i).push([j, -1]) }
      for (const l of groups.values()) P.row(l, null, 0); P.row(tl, null, -this.least(a, L) * 0 ); P.row([...tl.map(([j, x]) => [j, -x]), [n, -this.least(a, L)]], 0, null); P.cur = -1
    }
  }
  for (const w of reachd.values()) P.row([...(w.m >= 0 ? [...made.get(w.m), [spend.get(w.m), 1]] : poolIn[w.s]), ...w.u, [w.v, -w.need]].map(([j, x]) => [j, x / w.need]), 0, null, 1)
  spent.forEach((l, s) => { if (l) P.row([...l, ...poolIn[s].map(([j, x]) => [j, -x])], null, 0, 1) })
  // fights: kills with everything at its best at the levels of a band; loot in both ways
  const loot = (j, c) => { if (c.gp) gpRow.push([j, c.gp]); for (const [i, q] of c.items) it(i).push([j, q]) }
  if (!fightGoal) for (const c of this.kills(top, have)) { const j = P.v('k:' + c.key, c.t); loot(j, c) }
  else {
    /* seconds of fighting by style, level band and weapon; every other piece, prayer, potion and upgrade adds at most its largest gain while it is worn.
       A real second gives at most the damage of the best monster; what is lost to worse monsters is "idle" time. Loot shares the same seconds. */
    const end = (s, b) => b + 1 < bands[s].length ? Math.max(1, this.level(bands[s][b + 1] - 1)) : top[s], astro = { st: {}, m: T.boosts.flatMap((b, g) => can.has('b' + g) && b.kind === 'astro' ? b.cm.filter(([k, x]) => CLOW.has(k) ? x < 0 : x > 0) : []) }, idle = P.v('f:idle', 1), time = [[idle, 1]], M = this.targets(top, have)
    for (const c of this.kills(top, have)) { const j = P.v('k:' + c.key, 0); loot(j, c); time.push([j, -c.t]); for (const [s, x] of c.xp) if (s === this.SLAY) secondary[s].push([j, x]) }
    for (const sid of styles) {
      const sty = T.styles[sid], at = sty.at, dim = at === 'melee' ? [this.ATT, this.STR] : at === 'ranged' ? [this.RNG] : [this.MAG], tr = sty.gain.map(z => z[0]), dims = dim, grid = dims.reduce((l, s) => l.flatMap(p => bands[s].map((_, b) => [...p, b])), [[]])
      for (const p of grid) {
        const lv = top.slice(); dims.forEach((s, k) => { lv[s] = end(s, p[k]) }); if (at === 'melee' && opt.skip && opt.skip(p)) continue
        if (opt.log > 1) console.log(sid, p.join('/'), 'weapons', this.arms(at, lv, have).length, 'pieces', this.wear(at, lv, have, can, null).length, Date.now() % 1e6)
        P.cur = single && dims.includes(single[0]) ? p[dims.indexOf(single[0])] : -1
        const pool = new Map(), swings = [], give = (j, x, k = 1) => { for (const [s, r] of sty.gain) if (dims.includes(s)) fill[s][p[dims.indexOf(s)]].push([j, r * x]); else secondary[s].push([j, r * x]); secondary[this.HP].push([j, 1.33 * x]) }; let capA = 0
        for (const w of this.arms(at, lv, have)) {
          const parts = this.wear(at, lv, have, can, w), full = parts.map(z => z.mod), h = l => this.pace(sid, lv, w, [astro, ...l], M), b0 = h([]), bF = h(full); if (!b0.d && !bF.d) continue
          let cap = UB * 1.02; tr.forEach((s, k) => { const n = dims.indexOf(s), b = p[n]; if (n >= 0 && stop(s, b) < Infinity && b0.d) cap = Math.min(cap, (stop(s, b) - bands[s][b]) / (b0.d * sty.gain[k][1]) + 1) })
          const f = P.v(`f:${sid}:${p.map((b, k) => this.level(bands[dims[k]][b] + 1)).join('/')}:${w ? T.items[w.i] : 'fists'}`, 1, cap), rate = 1000 / b0.iv; time.push([f, 1]); if (w) P.row([[f, 1 / cap], [own(w.i), -1]], null, 0); dims.forEach((s, k) => { if (p[k]) P.row([[f, 1 / cap], [Z[s][p[k]], -1]], null, 0) })
          give(f, b0.x); if (w && w.thrown) it(w.i).push([f, -0.2 * rate]); swings.push([f, rate]); capA = Math.max(capA, cap * rate)
          parts.forEach((z, n) => { const a = h([z.mod]), g = h(full.filter((_, m) => m !== n)), d = Math.max(0, a.x - b0.x, bF.x - g.x) / rate; if (d < 1e-6) return; const o = pool.get(z.name); if (!o) pool.set(z.name, { z, d, on: [[f, rate]], bF: bF.d / rate }); else { o.d = Math.max(o.d, d); o.on.push([f, rate]); o.bF = Math.max(o.bF, bF.d / rate) } })
        }
        // the other pieces, counted in swings: largest gain per swing with any of the weapons
        const gr = new Map(); for (const { z, d, on, bF } of pool.values()) {
          const u = P.v(`w:${z.name}:${sid}:${p.join('/')}`, 0); give(u, d); P.row([[u, 1], ...on.map(([f, r]) => [f, -r])], null, 0); if (!gr.has(z.slot)) gr.set(z.slot, []); gr.get(z.slot).push([u, 1]); const tie = y => P.row([[u, 1 / capA], [y, -1]], null, 0)
          if (z.item >= 0) { tie(own(z.item)); if (z.use) it(z.item).push([u, -z.use]) } if (z.pot !== undefined) it(z.pot).push([u, -z.use]); if (z.boost !== undefined) tie(boost(z.boost)); if (z.pl !== undefined && bands[this.PRAY]) { const b = lowOf(this.PRAY, this.X(z.level)); if (b) tie(Z[this.PRAY][b]); secondary[this.PRAY].push([u, z.pl / 3 * bF]) }
        }
        for (const [k, l] of gr) if (l.length > 1) P.row([...l, ...swings.map(([f, r]) => [f, -r * (k === 'prayer' ? 2 : 1)])], null, 0); P.cur = -1
      }
    }
    P.row(time, 0, null); if (opt.log) console.log('fight columns', time.length, 'targets', M.melee.length, M.ranged.length, M.magic.length, 'best', M.melee.slice(0, 5).map(m => m.name).join())
  }
  if (single && Z[single[0]]) for (const z of Z[single[0]]) P.row([[z, 1]], 1, null, 2)
  // XP: a band can only be used when the one before is full
  const goalRow = []; for (let s = 0; s < NS; s++) {
    if (!bands[s]) { if (goalXp.has(s) && goalXp.get(s) > st0.xp[s]) this.open_ = true; continue } const B = bands[s], sec = []; B.forEach((x, b) => { const w = (b + 1 < B.length ? B[b + 1] : Math.max(this.X(99) + 1, x * 1.01)) - x, e = (P.cur = single && single[0] === s ? b : -1, P.v(`s:${s}:${b}`)); P.cur = -1; sec.push([e, 1]); fill[s][b].push([e, 1]); if (b + 1 < B.length) { P.row([...fill[s][b].map(([j, q]) => [j, q / w]), [Z[s][b + 1], -1]], 0, null, 1); if (this.cs.includes(s) && s !== this.MAG && fightGoal) P.row(fill[s][b].map(([j, q]) => [j, q / w]), null, 1.0001, 1); else if (goalXp.has(s) && floor[s]?.[b]?.length) P.row(floor[s][b].map(([j, q]) => [j, q / w]), null, 1.0001, 1) } }); P.row([...sec, ...secondary[s].map(([j, x]) => [j, -x])], null, 0, 1)
    for (let b = 1; b < B.length; b++) P.row([[Z[s][b], 1], [Z[s][b - 1], -1]], null, 0); if (single && single[0] === s) { const b = B.length - 1, w = stop(s, b) - B[b]; P.row(fill[s][b].map(([j, q]) => [j, q / w]), 1, null, 2); if (floor[s][b]?.length) P.row(floor[s][b].map(([j, q]) => [j, q / w]), null, 1.0001, 1); if (this.cs.includes(s) && s !== this.MAG) P.row(fill[s][b].map(([j, q]) => [j, q / w]), null, 1.0001, 1) } else if (goalXp.has(s)) { const x = goalXp.get(s); B.forEach((y, b) => { if (y >= x - 1.5 && !P.done?.has(s)) { (P.done ||= new Set()).add(s); P.row([[Z[s][b], 1]], 1, null) } }); if (!P.done?.has(s)) P.row(fill[s].flat(), x - st0.xp[s], null) }
  }
  for (const [y, m, x] of Mreq) { const s = T.mskill[m]; P.row([...mrow(m).map(([j, q]) => [j, q / x]), ...(this.mOf[s] || []).flatMap(k => mrow(k).map(([j, q]) => [j, q * 0.51 / x])), [y, -1]], 0, null, 1) }
  // items: made + bought >= used + sold + goal
  for (const [i, , q, rq, cost] of T.shop) { const gp = this.shop.get(i)[1]; const j = P.v('shop:' + T.items[i]); it(i).push([j, q]); gpRow.push([j, -gp]); for (const [k, x] of cost) it(k).push([j, -x]); for (const z of rq) if (z[0] === 0 && bands[z[1]] && z[2] > st0.xp[z[1]] + 1 && this.level(z[2] + 1) > top[z[1]]) P.ub[j] = 0 }
  for (const [i, gp, n] of T.gloves) { const j = P.v('glove:' + T.items[i]); it(i).push([j, n]); gpRow.push([j, -gp]) }
  for (const [i, p] of T.mat) { const j = P.v('mat:' + T.items[i]); it(i).push([j, 1]); gpRow.push([j, -p]) }
  const want = new Map(goal.items); for (const [i, q] of want) it(i); for (const [i, l] of item) { if (this.sell[i] > 0) { const j = P.v('sell:' + T.items[i]); l.push([j, -1]); gpRow.push([j, this.sell[i]]) } P.row(l, want.get(i) || 0, null, 1) }
  P.row(gpRow.map(([j, x]) => [j, x * GP]), (goal.gp || 0) * GP, null, 1); if (single && opt.stages !== 0) return P.staged(bands[single[0]].length, new Map(Z[single[0]].map((z, b) => [z, b]))); return P
}
/* highest mastery level and pool share an action can have within UB, and mastery XP per unit then */
Bound.prototype.mtop = function (a, UB, L) {
  if (a.m < 0) return { ml: 0, pool: 0, rate: 0, mk: 1 }; const s = a.skill, N = this.T.nm[s], U = this.unl[s][L], o = this.action(a, L); let ml = 99, r = 0
  for (let k = 0; k < 40; k++) { const t = Math.min(N * 99, N + 98 * Math.min(N, 1 + UB / 60) * (ml / 99)); r = U * t / (99 * N) + ml * N / 10; const x = 1.51 * o.mk / o.t * r * UB + UB / o.t * U / 18500 * this.cap[s] * 0.0015, m2 = Math.min(99, this.level(x)); if (m2 >= ml) break; ml = m2 }
  const pool = 100 * (0.5 * o.mk / o.t * r * UB + UB / o.t * U / 18500 * this.cap[s] * 0.0015) / (this.cap[s] || 1); return { ml, pool, rate: r, mk: o.mk }
}
Bound.prototype.least = function (a, L) { return this.action(a, L).t }
/* one kill at its best with levels lv (per skill index): every slot, prayer, potion and upgrade at its best at the same time, never beaten */
const CLOW = new Set(['flatMonsterRespawnInterval', 'attackInterval', 'flatAttackInterval', 'prayerPointCost', 'flatPrayerPointCost', 'dragonBreathDamage'])
Bound.prototype.combatMods = function (at, lv, have, boosts) {
  const T = this.T, key = at + this.cs.map(s => lv[s]).join() + (have ? have.size : ''), c = (this.cmods ||= new Map()).get(key); if (c) return c
  const can = e => (!have || have.has(e.i)) && e.reqs.every(([s, q]) => q <= (lv[s] ?? 99)), put = (o, l, f = 1) => { for (const [k, x] of l) if (CLOW.has(k) ? x < 0 : x > 0) o[k] = (o[k] || 0) + x * f }, m = Object.create(null), st = Object.create(null)
  const best = (ls, n = 1) => { const v = Object.create(null); for (const l of ls) { const o = Object.create(null); put(o, l); for (const k in o) (v[k] ||= []).push(o[k]) } for (const k in v) { v[k].sort((a, b) => Math.abs(b) - Math.abs(a)); for (const x of v[k].slice(0, n)) m[k] = (m[k] || 0) + x } }
  const slots = new Map(); for (const e of T.eq) if (can(e) && !(e.slot === 'Weapon' && (e.atype || 'melee') !== at)) { const k = e.thrown ? 'Weapon' : e.slot; if (e.thrown && at !== 'ranged') continue; if (!slots.has(k)) slots.set(k, []); slots.get(k).push(e) }
  let speed = at === 'melee' ? 4000 : 9999; for (const [k, l] of slots) { best(l.map(e => e.mods), k === 'Ring' || k === 'Passive' ? 1 : 1); const v = Object.create(null); for (const e of l) for (const q in e.stats) if (q !== 'attackSpeed') v[q] = Math.max(v[q] || 0, e.stats[q]); for (const q in v) st[q] = (st[q] || 0) + v[q]; if (k === 'Weapon') for (const e of l) speed = Math.min(speed, e.stats.attackSpeed || 4000) }
  if (speed > 9000) return null; st.attackSpeed = speed; best(T.prayers.filter(p => p.level <= lv[this.PRAY]).map(p => p.mods), 2); best(T.cpots.map(p => p.mods)); const gr = new Map(); T.boosts.forEach((b, g) => { if (!b.cm.length || !b.ok || boosts && !boosts.has('b' + g)) return; if (b.group) { if (!gr.has(b.group)) gr.set(b.group, []); gr.get(b.group).push(b.cm) } else put(m, b.cm) }); for (const l of gr.values()) best(l)
  st.damageReduction = 95; m.flatMaxHitpoints = 1e6; m.flatSlayerAreaEffectNegation = 1000; delete m.halveWoodcuttingDoubleChance
  const specs = [null, ...new Map((slots.get('Weapon') || []).filter(e => e.spec).map(e => [JSON.stringify(e.spec), e.spec])).values()], r = { st, m, specs }; this.cmods.set(key, r); return r
}
Bound.prototype.kill = function (mon, sid, lv, have, boosts) {
  const T = this.T, at = T.styles[sid].at, c = this.combatMods(at, lv, have, boosts); if (!c) return null; let sp = null; if (at === 'magic') { for (const s of T.spells) if (s.level <= lv[this.MAG] && (!sp || s.max > sp.max)) sp = s; if (!sp) return null }
  const a = { mon, style: sid, skill: T.styles[sid].gain[0][0], slayer: false }, lvA = this.cs.map(s => lv[s]); let o = null; const v = this.vars[0]
  for (const ws of c.specs) { const f = this.duel(a, lvA, c.st, sp, [c.m], v, ws); if (!f) continue; const t = 1 / f.kps; if (!o) { o = { t, gp: f.gp * t, items: new Map(), xp: new Map() }; for (const [i, q] of f.items) o.items.set(i, q * t); for (const [k, x] of [[a.skill, f.xp], ...f.xp2]) o.xp.set(k, (o.xp.get(k) || 0) + x * t) } else { o.t = Math.min(o.t, t); o.gp = Math.max(o.gp, f.gp * t); for (const [i, q] of f.items) o.items.set(i, Math.max(o.items.get(i) || 0, q * t)) } }
  if (!o) return null; const gx = 1 + ((c.m.skillXP || 0) + (c.m['skillXP:' + this.PRAY] || 0)) / 100, dmg = T.mon[mon].hp / 10; let pr = 0; const l = T.prayers.filter(p => p.level <= lv[this.PRAY]).map(p => p.pl / 3).sort((x, y) => y - x); pr = (l[0] || 0) + (l[1] || 0); if (pr) o.xp.set(this.PRAY, pr * dmg * gx)
  if (T.mon[mon].canSlayer) { const g2 = 1 + ((c.m.skillXP || 0) + (c.m['skillXP:' + this.SLAY] || 0)) / 100, tier = this.tierOf(T.mon[mon]); if (tier >= 0) { if (this.level(T.slay[tier].level) >= 0 && lv[this.SLAY] >= T.slay[tier].level) { o.xp.set(this.SLAY, 1.5 * dmg * g2); o.items.set(T.coins, dmg); for (let q = 0; q <= tier; q++) o.items.set(T.slay[q].done, 1 / T.slay[tier].base) } } }
  if (T.acts.some(z => z.kind === 'combat' && z.mon === mon && z.slayer)) o.xp.set(this.SLAY, Math.max(o.xp.get(this.SLAY) || 0, 1.5 * dmg * (1 + ((c.m.skillXP || 0) + (c.m['skillXP:' + this.SLAY] || 0)) / 100))); return o
}
/* levels combat skills can reach within UB: all levels start at 99 and come down to what the best experience per second allows, until nothing changes */
Bound.prototype.reachCombat = function (UB, top) {
  const T = this.T, x0 = this.root().xp, lv = T.skills.map((_, s) => this.cs.includes(s) ? 99 : 99); const mons = Object.keys(T.mon).filter(m => !m.startsWith('dungeon:'))
  for (let k = 0; k < 12; k++) { const best = new Map(); for (const sid of Object.keys(T.styles)) for (const m of mons) { const o = this.kill(m, sid, lv); if (o) for (const [s, x] of o.xp) best.set(s, Math.max(best.get(s) || 0, x / o.t)) } let ch = false; for (const s of this.cs) { const extra = s === this.MAG ? this.magicRate ||= Math.max(...T.acts.filter(a => a.kind === 'altmagic').map(a => { const o = this.action(a, 99); return o.xp / o.t })) : 0, L = Math.min(99, this.level(x0[s] + (Math.max(best.get(s) || 0, extra)) * UB)); if (L < lv[s]) { lv[s] = L; ch = true } } if (!ch) break } for (const s of this.cs) top[s] = lv[s]
}
Bound.prototype.monReady = function (a, top, have) { return a.reqs.every(q => q[0] === 0 ? this.level(q[2] + 1) <= top[q[1]] : q[0] === 2 ? !have || have.has(q[1]) : true) }
Bound.prototype.kills = function (top, have, boosts, cache, only = null, high = top) {
  const T = this.T, out = [], seen = new Set(); for (const a of T.acts) { if (a.kind !== 'combat' || a.dung !== undefined || only && a.style !== only || !this.monReady(a, high, have)) continue; const at = T.styles[a.style].at, k = a.mon + at; if (seen.has(k)) continue; seen.add(k); const o = this.kill(a.mon, a.style, top); if (o) { if (a.slayer) o.slayer = 1; out.push({ key: a.key, mon: a.mon, at, ...o }) } }
  for (const a of T.acts) { if (a.dung === undefined || only && a.style !== only || !this.monReady(a, high, have)) continue; const at = T.styles[a.style].at, k = a.mon + at; if (seen.has(k)) continue; seen.add(k); const D = T.dung[a.dung], o = { t: 0, gp: 0, items: new Map(), xp: new Map() }; let ok = true; for (const [m, n] of D.mons) { const f = this.kill(m, a.style, top); if (!f) { ok = false; break } o.t += n * f.t; o.gp = Math.max(o.gp, f.gp); for (const [s, x] of f.xp) o.xp.set(s, (o.xp.get(s) || 0) + n * x); if (D.bones && T.mon[m].bones) o.items.set(T.mon[m].bones[0], (o.items.get(T.mon[m].bones[0]) || 0) + 2 * n * T.mon[m].bones[1]) } if (!ok) continue; const L = new Map(); for (const [i, q] of D.loot) L.set(i, q * 2); this.unpack(L); for (const [i, q] of L) o.items.set(i, q); o.items.set(D.done, 1); out.push({ key: a.key, mon: a.mon, at, ...o }) }
  return out
}
/* monsters that can be survived at all, reduced to those not worse than another in hitpoints, evasion and resistance */
Bound.prototype.targets = function (top, have) {
  const T = this.T, sl = new Map(); for (const e of T.eq) if (have.has(e.i)) { const d = (e.stats.damageReduction || 0) + e.mods.reduce((s, [k, x]) => s + (k === 'flatResistance' && x > 0 ? x : 0), 0), k = e.thrown ? 'Weapon' : e.slot; sl.set(k, Math.max(sl.get(k) || 0, d)) } let dr = 10; for (const x of sl.values()) dr += x
  const hp = top[this.HP] * 10 * 1.2 + 300, out = {}, mons = [...new Set(T.acts.filter(a => a.kind === 'combat' && a.dung === undefined && this.monReady(a, top, have)).map(a => a.mon))].map(m => T.mon[m])
  for (const at of ['melee', 'ranged', 'magic']) { const l = mons.filter(m => m.off[1] * (1 - Math.min(95, dr * T.red[at][m.off[3]]) / 100) < hp).map(m => ({ hp: m.hp, eva: m.eva[at], f: T.tri[at][m.off[3]] * (1 - m.res / 100), name: m.name })); out[at] = l.filter((m, n) => !l.some((q, k) => k !== n && q.hp >= m.hp && q.eva <= m.eva && q.f >= m.f && (k < n || q.hp > m.hp || q.eva < m.eva || q.f > m.f))) } return out
}
Bound.prototype.arms = function (at, lv, have) { const l = this.T.eq.filter(e => (e.slot === 'Weapon' || e.thrown) && (e.atype || 'melee') === at && have.has(e.i) && e.reqs.every(([s, q]) => q <= lv[s])); return at === 'melee' ? [null, ...l] : l }
Bound.prototype.wear = function (at, lv, have, can, w) {
  const T = this.T, out = [], ofs = new RegExp(`^(accuracyRating|maxHit|${at}(AccuracyRating|MaxHit|StrengthBonus|DamageBonus|CritChance)|attackRolls|attackInterval|flatAttackInterval|flatMonsterRespawnInterval|minHitBasedOnMaxHit|damageDealt.*|skillXP.*|flatHiddenSkillLevel.*${at === 'magic' ? '|magic.*|flatMagic.*' : ''})$`), use = l => l.filter(([k, x]) => (CLOW.has(k) ? x < 0 : x > 0) && ofs.test(k)), atk = at === 'melee' ? /^(stab|slash|block)Attack|meleeStr/ : at === 'ranged' ? /^ranged(Attack|Str)/ : /^magic(Attack|Dam)/, keep = z => { if (z.mod.m.length || Object.entries(z.mod.st).some(([k, x]) => x > 0 && atk.test(k)) || z.pl) out.push(z) }
  for (const e of T.eq) { if (e.slot === 'Weapon' || e.thrown || !have.has(e.i) || !e.reqs.every(([s, q]) => q <= lv[s])) continue; if (e.slot === 'Shield' && w && w.two) continue; if (e.slot === 'Quiver' && !(w && w.needs === e.ammo)) continue; if (e.slot.startsWith('Summon')) continue; keep({ name: T.items[e.i], slot: e.slot, item: e.i, mod: { st: e.stats, m: use(e.mods) }, use: e.slot === 'Quiver' ? 0.2 : 0 }) }
  T.boosts.forEach((b, g) => { if (can.has('b' + g) && b.cm.length && b.kind !== 'astro') keep({ name: b.key, slot: b.group || 'b' + g, item: -1, boost: g, mod: { st: {}, m: use(b.cm) } }) })
  for (const p of T.prayers) if (p.level <= lv[this.PRAY]) keep({ name: p.id, slot: 'prayer', item: -1, level: p.level, pl: p.pl, mod: { st: {}, m: use(p.mods) } }); for (const c of T.cpots) if (have.has(c.i)) keep({ name: T.items[c.i], slot: 'potion', item: -1, pot: c.i, use: c.on === 'PlayerAttack' ? 0.2 / (c.charges + 5) : 0, mod: { st: {}, m: use(c.mods) } }); return out
}
/* damage per second (in hitpoints as shown, x with the XP bonus) on the best monster */
Bound.prototype.pace = function (sid, lv, w, l, M) {
  const T = this.T, s = T.styles[sid], at = s.at, st = Object.create(null), m = Object.create(null), sum = o => { for (const k in o) if (k !== 'attackSpeed' && o[k] > 0) st[k] = (st[k] || 0) + o[k] }; if (w) { sum(w.stats); for (const [k, x] of w.mods) if (CLOW.has(k) ? x < 0 : x > 0) m[k] = (m[k] || 0) + x } for (const z of l) { sum(z.st); for (const [k, x] of z.m) m[k] = (m[k] || 0) + x }
  const V = k => m[k] || 0, L = k => lv[k] + (s.hid[k] || 0) + V('flatHiddenSkillLevel:' + k), iv = Math.max(250, r50_((w ? w.stats.attackSpeed || 4000 : 4000) * (1 + V('attackInterval') / 100) + s.iv + V('flatAttackInterval'))); let accm = V('accuracyRating') + V(at + 'AccuracyRating'), mhm = V('maxHit') + V(at + 'MaxHit'), acc, mh, flat = 0, minh = 0
  if (at === 'melee') { acc = this.stat(L(this.ATT), st[{ Stab: 'stabAttackBonus', Slash: 'slashAttackBonus', Block: 'blockAttackBonus' }[sid]] || 0); mh = this.maxhit(L(this.STR), (st.meleeStrengthBonus || 0) * (1 + V('meleeStrengthBonus') / 100)) + 1 }
  else if (at === 'ranged') { acc = this.stat(L(this.RNG), st.rangedAttackBonus || 0); mh = this.maxhit(L(this.RNG), (st.rangedStrengthBonus || 0) * (1 + V('rangedStrengthBonus') / 100)) + 1 }
  else { let sp = null; for (const z of T.spells) if (z.level <= lv[this.MAG] && (!sp || z.max > sp.max)) sp = z; if (!sp) return { d: 0, x: 0, iv }; const g = L(this.MAG); acc = this.stat(g, st.magicAttackBonus || 0); for (const k in m) { if (k.startsWith('magicAccuracyRating:')) accm += m[k]; else if (k.startsWith('magicMaxHit:')) mhm += m[k]; else if (k.startsWith('flatMagicMinHit')) minh += 10 * m[k]; else if (k.startsWith('flatMagicMaxHit')) flat += 10 * m[k] } mh = 10 * sp.max * (1 + (st.magicDamageBonus || 0) * (1 + V('magicDamageBonus') / 100) / 100) * (1 + (g + 1) / 200) }
  acc *= 1 + accm / 100; mh = mh * (1 + mhm / 100) + flat; minh = Math.min(mh, 1 + minh + mh * V('minHitBasedOnMaxHit') / 100); const av = (minh + mh) / 2 * (1 + Math.min(100, V(at + 'CritChance')) / 200) * (1 + (V('damageDealtToAllMonsters') + V('damageDealtToSlayerTasks')) / 100), wait = Math.max(250, 3000 + V('flatMonsterRespawnInterval')) / 1000, sf = w && w.spec ? this.specMost(w, iv) : 1; let d = 0
  for (const t of M[at]) { let hc = this.hit(acc, t.eva); if (V('attackRolls')) hc = 1 - (1 - hc) ** (1 + V('attackRolls')); const v = Math.min(hc * av * t.f / iv * 1000 * sf, t.hp / (iv / 1000)), z = 1 / (1 / v + wait / t.hp); if (z > d) d = z } d /= 10; let xm = 0; for (const k in m) if (k === 'skillXP') xm += m[k]; for (const [k] of s.gain) xm += V('skillXP:' + k); return { d, x: d * (1 + xm / 100), iv }
}
const r50_ = x => Math.max(250, Math.round(x / 50) * 50)
Bound.prototype.specMost = function (w, iv) { return w.spMost ??= Math.max(1, this.specWorth(w.spec, iv)) * 1.1 }
module.exports = { Bound, LP }
if (require.main === module) {
  const fs = require('fs'), path = require('path'), T = JSON.parse(fs.readFileSync(__dirname + '/tables.json')); const g = process.argv[2], pl = JSON.parse(fs.readFileSync(path.join(__dirname, '../runs/plans', g + '.json'))), B = new Bound(T, T.goals[g]), P = B.program(T.goals[g], pl.seconds, { log: 1 })
  fs.writeFileSync(process.argv[3] || `/tmp/lp_${g}.json`, JSON.stringify({ goal: g, ub: pl.seconds, c: P.c, vub: P.ub, int: P.int, name: P.name, rows: P.rows })); if (0) for (const n of P.name) { const k = n.split(':')[0]; kinds[k] = (kinds[k] || 0) + 1 } P.rows.forEach((r, n) => { if (r[1].some(x => !Number.isFinite(x))) throw Error('bad row ' + n + ' ' + r[0].map((j, i) => P.name[j] + '=' + r[1][i]).slice(0, 5)) }); P.c.forEach((x, j) => { if (!Number.isFinite(x)) throw Error('bad cost ' + P.name[j]) }); const kinds = {}; for (const n of P.name) { const k = n.split(':').slice(0, 2).join(':').replace(/[0-9]+$/, '#').slice(0, 9); kinds[k] = (kinds[k] || 0) + 1 } console.log(JSON.stringify(kinds).slice(0, 900)); console.log(g, 'columns', P.c.length, 'rows', P.rows.length)
}
