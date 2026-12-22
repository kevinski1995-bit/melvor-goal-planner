'use strict'
/* Lower bound for a goal: a linear program that every real plan satisfies.
   Unit of a column is ONE action (or kill) in one level band of its skill. Each coefficient on its own is the best any plan can reach
   (all bonuses at once, exclusive slots counted once): least time, most XP/GP/items, least material. A real plan is therefore always a
   feasible point with at most its own time, and the optimum of the program is a proven lower bound.
   node bound.js <goal> writes the program as JSON; engine/lp_bound.py solves it with HiGHS. */
const { Core, BIG } = require('./core.js')
const LOW = new Set(['skillInterval', 'flatSkillInterval', 'miningNodeRespawnInterval', 'smithingCoalCost', 'flatSmithingCoalCost', 'flatSummoningShardCost', 'flatTier1SummoningShardCost', 'flatTier2SummoningShardCost', 'flatTier3SummoningShardCost', 'thievingStunInterval', 'flatCraftingDragonhideCost'])   // less is better
const SWITCH = ['perfectCookChance', 'cannotFishJunk', 'fishingSpecialChance', 'bonusFishingSpecialChance', 'thievingAutoSellPrice', 'summoningSynergy_Ent_Leprechaun', 'woodcuttingJewelryChance']                                    // good for one thing, bad for another: both ways are looked at
const uses = t => t[1] + (t[4] || 0) + (t[5] || 0) > 0, NCX = 1.2          // tablets an action uses up; most a gear can add to XP outside combat
class Bound extends Core {
  /* best value of every modifier an action can have; L = highest own level (requirements above it are out) */
  most(a, L, ml = 99) {
    const T = this.T, S = Object.create(null), sp = new Map(), x = this.X(L + 1 > 99 ? 99 : L + 1) - (L >= 99 ? -1e12 : 1)
    const reach = rq => rq.every(q => !(q[0] === 0 && q[1] === a.skill && q[2] > x)), put = (o, l, n = 1) => { for (const m of l) { const k = m.length === 3 ? m[0] + '|' + m[2] : m[0], v = m[1] * n; if (LOW.has(m[0]) ? v < 0 : v > 0) o[k] = (o[k] || 0) + v } }
    const best = ls => { const o = Object.create(null); for (const l of ls) { const p = Object.create(null); put(p, l); for (const k in p) if (o[k] === undefined || Math.abs(p[k]) > Math.abs(o[k])) o[k] = p[k] } for (const k in o) S[k] = (S[k] || 0) + o[k] }
    const gr = new Map(); for (const [g, l] of a.boost) { const b = T.boosts[g]; if (!b.ok || this.only && !this.only.has('b' + g) || !reach(b.reqs)) continue; if (b.kind === 'agility' && b.group) { if (!gr.has(b.group)) gr.set(b.group, []); gr.get(b.group).push(l) } else put(S, l) } for (const l of gr.values()) best(l)
    for (const [L0, sl, mx, l] of a.mast) if (ml >= L0) put(S, l, sl ? Math.floor((Math.min(ml, mx) - L0) / sl) + 1 : 1); for (const p of a.pool) if (!this.only || p[0] <= this.pl) put(S, p[1])
    best((a.combos || []).filter(c => reach(c.reqs) && (!this.only || this.only.usable(c))).map(c => c.mods)); const sl = new Map(); for (const g of a.gear || []) if (reach(g[3]) && (!this.only || this.only.has(g[0]))) { if (!sl.has(g[1])) sl.set(g[1], []); sl.get(g[1]).push(g[2]) } for (const l of sl.values()) best(l); for (const [ids, m] of a.sets || []) if (ids.every(i => !this.only || this.only.has(i))) put(S, m)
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
    let sx = 0; for (const c of a.combos || []) { let x = 0; for (const [, n0, l, , n1 = 0, n2 = 0] of c.tabs) x += (n0 + n1 + n2) * o.t * 1.2 * l / ((l + 10) / 10); sx = Math.max(sx, x) } if (sx) o.xp2.set(this.SUM, Math.max(sx * 1.0001, o.xp2.get(this.SUM) || 0)); return o
  }
  // ---- value of one action with a given set of modifiers, per action
  per(a, lists, L, ml = 0, ps = 0) {
    const S = Object.create(null), sp = []; for (const l of lists) for (const m of l) if (m.length === 3) sp.push(m); else S[m[0]] = (S[m[0]] || 0) + m[1]
    const keep = this.sums; this.sums = () => [S, sp]; this.raw = true; const r = this.rates(a, null, [], null, ml, ps, L); this.raw = false; this.sums = keep;      // interval before rounding to 50 ms, which can take off 25 ms at most
    const f = 1 / r.aps, o = { t: f, xp: r.xp * f, gp: r.gp * f, mk: r.mk * f, items: new Map(), xp2: r.xp2.map(([k, x]) => [k, x * f]), marks: r.marks.map(([k, x]) => [k, x * f]) }
    for (let n = 0; n < r.n; n++) o.items.set(r.it[n], r.iq[n] * f); return o
  }
  /* best gain of a modifier list: alone or on top of all others (products grow, capped sums shrink, so one of the two is the largest) */
  gain(a, l, base, S, L, before = [], after = null) {
    const all = after ? this.full_.filter(z => !after.has(z)) : this.full_, wo = all.map(z => z === l ? [] : z), A = this.per(a, [...this.gift_, ...before, l], L), Z = all.includes(l) ? all : [...all, l], F = this.per(a, Z, L), W = this.per(a, wo, L); if (before.length) base = this.per(a, [...this.gift_, ...before], L); const up = (x, y, u, v) => Math.max(0, x - y, u - v), o = { t: up(base.t, A.t, W.t, F.t), xp: up(A.xp, base.xp, F.xp, W.xp), gp: up(A.gp, base.gp, F.gp, W.gp), mk: up(A.mk, base.mk, F.mk, W.mk), items: new Map(), xp2: new Map() }
    for (const i of new Set([...A.items.keys(), ...F.items.keys()])) { const g = q => q.items.get(i) || 0, d = up(g(A), g(base), g(F), g(W)); if (d > 1e-9) o.items.set(i, d) } for (const [k, x] of A.xp2) if (x > 0) o.xp2.set(k, x * 1.5); return o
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
  /* items nobody uses are money at once */
  slim(gpRow) {
    const sell = new Map(), gone = new Set(), dead = new Set(); this.name.forEach((s, j) => { if (s.startsWith('sell:')) sell.set(j, 0) }); const G = this.rows[gpRow], price = new Map(G[0].map((j, k) => [j, G[1][k]])), add = new Map(price), users = new Map(); for (const r of this.rows) for (const j of r[0]) if (sell.has(j)) users.set(j, (users.get(j) || 0) + 1)
    this.rows.forEach((r, n) => { if (n === gpRow || r[2] !== 0 || r[3] !== null) return; const neg = r[0].filter((j, k) => r[1][k] < 0); if (neg.length !== 1 || !sell.has(neg[0]) || users.get(neg[0]) !== 2) return; const p = price.get(neg[0]); r[0].forEach((j, k) => { if (j !== neg[0]) add.set(j, (add.get(j) || 0) + p * r[1][k]) }); add.delete(neg[0]); gone.add(n); dead.add(neg[0]) })
    this.rows[gpRow] = [[...add.keys()], [...add.values()], G[2], G[3], G[4]]; this.rows = this.rows.filter((_, n) => !gone.has(n)); this.keepOnly(j => !dead.has(j)); return this
  }
  /* a source that brings no more of anything per second than another one, and needs no less, is never needed: the time can go to the other one */
  prune() {
    const N = this.c.length, col = Array.from({ length: N }, () => null), cand = []; this.name.forEach((s, j) => { if (/^[kn]:/.test(s) && this.at[j] < 0 && this.c[j] > 0) { col[j] = new Map(); cand.push(j) } })
    this.rows.forEach((r, n) => { const sg = r[2] === null ? -1 : 1, both = r[2] !== null && r[3] !== null; r[0].forEach((j, k) => { if (col[j]) { const x = r[1][k] * sg / this.c[j]; if (both) col[j].set(n + 'b', -Math.abs(x)); col[j].set(n, x) } }) })
    const inf = cand.map(j => { const p = [], m = []; for (const [r, x] of col[j]) (x > 0 ? p : m).push([r, x]); return { j, p, m, col: col[j] } }), dead = new Set(), best = new Map()
    for (const a of inf) for (const [r] of a.p) { const l = best.get(r); if (l) l.push(a); else best.set(r, [a]) }
    for (const a of inf) { let l = inf; for (const [r] of a.p) if (best.get(r).length < l.length) l = best.get(r); for (const b of l) { if (b === a || dead.has(b.j)) continue; if (a.p.every(([r, x]) => (b.col.get(r) || 0) >= x - 1e-12) && b.m.every(([r, x]) => x >= (a.col.get(r) || 0) - 1e-12)) { dead.add(a.j); break } } }
    this.keepOnly(j => !dead.has(j)); return dead.size
  }
  keepOnly(f) { const m = []; let n = 0; const keep = this.c.map((_, j) => { const k = f(j); m.push(k ? n++ : -1); return k }), cut = l => l.filter((_, j) => keep[j]); this.c = cut(this.c); this.ub = cut(this.ub); this.int = cut(this.int); this.name = cut(this.name); this.at = cut(this.at); for (const r of this.rows) { const l = r[0].map((j, k) => [m[j], r[1][k]]).filter(z => z[0] >= 0); r[0] = l.map(z => z[0]); r[1] = l.map(z => z[1]) } this.map = m }
  staged(n, goalZ) {
    const Q = new LP(), state = this.name.map(s => /^(z|own|buy|mas|pool|spend):/.test(s)), col = this.name.map((s, j) => { const l = []; for (let t = 0; t < n; t++) { if (this.at[j] >= 0 && this.at[j] !== t) { l.push(-1); continue } const g = goalZ.get(j); l.push(Q.v(s + '@' + t, this.c[j], g !== undefined && g > t ? 0 : this.ub[j], this.int[j] && g === undefined ? 1 : 0)) } return l })
    state.forEach((x, j) => { if (x) for (let t = 1; t < n; t++) Q.row([[col[j][t], 1], [col[j][t - 1], -1]], 0, null) })
    for (const [js, xs, lo, hi, kind] of this.rows) {
      if (kind === 3) { for (let t = 0; t < n; t++) Q.row(js.map((j, k) => [col[j][t], xs[k]]).filter(z => z[0] >= 0), lo, hi); continue }      // holds in every stage, columns of other stages are zero
      if (!kind) { for (let t = 0; t < n; t++) { const l = js.map((j, k) => [col[j][t], xs[k]]).filter(z => z[0] >= 0); if (l.length === js.length) Q.row(l, lo, hi) } continue }
      // balance over time: a stock carried from stage to stage. Turned so that the stock is never negative
      const st = js.map((j, k) => [j, xs[k]]).filter(z => state[z[0]]), fl = js.map((j, k) => [j, xs[k]]).filter(z => !state[z[0]]); let sg = 0
      if (lo !== null && lo >= 0) sg = 1; else if (lo === null && hi <= 0 && st.every(z => z[1] >= 0)) sg = -1; else if (lo === null && fl.every(z => z[1] >= 0)) sg = 1; else throw Error('row over time')
      let old = -1; for (let t = 0; t < n; t++) {
        const f = fl.map(([j, x]) => [col[j][t], x * sg]).filter(z => z[0] >= 0); let S = old; if (f.length) { S = Q.v('stock@' + t); Q.row([...f, [S, -1], ...(old >= 0 ? [[old, 1]] : [])], 0, 0) } old = S; if (kind === 2 && t < n - 1) continue
        const a = lo === null ? null : kind === 1 && t < n - 1 ? Math.min(lo, 0) : lo, l = [...(S >= 0 ? [[S, sg]] : []), ...st.map(([j, x]) => [col[j][t], x])]; if (!st.length && (a === null || a <= 0) && (hi === null || hi === 0)) continue; if (l.length) Q.row(l, a, hi)
      }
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
  if (opt.W) opt.W.lv.forEach((L, s) => { top[s] = s === this.AGI ? Math.max(top[s], L) : L }); else this.reachCombat(UB, top)
  const single = goal.xp.length === 1 && !goal.items.length && !goal.gp && !goal.mxp.length ? goal.xp[0] : null; if (single) top[single[0]] = Math.min(top[single[0]], Math.max(this.level(st0.xp[single[0]]), this.level(single[1] + 1) - 1))      // the plan ends at this level
  // what can exist at all within UB
  const W = opt.W && opt.W.av, have = new Set(T.mat.map(z => z[0])), okRq = rq => rq.every(q => q[0] === 0 ? this.level(q[2] + 1) <= top[q[1]] : q[0] === 2 ? have.has(q[1]) : true);
  const drops = this.kills(top, null); for (const c of drops) c.ready = T.acts.find(a => a.key === c.key).reqs.filter(q => q[0] === 2).map(q => q[1])
  const can = new Set(); for (let old = -1; old !== have.size + can.size;) {
    old = have.size + can.size; for (const [i, l] of T.open) if (have.has(i)) for (const [o] of l) have.add(o); for (const [i, , , rq, cost] of T.shop) if (okRq(rq) && cost.every(c => have.has(c[0]))) have.add(i); for (const [i] of T.gloves) have.add(i); T.boosts.forEach((b, g) => { if (b.ok && !this.noBuy[g] && okRq(b.reqs) && b.cost.every(c => have.has(c[0])) && b.anc.every(h => can.has('b' + h))) can.add('b' + g) })
    for (const c of drops) if (c.ready.every(i => have.has(i))) for (const i of c.items.keys()) have.add(i)
    for (const a of acts) if (!can.has(a) && this.level(req(a) + 1) <= top[a.skill] && okRq(a.reqs) && a.inp.every(i => have.has(i[0]))) { can.add(a); for (const L of [top[a.skill]]) for (const [i, q] of this.action(a, L).items) if (q > 0) have.add(i) }
  }
  if (W) { for (const i of [...have]) if (!W.has(i)) have.delete(i); for (const z of [...can]) if (typeof z === 'string' && !W.has(z)) can.delete(z) }
  const okC = c => okRq(c.reqs) && c.tabs.every(t => have.has(t[0])) && (!c.pot || have.has(c.pot[0]))
  // level bands: the end of a band is a level where something of this skill is unlocked
  const only = goal.xp.map(z => z[0]).filter(x => this.cs.includes(x)), meleeOnly = only.length && only.every(x => x === this.ATT || x === this.STR), rngOnly = only.length && only.every(x => x === this.RNG), styles = Object.keys(T.styles).filter(z => meleeOnly ? T.styles[z].at === 'melee' : rngOnly ? T.styles[z].at === 'ranged' : true)     // other styles then only bring loot (idle time), their skills are taken as trained
  const goalXp = new Map(goal.xp), fightGoal = goal.xp.some(([s, x]) => this.cs.includes(s) && s !== this.MAG && x > st0.xp[s]), bands = T.skills.map((_, s) => { const x0 = st0.xp[s], c = new Set(); const put = x => { if (x > x0 + 1 && x < this.X(Math.min(99, top[s] + 1))) c.add(x) }; if (!bySkill[s].length && !this.cs.includes(s) || fightGoal && (meleeOnly && s === this.RNG || rngOnly && (s === this.ATT || s === this.STR))) return null; if (this.cs.includes(s) && fightGoal) { for (let L = 5; L < 99; L += 5) put(this.X(L)); if (s === this.PRAY) for (const p of T.prayers) put(this.X(p.level)) } for (const a of bySkill[s]) if (can.has(a)) put(req(a)); for (const [g, b] of T.boosts.entries()) if (can.has('b' + g)) for (const q of b.reqs) if (q[0] === 0 && q[1] === s) put(q[2]); if (s === this.THIEV) for (let L = 5; L < 99; L += 5) put(this.X(L)); if (goalXp.has(s) && !single) put(goalXp.get(s)); const l = [x0, ...[...c].sort((a, b) => a - b)], o = []; for (const x of l) if (!o.length || x - o[o.length - 1] > 1) o.push(x); const mx = opt.bands ? opt.bands(s) : this.cs.includes(s) && fightGoal ? (goalXp.has(s) ? opt.cb || 8 : 4) : goalXp.has(s) ? 20 : fightGoal ? 3 : 5, g = goalXp.get(s); while (o.length > mx) { let k = -1, w = Infinity; for (let n = 1; n < o.length; n++) { if (Math.abs(o[n] - g) < 2) continue; const d = Math.log((o[n] + 300) / (o[n - 1] + 300)); if (d < w) { w = d; k = n } } o.splice(k, 1) } if (single && s === single[0]) for (let n = 1; n <= o.length; n++) { const e = n < o.length ? o[n] : single[1], w = single[1] * (opt.fine || +process.env.FINE || 1); if (e - o[n - 1] > w) { const m = Math.ceil((e - o[n - 1]) / w); o.splice(n, 0, ...Array.from({ length: m - 1 }, (_, i) => o[n - 1] + (e - o[n - 1]) * (i + 1) / m)); n += m - 1 } } return o })     // coarser bands only make the bound weaker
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
  const poolIn = [], spent = [], spend = new Map(), reachd = new Map(), income = new Map()      // mastery milestones: levels and pool shares that have to be earned first
  const busy = T.skills.map(() => []), floor = T.skills.map(() => []), secondary = T.skills.map(() => []), slackXp = []
  // actions that need a mastery level (higher potion tiers): n <= cap * (level reached)
  const grade = new Map(), gradeOf = q => { const id = q[1] + ':' + q[2]; let y = grade.get(id); if (y === undefined) { const c0 = P.cur; P.cur = -1; grade.set(id, y = P.v('mas:' + T.mids[q[1]] + '=' + this.level(q[2] + 1), 0, 1, 1)); P.cur = c0; Mreq.push([y, q[1], q[2]]) } return y }
  /* what has to be possible before an item can exist at all: state of the item <= sum of its sources, a source <= its level, mastery and materials.
     null = nothing in the way (shop without conditions, drops, or a circle) */
  const makers = new Map(), free = new Set([...T.mat.map(z => z[0]), ...T.gloves.map(z => z[0]), ...drops.flatMap(c => [...c.items.keys()]), ...T.open.flatMap(([i, l]) => l.map(z => z[0])), ...T.shop.filter(z => z[3].every(q => q[0] !== 0 || q[2] <= st0.xp[q[1]] + 1)).map(z => z[0])]), shopReq = new Map(T.shop.map(z => [z[0], z]))
  for (const a of acts) if (can.has(a)) for (const [i, q] of this.action(a, top[a.skill]).items) if (q > 0) (makers.get(i) || makers.set(i, []).get(i)).push(a)
  const avail = new Map(), ready = new Map(), stateV = id => { const c0 = P.cur; P.cur = -1; const v = P.v(id, 0, 1, 0); P.cur = c0; return v }
  const readyOf = a => { let v = ready.get(a); if (v !== undefined) return v; ready.set(a, null); const l = []; for (const q of a.reqs) if (q[0] === 0 && q[2] > st0.xp[q[1]] + 1 && bands[q[1]]) { const b = lowOf(q[1], q[2]); if (b) l.push(Z[q[1]][b]) } for (const q of a.reqs) if (q[0] === 1 && q[2] > 0) l.push(gradeOf(q)); for (const [i] of a.inp) { const y = availOf(i); if (y !== null) l.push(y) } if (!l.length) return null; v = stateV('own:make ' + a.key); for (const y of l) P.row([[v, 1], [y, -1]], null, 0); ready.set(a, v); return v }
  const availOf = i => { let v = avail.get(i); if (v !== undefined) return v; avail.set(i, null); if (free.has(i) || !makers.has(i) && !shopReq.has(i)) return null; const l = []; for (const a of makers.get(i) || []) { const y = readyOf(a); if (y === null) return null; l.push(y) } if (shopReq.has(i)) { const z = shopReq.get(i), v2 = stateV('own:buy ' + T.items[i]); let any = false; for (const q of z[3]) if (q[0] === 0 && bands[q[1]] && q[2] > st0.xp[q[1]] + 1) { const b = lowOf(q[1], q[2]); if (b) { any = true; P.row([[v2, 1], [Z[q[1]][b], -1]], null, 0) } } if (!any) return null; l.push(v2) } v = stateV('own:get ' + T.items[i]); P.row([[v, 1], ...l.map(y => [y, -1])], null, 0); avail.set(i, v); return v }
  const needs = (n, f, a) => { const y = readyOf(a); if (y !== null) P.row([[n, f], [y, -1]], null, 0) }, needItem = (n, f, i) => { const y = availOf(i); if (y !== null) P.row([[n, f], [y, -1]], null, 0) }
  for (let s = 0; s < NS; s++) {
    if (!bands[s]) continue; const B = bands[s]
    for (const a of bySkill[s]) if (can.has(a)) for (let b = 0; b < B.length; b++) {
      const hi = stop(s, b); if (req(a) > hi - 1.5) continue; const L = hi === Infinity ? top[s] : Math.max(1, this.level(hi) - (hi <= this.X(this.level(hi)) + 1 ? 1 : 0)), L0 = this.level(B[b] + 1), reach = rq => rq.every(q => !(q[0] === 0 && q[1] === s && q[2] > hi - 1.5)) && rq.every(q => !(q[0] === 0 && this.level(q[2] + 1) > top[q[1]]))
      if (!detail.has(s)) {
        const o = this.action(a, L), n = P.v(`n:${a.key}:${b}`, o.t, 1.05 * UB / o.t); needs(n, o.t / (1.05 * UB), a); (busy[s][b] ||= []).push([n, o.t]); P.row([[n, o.t / (1.05 * UB)], [Z[s][b], -1]], null, 0); fill[s][b].push([n, o.xp]); if (o.gp) gpRow.push([n, o.gp]); for (const [i, q] of o.items) it(i).push([n, q]); for (const [k, x] of o.xp2) secondary[k].push([n, x])
        if (a.m >= 0) { const mm = this.mtop(a, UB, L); mrow(a.m).push([n, mm.mk * mm.rate]) } continue
      }
      const gift = fightGoal || opt.gift ? a.boost.filter(([g]) => can.has('b' + g) && T.boosts[g].kind === 'astro' && reach(T.boosts[g].reqs)).map(z => this.good(z[1])) : []      // small bonuses taken as given, to keep the program small
      this.block(P, { a, s, b, L, L0, hi, reach, gift, UB, busy, top, can, have, okC, width: hi - B[b], cur: single && single[0] === s ? b : -1, Z, floor, fill, secondary, mrow, needs, needItem, it, gpRow, boost, own, needXp, reachd, income, poolIn, spent, spend })
    }
  }
  for (const w of reachd.values()) P.row([...(w.m >= 0 ? [[spend.get(w.m), 1]] : poolIn[w.s]), ...w.u, [w.v, -w.need]].map(([j, x]) => [j, x / w.need]), 0, null, 1)
  // up to the moment a mastery level is reached, the pool can only hold what this action brought below that level and what all others brought
  for (const w of reachd.values()) if (w.m >= 0) P.row([...w.f, ...[...income].flatMap(([m, l]) => m === w.m || T.mskill[m] !== w.s ? [] : l.flat()), [w.v, -w.need]].map(([j, x]) => [j, x / w.need]), 0, null, 1)
  spent.forEach((l, s) => { if (l) P.row([...l, ...poolIn[s].map(([j, x]) => [j, -x])], null, 0, 1) })
  busy.forEach((B, s) => B.forEach((l, b) => { if (b && l.length > 1) P.row([...l.map(([j, x]) => [j, x / (1.02 * UB)]), [Z[s][b], -1]], null, 0, 1) }))      // no more time in a band than the whole plan has
  const Mfight = []
  // fights: kills with everything at its best at the levels of a band; loot in both ways
  const loot = (j, c) => { if (c.gp) gpRow.push([j, c.gp]); for (const [i, q] of c.items) it(i).push([j, q]) }
  if (!fightGoal) {
    /* fights in steps of strength: with levels up to steps[p] only after the experience for more than steps[p - 1] was fought for (all combat skills together).
       A fight must be over within the plan; dungeons pay at the end, so at least one whole run */
    this.only = W || null; this.cmods = null; const mx = Math.max(...this.cs.filter(s => s !== this.SLAY && s !== this.PRAY).map(s => top[s])), steps = [10, 20, 30, 40, 55, 70, 85].filter(L => L < mx); steps.push(99); const xpRow = (fill[this.MAG] || []).flat().concat(secondary[this.MAG]), five = this.cs.filter(s => s !== this.SLAY && s !== this.PRAY && s !== this.HP)
    steps.forEach((L, p) => {
      const lv = top.map((x, s) => five.includes(s) ? Math.min(x, L) : x), hp = this.level(st0.xp[this.HP] + 2 * this.X(Math.min(99, L + 1))); lv[this.HP] = Math.min(top[this.HP], hp); const y = p ? P.v('mas:fight' + steps[p - 1], 0, 1, 1) : -1; if (p) Mfight.push([y, this.X(steps[p - 1] + 1) - 1 - Math.max(...five.map(s => st0.xp[s]))])
      for (const c of this.kills(lv, have, undefined, undefined, null, top)) { const mons = c.key.startsWith('dungeon') ? T.dung[T.acts.find(a => a.key === c.key).dung].mons.map(z => z[0]) : [c.mon]; if (c.t > UB || !mons.every(m => this.bears(T.mon[m], c.at, lv, have))) continue; const j = P.v(`k:${c.key}~${L}`, c.t); loot(j, c); let x = 0; for (const [s, q] of c.xp) if (five.includes(s)) x += q; if (x) xpRow.push([j, x * 1.01]); if (p) P.row([[j, c.t / (1.02 * UB)], [y, -1]], null, 0); if (c.t > 0.05 * UB && c.key.startsWith('dungeon')) { const w = P.v('own:run ' + c.key + L, 0, 1, 1); P.row([[j, c.t / (1.02 * UB)], [w, -1]], null, 0); P.row([[j, 1], [w, -1]], 0, null, 1) } }
    })
    this.only = null; this.cmods = null; for (const [y, x] of Mfight) if (x > 0) P.row([...xpRow.map(([j, q]) => [j, q / x]), [y, -1]], 0, null, 1)
  }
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
    P.row(time, 0, null, 3); if (opt.log) console.log('fight columns', time.length, 'targets', M.melee.length, M.ranged.length, M.magic.length, 'best', M.melee.slice(0, 5).map(m => m.name).join())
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
  P.row(gpRow.map(([j, x]) => [j, x * GP]), (goal.gp || 0) * GP, null, 1); P.slim(P.rows.length - 1); { const m = P.map, d = P.prune(); P.map = m.map(j => j < 0 ? -1 : P.map[j]); if (opt.log) console.log('pruned', d) } if (single && opt.stages !== 0) return P.staged(bands[single[0]].length, new Map(Z[single[0]].map((z, b) => [P.map[z], b]))); return P
}
/* Columns of one action in one level band. n = number of actions, u = how many of them have a certain bonus, w = time lost.
   Bonuses add up at their largest gain. Where gains depend strongly on the mastery level (nodes in mining), the actions are split by mastery. */
Bound.prototype.block = function (P, E) {
  const { a, s, b, L, L0, hi, reach, gift, UB, top, can, have, okC, Z, it, gpRow, secondary } = E, T = this.T, state = (id, f) => { const c = P.cur; P.cur = -1; const v = f(); P.cur = c; return v }, mods = l => l.map(z => z[2])
  const low = this.per(a, [], L0), mm = this.mtop(a, UB, L), parts = []
  for (const [g, l] of a.boost) { const bo = T.boosts[g]; if (!can.has('b' + g) || gift.length && bo.kind === 'astro' || !reach(bo.reqs) || bo.gp > 1e18) continue; if (bo.kind === 'astro') { const lv = +bo.key.split(':').at(-1), c = bo.key.replace(/:\d+$/, '') + (lv < 3 ? lv : lv < 5 ? 3 : lv < 7 ? 5 : 7), z = parts.find(z => z[5] === c); if (z) { z[2].push(...l); continue } parts.push(['b', g, l.slice(), null, 0, c]); continue }      // some steps of one star together, for the price of the first of them
    parts.push(['b', g, l, bo.kind === 'agility' ? bo.group : null]) }
  for (const g of a.gear) if (have.has(g[0]) && reach(g[3])) { const m = g[2].slice(); for (const [ids, l] of a.sets || []) if (ids.includes(g[0]) && ids.every(i => have.has(i))) for (const z of l) m.push([z[0], z[1] / ids.length, ...z.slice(2)]); parts.push(['g', g[0], m, g[1]]) }      // every piece of a set carries its share of what the set does
  // mastery levels with an effect, small steps taken together at the lower end
  const step = k => k < 10 ? k : k < 15 ? 10 : k < 20 ? 15 : k < 60 ? k - k % 10 : k < 80 ? 60 : k < 99 ? 80 : 99, ch = new Map(); for (const [M0, st, mx, l] of a.mast) for (let k = M0; k <= mx && k <= mm.ml; k += st || 1000) { const c = step(k); if (!ch.has(c)) ch.set(c, ['m', k, [], null]); const z = ch.get(c); z[1] = Math.min(k, z[1]); z[2].push(...l) }
  const tiers = [...ch.values()].sort((x, y) => x[1] - y[1]), pools = a.pool.map(([p, l], k) => ['p', k, l, null, p]).filter(z => z[4] <= mm.pool); parts.push(...pools)
  // potion, tablets and gloves are three places of their own: every combination is made of at most one of each
  const kind3 = c => (c.pot ? 1 : 0) + (c.tabs.length ? 2 : 0) + (c.use.length ? 4 : 0), all3 = (a.combos || []).filter(c => c.name && reach(c.reqs) && okC(c)), one = all3.filter(c => [1, 2, 4].includes(kind3(c))), key3 = (c, k) => k === 1 ? 'p' + c.pot[0] : k === 2 ? 't' + c.tabs.map(t => t[0]).sort() : 'g' + c.use, has3 = new Set(one.map(c => key3(c, kind3(c))))
  const combos = all3.every(c => [1, 2, 4].every(k => !(kind3(c) & k) || has3.has(key3(c, k)))) ? one : all3, big = Object.create(null); for (const c of combos) for (const m of c.mods) { const k = m.length === 3 ? m[0] + '|' + m[2] : m[0]; if (!big[k] || Math.abs(big[k][1]) < Math.abs(m[1])) big[k] = m }
  const bigs = Object.values(big).map(m => [m]), full = l => [...gift, ...mods(l), ...mods(parts), ...bigs]
  // split by mastery?
  let cuts = [0]; if (tiers.length > 3) { this.gift_ = gift; this.full_ = [...gift]; const b0 = this.per(a, gift, L), b1 = this.per(a, [...gift, ...mods(tiers)], L); let d = 0; for (const m of [...bigs, ...mods(parts)]) d = Math.max(d, Math.abs((b0.t - this.per(a, [...gift, m], L).t) - (b1.t - this.per(a, [...gift, ...mods(tiers), m], L).t))); if (d > 0.05 * b1.t) cuts = [0, ...[4, 10, 20, 40].map(k => tiers.findIndex(z => z[1] >= k)).filter((n, i, l) => n > 0 && l.indexOf(n) === i)] }
  const share = top[s] >= 99 ? 0.5 : 0.25, tok = this.unl[s][L] / 18500 * this.cap[s] * 0.0015, Rm = n => (n < tiers.length ? Math.min(mm.rate, mm.rate - (mm.ml - Math.max(1, tiers[n][1])) * T.nm[s] / 10) : mm.rate) * mm.mk      // most mastery XP of an action that has not reached mastery step n
  const chain = [], brought = []; if (a.m >= 0) { if (!E.income.has(a.m)) E.income.set(a.m, []); E.income.get(a.m).push(brought); if (!E.spend.has(a.m)) { E.spend.set(a.m, state(0, () => P.v('spend:' + a.key, 0))); (E.spent[s] ||= []).push([E.spend.get(a.m), 1]) } }
  const earn = (j, own, tk) => { if (a.m < 0) return; const x = own * share + tk; (E.poolIn[s] ||= []).push([j, x]); brought.push([j, x]); chain.push([j, own, tk]) }
  const stone = (id, need, m) => { let w = E.reachd.get(id); if (!w) E.reachd.set(id, w = { v: state(0, () => P.v(id, 0, 1, 1)), u: [], f: [], need, s, m }); return w }
  const before = (w, extra) => { for (const [j, own, tk] of [...chain, ...extra]) { w.u.push([j, own]); w.f.push([j, own * (1 + share) + tk]) } }      // mastery XP brought below a step
  P.cur = E.cur
  cuts.forEach((i0, c0) => {
    const given = i0 ? tiers.slice(0, i0 + 1) : [], i1 = c0 + 1 < cuts.length ? cuts[c0 + 1] : tiers.length, mine = tiers.slice(given.length, i1), g0 = [...gift, ...mods(given)], tag = c0 ? `${b}~${tiers[i0][1]}` : b, base = this.per(a, g0, L); this.gift_ = g0; this.full_ = full([...given, ...mine]); if (i1 < given.length) return
    const n = P.v(`n:${a.key}:${tag}`, base.t - 0.025), cap = low.xp > 0 && hi < Infinity ? E.width / low.xp + 1 : 1.02 * UB / this.action(a, L, 99).t + 1; P.ub[n] = cap; (E.busy[s][b] ||= []).push([n, this.action(a, L, 99).t]); if (low.xp > 0) (E.floor[s][b] ||= []).push([n, low.xp]); P.row([[n, 1 / cap], [Z[s][b], -1]], null, 0); E.needs(n, 1 / cap, a); if (!c0) for (const q of a.reqs) if (q[0] === 0 && q[1] !== s) E.needXp(Z[s][b], q[1], 0)
    const apply = (j, o) => { if (o.xp) E.fill[s][b].push([j, o.xp]); if (o.gp) gpRow.push([j, o.gp]); for (const [i, q] of o.items) it(i).push([j, q]); for (const [k, x] of o.xp2) secondary[k].push([j, x]); if (o.mk && a.m >= 0) E.mrow(a.m).push([j, o.mk * mm.rate]) }; apply(n, base)
    const tl = [[n, 0.025 - base.t]], groups = new Map(), group = (g, j) => { if (!groups.has(g)) groups.set(g, [[n, -1]]); groups.get(g).push([j, 1]) }
    const used = new Map(), use = (name, l, g, bef, aft) => { const o = this.gain(a, l, base, null, L, bef, aft); used.set(l, o); if (!(o.t > 1e-9 || o.xp > 1e-9 || o.gp > 1e-9 || o.mk > 1e-9 || o.items.size || o.xp2.size)) return -1; const u = P.v(`u:${name}:${a.key}:${tag}`, -o.t); tl.push([u, o.t]); apply(u, o); if (g) group(g, u); else P.row([[u, 1], [n, -1]], null, 0); return u }
    if (i0) { const w = stone('mas:' + a.key + ':' + tiers[i0][1], this.X(tiers[i0][1]), a.m); P.row([[n, 1 / cap], [w.v, -1]], null, 0); before(w, []) }
    let r = Rm(given.length), last = n; earn(n, r, tok)
    mine.forEach((z, k) => {
      const u = use('m' + z[1], z[2], null, mods(mine.slice(0, k)), new Set(mods(mine.slice(k + 1)))); if (u < 0) return; if (last !== n) P.row([[u, 1], [last, -1]], null, 0)
      if (z[1] > 1 && a.m >= 0) { const w = stone('mas:' + a.key + ':' + z[1], this.X(z[1]), a.m); P.row([[u, 1 / cap], [w.v, -1]], null, 0); before(w, [[u, -r, -tok]]) } const r2 = Rm(given.length + k + 1); earn(u, r2 - r, 0); r = r2; last = u
    })
    for (const z of parts) {
      const [k, g, l, gr] = z; let bef, aft; if (k === 'p') { const n0 = pools.indexOf(z); bef = mods(pools.slice(0, n0)); aft = new Set(mods(pools.slice(n0 + 1))) } else if (k === 'b' && !gr) { const up = T.boosts[g].anc; if (up.length) bef = mods(parts.filter(z => z[0] === 'b' && up.includes(z[1]))); const dn = mods(parts.filter(z => z[0] === 'b' && T.boosts[z[1]].anc.includes(g))); if (dn.length) aft = new Set(dn) }
      const u = use(k + g, l, gr, bef, aft); if (u < 0) continue; if (k === 'b') P.row([[u, 1 / cap], [E.boost(g), -1]], null, 0); if (k === 'g') P.row([[u, 1 / cap], [E.own(g), -1]], null, 0); if (k === 'p' && a.m >= 0) { const w = stone('pool:' + T.skills[s] + ':' + z[4], z[4] / 100 * this.cap[s], -1); P.row([[u, 1 / cap], [w.v, -1]], null, 0) }
    }
    for (const c of combos) { const slot = combos === one ? 'combo' + kind3(c) : 'combo', u = use('c' + c.name, c.mods, slot); let j = u; if (u < 0) { if (!c.tabs.some(uses)) continue; j = P.v(`u:c${c.name}:${a.key}:${tag}`, 0); group(slot, j) } for (const [i] of c.tabs) E.needItem(j, 1 / cap, i); if (c.pot) E.needItem(j, 1 / cap, c.pot[0]); for (const t of c.tabs) if (uses(t)) { const [i, n0, l, , n1 = 0, n2 = 0] = t; if (n0) it(i).push([j, -0.2 * n0]); secondary[this.SUM].push([j, (n0 + n1 + n2) * base.t * NCX * l / ((l + 10) / 10)]) } if (c.pot) it(c.pot[0]).push([j, -1 / (c.pot[1] * 6)]); for (const i of c.use) it(i).push([j, -1]) }
    if (this.probe) this.probe({ a, L, g0, base, mine, parts, combos, slot3: combos === one ? kind3 : () => 0, used, least: this.action(a, L, i1 < tiers.length ? tiers[i1][1] - 1 : 99).t })
    for (const l of groups.values()) P.row(l, null, 0); const w = P.v(`t:${a.key}:${tag}`, 1); P.row([...tl.map(([j, x]) => [j, -x]), [n, -this.action(a, L, i1 < tiers.length ? tiers[i1][1] - 1 : 99).t], [w, 1]], 0, null)
  }); P.cur = -1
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
  for (const [k, l] of slots) { if (k === 'Weapon') continue; best(l.map(e => this.em(e, at)), k === 'Ring' || k === 'Passive' ? 1 : 1); const v = Object.create(null); for (const e of l) for (const q in e.stats) if (q !== 'attackSpeed') v[q] = Math.max(v[q] || 0, e.stats[q]); for (const q in v) st[q] = (st[q] || 0) + v[q] }
  const arms = slots.get('Weapon') || []; if (at !== 'melee' && !arms.length) return null; m.fx = T.eq.filter(e => can(e) && !(e.slot === 'Weapon' || e.thrown)).flatMap(e => (e.hit || []).filter(h => h[0].includes(at))); for (const [l, x] of T.csets) if (l.every(i => !have || have.has(i))) put(m, x); best(T.prayers.filter(p => p.level <= lv[this.PRAY]).map(p => p.mods), 2); best(T.cpots.filter(p => !this.only || this.only.has(p.i)).map(p => p.mods)); const gr = new Map(); T.boosts.forEach((b, g) => { if (!b.cm.length || !b.ok || boosts && !boosts.has('b' + g)) return; if (b.group) { if (!gr.has(b.group)) gr.set(b.group, []); gr.get(b.group).push(b.cm) } else put(m, b.cm) }); for (const l of gr.values()) best(l)
  if (this.only) st.damageReduction = Math.min(95, (st.damageReduction || 0) + Math.max(0, m.flatResistance || 0)); else { st.damageReduction = 95; m.flatMaxHitpoints = 1e6 } m.flatSlayerAreaEffectNegation = 1000; delete m.halveWoodcuttingDoubleChance
  // every weapon with its own speed, special attack and bonuses; those without a special attack or bonus are put together by speed, each number at its best
  const W = new Map(); if (at === 'melee') W.set('fists', { speed: 4000, st: {}, l: [], spec: null, hit: [], ids: null }); for (const e of arms) { const l = this.em(e, at), hit = (e.hit || []).filter(h => h[0].includes(at)), speed = e.stats.attackSpeed || 4000, k = e.spec || l.length || hit.length ? 'w' + e.i : speed; let w = W.get(k); if (!w) W.set(k, w = { speed, st: Object.create(null), l, spec: e.spec || null, hit, ids: [] }); w.ids.push(e.i); for (const q in e.stats) if (q !== 'attackSpeed') w.st[q] = Math.max(w.st[q] || 0, e.stats[q]) }
  const list = [...W.values()].map(w => { const s = { ...st }, n = Object.assign(Object.create(null), m); for (const q in w.st) s[q] = (s[q] || 0) + w.st[q]; if (this.only) s.damageReduction = Math.min(95, s.damageReduction || 0); s.attackSpeed = w.speed; put(n, w.l); n.fx = [...m.fx, ...w.hit]; return { st: s, m: n, ws: w.spec, ids: w.ids } })
  const over = (z, w) => !w.ws && w.m.fx.length === m.fx.length && z.st.attackSpeed <= w.st.attackSpeed && Object.keys(w.st).every(q => q === 'attackSpeed' || (z.st[q] || 0) >= w.st[q]) && Object.keys(w.m).every(q => q === 'fx' || Math.abs(z.m[q] || 0) >= Math.abs(w.m[q]))      // not better than another weapon in anything
  const keep = list.filter((w, k) => { if (!w.ids) return true; const z = list.find((z, h) => h !== k && z.ids && over(z, w) && (h < k || !over(w, z))); if (z) (z.also ||= []).push(w); return !z }), all = w => [...w.ids, ...(w.also || []).flatMap(all)]; for (const w of keep) if (w.ids) w.any = all(w)      // any: having one of these allows (at most) this
  const r = { st, m, arms: keep }; this.cmods.set(key, r); return r
}
Bound.prototype.kill = function (mon, sid, lv, have, boosts) {
  const T = this.T, at = T.styles[sid].at, c = this.combatMods(at, lv, have, boosts); if (!c) return null; let sp = null; if (at === 'magic') { for (const s of T.spells) if (s.level <= lv[this.MAG] && (!sp || s.max > sp.max)) sp = s; if (!sp) return null }
  const a = { mon, style: sid, skill: T.styles[sid].gain[0][0], slayer: false }, lvA = this.cs.map(s => lv[s]); let o = null; const v = this.vars[0], drain = new Map(), arms = [], idle = []
  for (const w of c.arms) { const f = this.duel(a, lvA, w.st, sp, [w.m], v, w.ws); if (!f) continue; const t = 1 / f.kps, full = Math.max(1, T.mon[mon].hp / 10 / f.dmg); f.xp *= full; f.xp2 = f.xp2.map(([k, x]) => [k, x * full])      // damage over time brings no experience: as if all damage came from own hits
    if (T.mon[mon].heals ??= !!T.mon[mon].sp?.some(x => x.life || x.fx.some(z => z[0] === 'regen'))) { const h = t - Math.max(250, 3000 + (w.m.flatMonsterRespawnInterval || 0)) / 1000; for (const [k, x] of [[a.skill, f.xp], ...f.xp2, [-1, f.dmg * f.kps * full]]) drain.set(k, Math.max(drain.get(k) || 0, x * t / h)); idle.push([w.ids ? w.any : null, h / f.xp / t]) }
    arms.push([w.ids ? w.any : null, t])
    if (!o) { o = { t, need: f.need * t, gp: f.gp * t, items: new Map(), xp: new Map(), marks: new Map(f.marks.map(([k, x]) => [k, x * t])) }; for (const [i, q] of f.items) o.items.set(i, q * t); for (const [k, x] of [[a.skill, f.xp], ...f.xp2]) o.xp.set(k, (o.xp.get(k) || 0) + x * t) } else { o.t = Math.min(o.t, t); o.need = Math.min(o.need, f.need * t); o.gp = Math.max(o.gp, f.gp * t); for (const [k, x] of [[a.skill, f.xp], ...f.xp2]) o.xp.set(k, Math.max(o.xp.get(k) || 0, x * t)); for (const [i, q] of f.items) o.items.set(i, Math.max(o.items.get(i) || 0, q * t)) } }
  if (!o) return null; const gx = 1 + ((c.m.skillXP || 0) + (c.m['skillXP:' + this.PRAY] || 0)) / 100, dmg = T.mon[mon].hp / 10; let pr = 0; const l = T.prayers.filter(p => p.level <= lv[this.PRAY]).map(p => p.pl / 3).sort((x, y) => y - x); pr = (l[0] || 0) + (l[1] || 0); if (pr) o.xp.set(this.PRAY, pr * dmg * gx)
  o.arms = arms      // [weapons (one of them is needed, null = none), seconds per kill]
  if (drain.size) { const x = Math.min(...idle.map(z => z[1])); drain.arms = idle.map(z => [z[0], z[1] / x]); if (pr) drain.set(this.PRAY, pr * gx * drain.get(-1)); drain.delete(-1); o.drain = drain }      // it heals itself: longer fights with more damage, experience for every second
  if (T.mon[mon].canSlayer) { const g2 = 1 + ((c.m.skillXP || 0) + (c.m['skillXP:' + this.SLAY] || 0)) / 100, tier = this.tierOf(T.mon[mon]); if (tier >= 0) { if (this.level(T.slay[tier].level) >= 0 && lv[this.SLAY] >= T.slay[tier].level) { o.xp.set(this.SLAY, 1.5 * dmg * g2); o.items.set(T.coins, dmg); for (let q = 0; q <= tier; q++) o.items.set(T.slay[q].done, 1 / T.slay[tier].base) } } }
  if (T.acts.some(z => z.kind === 'combat' && z.mon === mon && z.slayer)) o.xp.set(this.SLAY, Math.max(o.xp.get(this.SLAY) || 0, 1.5 * dmg * (1 + ((c.m.skillXP || 0) + (c.m['skillXP:' + this.SLAY] || 0)) / 100))); return o
}
/* levels combat skills can reach within UB: all levels start at 99 and come down to what the best experience per second allows, until nothing changes */
Bound.prototype.reachCombat = function (UB, top) {
  const T = this.T, x0 = this.root().xp, lv = T.skills.map((_, s) => this.cs.includes(s) ? 99 : 99); const mons = Object.keys(T.mon).filter(m => !m.startsWith('dungeon:'))
  for (let k = 0; k < 12; k++) { const best = new Map(); for (const sid of Object.keys(T.styles)) for (const m of mons) { const o = this.kill(m, sid, lv); if (o) for (const [s, x] of o.xp) best.set(s, Math.max(best.get(s) || 0, x / o.t)); if (o && o.drain) for (const [s, x] of o.drain) best.set(s, Math.max(best.get(s) || 0, x)) } let ch = false; for (const s of this.cs) { const extra = s === this.MAG ? this.magicRate ||= Math.max(...T.acts.filter(a => a.kind === 'altmagic').map(a => { const o = this.action(a, 99); return o.xp / o.t })) : 0, L = Math.min(99, this.level(x0[s] + (Math.max(best.get(s) || 0, extra)) * UB)); if (L < lv[s]) { lv[s] = L; ch = true } } if (!ch) break } for (const s of this.cs) top[s] = lv[s]
}
Bound.prototype.monReady = function (a, top, have) { return a.reqs.every(q => q[0] === 0 ? this.level(q[2] + 1) <= top[q[1]] : q[0] === 2 ? !have || have.has(q[1]) : true) }
Bound.prototype.kills = function (top, have, boosts, cache, only = null, high = top) {
  const T = this.T, out = [], seen = new Set(); for (const a of T.acts) { if (a.kind !== 'combat' || a.dung !== undefined || only && a.style !== only || !this.monReady(a, high, have)) continue; const at = T.styles[a.style].at, k = a.mon + at; if (seen.has(k)) continue; seen.add(k); const o = this.kill(a.mon, a.style, top); if (o) { if (a.slayer) o.slayer = 1; out.push({ key: a.key, mon: a.mon, at, ...o }); if (o.drain) out.push({ key: a.key, mon: a.mon, at, t: 1, need: 0, gp: 0, items: new Map(), xp: o.drain, marks: new Map() }) } }
  for (const a of T.acts) { if (a.dung === undefined || only && a.style !== only || !this.monReady(a, high, have)) continue; const at = T.styles[a.style].at, k = a.mon + at; if (seen.has(k)) continue; seen.add(k); const D = T.dung[a.dung], o = { t: 0, gp: 0, items: new Map(), xp: new Map() }; let ok = true; for (const [m, n] of D.mons) { const f = this.kill(m, a.style, top); if (!f) { ok = false; break } if (f.drain) out.push({ key: a.key, mon: a.mon, at, t: 1, need: 0, gp: 0, items: new Map(), xp: f.drain, marks: new Map() }); o.t += n * f.t; o.gp = Math.max(o.gp, f.gp); for (const [s, x] of f.xp) o.xp.set(s, (o.xp.get(s) || 0) + n * x); if (D.bones && T.mon[m].bones) o.items.set(T.mon[m].bones[0], (o.items.get(T.mon[m].bones[0]) || 0) + 2 * n * T.mon[m].bones[1]) } if (!ok) continue; const L = new Map(); for (const [i, q] of D.loot) L.set(i, q * 2); this.unpack(L); for (const [i, q] of L) o.items.set(i, q); o.items.set(D.done, 1); out.push({ key: a.key, mon: a.mon, at, ...o }) }
  return out
}
/* can the hardest hit of a monster be survived with the most damage reduction there is at these levels? */
Bound.prototype.bears = function (m, at, lv, have) {
  const T = this.T, k = this.cs.map(s => lv[s]).join() + have.size, c = this.dr_ ||= new Map(); let dr = c.get(k)
  if (dr === undefined) { const sl = new Map(); for (const e of T.eq) if (have.has(e.i) && e.reqs.every(([s, q]) => q <= (lv[s] ?? 99))) { const d = (e.stats.damageReduction || 0) + e.mods.reduce((s, [k, x]) => s + (k === 'flatResistance' && x > 0 ? x : k === 'bigRon' ? 10 : 0), 0), q = e.thrown ? 'Weapon' : e.slot; sl.set(q, Math.max(sl.get(q) || 0, d)) } dr = 10; for (const x of sl.values()) dr += x; c.set(k, dr) }
  return m.off[1] * (1 - Math.min(95, dr * T.red[at][m.off[3]]) / 100) < lv[this.HP] * 10 * 1.2 + 300
}
/* monsters that can be survived at all, reduced to those not worse than another in hitpoints, evasion and resistance */
Bound.prototype.targets = function (top, have) {
  const T = this.T, sl = new Map(); for (const e of T.eq) if (have.has(e.i)) { const d = (e.stats.damageReduction || 0) + e.mods.reduce((s, [k, x]) => s + (k === 'flatResistance' && x > 0 ? x : k === 'bigRon' ? 10 : 0), 0), k = e.thrown ? 'Weapon' : e.slot; sl.set(k, Math.max(sl.get(k) || 0, d)) } let dr = 10; for (const x of sl.values()) dr += x
  const hp = top[this.HP] * 10 * 1.2 + 300, out = {}, mons = [...new Set(T.acts.filter(a => a.kind === 'combat' && a.dung === undefined && this.monReady(a, top, have)).map(a => a.mon))].map(m => T.mon[m])
  for (const at of ['melee', 'ranged', 'magic']) { const l = mons.filter(m => m.off[1] * (1 - Math.min(95, dr * T.red[at][m.off[3]]) / 100) < hp).map(m => ({ hp: m.hp, eva: m.eva[at], f: T.tri[at][m.off[3]] * (1 - m.res / 100), name: m.name, heals: m.heals ??= !!m.sp?.some(x => x.life || x.fx.some(z => z[0] === 'regen')) })); out[at] = l.filter((m, n) => !l.some((q, k) => k !== n && q.hp >= m.hp && q.eva <= m.eva && q.f >= m.f && (q.heals || !m.heals) && (k < n || q.heals !== m.heals || q.hp > m.hp || q.eva < m.eva || q.f > m.f))) } return out
}
Bound.prototype.arms = function (at, lv, have) { const l = this.T.eq.filter(e => (e.slot === 'Weapon' || e.thrown) && (e.atype || 'melee') === at && have.has(e.i) && e.reqs.every(([s, q]) => q <= lv[s])); return at === 'melee' ? [null, ...l] : l }
Bound.prototype.wear = function (at, lv, have, can, w) {
  const T = this.T, out = [], ofs = new RegExp(`^(accuracyRating|maxHit|${at}(AccuracyRating|MaxHit|StrengthBonus|DamageBonus|CritChance)|attackRolls|attackInterval|flatAttackInterval|flatMonsterRespawnInterval|minHitBasedOnMaxHit|damageDealt.*|skillXP.*|flatHiddenSkillLevel.*${at === 'magic' ? '|magic.*|flatMagic.*' : ''})$`), use = l => l.filter(([k, x]) => (CLOW.has(k) ? x < 0 : x > 0) && ofs.test(k)), atk = at === 'melee' ? /^(stab|slash|block)Attack|meleeStr/ : at === 'ranged' ? /^ranged(Attack|Str)/ : /^magic(Attack|Dam)/, keep = z => { if (z.mod.m.length || Object.entries(z.mod.st).some(([k, x]) => x > 0 && atk.test(k)) || z.pl) out.push(z) }
  for (const e of T.eq) { if (e.slot === 'Weapon' || e.thrown || !have.has(e.i) || !e.reqs.every(([s, q]) => q <= lv[s])) continue; if (e.slot === 'Shield' && w && w.two) continue; if (e.slot === 'Quiver' && !(w && w.needs === e.ammo)) continue; if (e.slot.startsWith('Summon')) continue; keep({ name: T.items[e.i], slot: e.slot, item: e.i, mod: { st: e.stats, m: [...use(this.em(e, at)), ...(e.hit || []).filter(h => h[0].includes(at)).map(([, , [k]]) => k === 'stun' ? ['fxStun', 1] : ['fxDot', { dotMaxHP: 0.01, dotCurrentHP: 0.06 }[k] ?? 0.2]), ...T.csets.filter(([l]) => l.includes(e.i) && l.every(i => have.has(i))).flatMap(([l, x]) => use(x).map(([k, q]) => [k, q / l.length]))] }, use: e.slot === 'Quiver' ? 0.2 : 0 }) }
  T.boosts.forEach((b, g) => { if (can.has('b' + g) && b.cm.length && b.kind !== 'astro') keep({ name: b.key, slot: b.group || 'b' + g, item: -1, boost: g, mod: { st: {}, m: use(b.cm) } }) })
  for (const p of T.prayers) if (p.level <= lv[this.PRAY]) keep({ name: p.id, slot: 'prayer', item: -1, level: p.level, pl: p.pl, mod: { st: {}, m: use(p.mods) } }); for (const c of T.cpots) if (have.has(c.i)) keep({ name: T.items[c.i], slot: 'potion', item: -1, pot: c.i, use: c.on === 'PlayerAttack' ? 0.2 / (c.charges + 5) : 0, mod: { st: {}, m: use(c.mods) } }); return out
}
/* damage per second (in hitpoints as shown, x with the XP bonus) on the best monster */
Bound.prototype.pace = function (sid, lv, w, l, M) {
  const T = this.T, s = T.styles[sid], at = s.at, st = Object.create(null), m = Object.create(null), sum = o => { for (const k in o) if (k !== 'attackSpeed' && o[k] > 0) st[k] = (st[k] || 0) + o[k] }; if (w) { sum(w.stats); for (const [k, x] of this.em(w, at)) if (CLOW.has(k) ? x < 0 : x > 0) m[k] = (m[k] || 0) + x } for (const z of l) { sum(z.st); for (const [k, x] of z.m) m[k] = (m[k] || 0) + x }
  const V = k => m[k] || 0, L = k => lv[k] + (s.hid[k] || 0) + V('flatHiddenSkillLevel:' + k), iv = Math.max(250, r50_((w ? w.stats.attackSpeed || 4000 : 4000) * (1 + V('attackInterval') / 100) + s.iv + V('flatAttackInterval'))); let accm = V('accuracyRating') + V(at + 'AccuracyRating'), mhm = V('maxHit') + V(at + 'MaxHit') + 90 * V('bigRon'), acc, mh, flat = 0, minh = 0
  if (at === 'melee') { acc = this.stat(L(this.ATT), st[{ Stab: 'stabAttackBonus', Slash: 'slashAttackBonus', Block: 'blockAttackBonus' }[sid]] || 0); mh = this.maxhit(L(this.STR), (st.meleeStrengthBonus || 0) * (1 + V('meleeStrengthBonus') / 100)) + 1 }
  else if (at === 'ranged') { acc = this.stat(L(this.RNG), st.rangedAttackBonus || 0); mh = this.maxhit(L(this.RNG), (st.rangedStrengthBonus || 0) * (1 + V('rangedStrengthBonus') / 100)) + 1 }
  else { let sp = null; for (const z of T.spells) if (z.level <= lv[this.MAG] && (!sp || z.max > sp.max)) sp = z; if (!sp) return { d: 0, x: 0, iv }; const g = L(this.MAG); acc = this.stat(g, st.magicAttackBonus || 0); for (const k in m) { if (k.startsWith('magicAccuracyRating:')) accm += m[k]; else if (k.startsWith('magicMaxHit:')) mhm += m[k]; else if (k.startsWith('flatMagicMinHit')) minh += 10 * m[k]; else if (k.startsWith('flatMagicMaxHit')) flat += 10 * m[k] } mh = 10 * sp.max * (1 + (st.magicDamageBonus || 0) * (1 + V('magicDamageBonus') / 100) / 100) * (1 + (g + 1) / 200) }
  acc *= 1 + accm / 100; mh = mh * (1 + mhm / 100) + flat; minh = Math.min(mh, 1 + minh + mh * (V('minHitBasedOnMaxHit') + 30 * V('bigRon')) / 100); const av = (minh + mh) / 2 * (1 + Math.min(100, V(at + 'CritChance')) / 200) * (1 + (V('damageDealtToAllMonsters') + V('damageDealtToSlayerTasks')) / 100), wait = Math.max(250, 3000 + V('flatMonsterRespawnInterval')) / 1000, sf = (w && w.spec ? this.specMost(w, iv) : 1) * (V('fxStun') ? 1.3 : 1); let d = 0, dx = 0
  for (const t of M[at]) { let hc = this.hit(acc, t.eva); if (V('attackRolls')) hc = 1 - (1 - hc) ** (1 + V('attackRolls')); const v = Math.min(hc * av * t.f / iv * 1000 * sf, t.hp / (iv / 1000)), z = t.heals ? v : 1 / (1 / v + wait / t.hp), y = V('fxDot') ? 1 / (1 / (v + V('fxDot') * t.hp) + wait / t.hp) : z; if (z > dx) dx = z; if (y > d) d = y } d /= 10; dx /= 10; let xm = 0; for (const k in m) if (k === 'skillXP') xm += m[k]; for (const [k] of s.gain) xm += V('skillXP:' + k); return { d, x: dx * (1 + xm / 100), iv }
}
const r50_ = x => Math.max(250, Math.round(x / 50) * 50)
Bound.prototype.specMost = function (w, iv) { return w.spMost ??= Math.max(1, this.specWorth(w.spec, iv)) * 1.1 }
const BV = 2      // number of the bounds: raise it when older ones may be wrong, they are then thrown away
module.exports = { Bound, LP, BV }
if (require.main === module) {
  const fs = require('fs'), path = require('path'), T = JSON.parse(fs.readFileSync(__dirname + '/tables.json')); const g = process.argv[2], pl = JSON.parse(fs.readFileSync(path.join(__dirname, '../runs/plans', g + '.json'))), B = new Bound(T, T.goals[g]), at = +process.argv[4] || pl.seconds, P = B.program(T.goals[g], at, { log: 1, W: require('./early.js').reachable(T, T.goals[g], at) })      // at < plan: only what can exist by then. No solution within 'at' seconds proves that every plan takes longer
  const fd = fs.openSync(process.argv[3] || `/tmp/lp_${g}.json`, 'w'); fs.writeSync(fd, JSON.stringify({ goal: g, ub: at, c: P.c, vub: P.ub, int: P.int, name: P.name }).slice(0, -1) + ',"rows":['); for (let n = 0; n < P.rows.length; n += 5000) fs.writeSync(fd, (n ? ',' : '') + P.rows.slice(n, n + 5000).map(r => JSON.stringify(r)).join(',')); fs.writeSync(fd, ']}'); fs.closeSync(fd)      // in pieces, large goals do not fit into one string
  if (0) for (const n of P.name) { const k = n.split(':')[0]; kinds[k] = (kinds[k] || 0) + 1 } P.rows.forEach((r, n) => { if (r[1].some(x => !Number.isFinite(x))) throw Error('bad row ' + n + ' ' + r[0].map((j, i) => P.name[j] + '=' + r[1][i]).slice(0, 5)) }); P.c.forEach((x, j) => { if (!Number.isFinite(x)) throw Error('bad cost ' + P.name[j]) }); const kinds = {}; for (const n of P.name) { const k = n.split(':').slice(0, 2).join(':').replace(/[0-9]+$/, '#').slice(0, 9); kinds[k] = (kinds[k] || 0) + 1 } console.log(JSON.stringify(kinds).slice(0, 900)); console.log(g, 'columns', P.c.length, 'rows', P.rows.length)
}
