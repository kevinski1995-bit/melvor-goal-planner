'use strict'
/* Block planner: backward chaining + local search on whole plans (same method as engine/improve.py).
   genes: {k:'do', a:key of the action, c:index of the variant, u:[type, what, amount]} | {k:'buy', g:boost} | {k:'item', i:item} | {k:'glove', i:item} | {k:'cut'} = only marks where a part of a large plan ends
   A block for money (u = gp, goal with a money goal, or ['sec', 1, seconds] = a piece of one) may sell what it makes. Everything else is sold only above what any goal can still use (core.enough). st.free = pieces made for money, st.hold = stock that neither these blocks nor the ones that gather for them (h = 1) touch: what was there at the start and what all other blocks have brought since then
   u types: xp (skill), have (item), gp, mxp (mastery), marks (familiar), sec, empty, goal */
const { Core, Short, NUM, BIG, dbls, SUMXP } = require('./core.js')
const BLOCK_S = 3, MAXSTEP = 900
const LEARNS = /^(xp|mxp|pool|fill|marks)$/      // the ends of a block of training
/* a worker in the browser lets its memory grow to about four times what is alive before it tidies up (0.9 GB for the longest plans). A block that lasts until the next one comes makes it do so twice a second, at no cost: 0.5 GB */
const INTAB = typeof WorkerGlobalScope !== 'undefined', airs = { at: 0, block: null }
const airing = () => { const t = Date.now(); if (t - airs.at < 500 && t >= airs.at) return; airs.at = t; try { airs.block = new ArrayBuffer(7e7) } catch { airs.block = null } }
const WISHES = { loot: [4, 7, 6], kills: [3, 9, 8], xp: [5, 1, 10] }      // what the equipment of a fight is chosen for, by what the step brings (lam of a variant: food counts as usual, nothing, much)
class Rng { constructor(s) { this.s = (s >>> 0) || 1 } next() { let t = this.s += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } int(n) { return Math.floor(this.next() * n) } of(l) { return l[this.int(l.length)] } }

const FEE = +(process.env.FEE ?? 0)
const FAR = +(process.env.FAR ?? 1.2), TAP = +(process.env.TAP ?? 0.5), RECAST = +(process.env.RECAST ?? 1)
const NEAR = +process.env.NEAR || 0.5      // a source whose quick estimate is worse than this share of the best one is not worked out
const FEW = +process.env.FEW || 8      // fights of a style that are worked out as sources of experience or money
const HORIZON = 72000                                 // supplies for a long fight are estimated for 20 h: later levels need less, repair adds what is missing
const NOGEAR = [], NONE_ = []
const SIEGES = new WeakMap()      // tables -> what an event still lacks for some gear and levels (siege)
const PRICES = ['tab', 'ci', 'cm', 'mat', 'cg', 'cf', 'cb', 'src_', 'mway', 'fill_', 'mcost', 'finite', 'finiteOpen', 'byItem_', 'age_', 'live_']      // what estimate() works out
class Planner extends Core {
  constructor(T, goal, seed = 1, root = null) {
    super(T, goal); this.under = !!root; this.lent = new Float64Array(this.nI); this.less = null; this.rng = new Rng(seed); this.start_ = root || this.root(); if (!root) this.start_.old = this.start_.items.slice(); this.start_.free ||= dbls(null, this.nI); this.start_.hold ||= this.start_.items.map((x, i) => Math.max(0, x - this.start_.free[i])); if (this.start_.hold.length >= this.nI) this.start_.hold = this.heaped(this.start_.hold); for (const k of ['xp', 'mxp', 'pool', 'items', 'marks', 'free']) if (!Array.isArray(this.start_[k])) this.start_[k] = dbls(this.start_[k]); this.start_.bt ||= this.standing(this.start_); this.sync(this.start_); this.start_.bank ??= Math.max(0, Math.ceil(this.filled(this.start_) - 1e-6) - this.slots({ ...this.start_, bank: 0 })); this.start_.log = []; this.temp = 4; this.keen = 12; this.thrift = 0.15; this.asked_ = new WeakSet(); this.slims = true; this.slimno = new Map(); this.slimid = ''; this.leash = 14400; this.beat = Infinity; this.cushion = 10; this.give = process.env.GIVE ? +process.env.GIVE : 0.5; this.block = BLOCK_S; this.t0 = 0; this.spill = process.env.SPILL ? +process.env.SPILL : 600      // t0: what a part of a plan starts at, only for the length of the steps
    T.acts.forEach((a, n) => { a.idx = n }); this.keys = Object.keys(T.tiers); this.src_ = null; this.live_ = new Map(); this.gearC = new Map(); this.garb = 0; this.due = 0; this.upto = Infinity; if (!T.play) this.estimate()      // T.play: plans are only played, which needs no prices
    this.stings = T.boosts.map((b, g) => g).filter(g => T.boosts[g].kind === 'agility' && (T.boosts[g].cm || []).some(m => m[0] === 'flatSlayerAreaEffectNegation' && m[1] < 0)); this.thorns = T.boosts.map((b, g) => g).filter(g => T.boosts[g].kind === 'agility' && (T.boosts[g].cm || []).some(m => m[1] < 0 && /^(damageDealtToAllMonsters|flatMaxHitpoints|flatResistance|flatSlayerAreaEffectNegation|.*AccuracyRating)$/.test(m[0])))      // obstacles that can make a fight impossible
    this.boostsOf = new Map(); this.agiB = T.boosts.map((b, g) => g).filter(g => T.boosts[g].kind === 'agility' || T.boosts[g].general); this.tries = 0; this.stat_ = {}
    this.usesOf = new Map(); this.food = new Set(T.food.map(f => f[0])); this.stamp = new Float64Array(this.nI); this.usl = []; this.usedAt_ = new Int32Array(this.nI); if (this.farm) this.flushed(this.start_)
    this.loot = goal.loot ?? T.loot ?? Infinity; this.won = new Map(); this.prize = new Uint8Array(this.nI); { const kinds = new Map(); for (const e of T.eq) kinds.set(e.i, kinds.get(e.i) || e.mods.length > 0 || !!(e.spec || e.cond || e.hit)); for (const i of T.keep) if (!this.stack[i] && !this.glove.has(i) && (this.gearItem[i] || kinds.get(i) !== false)) this.prize[i] = 1; if (T.prizes > 0 && T.again) for (let i = 0; i < this.nI; i++) if (this.prize[i] && this.gearItem[i] && T.again[i] > 0 && T.again[i] <= T.prizes) this.prize[i] = 0; for (let i = 0; i < this.nI; i++) if (this.grain[i]) { this.prize[i] = 1; if (!(this.enough[i] > 0)) this.enough[i] = 1 } }      // T.prizes: a bonus piece that can be made again within this time (seconds) need not stay. Seeds always do
  }
  get mg() { return this.mgoal || this.goal.mxp }      // masteries the pool is spent on; a part of a plan has those of the whole goal
  act(key) { return key === 'AGI' ? this.course : this.T.acts[this.T.tiers[key][0]] }
  // ---- one block
  need(st, q, k) { const [t, i, x] = q; if (this.hear_) this.hear_.push(q); if (this.has(st, q)) return; if (t === 0) throw new Short(k, 'xp', i, x); if (t === 1) throw new Short(k, 'mxp', i, x); if (t === 2) throw new Short(k, this.glove.has(i) ? 'glove' : 'item', i, x - st.items[i]); if (t === 3) throw new Short(k, 'marks', i, x); if (t === 4) throw new Short(k, 'boost', i); if (t === 5) throw new Short(k, 'total', i, x); throw Object.assign(new Short(k, 'no'), t === 9 ? { at: st } : null) }      // (at: the block gets another action)
  /* what the gear of a block is chosen for: ['sec', h, seconds, 'have', item] runs a time, but is dressed for the item */
  aim(u) { return u.length > 3 ? [u[3], u[4], Infinity] : u[0] === 'fill' ? ['pool', u[1], 0] : u }
  /* how many times as long a block takes with r2 instead of r. One that ends with the goal: until the last of what r brings for it is there. 0: with r2 it never gets there */
  slowed(st, a, r, r2, u) {
    if (u[0] === 'goal' && !this.earns(u)) {
      let l = 0, m = 0; const look = (q, v, w) => { if (!(q > 0) || !(v > 0)) return true; if (!(w > 1e-3 * v)) return false; l = Math.max(l, q / v); m = Math.max(m, q / w); return true }
      for (const [s, x] of this.goal.xp) if (!look(x - st.xp[s], this.xpr(a, r, s), this.xpr(a, r2, s))) return 0
      for (const [i, q] of this.goal.items) if (!look(q - st.items[i], this.item(r, i), this.item(r2, i))) return 0
      if (l > 0) return m / l
    } const w = this.worth(a, r2, u); return w > 0 ? this.worth(a, r, u) / w : 0
  }
  worth(a, r, u) { u = this.aim(u); let v; switch (u[0]) { case 'xp': v = this.xpr(a, r, u[1]); break; case 'have': v = this.item(r, u[1]) + (a.perfect >= 0 && u[1] === a.out[0][0] ? this.item(r, a.perfect) : 0); break; case 'gp': v = this.value(r); break; case 'mxp': case 'pool': v = r.mxp + r.pool; break; case 'marks': v = this.mark(r, u[1]); break; default: v = this.earns(u) ? this.value(r) : r.xp } const e = 1e-6 * (r.xp + r.aps); return v > 0 ? v + v * Math.min(1e-3, e) : v + 1e-9 * e }      // (what else it brings only decides between equal ones: a find of once in two days is 6e-6 a second)
  /* what gear is worth in a block: the rate the block is there for. this.garb, chosen by the block: 1 = the time that its materials cost and what comes on the side count as well, 2 = the same, but a block for experience is dressed for mastery,
     3 = the rate first, and what is left free takes what saves materials or brings something on the side, 4 = the rate first, then what uses up least (experience from tablets comes by the time: what only makes the action quicker is no help). b = the rates without gear. Fixed prices (js/prices.js: T.price.all), because the choice must not hang on estimates that change with the search */
  get fixed() {
    if (this.fixed_) return this.fixed_; const T = this.T, z = T.price && T.price.all || [], g = z.length ? T.price.gp : 0, cost = new Float64Array(this.nI), val = Float64Array.from(this.sell, x => x * g), ms = T.skills.map(() => 0.03); for (const [i, s] of z) { cost[i] = s; if (this.enough[i] === Infinity) val[i] = 0.1 * s }      // what other recipes may need is not sold, and whether the plan needs more of it is open
    const want = new Set(this.mg.map(q => q[0])); this.mOf.forEach((l, s) => { if (l && l.length) ms[s] += 0.5 * l.filter(m => want.has(m)).length / l.length }); return this.fixed_ = { g, cost, val, ms }
  }
  mrate(r, s) { const N = this.T.nm[s]; return N && r.mk > 0 ? 16.35 * r.mk * N + r.aps * (N / 18500) * Math.floor(this.cap[s] * 0.001) * r.tok : 0 }      // mastery XP a second for the action and the pool once everything has level 99
  fit(a, r, u, b) {
    u = this.aim(u)
    const F = this.fixed, s = a.skill, main = this.garb === 2 && u[0] === 'xp' && b.mk > 0 ? this.mrate(r, s) + 1e-6 * r.xp : this.worth(a, r, u); if (!this.garb || !F.g) return main
    if (r.pay === undefined) { let c = 0, v = r.gp * F.g; const dy = r.dy ? r.dy.map(z => z[0]) : NONE_; for (let n = 0; n < r.n; n++) { if (n === r.fd || n === r.wd || dy.includes(n)) continue; const q = r.iq[n]; if (q < 0) c -= q * F.cost[r.it[n]]; else v += q * F.val[r.it[n]] } r.pay = c; r.side = v }
    let w = 1 + r.pay; if (!this.earns(u)) w -= r.side - (u[0] === 'have' ? Math.max(0, this.item(r, u[1])) * F.val[u[1]] : 0); const mastery = u[0] === 'mxp' || u[0] === 'pool' || this.garb === 2
    if (!mastery && b.mk > 0) w -= F.ms[s] * (this.mrate(r, s) / this.mrate(b, s) - 1); if (u[0] !== 'xp' && b.xp > 0) w -= 0.1 * (r.xp / b.xp - 1); w = w > 1 ? 1 / w : 2 - w; if (this.garb === 4) return main / (1 + Math.min(1e-3, 1e-6 * (r.xp + r.aps))) * (1 - 1e-3 * r.pay / (1 + r.pay) + 1e-6 * w); return main * (this.garb < 3 ? w : 1 + 1e-4 * w)
  }
  /* perfect cooking switched off: all of it is the normal food */
  plain(a, r) { const p = r.plain ||= { ...r, iq: new Float64Array(r.iq.length) }; p.iq.set(r.iq); p.mxp = r.mxp; p.pool = r.pool; let i = -1, j = -1; for (let n = 0; n < r.n; n++) if (r.it[n] === a.perfect) i = n; else if (r.it[n] === a.out[0][0]) j = n; if (i < 0) return r; if (j < 0) return r; p.iq[j] += p.iq[i]; p.iq[i] = 0; return p }
  /* best gear for a block; remembered by everything the choice depends on: for mastery and pool also the levels of all masteries of the skill (see at), for rotations that would be too much */
  gearFor(st, a, ci, u, chg = st.items[this.T.charge] >= 1) {      // chg: there are charges for the crown
    if (!a.gear.length) return NOGEAR; u = this.aim(u); let all = ''; if (u[0] === 'mxp' || u[0] === 'pool') { if (a.turns || !(a.m >= 0)) return this.gearFor_(st, a, ci, u, chg); let t = 0; for (const m of this.mOf[a.skill]) { const x = st.mxp[m]; if (x > 0) t += this.level(x) - 1 } all = '|' + t + ',' + this.level(st.xp[a.skill]) }
    let k = `${a.key}|${a.idx}|${ci}|${this.garb}${u[0]}${u[1]}|${a.m >= 0 ? this.level(st.mxp[a.m]) * 8 + this.poolStep(st, a.skill) : 0}|${a.kind === 'thieving' ? this.level(st.xp[a.skill]) : a.two ? this.level(st.mxp[a.two[1].m]) : a.turns ? a.turns.reduce((n, b) => n + (st.xp[b.skill] >= this.X(b.level) ? 1 : 0), 0) : a.bf >= 0 ? this.fire(st) : 0}${st.items[this.T.mist] >= 1 - 1e-9 ? '+' : ' '}${chg ? 'c' : ''}`, n = 0, b = 0; for (const g of a.gear) { if (st.items[g[0]] >= 1 - 1e-9 && g[3].every(q => this.has(st, q))) b |= 1 << n; if (++n === 30) { k += b + ','; n = b = 0 } } k += b + '|' + this.owned(st, a) + all
    let z = this.gearC.get(k); if (!z) { if (this.gearC.size > 30000) this.gearC.clear(); this.gearC.set(k, z = this.gearFor_(st, a, ci, u, chg)) } return z
  }
  gearFor_(st, a, ci, u, chg) {
    const l = a.gear, sl = new Map(), gl = a.combos[ci].gl; for (const g of l) if (st.items[g[0]] >= 1 - 1e-9 && !(gl && g[1] === 'Gloves') && (g[4] ? chg : true) && g[3].every(q => this.has(st, q))) { if (!sl.has(g[1])) sl.set(g[1], []); sl.get(g[1]).push(g) }
    const more = gl && st.items[this.T.mist] >= 1 - 1e-9 ? l.filter(g => g[1] === 'Gloves' && this.pas[g[0]] && st.items[g[0]] >= 1 - 1e-9 && g[3].every(q => this.has(st, q))) : []      // gloves with charges are worn: others only in the passive slot
    if (!sl.size && !more.length) return []
    if (sl.has('Shield') && sl.has('Weapon') && sl.get('Weapon').some(g => this.twoH.has(g[0]))) {      // both hands for the weapon, or one of them for a shield
      const w = sl.get('Weapon').filter(g => !this.twoH.has(g[0])), a1 = new Map(sl), a2 = new Map(sl); a2.delete('Shield'); if (w.length) a1.set('Weapon', w); else a1.delete('Weapon')
      const b0 = this.rec(st, a, ci, NOGEAR), b1 = this.outfit(st, a, ci, u, a1, more), b2 = this.outfit(st, a, ci, u, a2, more); return this.fit(a, this.rec(st, a, ci, b2), u, b0) > this.fit(a, this.rec(st, a, ci, b1), u, b0) ? b2 : b1
    }
    return this.outfit(st, a, ci, u, sl, more)
  }
  outfit(st, a, ci, u, sl, more = []) {      // sl: slot -> what could be worn there
    const b0 = this.rec(st, a, ci, NOGEAR), fit = g => this.fit(a, this.rec(st, a, ci, g), u, b0); let best = [], v = fit(best)
    if (sl.has('EnhancementS')) { const E = [...sl.values()].flat().filter(g => g[1].startsWith('Enh')); for (const k of [...sl.keys()]) if (k.startsWith('Enh')) sl.delete(k); best = this.enhance(E.map(g => ({ i: g[0], slot: g[1], g })), e => fit([e.g]) - v * (1 + 1e-9)).map(e => e.g); if (best.length) v = fit(best) }
    for (const gs of sl.values()) { let b = null; for (const g of gs) { const w = fit([...best, g]); if (w > v * (1 + 1e-9)) { v = w; b = g } } if (b) best = [...best, b] }
    if (a.sets) for (const [ids] of a.sets) {      // a whole set instead of the best single pieces
      const l = ids.map(i => [...sl.values()].flat().find(g => g[0] === i)); if (l.some(g => !g)) continue; const o = [...best.filter(g => !l.some(h => h[1] === g[1])), ...l], w = fit(o); if (w > v * (1 + 1e-9)) { v = w; best = o }
    }
    if (st.items[this.T.mist] >= 1 - 1e-9) {      // passive slot
      let b = null; for (const gs of [...sl.values(), more]) for (const g of gs) if (this.pas[g[0]] && !best.some(z => z[0] === g[0])) { const w = fit([...best, g]); if (w > v * (1 + 1e-9)) { v = w; b = g } } if (b) best = [...best, b]
    }
    return best
  }
  reached(st, u) { switch (u[0]) { case 'xp': return st.xp[u[1]] >= u[2] - 1e-6; case 'have': return st.items[u[1]] >= u[2] * (1 - 1e-9) || this.forged(st, u[1]); case 'gp': return this.funds(st) >= u[2] - 1e-6; case 'mxp': return st.mxp[u[1]] >= u[2] - 1e-6; case 'marks': return st.marks[u[1]] >= u[2] - 1e-9; case 'fill': return st.pool[u[1]] >= u[2] - 1e-3; case 'pool': return u[2] > 0 ? this.owed(st, u[1]) <= u[2] * (1 + 1e-9) : !(this.unmastered(st, u[1]) > 1e-6) } return false }
  earns(u) { return u[0] === 'gp' || u[0] === 'goal' && this.goal.gp > 0 || u[0] === 'sec' && u[1] === 1 }
  /* the same block for a fixed time */
  bit(x, s) { return { ...x, u: ['sec', this.earns(x.u) ? 1 : 0, s, ...this.meant(x.u)] } }
  /* what the gear of a block was chosen for, as the end of a block that runs for a time */
  meant(u) { return u.length > 4 ? u.slice(3, 5) : /^(xp|have|mxp|marks)$/.test(u[0]) ? [u[0], u[1]] : [] }
  /* what an action is there for: its products without what falls on the side. Nothing for fights and thieves */
  mains(key) { const M = this.mains_ ||= new Map(); let o = M.get(key); if (!o) { o = new Set(); for (const n of this.T.tiers[key]) { const a = this.T.acts[n]; if (a.kind === 'combat' || a.kind === 'thieving') continue; for (const z of a.out || []) o.add(z[0]); if (a.perfect >= 0) o.add(a.perfect) } M.set(key, o) } return o }
  apart(g) { return !!g && (g.h === 1 || g.s === 1 || g.k === 'do' && this.earns(g.u)) }
  /* the state as a block for money sees it: without the stock that is held back */
  /* inputs of a block of which the game has only a finite use: a block for money takes those that were brought for money, and what is more than anything can still use */
  limited(g) { if (!g || g.k !== 'do' || g.a === 'AGI') return NONE_; const M = this.limited_ ||= new Map(); let l = M.get(g.a); if (!l) { l = []; for (const n of this.T.tiers[g.a] || []) for (const z of this.T.acts[n].inp || []) if (this.enough[z[0]] < Infinity && !l.includes(z[0])) l.push(z[0]); M.set(g.a, l) } return l }
  /* food in stock that a thief may eat, also when the step is for GP: it is there to be eaten, and it is not sold. Not what the step itself makes or uses. It comes after all other food (cellar) */
  mayeat(g) { if (g.k !== 'do' || g.a === 'AGI') return null; const M = this.mayeat_ ||= new Map(); let l = M.get(g.a); if (l === undefined) { const A = this.T.tiers[g.a].map(n => this.T.acts[n]); l = A.some(a => a.kind === 'combat') || !A.some(a => a.hit) ? null : new Set(this.T.food.map(z => z[0])); if (l) for (const a of A) for (const [i] of [...a.out || [], ...a.inp || []]) l.delete(i); M.set(g.a, l) } return l }
  cellar(st) { const L = this.cellar_; this.cellar_ = null; if (!L || L[0] !== st) return false; let any = false; for (const i of L[2]) if (L[1][i] > 0) { st.items[i] += L[1][i]; L[1][i] = 0; any = any || st.items[i] >= 0.5 } return any }
  /* how much block g, which collects an item, has of it already: what is held back for the player does not count */
  counted(st, g) { const i = g.u[1]; return this.apart(g) ? this.seen(st, g).items[i] : st.items[i] }
  seen(st, g = null) { const s = this.copy(st); this.hide(s, false, g, true); this.lent.fill(0); s.hold = this.heaped(null); return s }
  /* tablets, potions and gloves of a block of training of which a piece works for money (tap, vend): they were made for that training, and the piece is still a part of it. Without them all of them had to be made a second time (4.5 h of sharks for 42'000 GP) */
  trappings(g) { if (!g || g.k !== 'do' || !g.c || g.a === 'AGI' || !(g.piece || g.u[0] === 'sec' && g.u[1] === 1 && g.u.length === 5 || g.h === 1 && LEARNS.test(g.u[0]))) return null; const a = this.act(g.a), z = a.combos && a.combos[g.c]; return a.kind !== 'combat' && a.kind !== 'course' && z ? this.supplies(a, g.c) : null }
  hide(s, end = false, g = null, open = false) { const eats = g && this.mayeat(g), own = this.trappings(g), o = new Float64Array(this.nI), L = this.lent.fill(0), H = s.hold; for (let c = 0; c < H.length; c++) for (let A = H[c], i = c * 64, n = Math.min(this.nI, i + 64); i < n; i++) if (A[i & 63] > 0 && this.enough[i] === Infinity && !(end && this.gItem[i]) && !(open && eats && eats.has(i)) && !(own && own.includes(i))) { let q = Math.min(A[i & 63], s.items[i]); if (this.place[i] >= 0 && !this.stack[i] && q >= 1 - 1e-9 && s.items[i] - q < 1) { q -= 1; L[i] = 1 } o[i] = q; s.items[i] -= q } for (const i of this.limited(g)) { const h = s.items[i], q = h - Math.min(h, Math.max(s.free[i], h - this.enough[i])); if (q > 1e-9) { o[i] += q; s.items[i] -= q } } this.cellar_ = eats && !open ? [s, o, eats] : null; return o }      // a ring from the stock may be worn (lent), not used up. end: the last block sees what the goal asks for, or it would never end (they are not sold: keep)
  play(st, t, g, k, limit, out) {
    if (g.k === 'loan' && g.own) return this.perform(st, t, g, k, limit, out)      // for a block that uses only what was made for it: not part of the stock
    if (g.f >= 0 && this.meal !== g.f) { this.meal = g.f; try { return this.play(st, t, g, k, limit, out) } finally { this.meal = -1 } }      // food that this fight eats
    if (g.up && this.morsels !== g.up) { this.morsels = g.up; try { return this.play(st, t, g, k, limit, out) } finally { this.morsels = null } }      // rests of food that it eats up before
    if (g.b && this.less !== g.b) { this.less = g.b; for (const [i, n] of g.b) this.lent[i] = n; try { return this.play(st, t, g, k, limit, out) } finally { this.less = null; for (const [i] of g.b) this.lent[i] = 0 } }      // bones that this fight leaves for recipes: [[item, n], ..]
    if (g.d >= 0 && this.ward !== g.d && this.act(g.a).hit) { this.ward = g.d; try { return this.play(st, t, g, k, limit, out) } finally { this.ward = -1 } }      // a potion for fights that helps a thief
    if (g.w && this.garb !== g.w) { this.garb = g.w; try { return this.play(st, t, g, k, limit, out) } finally { this.garb = 0 } }      // what the gear is chosen for
    if (g.sd && this.side !== g.sd) { this.side = g.sd; try { return this.play(st, t, g, k, limit, out) } finally { this.side = null } }      // dishes on the side
    const it = st.items, B = st.hold, E = this.enough, N = this.nI; let H = B; if (this.apart(g)) { const o = this.hide(st, g.k === 'do' && g.u[0] === 'goal', g); try { t = this.perform(st, t, g, k, limit, out) } finally { this.lent.fill(0); this.cellar_ = null } for (let i = 0; i < N; i++) if (o[i]) it[i] += o[i]; st.lax = 1; return t }      // lax: some of what is held back may be used up, the next block looks at all of it
    const s0 = this.pre_; this.pre_ = null; if (s0) {      // the state this one is a copy of: what has not changed since then is most of it
      t = this.perform(st, t, g, k, limit, out); const f = st.free, a = s0.items, b = s0.free; if (st.lax !== 1 && f === b) {      // (what is for sale has not changed, and there is as much as is held back: only what is more or less than before)
        for (let i = 0; i < N; i++) { const h = it[i]; if (h === a[i]) continue; const c = i >> 6, x = f[i], y = H[c][i & 63], d = h - x - (a[i] - b[i]); let z = y; if (d > 0) { if (E[i] === Infinity) z += d } else if (d < 0) z = Math.max(0, z + d); if (z > h) z = h
          if (z !== y) { if (H === B) st.hold = H = B.slice(); if (H[c] === B[c]) H[c] = B[c].slice(); H[c][i & 63] = z } } return t
      }
      st.lax = 0; for (let c = 0; c < B.length; c++) {
        let A = B[c]; for (let i = c * 64, n = Math.min(N, i + 64); i < n; i++) {
          const h = it[i], x = f[i], y = A[i & 63]; let z = y; if (h !== a[i] || x !== b[i]) { const d = h - x - (a[i] - b[i]); if (d > 0) { if (E[i] === Infinity) z += d } else if (d < 0) z = Math.max(0, z + d) } if (z > h) z = h
          if (z !== y) { if (A === B[c]) { if (H === B) st.hold = H = B.slice(); H[c] = A = A.slice() } A[i & 63] = z }
        }
      } return t
    }
    const b = this.was_ ||= new Float64Array(N); for (let i = 0, f = st.free; i < N; i++) b[i] = it[i] - f[i]; t = this.perform(st, t, g, k, limit, out); st.lax = 0; for (let c = 0, f = st.free; c < B.length; c++) {
      let A = B[c]; for (let i = c * 64, n = Math.min(N, i + 64); i < n; i++) {
        const h = it[i], y = A[i & 63], d = h - f[i] - b[i]; let z = y; if (d > 0) { if (E[i] === Infinity) z += d } else if (d < 0) z = Math.max(0, z + d); if (z > h) z = h
        if (z !== y) { if (A === B[c]) { if (H === B) st.hold = H = B.slice(); H[c] = A = A.slice() } A[i & 63] = z }
      }
    } return t      // these blocks use up the stock first, then what was gathered for money, last what is for sale
  }
  /* a block that changes only the order of the pool, or nothing at all */
  reordered(s0, t, g, k) {
    const st = this.again(s0); st.cm = s0.cm; st.ok = s0.ok; if (st.lax) { const B = st.hold, it = st.items; let H = B; for (let i = 0; i < this.nI; i++) { const c = i >> 6; if (H[c][i & 63] > it[i]) { if (H === B) st.hold = H = B.slice(); if (H[c] === B[c]) H[c] = B[c].slice(); H[c][i & 63] = it[i] } } st.lax = 0 }
    this.perform(st, t, g, k, Infinity, null); return st
  }
  perform(st, t, g, k, limit, out) {
    if (this.mg.length && !this.mast_) this.masteries(0)      // computes the order of the masteries once, for another state: before any record of rates is in use here
    this.hour_ = t + this.past; const T = this.T, earn = g.k === 'do' && this.earns(g.u)
    this.gene++; this.usl = []; if (g.k === 'cut') return t; if (g.k === 'sow') { if (st.items[g.i] < g.n - 1e-6) throw new Short(k, 'item', g.i, g.n - st.items[g.i]); return t } if (g.k === 'ord') { const o = st.ord || [], z = o.filter(m => m[2] === 2); st.ord = g.z ? [[g.m, g.x, 2], ...o.filter(m => m[2] !== 2 || m[0] !== g.m)] : g.l ? z.length ? [...g.l, ...z.filter(m => !g.l.some(v => v[2] === 2 && v[0] === m[0]))] : g.l : [g.x ? g.h ? [g.m, g.x, 1] : [g.m, g.x] : g.m, ...o.filter(m => m[2] === 2 || (g.x ? m[0] !== g.m || m[1] !== g.x : m !== g.m))]; if (!g.l && st.ord !== o) this.handed(o, st.ord, T.mskill[g.m]); this.did = 1; return t } if (g.k === 'raze') { for (const o of T.obst[g.q] || this.pillars) st.bt[o] &= 127; this.relink(st); this.sync(st); this.did = 1; return t } if (g.k === 'slots') { this.stow(st, g, k); return t } if (g.k === 'anew') { if (st.items[g.i] > 0 && !(this.farm !== null && this.leaf[g.i])) { st.items[g.i] = 0; this.mine(st, g.i, 0); this.did = 1 } return t } if (g.k === 'loan') { const i = g.i, n = g.n; switch (g.t) { case 'item': st.items[i] += n; break; case 'xp': st.xp[i] = Math.max(st.xp[i], n); break; case 'mxp': st.mxp[i] = Math.max(st.mxp[i], n); break; case 'marks': st.marks[i] = Math.max(st.marks[i], n); break; case 'gp': st.gp += n; break; case 'boost': st.own[i] = 1; st.cm = undefined; st.ok = 0 } this.sync(st); this.did = 1; return t } if (g.k !== 'do') { this.buy(st, g, k); return t }
    if (this.ward >= 0 && g.d === this.ward) { this.note(g.d); if (this.wards.get(g.d).on === 'EnemyAttack') { if (!(st.items[g.d] >= 1)) throw new Short(k, 'item', g.d, 1); st.items[g.d]-- } }
    let a = this.act(g.a), u = g.u, far = null; const multi = g.a !== 'AGI' && this.T.tiers[g.a].length > 1, goal = this.goal, combat = a.kind === 'combat', course = a.kind === 'course'
    if (!course && this.heapOf(a) !== undefined) {      // some things come several at a time here: there is enough of them when the whole find is there (far: of the goal)
      const to = (i, n) => { const h = st.items[i], q = n - h; return q > 1e-3 ? Math.max(n, h + this.finds(a, i, q)) : n }; if (u[0] === 'have') { const n = to(u[1], u[2]); if (n > u[2]) u = ['have', u[1], n] } for (const [i, n] of goal.items) { const x = to(i, n); if (x > n) (far ||= new Map()).set(i, x) }
    }
    let sec = 0, n = 0, g0 = -1, g1 = -1, g2 = -1, gear = [], ctx = null, eq = null, lastA = null, shot = -1, ci = g.c || 0, chg = false, lastR = null, lacked = null; const give = u[0] === 'mxp' && !combat && !course && a.skill === T.mskill[u[1]] && !this.trains(a, u[1]) && !this.masteries(a.skill) ? u[1] : -1, gone = this.without_ = g.e && !combat ? new Set() : null; if (give >= 0) this.need(st, [0, a.skill, this.mneed()[give]], k); const pot = !combat && !course && a.skill === this.brewer && (this.earns(g.u) || g.h === 1 && LEARNS.test(g.u[0])), ripe = this.farm !== null && u[0] === 'have' && this.leaf[u[1]] && this.farm.of.has(u[1]) && !this.apart(g) ? Math.max(600, this.farm.of.get(u[1]).at(50).s / 12) : 0      // gone: what the variant of an easy block (e = 1) has used up
    for (; ;) {
      let have = -1; this.prices(st); if (this.farm !== null && u[0] === 'have' && this.leaf[u[1]] && !this.apart(g)) this.reap(st, u[1], u[2], t + this.past); if (u[0] === 'gp') { have = this.funds(st); if (have >= u[2] - 1e-6) break } else if (this.reached(st, u)) break; if (this.done(st) && !(far !== null && [...far].some(z => st.items[z[0]] < z[1] - 1e-6))) break
      if (multi) {
        a = this.tier(st, g.a)
        if (u[0] === 'have' && !a.out.some(o => o[0] === u[1])) { const b = this.T.tiers[g.a].map(x => this.T.acts[x]).find(b => b.out.some(o => o[0] === u[1])); if (b && !this.strays(a, ci, u[1])) for (const q of b.reqs) if (q[0] === 1 && !this.has(st, q)) throw new Short(k, 'mxp', q[1], q[2]) }
      }
      if (pot && !this.herbal(st, a)) { const e = new Short(k, 'brew', a.m); e.at = st; e.sec = sec; throw e }      // nothing needs what brewing trains any more
      if (a !== lastA) { for (const q of combat ? [...a.reqs, ...this.vars[ci].reqs] : [...a.reqs, ...a.combos[ci].reqs]) if (q[0] === 2) this.note(q[1]); for (const q of a.reqs) this.need(st, q, k); if (gone) ci = this.what(st, a, g.c, gone, u); else if (!combat) for (const q of a.combos[ci].reqs) this.need(st, q, k); ctx = null; lastA = a }
      const lift = give >= 0 ? this.grant(st, a.skill, give, u[2]) : g.p && u[0] !== 'fill' && !this.mg.length && !combat && !course && a.m >= 0 ? this.lift(st, a) : 0; if (this.lifted) { this.lifted = false; if (this.sync(st)) ctx = null; if (this.reached(st, u)) break }
      let r, gn = ''
      const mine = !T.mine ? -1 : combat ? this.vars[ci].con >= 0 && T.ccons[this.vars[ci].con].mine ? T.ccons[this.vars[ci].con].i : -1 : a.combos[ci].mine ?? -1; if (mine >= 0 && !(st.items[mine] > 1e-9)) { if (combat) ci = this.vary(this.vars[ci], { con: -1 }); else { ci = a.combos[ci].back; if (gone) gone.add(mine) } ctx = null; continue }      // what only the player's own stock has: the block goes on without it
      if (combat) { eq = this.worn(st); if (u[0] === 'have' && this.ammo.has(u[1])) { const z = eq.filter(n => this.T.eq[n].i !== u[1]); if (typeof this.fight(st, a, undefined, z, undefined, null, ci) !== 'string') eq = z }      // ammunition that is collected is not shot at the same time
        if (this.T.styles[a.style].at === 'ranged') { const few = i => i !== shot && this.ammo.has(i) && st.items[i] < 500; if (eq.some(n => few(this.T.eq[n].i))) { const z = eq.filter(n => !few(this.T.eq[n].i)); if (typeof this.fight(st, a, undefined, z, undefined, null, ci) !== 'string') eq = z } }      // a few pieces of better ammunition (drops) are kept until it is worth changing: otherwise every single arrow would be put on and shot at once
        r = this.fight(st, a, undefined, eq, undefined, null, ci); if (g.e && typeof r === 'string' && !(r === 'bones' && u[0] === 'xp' && u[1] === this.PRAY)) { const c = this.without(st, ci, r); if (c !== ci) { lacked ||= [r, ci]; ci = c; continue } } if (typeof r === 'string') try { if (r === 'no' && lacked && u[0] === 'have') this.lack(st, a, lacked[0], k, u, sec, lacked[1]); this.lack(st, a, r, k, u, sec, ci) } catch (e) { if (e.kind === 'no') { e.at = st; e.sec = sec; e.lost = true } throw e } else { if (g.fed && this.close && r.need > 0 && !(g.f >= 0 && st.items[g.f] >= 0.5)) { const l = this.left(st, a, r, u, sec), e = new Short(k, 'item', g.f >= 0 ? g.f : T.food[0][0], 1); if (l > 1 && l < 1e17) { e.hp = r.need * Math.min(l, HORIZON); e.cap = r.stats ? r.stats.ch : Infinity; e.sec = sec; e.got = u[0] === 'have' ? st.items[u[1]] : u[0] === 'xp' ? st.xp[u[1]] : sec; e.amt = e.hp / Math.min(this.foodHeal[g.f] || 1, e.cap); e.amid = [r, st, sec, l]; throw e } } if (a.dung !== undefined || a.event) this.won.set(g.a + '|' + ci, r.wear || r.worn) }      // (what it was won with: `mend` looks for that where the same fight is lost)
        if (shot >= 0 && st.items[shot] < 1 - 1e-9) {   // ammunition used up: get more instead of living on what the monster drops
          if (u[0] === 'empty' || u[0] === 'sec') break; const i2 = r.neg.map(z => r.it[z]).find(i => this.eqItem[i]) ?? -1, q = i2 < 0 ? 0 : -this.item(r, i2) * this.left(st, a, r, u, sec), kind = this.quiver(shot)      // or there is enough of other kinds; no estimates here, so that a plan always plays the same
          if (i2 < 0 || !((kind.some(i => i === i2) ? kind.reduce((s, i) => s + (st.items[i] >= 1 ? st.items[i] : 0), 0) : st.items[i2]) >= 0.97 * q)) { const f = this.stead(st, a, shot, u, sec, ci); if (!(f >= 0.97)) { const [s2, n] = this.shots(st, a, shot, u, sec, ci, 1 - f); throw new Short(k, 'item', s2, n) } }      // (else there is enough of another kind)
        }
        shot = -1; if (this.T.styles[a.style].at === 'ranged') for (let z = 0; z < r.neg.length; z++) { const i = r.it[r.neg[z]]; if (this.eqItem[i]) shot = i }
      }
      else {
        const c = a.combos[ci]; if (course && !T.obst[0].some(o => st.own[o])) throw new Short(k, 'course')
        if (gone && ci) { const i = this.supplies(a, ci).find(i => !(st.items[i] > 1e-9)); if (i !== undefined) { gone.add(i); ci = this.what(st, a, g.c, gone, u); ctx = null; continue } }
        for (const i of c.use) if (st.items[i] < 1) { const e = new Short(k, 'glove', i); e.at = st; e.sec = sec; throw e }
        if (!ctx || a.gear.length) {
          let b0 = 0, b1 = 0; const G = a.gear, it = st.items; for (let z = 0; z < G.length; z++) { const w = it[G[z][0]] >= 1 - 1e-9 ? 1 : 0; if (z < 50) b0 = b0 * 2 + w; else b1 = b1 * 2 + w } chg = it[T.charge] >= 1 || chg && it[T.charge] > 1e-6; const b2 = this.level(st.xp[a.skill]) * 4 + (it[this.T.mist] >= 1 - 1e-9 ? 1 : 0) + (chg ? 2 : 0)
          if (!ctx || b0 !== g0 || b1 !== g1 || b2 !== g2) { gear = this.gearFor(st, a, ci, u, chg); ctx = course ? NOGEAR : this.ctx(st, a, ci, gear); g0 = b0; g1 = b1; g2 = b2 }
        }
        r = course ? this.lap(st, ci, gear) : this.at(ctx, st); if (a.perfect >= 0) { const w = this.aim(u); if (w[0] === 'have' && w[1] === a.out[0][0]) r = this.plain(a, r) } if (this.side && a.kind === 'cooking') r = this.along(st, a, ci, gear, r, this.side); if (r.hurt > 0) { if (r.die) throw new Short(k, 'xp', this.HP, r.die); if (r.need > 0 && r.fi < 0) { if (this.cellar_ && this.cellar(st)) continue; this.hungry(st, a, r, k, u, sec) } }
        const out = c.pot && st.items[c.pot[0]] <= 1e-9 ? c.pot[0] : (c.tabs.find(f => st.items[f[0]] <= 1e-9) || c.cons.find(f => st.items[f[0]] <= 1e-9) || [-1])[0]; if (out >= 0) { const l = this.left(st, a, r, u, sec, true), e = new Short(k, 'item', out, Math.max(1, l < 1e9 ? -this.item(r, out) * l * 1.01 : 20)); if (this.close && !course && ci && !gone && l < 1e9 && !(u[0] === 'xp' && u[1] === this.SUM)) { const r2 = this.rec(st, a, this.what(st, a, ci, new Set([out]), u), gear), f = this.slowed(st, a, r, r2, u); if (f > 0) { e.spare = l * Math.max(0, f - 1); e.side = this.forgone(a, r, r2, l, f); e.here = st } } throw e }      // enough for the rest of the block
      }
      for (const z of r.hurt > 0 ? r.eats : r.neg) this.note(r.it[z]); if (combat) { if (r !== lastR) { lastR = r; for (const i of r.worn) this.note(i); if (r.sets) for (const i of r.wear) this.note(i) } } else if (gear !== lastR) { lastR = gear; for (const z of gear) this.note(z[0]); for (const i of a.combos[ci].use) this.note(i) }
      let dt = Math.max(MAXSTEP, 0.02 * (t + this.t0)); if (ripe && dt > ripe) dt = ripe; if (u[0] === 'sec') { dt = Math.min(dt, u[2] - sec); if (dt <= 1e-6) break } if (pot) dt = Math.min(dt, this.brewn(st, a, r))
      let gpr = r.gp, empty = -1, skin = null; if (this.tax !== null) { const l = this.tax, h = t + this.past; let z = l.length - 1; while (z >= 0 && l[z][0] > h + 1e-3) z--; if (z >= 0) gpr += l[z][1]; if (z + 1 < l.length && dt > l[z + 1][0] - h) dt = l[z + 1][0] - h } const buyq = [], neg = r.neg; if (r.rich > 0) { const lo = T.rich.lo / T.rich.per, hi = T.rich.hi / T.rich.per; if (gpr > 0 && st.gp < hi) dt = Math.min(dt, (st.gp < lo ? lo - st.gp + 1 : 0.04 * st.gp) / gpr) }      // the more money, the more this weapon brings
      for (let z = 0; z < neg.length; z++) { const i = r.it[neg[z]], q = r.iq[neg[z]], h = st.items[i] - this.lent[i]; if (this.mat[i] && h <= 1e-9) { gpr += q * this.mat[i]; buyq.push(neg[z]); const s = this.skins.get(i); if (s) { const w = st.items[s[0]] - this.lent[s[0]]; if (w > 1e-6) { skin = [s[0], -q * s[1]]; gpr -= q * s[2]; dt = Math.min(dt, w / skin[1] + 1e-9) } } continue } if (this.crop[i] && u[0] === 'mxp' && u[1] === a.m && h <= 1e-9 && this.steep(st, a.skill, a.m, r.pcap)) { buyq.push(neg[z]); for (let y = 0; y < r.n; y++) if (r.iq[y] > 0 && (r.it[y] === a.perfect || a.out.some(o => o[0] === r.it[y]))) buyq.push(y); continue } const x = h / -q; if (x <= 1e-6) { if (this.farm !== null && this.leaf[i] && !this.apart(g)) { const l = this.left(st, a, r, u, sec, true); if (l < 1e9 && this.reap(st, i, -q * l * 1.0001 + 1e-6, t + this.past)) { z--; continue } } if (i === T.charge) { empty = -3; break } empty = i; break } if (x < dt) dt = x }
      if (empty === -3) { st.items[T.charge] = 0; chg = false; g2 = -1; continue }      // the crown goes on without charges
      if (empty < 0 && gpr < 0) { const x = st.gp / -gpr; if (x <= 1) { if (!this.sellTo(st, -gpr * Math.max(600, dt), true)) empty = -2; else continue } else if (x < dt) dt = x }
      if (mine >= 0 && empty === mine) { if (combat) ci = this.vary(this.vars[ci], { con: -1 }); else { ci = a.combos[ci].back; if (gone) gone.add(mine) } ctx = null; continue }
      if (gone && ci && empty >= 0 && this.supplies(a, ci).includes(empty)) { gone.add(empty); ci = this.what(st, a, g.c, gone, u); ctx = null; continue }
      if (empty >= 0 && this.crop[empty] && u[0] === 'mxp' && u[1] === a.m && this.mg.length) break      // too early: the pool pays these levels
      if (empty !== -1) {
        if (u[0] === 'empty' || u[0] === 'sec' && n && !(this.strict && this.strict.has(g)) && !(this.whole_ && u[2] - sec > Math.max(60, 0.02 * u[2]) && (u[3] === 'have' || (u[3] === 'xp' || u[3] === 'mxp') && this.farm !== null && empty >= 0 && this.leaf[empty] && !(this.spent_ && this.spent_.has(g))))) break      // strict (weave.js): these blocks ask for what they lack instead of ending. whole_ (a plan that is taken over): so do those that make things, or what is made with less than in the plan is missing much later
        if (combat && empty >= 0 && this.bonePt[empty] > 0 && this.vars[ci].pr.length) this.lack(st, a, 'bones', k, u, sec, ci)
        const l = this.left(st, a, r, u, sec, true); if (l >= 1e17) { const e = new Short(k, 'no'); if (u[0] === 'have' || u[0] === 'gp') { e.at = st; e.sec = sec } throw e } if (empty === -2) throw new Short(k, 'gp', 0, this.fund(st, r, gpr, l, earn))
        throw new Short(k, 'item', empty, -this.item(r, empty) * l * 1.01 + 1e-6)
      }
      let prog = false
      for (let z = -1, l = r.xp2; z < l.length; z++) {      // experience: of the action, then what comes on the side
        const s = z < 0 ? a.skill : l[z][0], x = z < 0 ? r.xp : l[z][1]; if (!(x > 0)) continue; const x0 = st.xp[s], L = this.level(x0), nx = this.ms[s][L]; if (nx) dt = Math.min(dt, Math.max(0.05, (this.X(nx) - x0) / x + 1e-6))
        if (u[0] === 'xp' && u[1] === s) { dt = Math.min(dt, (u[2] - x0) / x + 1e-6); prog = true } const gx = this.gXp[s]; if (gx && x0 < gx) { dt = Math.min(dt, (gx - x0) / x + 1e-6); prog = prog || u[0] === 'goal' }
      }
      if (a.m >= 0 && r.mxp > 0) {
        const mx = st.mxp[a.m], nx = this.mm[a.skill][this.level(mx)]; if (nx) dt = Math.min(dt, Math.max(0.5, (this.X(nx) - mx) / r.mxp + 1e-6)); if (u[0] === 'mxp' && u[1] === a.m) { dt = Math.min(dt, (u[2] - mx) / r.mxp + 1e-6); prog = true }
        const cap = this.cap[a.skill]; if (r.pool > 0 && cap) { const f = st.pool[a.skill] / cap, nx2 = f + 1e-9 < 0.1 ? 0.1 : f + 1e-9 < 0.25 ? 0.25 : f + 1e-9 < 0.5 ? 0.5 : f + 1e-9 < 0.95 ? 0.95 : 0; if (nx2) dt = Math.min(dt, Math.max(0.5, (nx2 * cap - st.pool[a.skill]) / r.pool + 1e-6)) }
      }
      if (lift > 0 && r.pool > 0) dt = Math.min(dt, Math.max(0.5, lift / (r.pool + (give < 0 ? r.mxp : 0)) + 1e-6))
      if (give >= 0) { if (lift + this.above(st, a.skill) > (Math.max(r.pcap || 1, this.brim[a.skill]) - 0.95) * this.cap[a.skill] + 1) throw new Short(k, 'mxp', give, u[2]); prog = r.pool > 0 }      // (a level that the pool can never pay is trained itself)
      if (r.per) for (const [m, x] of r.per) if (x > 0 && st.mxp[m] < this.xpt[98]) {
        const nx = this.mm[a.skill][this.level(st.mxp[m])]; if (nx) dt = Math.min(dt, Math.max(0.5, (this.X(nx) - st.mxp[m]) / x + 1e-6)); if (u[0] === 'mxp' && u[1] === m) { dt = Math.min(dt, (u[2] - st.mxp[m]) / x + 1e-6); prog = true }
      }
      for (const [f, x] of r.marks) if (x > 0 && st.marks[f] < 1 && st.xp[this.SUM] >= T.fam[f].xp) dt = Math.min(dt, Math.max(1e-3, (1 - st.marks[f]) / x + 1e-6))
      if (u[0] === 'marks') { const x = this.mark(r, u[1]), f = T.fam[u[1]]; if (x > 0) { this.need(st, [0, this.SUM, f.xp], k); if (st.marks[u[1]] === 1 && !this.found[u[1]] && u[2] > 1) throw new Short(k, 'item', this.tabOf[u[1]], 1); dt = Math.min(dt, (u[2] - st.marks[u[1]]) / x + 1e-6); prog = true } }
      if (u[0] === 'fill' && a.skill === u[1] && r.pool > 0) { dt = Math.min(dt, (u[2] - st.pool[a.skill]) / r.pool + 1e-6); prog = true }      // a block that fills the pool for a goal spends nothing
      if (this.mg.length && r.pool > 0 && u[0] !== 'fill') {                     // the pool fills up, or pays for a level of the running action
        const z = a.skill, most = Math.max(r.pcap, this.brim[z]), room = this.cap[z] * most - st.pool[z], R = this.unmastered(st, z); if (R > 0) {
          const H = this.awaits(st, z), y = H || this.payee(st, z, (most - 0.95) * this.cap[z]), P = this.above(st, z), l = this.masteries(z) || NONE_, run = (r.per || [[a.m, r.mxp]]).map(([m, x]) => { const v = l.find(v => v.m === m); return [m, x, v && x > 0 ? this.toNext(st, m, v.x) : 0] }).filter(v => v[2] > 0)
          if (room > 1) dt = Math.min(dt, room / r.pool + 1e-6); const f = !H && (!y || this.scarce(st, z, (most - 0.95) * this.cap[z])); if (P > -1e-6) for (const [m, x, q] of run) if (f || y.m === m) dt = Math.min(dt, Math.max(0.5, (q - P) / (x + (room > 1 ? r.pool : 0)) + 1e-6))
          if (room > 1) { const far = (R - P - (u[0] === 'pool' ? u[2] : 0)) / (r.pool + run.reduce((t, v) => t + v[1], 0)); if (far > 0) dt = Math.min(dt, far + 1e-3); if (!f && !run.some(v => v[0] === y.m)) { const q = Math.max(this.toNext(st, y.m, y.x), 0.03 * this.cap[z]) - P; if (q > 0) dt = Math.min(dt, q / r.pool + 1e-6) } }      // the pool can pay all that is open, or the next level of the one whose turn it is
          if (!y && !run.length && (u[0] === 'pool' || u[0] === 'goal' && goal.xp.every(v => st.xp[v[0]] >= v[1]))) break      // nobody can be paid any more: what is open has to be trained itself, after this block
        } if (u[0] === 'pool' || u[0] === 'goal' && R > 0 || u[0] === 'mxp') prog = true
      }
      let fr = gpr; const G = u[0] === 'gp' ? u[2] : goal.gp, paidup = u[0] === 'goal' && G > 0 && (have >= 0 ? have : this.funds(st)) >= G
      for (let z = 0; z < r.n; z++) {
        const i = r.it[z], q = r.iq[z], h = st.items[i]
        if (q > 0) {
          if (u[0] === 'have' && u[1] === i) { dt = Math.min(dt, (u[2] - h) / q + 1e-9); prog = true } if (h < 1 - 1e-9 && (this.gearItem[i] || combat && this.eqItem[i])) dt = Math.min(dt, Math.max(0.05, (1 - h) / q + 1e-6))
          const x = far !== null && far.get(i) || this.gItem[i]; if (x && h < x) { dt = Math.min(dt, (x - h) / q + 1e-6); prog = prog || u[0] === 'goal' } if (h >= (earn ? this.keep[i] : Math.max(this.keep[i], this.enough[i])) - 1e-9) fr += q * this.sell[i]; else if (earn && !paidup && this.sell[i] > 0 && this.keep[i] < BIG) { dt = Math.min(dt, Math.max(0.05, (this.keep[i] - h) / q + 1e-6)); prog = true }
        } else if (q < 0 && G && st.free[i] > 0 && (!this.mat[i] || h > 1e-9)) { const w = h - st.free[i]; if (w > 1e-9) dt = Math.min(dt, w / -q + 1e-9); else fr += q * this.sell[i] }
      }
      if (G) { const f0 = have >= 0 ? have : this.funds(st); if (fr > 0 && f0 < G) { dt = Math.min(dt, Math.max(1e-3, (G - f0) / fr + 1e-6)); prog = prog || earn } }
      if (!prog && u[0] === 'goal' && dt >= 0) break      // what the goal still lacks does not come from here: other blocks are put behind this one
      if (!prog && gone !== null && u[0] === 'xp' && u[1] === this.SUM && a.combos[g.c || 0]) { const c = a.combos[g.c || 0], i = (c.tabs || []).map(z => z[0]).find(i => gone.has(i) || !(st.items[i] > 1e-9)), r2 = i === undefined ? null : this.rec(st, a, g.c, gear), x = r2 ? (r2.xp2.find(z => z[0] === this.SUM) || [0, 0])[1] : 0; if (x > 0) throw new Short(k, 'item', i, Math.max(1, -this.item(r2, i) * (u[2] - st.xp[this.SUM]) / x * 1.01)) }
      if (!prog && u[0] !== 'sec' && u[0] !== 'empty' || !(dt >= 0)) { const e = new Short(k, 'no'); if (u[0] === 'have' || u[0] === 'gp') { e.at = st; e.sec = sec } throw e }
      dt = Math.max(dt, 1e-4); this.steps++
      if (this.watch) this.watch(st, r, dt, ci)
      // apply
      st.xp[a.skill] += r.xp * dt; for (const z of r.xp2) st.xp[z[0]] += z[1] * dt
      const X99 = this.xpt[98], full = x => x > X99 - 1e-3 ? X99 : x; if (r.per) { for (const z of r.per) st.mxp[z[0]] = full(st.mxp[z[0]] + z[1] * dt) } else if (a.m >= 0) st.mxp[a.m] = full(st.mxp[a.m] + r.mxp * dt)
      if (r.pool) st.pool[a.skill] = Math.min(this.cap[a.skill] * Math.max(r.pcap, this.brim[a.skill]), st.pool[a.skill] + r.pool * dt)
      const shut = this.boxed !== null ? this.unopened(st, r) : null; st.gp += gpr * dt; if (skin !== null) this.use(st, skin[0], skin[1] * dt); for (let z = 0; z < r.n; z++) if (!buyq.includes(z)) { const i = r.it[z]; const q = (shut !== null && r.iq[z] > 0 && shut.has(i) ? Math.max(0, r.iq[z] - shut.get(i)) : r.iq[z]) * dt; let h = st.items[i] + q; if (h < 0 && h > -1e-6) h = 0; st.items[i] = h; if (earn || q < 0) this.mine(st, i, q < 0 ? Math.min(st.free[i], h) : st.free[i] + q) }      // what is for sale is used up last
      for (const z of r.marks) { const f = T.fam[z[0]], m = st.marks[z[0]], on = m > 1 || this.found[z[0]] > 0; if (st.xp[this.SUM] >= f.xp - 1e-6 && (m < 1 || on)) st.marks[z[0]] = Math.min(on ? 61 : 1, m + z[1] * dt) }   // a mark counts from the Summoning level on, the second one after the first tablet
      if (a.m >= 0 && this.famOf[a.m] >= 0 && st.marks[this.famOf[a.m]] === 1) st.marks[this.famOf[a.m]] = 1.001
      if (this.mg.length && u[0] !== 'fill') this.spendPool(st, a.skill, Math.max(r.pcap || 1, this.brim[a.skill]), r.per || (a.m >= 0 ? [[a.m, r.mxp]] : NONE_)); if (this.sync(st, combat ? -1 : a.skill)) ctx = null
      if (out) out.push([a, combat ? g.c : ci, combat ? r : gear, dt]); sec += dt; t += dt; n++
      if (t > limit) throw new Short(k, 'late'); if (n > 8000) { const e = new Short(k, 'no'); e.at = st; e.sec = sec; throw e }
    }
    if (far !== null) for (const [i, x] of far) { const h = st.items[i], g = this.gItem[i]; if (h > g - 2e-3 && h < x - 1e-6) { st.items[i] = Math.max(0, g - 2e-3); if (st.free[i] > st.items[i]) this.mine(st, i, st.items[i]) } }      // less than a whole find on the side of something else: the goal is not reached by that
    this.did = n; return t
  }
  note(i) { if (this.stamp[i] !== this.gene) { this.stamp[i] = this.gene; this.usl.push(i) } }      // the running block uses or wears it
  /* slots of the bank, bought until there are g.n. purse: what a new purchase has to leave, because the plan as it was has a use for it: a purchase is paid for by itself then, instead of by every purchase that comes after it */
  stow(st, g, k) {
    const n = g.n - st.bank; if (!(n > 0)) return; const gp = this.slotp[g.n] - this.slotp[st.bank], w = this.purse ? this.purse.get(g) : undefined; if (w !== undefined) { const f = this.funds(st) - gp - w; if (f < -1) throw new Short(k, 'gp', 0, -f); this.purse.delete(g) } if (!this.sellTo(st, gp)) throw new Short(k, 'gp', 0, gp - this.funds(st)); st.gp -= gp; st.bank = g.n; st.log.push(['slot', n]); this.did = 1
  }
  /* slots that every block needs: for the kinds of items that are there at its start or end and that it or a later block uses. What no block uses any more is left behind when the bank is full, but
     single pieces of equipment that were worn once stay for good, plain ones until there is a better one (outdone), and what was there at the start stays for good as well (not what no skill, recipe or fight has a use for: that can be sold when the place is needed).
     Nor does an amount need a place that is never drawn upon, because later blocks make all that is used after them */
  room(pl) {
    this.dawn_ = null; const g = pl.genes, U = pl.uses, N = g.length, last = this.usedAt_.fill(-1), out = new Float64Array(N), D = (this.twice_ ||= new Int32Array(this.nI)).fill(-1); for (let k = 0; k < N; k++) { const x = pl.snap[k][1].items, y = pl.snap[k + 1][1].items; for (const i of U[k]) { last[i] = k; if (this.place[i] >= 0 && y[i] < x[i] - 1e-9) D[i] = k } } for (const [i, q] of this.goal.items) { last[i] = N + 1; if (q > 1) D[i] = N + 1 }      // (D: the last block that uses up pieces of a sort of equipment)
    const e = pl.snap[N][1].items, more = this.loot < Infinity, old = this.start_.old || this.start_.items, A = this.lying.filter(i => {      // old: how much of the stock is from before the plan (a game that is planned again in the middle of it says so)
      if (i === this.tokenI) return false; const gear = this.place[i] >= 0 && !this.stack[i]
      const left = more && this.stays(i, e[i]); if (old[i] > 1e-9 && (this.enough[i] > 0 || this.keep[i] > 0) && !this.small(i, old[i]) || last[i] >= 0 && gear && !this.plainly(i) || left && (gear || this.prize[i])) last[i] = gear ? this.outdone(pl, i, last[i]) : N + 1; return left || last[i] >= 0
    }); pl.kinds = A
    const L = this.floor_ = this.drawn(pl, A, last), low = L.map(x => x), raw = this.raw_ = new Float64Array(N); const gain = new Float64Array(A.length); for (let k = N - 1; k >= 0; k--) { this.lower(pl, k, A, low); if (g[k].k === 'do') out[k] = Math.ceil((raw[k] = this.taken(pl, k, A, last, 0, low, gain)) - 1e-6); this.amassed(pl, k, A, gain) } return out
  }
  /* Loot that nothing in the plan uses (any more), h of it: does it keep its place in the bank? Rule of kko, 23.12. 23:58 CET: what has a use somewhere in the game is kept, but what can be collected again quickly, or more easily later on,
     may be sold when a place is needed. So it has a place from the moment on when it would take more than this.loot seconds to collect it again with the levels of later on (T.again, js/again.js), and the last piece of what has a bonus always.
     T.loot is the limit that is asked for: 0 = everything with a use stays, not set = loot is not counted (plans made before that) */
  stays(i, h) { const n = this.enough[i]; if (!(h > 1e-9) || !(n > 0) || this.leaf[i] && this.farm === null) return false; if (this.prize[i]) return true; const s = this.T.again ? this.T.again[i] : -1; return !(s > 0) || Math.min(h, n) * s > this.loot }
  /* stock from before the plan stays for good, unless it can be collected again within T.stock seconds (not set: all of it stays). What kko named stays in any case (23.12. 15:06 CET) */
  firms() { return this.firm_ ||= new Set(['melvorF:Stardust', 'melvorF:Golden_Stardust', 'melvorD:Raw_Poison_Fish'].map(n => this.T.items.indexOf(n))) }      // always stay, whatever they take to collect
  small(i, h) { const T = this.T, s = T.stock > 0 && !this.prize[i] && T.again ? T.again[i] : -1; if (!(s > 0)) return false; return !this.firms().has(i) && Math.min(h, this.enough[i] > 0 ? this.enough[i] : h) * s <= T.stock }
  /* The limit for the plan pl (played as if there were slots enough, this.lease). In a short plan one more slot soon costs hours of work, far more than it takes to get most things again later. For some limits from T.loot on: the time for
     the money of all slots that are bought then, and the time to collect once more everything that went; the best one counts, and what is asked for (T.loot) if that is hardly worse. kept: prices by time, see repair.
     A limit that has been raised already (by an adopt before, or by the plan that a running game goes on with) stays */
  patience(pl, kept) {
    if (this.goal.loot !== undefined) return this.goal.loot; const base = this.T.loot ?? Infinity; if (!(base > 0 && base < Infinity)) return base; if (this.loot > base && this.loot < Infinity) return this.loot; const N = pl.genes.length, p = this.slotp, lease = this.lease, was = this.priced(), rates = []
    for (let k = 0, top = 0; k <= N; k++) { const [t, st] = pl.snap[k]; if (k && t < Math.max(3600, 1.6 * rates[rates.length - 1][0])) continue; let l = kept.find(z => Math.abs(t - z[0]) <= 0.25 * Math.max(t, z[0]) || Math.max(t, z[0]) < 3600); if (l) this.priced(l[1]); else { this.estimate(st); kept.push(l = [t, this.priced()]) } for (const z of this.src(st, 'gp')) if (z[1] > 0 && 1 / z[1] > top && z[2].every(q => this.has(st, q))) top = 1 / z[1]; rates.push([t, top]) } this.priced(was)
    const all = [], own = this.loot; try {
      this.lease = 0; for (const f of [1, 1.5, 2, 3, 4, 6, 8, 12, 16, 24]) {
        this.loot = base * f; const R = this.room(pl); let b = pl.snap[0][1].bank, x = 0, n = 0; for (let k = 0; k < N; k++) { const [t, st] = pl.snap[k], ask = R[k] - this.slots(st) + st.bank; if (!(R[k] > 0) || ask <= b) continue; while (n + 1 < rates.length && rates[n + 1][0] <= t) n++; const m = Math.min(p.length - 1, ask + this.cushion); x += (p[m] - p[b]) / rates[n][1]; b = m }
        all.push([base * f, x + this.regain(pl), b]) }
    } finally { this.lease = lease; this.loot = own } const m = Math.min(...all.map(z => z[1])); this.worths = all; return all.find(z => z[1] <= 1.03 * m)[0]
  }
  /* seconds to collect once more what the plan pl sells as loot under the limit that is set (this.loot), of each kind up to what can ever be of use */
  regain(pl) { const S = this.start_, old = S.old || S.items, e = pl.snap[pl.genes.length][1].items, A = this.T.again || []; let x = 0; for (const i of this.lying) if (!(old[i] > 1e-9) && this.enough[i] > 0 && (!this.leaf[i] || this.farm !== null) && A[i] > 0 && e[i] > 1e-9 && !this.stays(i, e[i])) x += Math.min(e[i], this.enough[i]) * A[i]; return x }
  /* What else comes in and has a use somewhere in the game is kept, too, in the first `near` seconds of a running game: in a full bank nothing new has a place, and early slots are cheap. That is counted once in a plan that has slots
     enough, [[time, kinds that nothing in the plan uses, slots bought up to which a purchase (one and the cushion) costs at most `patience` seconds of the best way to money for each slot], ..]: counted anew in every plan it would never come to rest */
  lodgers(pl, patience, near) {
    const g = pl.genes, R = this.room(pl), p = this.slotp, c = this.cushion, out = []; let rate = this.wage(), n = 0, m = 0; for (let k = 0; k < g.length; k++) {
      const [t, a] = pl.snap[k], [t2, b] = pl.snap[k + 1], s = t2 - t; if (t > near) break; if (g[k].k !== 'do') continue; while (m + 1 + c < p.length && p[m + 1 + c] - p[m] <= patience * rate * (1 + c)) m++
      if (g[k].u[0] !== 'gp') n = Math.max(n, Math.ceil(this.filled(b) - 1e-6) - R[k]); out.push([t, n, m]); if (s > 60) { const r = (g[k].u[0] === 'gp' ? this.funds(b) - this.funds(a) : b.gp - a.gp) / s; if (r > rate) rate = r }
    } return out
  }
  /* slots to be bought when `ask` of them are needed at time t for what the plan uses and there are `from`: one more than that where the by-products (guests) have no place any more, as long as a purchase is cheap */
  crowd(ask, from, t, x) {
    const G = this.guests; if (ask > from || !G || !G.length || t > G[G.length - 1][0] || x.u[0] === 'gp') return ask; let a = 0, b = G.length - 1; while (a < b) { const m = a + b + 1 >> 1; if (G[m][0] <= t) a = m; else b = m - 1 }
    return from < G[a][2] && ask + G[a][1] > from ? from + 1 : ask
  }
  /* What loot costs in a played plan: the kinds of things that take a place in the bank for good, with the blocks that bring them, and how many slots every block asks for. rate: money per second for a purchase there, see below */
  /* the same with the purchases of the plan as the places where one ends and the next begins */
  bills(D, less = null, from = 0, b = D.bank) { return this.buyings(D, less, from, b, D.own) }
  /* slots bought that every block of p asks for (0: it does not ask) */
  placed(p) { const R = this.room(p), S = p.snap, need = new Float64Array(p.genes.length); for (let k = 0; k < need.length; k++) { const st = S[k][1]; if (R[k] > 0) need[k] = R[k] - this.slots(st) + st.bank } return need }
  dues(p) {
    if (p.dues) return p.dues; const G = p.genes, N = G.length, D = p.dues = { kinds: [], need: null, rate: null, bank: 0, all: 0 }; if (this.loot === Infinity || !(p.snap.length > N) || !G.some(x => x.k === 'slots')) return D
    const R = this.room(p), last = this.usedAt_, S = p.snap, e = S[N][1].items, old = this.start_.old || this.start_.items, need = D.need = new Float64Array(N), rate = D.rate = new Float64Array(N), own = new Float64Array(N); D.bank = S[0][1].bank; D.time = Float64Array.from(S, x => x[0]); D.own = G.flatMap((x, k) => x.k === 'slots' && !x.q && S[k + 1][1].bank > S[k][1].bank ? [k] : [])
    for (let k = 0; k < N; k++) { const st = S[k][1]; if (R[k] > 0) need[k] = R[k] - this.slots(st) + st.bank; if (G[k].k === 'do' && G[k].u[0] === 'gp') { const t = S[k + 1][0] - S[k][0]; if (t > 60) own[k] = (this.funds(S[k + 1][1]) - this.funds(st)) / t } }
    const next = new Float64Array(N + 1); for (let k = N - 1; k >= 0; k--) next[k] = own[k] > 0 ? own[k] : next[k + 1]; for (let k = 0, now = 0, was = 100; k < N; k++) { if (G[k].k === 'slots') now = k && own[k - 1] > 0 ? own[k - 1] : next[k]; rate[k] = now || next[k] || was; if (own[k] > 0) was = own[k] }      // what is not spent on slots makes the block for money right before the purchase shorter, or else the next one
    for (const i of p.kinds) { if (!(e[i] > 1e-9) || old[i] > 1e-9 || !(last[i] > N || this.stays(i, e[i]))) continue; const by = []; let a = -1, x = S[0][1].items[i]; for (let k = 0; k < N; k++) { const y = S[k + 1][1].items[i]; if (y > x + 1e-9) { by.push(G[k]); if (a < 0) a = k } x = y } if (a >= 0) D.kinds.push([i, by, a]) }
    D.set = new Set(G); D.all = this.bought(D, null); return D
  }
  /* seconds of work that the purchases of slots take when less[k] slots fewer are asked for in block k: every one with the cushion, the last one only as many as are used in the end (fuse) */
  bought(D, less) { let t = 0; for (const x of this.buyings(D, less)) t += x[3]; return t }
  /* these purchases: [[block, slots before, slots after, seconds], ..]. from, b: only those from this block on, with so many slots bought before. own: a purchase is as large as the plan needs until the next one that it has, so that a few slots less do not make many small purchases */
  buyings(D, less, from = 0, b = D.bank, own = null) {
    const p = this.slotp, n = D.need, r = D.rate, m = p.length - 1, L = []; let top = 0, end = 0; for (let k = from; k < n.length; k++) { if (!(n[k] > 0)) continue; const a = less ? Math.ceil(n[k] - less[k] - 1e-6) : n[k]; if (a > top) top = a; if (a > b) { let c = Math.min(m, a + this.cushion); if (own) { while (end < own.length && !(own[end] > k && D.time[own[end]] > D.time[k] + 7200)) end++; const e = end < own.length ? own[end] : n.length; for (let j = k; j < e; j++) if (n[j] > 0) c = Math.max(c, Math.min(m, less ? Math.ceil(n[j] - less[j] - 1e-6) : n[j])) } L.push([k, b, c, 0]); b = c } }
    const pay = L => { for (const x of L) x[3] = (p[x[2]] - p[x[1]]) / r[x[0]]; return L }; if (!(L.length > 1 && b > top)) return pay(L); const one = L.slice(0, -1).map(x => x.slice()); one[one.length - 1][2] = top; if (!own) return pay(one); const sum = L => pay(L).reduce((t, x) => t + x[3], 0); return sum(L) < sum(one) ? L : one
  }
  /* seconds of work in those slots of the last purchase that stay empty, see fuse. A purchase for what lies around (q, see roomy) is no such thing: room does not count what it is for */
  loose(pl) {
    const g = pl.genes, N = g.length, b = pl.snap[N][1].bank, p = this.slotp; let j = N - 1, n = 0; for (; j >= 0; j--) if (g[j].k === 'slots' && (++n > 1 || g[j].q && !this.guests)) break; if (n < 2) return 0; const R = this.room(pl); let top = pl.snap[j + 1][1].bank; for (let k = j + 1; k < N; k++) if (g[k].k === 'do' && R[k] > 0) { const s = pl.snap[k][1]; top = Math.max(top, R[k] - this.slots(s) + s.bank) } if (!(top < b)) return 0
    for (let k = N - 1; k >= 0; k--) if (g[k].k === 'do' && g[k].u[0] === 'gp') { const t = pl.snap[k + 1][0] - pl.snap[k][0], f = this.funds(pl.snap[k + 1][1]) - this.funds(pl.snap[k][1]); if (t > 60 && f > 0) return (p[b] - p[top]) * t / f } return (p[b] - p[top]) * Math.min(this.cg, 1)
  }
  /* seconds that the purchases of slots would take less in p without the kinds l = [[item, blocks, first block], ..] */
  spared(D, l) { const w = new Float64Array(D.need.length); for (const [, , a] of l) w[a]++; let c = 0; for (let k = 0; k < w.length; k++) w[k] = c += w[k]; return D.all - this.bought(D, w) }
  /* a changed plan (pl.from: what it was made of) may do without blocks that filled places in the bank: it is played with all the slots of the old plan first, so it may take that much longer until the purchases become smaller (slimmer) */
  slack(pl) {
    const D = this.dues(pl.from); if (!D.kinds.length) return 0; const on = new Set(pl.genes), fresh = new Set(); for (const x of pl.genes) if (x.k === 'do' && !D.set.has(x)) fresh.add(x.a); const l = D.kinds.filter(z => !z[1].some(x => on.has(x) || fresh.has(x.a))); return l.length ? this.spared(D, l) : 0
  }
  /* what a source brings along: [[item, pieces per second], ..], roughly */
  brings(a) {
    const M = this.brings_ ||= new Map(); let l = M.get(a.idx); if (l) return l; l = []; if (a.kind === 'combat' && a.tasks !== undefined) { const A = this.tierAct[a.tasks][a.style], o = this.assign(this.start_, a.tasks)[2], m = new Map(); for (const n of o) for (const [i, q] of this.drops(this.T.mon[A[n].mon])) m.set(i, (m.get(i) || 0) + q / o.length); for (const [i, q] of m) l.push([i, q / 30]) } else if (a.kind === 'combat') { if (a.mon !== undefined) for (const [i, q] of this.drops(this.T.mon[a.mon])) l.push([i, q / 30]); if (a.dung !== undefined) for (const [n] of this.T.dung[a.dung].mons) if (n !== a.mon) for (const [i, q] of this.drops(this.T.mon[n])) if (this.T.mon[n].bones && i === this.T.mon[n].bones[0]) l.push([i, q / 30]) }
    else if (a.kind !== 'course') { const st = this.start_, s2 = this.copy(st); for (const q of a.reqs) if (q[0] === 0 && s2.xp[q[1]] < q[2]) s2.xp[q[1]] = q[2]; const r = this.at(this.ctx(s2, a, 0, []), s2); for (let n = 0; n < r.n; n++) if (r.iq[n] > 0) l.push([r.it[n], r.iq[n]]) } const on = this.lies_ ||= new Set(this.lying); l = l.filter(z => on.has(z[0])); M.set(a.idx, l); return l
  }
  /* seconds of work for the places in the bank that a source takes with new kinds of things when it is used for t seconds */
  clutter(st, z, t) {
    if (this.loot === Infinity || !(t < 1e12) || z[0].idx === undefined) return 0; const p = this.slotp, b = st.bank, c = Math.min(3e4, Math.max(this.berth || 0, (p[Math.min(p.length - 1, b + 1)] - p[b]) * (this.cg_ ?? this.cg))); return c > 1 ? this.crowds(st, z[0], t) * c : 0
  }
  /* kinds of loot that ask for a place of their own from now on when the action a goes on for t seconds */
  crowds(st, a, t) { let n = 0; for (const [i, q] of this.brings(a)) { const x = st.items[i], h = x + q * t; if (!(h > 1e-3) || !this.stays(i, h) || x > 1e-9 && this.stays(i, x)) continue; n += h < 1 ? h : 1 } return n }
  /* seconds that one more slot costs at the end of the plan: at the best way to money that the plan itself uses */
  berths(pl) {
    let B = 0, r = 1 / Math.max(this.cg, 1e-9); for (const x of pl.genes) if (x.k === 'slots' && x.n > B) B = x.n; if (!B || this.loot === Infinity) return 0; const q = pl.from && pl.from.snap.length > pl.from.genes.length ? pl.from : pl, S = q.snap; for (let k = 0; k < q.genes.length && S[k + 1]; k++) { const x = q.genes[k], t = S[k + 1][0] - S[k][0]; if (t > 300 && x.k === 'do' && x.u[0] === 'gp') r = Math.max(r, (this.funds(S[k + 1][1]) - this.funds(S[k][1])) / t) }
    const p = this.slotp, b = Math.min(p.length - 2, B); return (p[b + 1] - p[b]) / r
  }
  /* GP per second of the best way to money at the start */
  wage() { if (this.paid_ !== this.start_) { this.paid_ = this.start_; let t = BIG; for (const z of this.src(this.start_, 'gp')) if (z[1] > 0 && z[1] < t && z[2].every(q => this.has(this.start_, q))) t = z[1]; this.wage_ = t < 1e12 ? 1 / t : 0 } return this.wage_ }
  /* what is left of each kind at the end; -1 where it is needed without being used up, or for good */
  drawn(pl, A, last) {
    const U = pl.uses, N = U.length, firm = new Uint8Array(this.nI), e = pl.snap[N][1].items; for (let k = 0; k < N; k++) { const [t, a] = pl.snap[k], [t2, b] = pl.snap[k + 1]; if (t2 > t || pl.genes[k].k !== 'do') for (const i of U[k]) if (!(b.items[i] < a.items[i] - 1e-12)) firm[i] = 1 }
    return Float64Array.from(A, i => last[i] > N && !(this.tail && this.tail[i] > 0) || firm[i] || this.place[i] >= 0 && !this.stack[i] ? -1 : this.tail && this.tail[i] > 0 ? Math.max(0, e[i] - this.tail[i]) : e[i])
  }
  lower(pl, k, A, low) {      // Infinity: it goes before anything uses it again (anew)
    const g = pl.genes[k], x = pl.snap[k][1].items, y = pl.snap[k + 1][1].items; if (g.k === 'anew') { const z = A.indexOf(g.i); if (z >= 0 && low[z] >= 0) low[z] = Infinity; return }
    for (let z = 0; z < A.length; z++) { const i = A[z]; if (y[i] < low[z] && (low[z] < Infinity || y[i] < x[i] - 1e-12)) low[z] = y[i] }
  }
  /* what block k brings of each kind */
  amassed(pl, k, A, gain) { const x = pl.snap[k][1].items, y = pl.snap[k + 1][1].items; for (let z = 0; z < A.length; z++) { const d = y[A[z]] - x[A[z]]; if (d > 0) gain[z] += d } }
  /* h pieces of loot i that nothing needs before there is more of it: how many of them keep their place. None when later blocks bring at least four times as much anyway, and what the plan sells later on can go now as well */
  lasting(i, h, low, gain, st) { if (this.steady(i) || low < 0) return h; if (gain >= 4 * h) return 0; const f = st.free[i], m = h - this.enough[i], s = f > m ? f : m; return Math.max(low < h ? low : h, h - (s > 0 ? s : 0)) }
  steady(i) { return this.prize[i] || this.leaf[i] || this.crop[i] || !(this.T.again && this.T.again[i] > 0) || this.firms().has(i) || this.hoards()[i] > 0 }
  /* The mod sells such loot only when it is told: [[item, block], ..], the block that brings the kind again. It may go at any time before that */
  replevin(pl) {
    const g = pl.genes, N = g.length, S = pl.snap, out = []; if (this.loot === Infinity || !(S.length > N)) return out; this.room(pl); const A = pl.kinds, last = this.usedAt_, low = Float64Array.from(this.floor_), gain = new Float64Array(A.length), next = new Int32Array(A.length).fill(-1), told = new Set()
    for (let k = N - 1; k >= 0; k--) {
      this.lower(pl, k, A, low); const x = S[k][1].items, y = S[k + 1][1].items
      for (let z = 0; z < A.length; z++) {
        const i = A[z], h = x[i] > y[i] ? x[i] : y[i], n = next[z]; if (n > k && h > 1e-9 && !told.has(i * 1e5 + n) && (last[i] < k || h <= low[z] + 1e-3) && !(this.place[i] >= 0 && !this.stack[i]) && gain[z] >= 4 * h && this.stays(i, h) && !this.steady(i)) { told.add(i * 1e5 + n); out.push([i, n]) }
        if (y[i] > x[i] + 1e-9) next[z] = k
      } this.amassed(pl, k, A, gain)
    } return out
  }
  /* a piece of equipment without a bonus that can be made or found again quickly: after its last use in the plan it may go when a place is needed */
  plainly(i) { return this.loot < Infinity && !this.prize[i] && !this.stays(i, 1) && !this.firms().has(i) }
  /* the last block for which a piece that is worn for the last time in block k is kept: until a better one is there that can be worn, else for good */
  outdone(pl, i, k) {
    const l = this.better().get(i), N = pl.genes.length, M = this.dawn_ ||= new Map(); let b = N + 1; if (l) for (const [j, reqs] of l) {      // (dawn_: when each better piece can be worn first. It may be used up later on and come again)
      let lo = M.get(j); if (lo === undefined) { const ok = z => { const s = pl.snap[z][1]; return s.items[j] >= 1 - 1e-9 && reqs.every(([s_, q]) => s_ >= 0 && s.xp[s_] >= this.X(q) - 1e-6) }; lo = N + 1; if (ok(N)) { lo = 0; while (!ok(lo)) lo++ } M.set(j, lo) }
      if (lo < b) b = lo
    } return b > N ? N + 1 : Math.max(k, b - 1)
  }
  /* plain weapons and armour that another piece beats in everything: item -> [[better one, what it asks for], ..]. Never a piece with a bonus (kko 21.12.: the last one of these is not sold), nor what a skill, a set or an
     area has a use for or what an upgrade to something that is not beaten itself asks for */
  better() {
    const T = this.T; if (T.reg.better) return T.reg.better; const M = T.reg.better = new Map(), own = new Set(T.gloves ? T.gloves.map(z => z[0]) : []), item = r => { if (r[0] === 2) own.add(r[1]) }, LOW = /Interval|Cost|cost|dragonBreath|^E\./
    for (const a of T.acts) { for (const g of a.gear || []) own.add(g[0]); (a.reqs || []).forEach(item); for (const c of a.combos || []) (c.reqs || []).forEach(item) } for (const z of T.csets) for (const i of z[0]) own.add(i); for (const z of T.auto) if (z.k === 'item') own.add(z.i)
    const odd = e => e.cond || e.hit || e.spec || e.prov || e.runes || e.only || e.slot === 'Quiver' || e.slot === 'Key' || e.slot.startsWith('Summon') || e.slot.startsWith('Consum'), num = v => typeof v === 'number'
    const beats = (a, b) => {
      if (a === b || a.slot !== b.slot || (a.atype || 'melee') !== (b.atype || 'melee') || a.two && !b.two || (a.needs || '') !== (b.needs || '') || !a.thrown !== !b.thrown || (a.ammo || '') !== (b.ammo || '')) return false; let more = false
      for (const k of new Set([...Object.keys(a.stats), ...Object.keys(b.stats)])) { const x = a.stats[k] || 0, y = b.stats[k] || 0, d = k === 'attackSpeed' ? y - x : x - y; if (d < 0) return false; if (d > 0) more = true }
      const A = new Map(a.mods), B = new Map(b.mods); for (const k of new Set([...A.keys(), ...B.keys()])) { const x = A.get(k) ?? 0, y = B.get(k) ?? 0; if (!num(x) || !num(y)) return false; const d = LOW.test(k) ? y - x : x - y; if (d < 0) return false; if (d > 0) more = true }
      return more || a.i < b.i      // equal ones: only one of them is kept
    }
    for (const b of T.eq) if (!b.mods.length && !own.has(b.i) && !odd(b)) { const l = T.eq.filter(a => beats(a, b)).map(a => [a.i, a.reqs]); if (l.length) M.set(b.i, l) }
    for (let more = true; more;) { more = false; for (const [i, , , , cost] of T.shop) if (!M.has(i)) for (const [j] of cost) if (M.delete(j)) more = true } return M
  }
  /* slots that the kinds in the bank take in block k. What a block for money brings is counted at once if a later block uses it; in a running game (under) not right before a purchase of slots: a full bank has room for nothing there, and it can be sold until that block is over */
  taken(pl, k, A, last, more = 0, low = null, gain = null) {
    if (!low) { low = this.floor_.map(x => x); gain = new Float64Array(A.length); for (let j = pl.genes.length - 1; j >= k; j--) { this.lower(pl, j, A, low); if (j > k) this.amassed(pl, j, A, gain) } }
    const a = pl.snap[k][1], x = a.items, y = pl.genes[k].k === 'do' && pl.genes[k].u[0] === 'gp' && this.under && pl.genes[k + 1]?.k === 'slots' ? x : pl.snap[k + 1][1].items, W = this.worn_.fill(0), sets = 1 + more + this.more.reduce((t, g) => t + a.own[g], 0), D = this.twice_; let n = 0
    for (let z = 0; z < A.length; z++) {
      const i = A[z], h = x[i] > y[i] ? x[i] : y[i], s = this.place[i]; if (!(h > 1e-9) || (last[i] < k || h <= low[z] + 1e-3) && (this.loot === Infinity || s >= 0 && !this.stack[i] || !this.stays(i, this.lasting(i, h, low[z], gain[z], a)))) continue; const q = h < 1 ? h : 1; n += q; if (s >= 0 && (h <= 1 + 1e-6 || this.stack[i] || D[i] < k && !(y[i] > x[i] + 3))) { const d = Math.min(q, this.holds[s] * (s === this.meals ? 1 : sets) - W[s]); if (d > 0) { W[s] += d; n -= d } }      // (more than one piece: the others go when a slot is missing)
    } return n
  }
  /* kinds that keep their place at every moment of a played plan once what may go is gone: what a later block uses, what is asked for, what stays by the rules. The last number is that at the end. The mod sells the rest as long as fewer places than
     the cushion are free, what is quickest to collect again first */
  keeping(pl) {
    const N = pl.genes.length, out = new Float64Array(N + 1); if (this.loot === Infinity || !(pl.snap.length > N)) return out; this.room(pl); const A = pl.kinds, last = this.usedAt_, low = Float64Array.from(this.floor_), H = this.hoards(), more = [], gain = new Float64Array(A.length); { const on = new Uint8Array(this.nI); for (const i of A) on[i] = 1; for (const i of this.lying) if (H[i] && !on[i]) more.push(i) }
    for (let k = N; k >= 0; k--) {
      if (k < N) { this.lower(pl, k, A, low); this.amassed(pl, k, A, gain) } const a = pl.snap[k][1], x = a.items, W = this.worn_.fill(0), sets = 1 + this.more.reduce((t, g) => t + a.own[g], 0), D = this.twice_; let n = 0
      for (let z = 0; z < A.length; z++) {
        const i = A[z], h = x[i], s = this.place[i]; if (!(h > 1e-9) || !H[i] && (last[i] < k || h <= low[z] + 1e-3) && (s >= 0 && !this.stack[i] || !this.stays(i, this.lasting(i, h, low[z], gain[z], a)))) continue; const q = h < 1 ? h : 1; n += q
        if (s >= 0 && (h <= 1 + 1e-6 || this.stack[i] || D[i] < k)) { const d = Math.min(q, this.holds[s] * (s === this.meals ? 1 : sets) - W[s]); if (d > 0) { W[s] += d; n -= d } }
      } for (const i of more) if (x[i] > 1e-9) n += Math.min(1, x[i]); out[k] = n
    } return out
  }
  /* what the mod keeps although no step needs it: the harvest of the fields, and of the plain weapons and armour the player has two of each sort (place, kind of attack): the best that can be worn now and the best of all */
  hoards() {
    const s0 = this.start_, T = this.T, by = new Map(); if (this.hoard_ && this.hoard_[0] === s0) return this.hoard_[1]; const H = Uint8Array.from(T.items, id => /_Herb$|:(Potatoes|Onions|Cabbage|Tomatoes|Sweetcorn|Strawberries|Watermelon|Snape_Grass|Carrot|Cherry|Apple)$/.test(id) ? 1 : 0)
    for (const e of T.eq) { if (!(s0.items[e.i] >= 1) || this.prize[e.i] || this.stack[e.i]) continue; const k = e.slot + '|' + (e.atype || ''), r = e.reqs.reduce((m, [s, q]) => s >= 0 && q > m ? q : m, 0), now = e.reqs.every(([s, q]) => !(s >= 0) || s0.xp[s] >= this.X(q) - 1e-6), z = by.get(k) || { all: null, now: null }; if (!z.all || r > z.all[0]) z.all = [r, e.i]; if (now && (!z.now || r > z.now[0])) z.now = [r, e.i]; by.set(k, z) }
    for (const z of by.values()) for (const w of [z.all, z.now]) if (w) H[w[1]] = 1; this.hoard_ = [s0, H]; return H
  }
  /* slots that a running game wants to have bought before a block that lasts from t to e (this.slotsBy: [[time, slots, 1: hardly any later], ..], see roomy and upfront in search.js) */
  slotsAt(t, e) { let n = 0; for (const [a, m, firm] of this.slotsBy) if (m > n && (t >= a - 1 || e > a + (firm ? Math.max(300, 0.05 * a) : Math.max(1800, 0.25 * a)))) n = m; return n }
  /* the plan buys them, but too late */
  tardySlots(pl) { return this.slotsBy.some(([a, m, firm]) => { const k = pl.snap.findIndex(z => z[1].bank >= m); return k >= 0 && pl.snap[k][0] > a + (firm ? Math.max(300, 0.05 * a) : Math.max(3600, 0.5 * a)) }) }
  /* blocks before which slots are missing: [[block, slots bought until then, or a set of equipment], ..] or null. Every purchase takes this.cushion slots more than the block needs that would not fit without it;
     the next one comes when these are taken as well: two purchases for the same block are one ([block of the first one, 0, -2]: it goes, the second one buys all) */
  fits(pl) {
    if (this.given_) return null      // the purchases of the plan are taken as they are (suit)
    const R = this.room(pl), r = this.raw_, ok = new Set(), asked = l => { const z = l && l.filter(q => q[2] !== -2); return z && z.length ? z : null }, z = asked(this.placing(pl, R, ok)); return z && this.give > 0 && !asked(this.placing(pl, R.map((x, k) => x > 0 ? Math.max(1, Math.ceil(r[k] - 1e-6 - this.give)) : 0), ok)) ? null : z      // (a purchase that nobody has asked for yet when the next one comes may stay: together they cost the same. To take it out moved the money, and with it the whole rest of the plan)
  }
  /* The count of the kinds is an expected value: what has not been found yet counts as a part of a slot. When it went over a whole number by a hair, one slot more was bought, which takes an hour late in the game, and after any small change somewhere before the whole
     plan came out that much longer or shorter: no gain of some minutes could be told from it. So a purchase is made for what is needed in full, but one that is there already is enough as long as less than this.give of a slot is missing */
  placing(pl, R, ok) {      // ok: purchases that are big enough. What is enough by the full count is enough by the lenient one, too, where another block may be the first to ask
    const g = pl.genes, N = g.length, out = [], p = this.slotp, S = this.slotsBy ? g.reduce((m, x) => x.k === 'slots' && x.n > m ? x.n : m, 1) : 0; let got = 0, j = -1, b0 = 0, prev = -1      // prev: the purchase before, whoever has asked for it. S: slots that the plan buys anyhow; early ones (slotsAt) are put in only where none are
    const spent = k => { if (g[k].k !== 'do' || g[k].u[0] !== 'gp') return false; for (let h = j + 1; h < k; h++) if (g[h].k === 'do') return false; const s = pl.snap[j + 1][1]; return this.funds(s) < p[s.bank + 1] - p[s.bank] }      // all the money there was went into the purchase, and the block goes on earning some: the rest of the cushion comes with the next one (else that block would ask for more slots, those for a block for money before them, and that one for the same slots again, without end)
    for (let k = 0; k < N; k++) {
      const [t, st] = pl.snap[k], b = Math.max(st.bank, got); if (g[k].k === 'slots') { if (pl.snap[k + 1][1].bank > b) { prev = k; if (j < 0) b0 = b; else out.push([j, 0, -2]); j = g[k].q && !this.guests ? -1 : k } continue }      // j: bought, but no block has asked for them yet (q: for what else lies around, in a plan that is played without that count: it stays)
      if (S && g[k].k === 'do') { const m = this.slotsAt(t, pl.snap[k + 1][0]); if (m > b && m > S) { const c = p[m] - p[b]; let i = k; if (this.funds(st) >= c) while (i > 0 && g[i - 1].k !== 'do' && g[i - 1].k !== 'slots' && this.funds(pl.snap[i - 1][1]) >= c) i--; out.push([i, m, -1, true]); got = m; j = -1; continue } }
      if (!(R[k] > 0)) continue; const from = j < 0 ? b : b0, bare = R[k] - this.slots(st) + st.bank, ask = this.crowd(bare, from, t, g[k]); if (ask <= from) continue; const c = this.pillow(pl, k, ask); let n = ask + c, fine = false; if (j >= 0 && (ok.has(j) || b >= (c < this.cushion ? ask + 0.7 * c : n) || b >= ask && (this.sure && this.sure.has(g[j]) || spent(k)))) { ok.add(j); j = -1; continue }      // sure: purchases of the plan that is running already. The rest of it counts a kind or two less than the whole plan did (gear worn earlier, old stock that is nearly used up): then another block is the first to ask
      if ((j < 0 || this.close && this.lean_ && this.lean_.has(g[j])) && this.cushion > 0) {      // (or a purchase of only a few) only a few more until the next purchase or the end: the one before takes them, a new one would come with a cushion of its own that nobody uses. Or this one takes the few that are missing behind it
        let top = ask, i = k + 1; for (; i < N && g[i].k !== 'slots'; i++) if (R[i] > 0) { const [t2, s2] = pl.snap[i]; top = Math.max(top, this.crowd(R[i] - this.slots(s2) + s2.bank, from, t2, g[i])) }
        if (this.close && this.scant_ && top - from <= 6) { n = top; fine = true } else if (top - from <= 4 || i >= N && top < n && this.wider(pl, out.length && out[out.length - 1][2] === -1 && out[out.length - 1][1] === from ? out[out.length - 1][0] : prev, k, p[top] - p[from], p[n] - p[from])) { const z = out.length ? out[out.length - 1] : null; if (z && z[2] === -1 && z[1] === from) { z[1] = got = top; continue } if (prev >= (this.floor || 0) && !(z && z[0] > prev)) { out.push([prev + 1, top, -1]); got = top; continue } if (this.close && prev < (this.floor || 0) && top - from <= 4) { n = top + this.pillow(pl, k, top, 0.002); fine = true } } if (top > n && top - n <= 4) n = top
      }
      let set = -1; for (const q of this.more) { const x = this.T.boosts[q]; if (st.own[q] || !(x.gp > 0) || this.stuck_ && this.stuck_.get('set' + q) > 2 || p[n] - p[n - 1] < x.gp / 20 || !x.reqs.every(z => this.has(st, z)) || out.some(z => z[2] === q)) continue; const less = Math.floor(R[k] - this.taken(pl, k, pl.kinds, this.usedAt_, 1)); if (p[n] - p[from + Math.max(0, n - from - less)] > x.gp) { set = q; break } }      // (only the slots that are asked for now count: one that is missing late in a plan was a reason to buy a set for 10M GP, where eleven slots cost 7.7M)
      if (set >= 0) { out.push([k, 0, set]); return out } let at = j < 0 ? k : j + 1; if (j < 0) while (at > 0 && g[at - 1].k === 'item') at--; out.push([at, n, -1, ask > bare, undefined, fine]); got = n; j = -1      // (before what is bought right before the block: with a pack opened the bank is full, and there would be no place for a block that earns the money)      // (a set changes everything behind it)
    } const G = this.guests; if (!out.length && G && G.length) for (let k = 0; k < N && pl.snap[k][0] <= G[G.length - 1][0]; k++) if (g[k].k === 'slots' && !g[k].q) g[k] = { ...g[k], q: 1 }      // (a plan that fits: the early purchases stay as they are when it is played without that count)
    return out.length ? out : null
  }
  /* How many slots more than the m that block k needs a purchase takes: ten (this.cushion), but near the end of a plan no more than what costs a tenth of the time that is left. One slot was missing 33 hours before the end, and eleven were bought for nine hours */
  /* GP per second of the block for money that is nearest to block k (none: of the best way from the start) */
  earning(pl, k) {
    const g = pl.genes, S = pl.snap; for (let d = 0; d < g.length; d++) for (const i of [k - d, k + d]) if (i >= 0 && i < g.length && S[i + 1] && g[i].k === 'do' && g[i].u[0] === 'gp') { const t = S[i + 1][0] - S[i][0], f = this.funds(S[i + 1][1]) - this.funds(S[i][1]); if (t > 60 && f > 0) return f / t }
    return this.wage()
  }
  /* are the slots of this list ([[block, slots, ..], ..], see fits) only the few that a plan made over lacks, and cheap? scant_: the rest of a running plan buys them at any price once room was made twice. Before, old things were sold and
     collected again 13 times, and then ten slots too many were bought all the same: 17 hours for two kinds of things */
  petty(pl, l) { const S = pl.snap, p = this.slotp, end = S[S.length - 1][0]; if (this.scant_ && !(this.cleared_ >= 2)) return false; return this.close && l.length > 0 && l.every(e => e[5] && this.scant_ || e[5] && p[e[1]] - p[S[e[0]][1].bank] <= 0.005 * (end - S[e[0]][0]) * this.earning(pl, e[0])) }
  pillow(pl, k, m, part = 0.1) {
    const c = this.cushion, S = pl.snap, p = this.slotp, left = S[S.length - 1][0] - S[k][0]; if (!(c > 0) || part === 0.1 && !(left < 360000) || !(m + c < p.length)) return c; const w = this.earning(pl, k); let n = c; if (w > 0) while (n > 0 && p[m + n] - p[m] > part * left * w) n--; return n
  }
  /* The last purchase of a plan: does it take less time to earn `one` more for the purchase in block j than `two` for another one in block k (with a cushion that nothing uses any more)? By the blocks for money next to them */
  wider(pl, j, k, one, two) {
    if (j < 0) return false; const g = pl.genes, S = pl.snap, rate = h => { for (let d = 0; d < g.length; d++) for (const i of [h - d, h + d]) if (i >= 0 && i < g.length && g[i].k === 'do' && g[i].u[0] === 'gp') { const t = S[i + 1][0] - S[i][0], f = this.funds(S[i + 1][1]) - this.funds(S[i][1]); if (t > 60 && f > 0) return f / t } return 0 }
    const a = rate(j), b = rate(k); return a > 0 && b > 0 && one / a < 0.9 * two / b
  }
  /* slots that the block k for money can have now of the n it asks for: what the money is enough for (0: all of them, or not even those it needs itself) */
  sofar(pl, k, n) {
    const x = pl.genes[k], s = pl.snap[k] && pl.snap[k][1], p = this.slotp; if (!x || x.k !== 'do' || x.u[0] !== 'gp' || !s) return 0; const f = this.funds(s), b = s.bank; if (f >= p[n] - p[b]) return 0; let m = b; while (m < n && p[m + 1] - p[b] <= f) m++; return m > b && m >= n - this.cushion ? m : 0
  }
  /* kinds of things that a way y to `need` GP would put into the bank anew, each as far as it is to be expected (last, from: only those that may not be sold at once, or that a block from `from` on uses, whose last use is in `last`) */
  novel(st, y, need, last = null, from = 0) {
    const a = y[0], c = y[3] || 0, r = a.kind === 'combat' ? this.fight(st, a, undefined, undefined, undefined, null, c) : this.rec(st, a, c, this.gearFor(st, a, c, ['gp', 0, need])); if (!r || typeof r === 'string') return Infinity; const t = y[1] * need; let n = 0; for (let z = 0; z < r.n; z++) { const i = r.it[z], q = r.iq[z] * t; if (q > 0 && st.items[i] < 1 && this.room_.has(i) && (!last || last[i] >= from || this.stays(i, q))) n += Math.min(1 - st.items[i], q) } return n
  }
  /* free: places in the bank that no block of the plan B from block j on needs, for every j; last: the last block that uses a kind */
  spaces(B) {
    if (B.spaces_) return B.spaces_; const N = B.genes.length, F = new Float64Array(N + 1).fill(Infinity), was = [this.raw_, this.floor_, this.usedAt_, this.twice_, this.dawn_]; this.usedAt_ = was[2].slice(); this.twice_ = null; let raw, last; try { this.room(B); raw = this.raw_; last = this.usedAt_ } finally { [this.raw_, this.floor_, this.usedAt_, this.twice_, this.dawn_] = was }
    for (let j = N - 1; j >= 0; j--) F[j] = Math.min(F[j + 1], B.genes[j].k === 'do' ? this.slots(B.snap[j][1]) - raw[j] : Infinity); return B.spaces_ = { free: F, last }
  }
  /* Ways l to `need` GP for block k of a plan that is made over, each with the price of the slots that what it brings would ask for: places that nothing behind the block needs are free, and what may be sold at once takes none. 0.4M GP from the
     Merchant brought six kinds of herbs into a full bank, and for slots for them another 41M GP were earned in 20 hours */
  stowed(pl, k, st, l, need) {
    const B = pl.from, N = B ? B.genes.length : 0; if (this.loot === Infinity || !(this.cushion > 0) || !B || !(B.snap.length > N) || !(need > 0) || l.length < 2) return l; this.room_ ||= new Set(this.lying)
    const at = B.at ||= new Map(B.genes.map((x, n) => [x, n])), g = pl.genes, p = this.slotp, own = g[k].k === 'slots', b = own ? g[k].n : st.bank; let j = k; while (j < g.length && !at.has(g[j])) j++; const jo = j < g.length ? at.get(g[j]) : N, R = this.spaces(B), free = own ? 0 : Math.max(0, R.free[jo] + st.bank - B.snap[jo][1].bank)
    let best = Infinity; return l.slice().sort((a, b) => a[1] - b[1]).map(y => { if (y[1] > 2 * best) return y; const n = Math.ceil(this.novel(st, y, need, R.last, jo) - free - this.give - 1e-6), c = n > 0 ? b + n < p.length ? y[1] * (1 + (p[b + n] - p[b]) / need) : 10 * y[1] : y[1]; if (c < best && y[2].every(q => this.has(st, q))) best = c; return c > y[1] ? [y[0], c, ...y.slice(2)] : y })
  }
  /* Places in the bank are missing, and small rests of food lie there, because a fight always eats what there is most of: fights before eat them up first. Returns the first block that is different, or -1: that is not enough */
  nibble(pl) {
    const g = pl.genes, N = g.length, S = pl.snap, F = this.T.food, H = this.foodHeal; if (this.loot === Infinity || !(S.length > N)) return -1; this.room(pl); const raw = this.raw_, ate = new Map(), late = this.dished_(pl), meal = j => {      // hitpoints that the food of block j brings
      let h = ate.get(j); if (h === undefined) { h = 0; const z = g[j]; if (this.eater(z) && !(z.f >= 0)) { const a = S[j][1].items, b = S[j + 1][1].items; for (const [i] of F) if (a[i] > b[i] + 1e-9 && !(z.up && z.up.includes(i))) h += (a[i] - b[i]) * H[i] } ate.set(j, h) } return h }
    for (let k = 0; k < N; k++) {
      let lack = g[k].k === 'do' ? raw[k] - this.give - this.slots(S[k][1]) : 0; if (!(lack > 1e-6)) continue; const x = S[k][1].items, put = new Map(), l = F.filter(([i]) => x[i] >= 0.5 && !this.gItem[i] && this.enough[i] > 0).map(([i]) => [x[i] * H[i], i]).sort((a, b) => a[0] - b[0])
      for (const [, i] of l) { if (!(lack > 1e-6)) break; for (let j = k - 1; j >= 0 && !(late.get(i) > j); j--) { const h = S[j][1].items[i] * H[i]; if (!(S[j + 1][1].items[i] > 0)) break; if (g[j].up && g[j].up.includes(i)) break; if (!(h >= 0.5 * H[i]) || h > meal(j)) continue; ate.set(j, meal(j) - h); if (put.has(j)) put.get(j).push(i); else put.set(j, [i]); lack -= Math.min(1, x[i]); break } }
      if (lack > 1e-6) return -1; let from = N; for (const [j, i] of put) { g[j] = { ...g[j], up: [...g[j].up || [], ...i] }; if (j < from) from = j } return from
    } return -1
  }
  /* a block that eats, and the last block that needs a kind of food for something else than eating it */
  eater(x) { return x.k === 'do' && x.a !== 'AGI' && /combat|thieving/.test(this.act(x.a).kind) }
  dished_(p) { const m = new Map(), H = this.foodHeal; p.genes.forEach((x, k) => { if (!this.eater(x)) for (const i of p.uses[k] || []) if (H[i] > 0) m.set(i, k) }); return m }
  /* A plan that was only changed a little lacks a place in the bank somewhere: what lies there and is only used much later, and takes a few minutes to make, is made once more right before that. Else a slot would be bought hours or
     weeks earlier for it, and everything behind comes out different. Returns the first block that is different, -1: there is nothing like that */
  makeroom(pl) {
    const g = pl.genes, N = g.length, S = pl.snap; if (this.loot === Infinity || !(S.length > N)) return -1; this.room(pl); const raw = this.raw_, A = pl.kinds, last = this.usedAt_, low = this.floor_.map(x => x), old = this.start_.old || this.start_.items, K = [], over = k => raw[k] - this.give - this.slots(S[k][1]); for (let k = N - 1; k >= 0; k--) {
      this.lower(pl, k, A, low); if (g[k].k !== 'do' || !(over(k) > 1e-6)) continue; const x = S[k][1].items, y = S[k + 1][1].items, l = []
      for (let z = 0; z < A.length; z++) { const i = A[z], h = Math.max(x[i], y[i]), need = h - low[z]; if (!(need > 1e-9) || this.place[i] >= 0 || last[i] > N || last[i] < k || old[i] > 1e-9 && !this.small(i, Math.max(h, old[i])) || (this.redone?.get(i) || 0) > 1 || this.stays(i, h)) continue; l.push([i, need, Math.min(1, h)]) } K.push([k, over(k), l])
    }
    const made = new Map(), know = new Map(), way = (i, k, need) => {      // [seconds, block that makes it or -1, block that leaves the least of it]
      let w = know.get(i); if (!w) { let m = k + 1; for (let j = k + 1; j <= N; j++) if (S[j][1].items[i] < S[m][1].items[i] - 1e-9) m = j; const u = m - 1; let p = u - 1; while (p > k && !(g[p].k === 'do' && g[p].u[0] === 'have' && g[p].u[1] === i && !g[p].h && S[p + 1][0] - S[p][0] > 1 && S[p + 1][1].items[i] > S[p][1].items[i] + 1e-6)) p--; let own = this.costof(pl, i), how = null; if (p > k) { const l = pl.cost_.by.get(i) || [], rate = n => (S[n + 1][0] - S[n][0]) / (S[n + 1][1].items[i] - S[n][1].items[i]); if (l.some(n => !(rate(p) < 2 * rate(n)))) p = k }
        if (p <= k) { const B = pl.from && pl.from.snap.length > pl.from.genes.length ? pl.from : pl; if (B !== pl && !(own < Infinity)) own = this.costof(B, i); this.costof(B, i); const l = B.cost_.by.get(i); if (l) { const at = S[u][1], R = this.src(at, 'item', i), can = x => { const z = R.find(z => z[0].key === x.a && (z[3] || 0) === (x.c || 0)); return !!z && z[2].every(q => this.has(at, q)) }; let t = Infinity; for (const n of l) { if (!can(B.genes[n])) continue; const r = (B.snap[n + 1][0] - B.snap[n][0]) / (B.snap[n + 1][1].items[i] - B.snap[n][1].items[i]); if (r < t && B.genes[n].a !== 'AGI' && !B.genes[n].h) { t = r; how = B.genes[n] } } }
          if (!how) { own = Infinity; const st = S[u][1]; for (const z of this.ready(st, this.src(st, 'item', i))) if (z[0].kind !== 'combat' && z[0].key !== 'AGI' && z[2].every(q => this.has(st, q)) && z[1] < own) { own = z[1]; how = this.do(z, ['have', i, 1]) } } }
        else if (!(own < Infinity)) own = (S[p + 1][0] - S[p][0]) / (S[p + 1][1].items[i] - S[p][1].items[i]); know.set(i, w = [own, p > k ? p : -1, u, how]) } return w
    }
    for (const [k, more, l] of K.reverse()) {
      let lack = more; for (const [i, need, q] of l) if (made.has(i)) { const [w, , u] = way(i, k, need); if (w * need < 900 && u > k) { lack -= q; made.set(i, Math.max(made.get(i), need)) } } if (!(lack > 1e-6)) continue; const c = []; for (const [i, need, q] of l) { if (made.has(i)) continue; const [w, , u] = way(i, k, need); if (w * need < 900 && u > k && S[u][0] - S[k][0] > 3600) c.push([w * need / q, i, need, q]) }
      if (!(c.reduce((t, z) => t + z[3], 0) > lack - 1e-6)) continue; c.sort((a, b) => a[0] - b[0]); for (const [, i, need, q] of c) { if (!(lack > 1e-6)) break; made.set(i, need); lack -= q }
    }
    let from = N; const ins = []; for (const [i, need] of made) {
      const [, p, u, how] = know.get(i), q = need * 1.02 + 0.01; if (p >= 0) { const n = S[p + 1][1].items[i] - S[p][1].items[i]; g[p] = { ...g[p], u: ['have', i, Math.max(g[p].u[2], S[p + 1][1].items[i]) + q] }; if (this.asks_ && n > 0) this.asks_.set(g[p], n + q); from = Math.min(from, p) } else if (how) { const b = { ...how, u: ['have', i, S[u][1].items[i] + q] }; if (this.asks_) this.asks_.set(b, q); ins.push([u, b]) } else continue; if (this.redone) this.redone.set(i, (this.redone.get(i) || 0) + 1)
    } for (const [u, b] of ins.sort((a, b) => b[0] - a[0])) { g.splice(u, 0, b); from = Math.min(from, u) } return from < N ? from : -1
  }
  /* purchases of slots that are larger than what is asked for until the next one become smaller, and those that nothing asks for go: what a change saves in the bank counts only then. Returns the first block that is
     different, -1 if none is */
  roomier(pl) {
    const g = pl.genes, N = g.length; if (!g.some(x => x.k === 'slots')) return []; const R = this.room(pl), p = this.slotp, out = []; let j = -1, b0 = 0, got = 0, need = 0, top = 0
    const close = () => { if (j >= 0) { const n = need ? Math.max(need, top) : 0; if (n < got) out.push([j, n, p[got] - p[Math.max(b0, n)]]) } }
    for (let k = 0; k < N; k++) {
      const s = pl.snap[k][1]; if (g[k].k === 'slots') { const b = pl.snap[k + 1][1].bank; if (b > s.bank) { close(); j = g[k].q && !this.guests ? -1 : k; b0 = s.bank; got = b; need = top = 0 } continue }
      if (j < 0 || !(R[k] > 0)) continue; const a = this.crowd(R[k] - this.slots(s) + s.bank, b0, pl.snap[k][0], g[k]); if (a > b0 && !need) need = a + this.pillow(pl, k, a); if (a > top) top = a; if (this.slotsBy) { const m = this.slotsAt(pl.snap[k][0], pl.snap[k + 1][0]); if (m > b0 && m <= got) { need = Math.max(need, m); top = Math.max(top, m) } }
    } close(); return out
  }
  /* is it worth while to try it? more: seconds that the purchases may take less anyway (repair) */
  slimly(pl, more) {
    const g = pl.genes, S = pl.snap, l = this.roomier(pl); this.slimid = ''; if (!l.length) return more > 60 || !!this.fresh_; let sum = 0, id = ''; const m = l[l.length - 1][0]; let r = 0, i = 0
    for (let k = 0; k < g.length; k++) { const x = g[k]; if (x.k === 'do' && x.u[0] === 'gp' && !(r > 0 && k > m)) { const t = S[k + 1][0] - S[k][0], f = this.funds(S[k + 1][1]) - this.funds(S[k][1]); if (t > 60 && f > 0) { r = t / f; for (; i < l.length && l[i][0] <= k; i++) sum += l[i][2] * r } } for (; r > 0 && i < l.length && l[i][0] <= k; i++) sum += l[i][2] * r }
    for (; i < l.length; i++) sum += l[i][2] * (r || Math.min(this.cg, 1)); for (const z of l) id += z[1] + ':' + z[2] + ' '; const R = pl.ref, all = Math.max(sum, more); this.slimid = id
    return !(R && pl.T - 1.2 * all - 60 > R.T) && !(all < 2e-5 * pl.T) && !((this.slimno.get(id) || 0) > 1)
  }
  slim(pl, part = 0, parts = 1) {
    const g = pl.genes, N = g.length, out = this.roomier(pl); const l = parts > 1 ? out.filter((_, i) => Math.floor(i * parts / out.length) === part) : out; if (!l.length) return -1; let first = N; this.slims_ = l.length
    for (const [k, n, d] of l.reverse()) { const y = g[k - 1]; first = k; if (n) g[k] = { ...g[k], n }; else g.splice(k, 1); if (y && y.k === 'do' && y.u[0] === 'gp' && y.u[2] - d > pl.snap[k - 1][1].gp + 1) { g[k - 1] = { ...y, u: ['gp', y.u[1], y.u[2] - d] }; first = k - 1 } } return first
  }
  /* takes out bank slots that are more than what is needed. Saves less than an hour as a rule, so plans that are clearly longer than the one to beat (this.beat) are left as they are. In a plan that has just been
     made over (this.fresh_) it can be hours: when all of it at once does not work out, then the earlier ones and the later ones, and the last purchase goes with the one before it */
  become(pl, q) { for (const k of ['at_', 'cost_', 'goods_', 'over_', 'worded']) pl[k] = undefined; return Object.assign(this.unlearn(pl), q) }      // plan pl becomes what q is; what was worked out for its old blocks goes
  slimmer(pl, free = this.fresh_, last = free) {
    const deep = free === 2, was = deep ? this.clone(pl) : null, count = q => q.snap[q.genes.length][1].bank, T0 = count(pl); this.slims = false; const cut = (a, b, fixes) => { const q = this.clone(pl), k = this.slim(q, a, b); if (k < 0 || !this.repair(q, deep ? pl.T + 1800 : pl.T, k, fixes + 3 * this.slims_) || !(q.T < pl.T - 0.01 || deep && count(q) < count(pl))) return false; this.become(pl, q); return true }
    try { if (last && !free) { const q = this.fuse(pl); if (q !== pl) this.become(pl, q) } for (let n = 0; n < 3; n++) if (!cut(0, 1, free ? 30 : 8)) { if (free) for (const a of [1, 0]) cut(a, 2, 30); break } if (free) { const q = this.fuse(pl, deep); if (q !== pl) this.become(pl, q) }
      if (free && this.tighten && this.loot < Infinity && count(pl) < T0) { const q = this.tighten(pl, deep ? 2 : 1); if (q.T < pl.T) this.become(pl, q) } } finally { this.slims = true } if (deep && pl.T > was.T) this.become(pl, was)      // (the money for them may have come from any block before)
  }
  /* The last purchase of slots leaves up to ten of them empty at the end. When the one before it takes all that is still to come, that is only as many as the plan has a use for: that purchase is then larger than what it was asked for and
     the cushion, and the last one goes. pl: a plan that fits; the shorter one is returned */
  fuse(pl, deep = false) {
    for (let n = 0; n < 4; n++) {
      const g = pl.genes, N = g.length, l = []; for (let k = 0; k < N; k++) if (g[k].k === 'slots' && pl.snap[k + 1][1].bank > pl.snap[k][1].bank) l.push(k); if (l.length < 2) return pl; const [i, j] = l.slice(-2); if (g[j].q && !this.guests) return pl; const a = pl.snap[i + 1][1].bank, b = pl.snap[j + 1][1].bank, R = this.room(pl), p = this.slotp
      let top = a; for (let k = i + 1; k < N; k++) if (g[k].k === 'do' && R[k] > 0) { const s = pl.snap[k][1]; top = Math.max(top, R[k] - this.slots(s) + s.bank) } if (!(top < b)) return pl
      const q = this.clone(pl), h = q.genes, less = (k, d) => { const y = h[k - 1]; if (y && y.k === 'do' && y.u[0] === 'gp' && y.u[2] + d > pl.snap[k - 1][1].gp + 1) h[k - 1] = { ...y, u: ['gp', y.u[1], y.u[2] + d] } }; less(j, p[a] - p[b]); less(i, p[top] - p[a]); h[i] = { ...h[i], n: top }; h.splice(j, 1)
      if (!this.repair(q, deep ? pl.T + 1800 : pl.T, Math.max(0, i - 1), 60) || !(deep || q.T < pl.T - 0.01)) return pl; pl = q
    } return pl
  }
  /* what a variant uses up: potion, tablets, consumable, gloves. Not what the action itself needs, too */
  supplies(a, c) { const z = a.combos[c]; return z.parts_ ||= [...z.tabs.map(q => q[0]), ...z.cons.map(q => q[0]), ...(z.pot ? [z.pot[0]] : []), ...z.use].filter(i => !a.inp.some(q => q[0] === i)) }
  /* an easy block uses its potion and tablets only as long as there are some, and never waits for them: this is the best of what is left of variant c without the things in gone */
  what(st, a, c, gone, u) {
    if (!c) return 0; const m = a.subs_ ||= new Map(); let l = m.get(c); if (!l) { const own = this.supplies(a, c), bf = a.combos[c].bf || 0; m.set(c, l = a.combos.map((z, n) => n).filter(n => n && (n === c || (a.combos[n].bf || 0) === bf && this.supplies(a, n).every(i => own.includes(i)))).sort((x, y) => this.supplies(a, y).length - this.supplies(a, x).length)) }
    const full = u[0] === 'goal' && !this.earns(u) ? this.rec(st, a, c, NOGEAR) : null, by = r => { const w = this.worth(a, r, u); if (!full) return w; const f = this.slowed(st, a, full, r, u); return f > 0 ? 1 / f + 1e-9 * w : 1e-9 * w }      // (a block that ends with the goal: what makes the goal wait least)
    let b = 0, v = -1; for (const n of l) { const z = a.combos[n]; if (!this.supplies(a, n).every(i => !gone.has(i) && st.items[i] > 1e-9) || !z.reqs.every(q => this.has(st, q))) continue; const r = this.rec(st, a, n, NOGEAR), w = r ? by(r) : 0; if (w > v * (1 + 1e-9)) { v = w; b = n } } return b
  }
  /* Mastery pool: only what lies above its 95 % step is ever spent, also at the very end of a goal and in skills whose pool never gets there (rule of the user, 23.12. 15:51 CET). The step is a share of the plain cap, without boni for the cap.
     It is paid in whole levels, as in the game (levelUpMasteryWithPoolXP): a level that costs more than what fits above the step cannot be paid at all. */
  above(st, s) { return st.pool[s] - 0.95 * this.cap[s] }
  toNext(st, m, x = this.xpt[98], y = st.mxp[m]) { return y >= x - 1e-6 ? 0 : Math.min(x, this.X(Math.min(99, this.level(y) + 1)) + 1e-6) - y }
  /* the pool of skill s pays q mastery XP for mastery m */
  bestow(st, s, m, q) { st.pool[s] -= q; const x = st.mxp[m] + q; st.mxp[m] = x > this.xpt[98] - 1e-3 ? this.xpt[98] : x; if (this.paid) this.paid[m] += q; if (this.paidS) this.paidS[s] += q }
  /* the next level of mastery m costs more than the pool can ever pay at once */
  steep(st, s, m, pcap = 1) { return this.toNext(st, m) > 0 && this.X(this.level(st.mxp[m]) + 1) - this.X(this.level(st.mxp[m])) > (Math.max(pcap, this.brim[s]) - 0.95) * this.cap[s] }
  /* what the masteries of the goal in skill s still need, less what the pool may give */
  owed(st, s) { return this.unmastered(st, s) - Math.max(0, this.above(st, s)) }
  /* what the pool of skill s can still pay for the goal while action a fills it: level by level, up to the first one that costs more than what fits above the step (top); what a trains itself counts in full */
  payable(st, s, a, top) {
    let R = 0; for (const z of this.masteries(s) || NONE_) {
      let y = st.mxp[z.m]; if (this.trains(a, z.m)) { R += Math.max(0, z.x - y); continue } if (st.xp[s] < z.need) continue
      for (let i = 0; i < 99 && y < z.x - 1e-6; i++) { const q = Math.min(z.x, this.X(Math.min(99, this.level(y) + 1)) + 1e-6) - y; if (q > top) break; y += q; R += q }
    } return R
  }
  /* any goal without masteries (blocks with p = 1): pays the running action level by level as long as a useful level is ahead of it. Returns what is still missing for the next one */
  lift(st, a) {
    const s = a.skill; let P = this.above(st, s); for (;;) {
      let m = -1, q = BIG; for (const b of a.two || [a]) { if (!this.mm[s][this.level(st.mxp[b.m])]) continue; const c = this.toNext(st, b.m); if (c < q) { q = c; m = b.m } } if (m < 0) return 0
      if (q > P) return Math.max(q - P, 0.001 * this.cap[s]); this.bestow(st, s, m, q); P -= q; this.lifted = true
    }
  }
  /* a block for the mastery of another action of the skill (u = ['mxp', m, x], not trained by the action itself): the surplus of the pool pays that one, level by level. Returns what is still missing for the next level, 0 = done */
  grant(st, s, m, x) { for (; ;) { const y = st.mxp[m], q = this.level(y) + 1 >= this.level(x) ? x - y : this.X(this.level(y) + 1) + 1e-6 - y, P = this.above(st, s); if (!(q > 1e-6)) return 0; if (q > P) return Math.max(q - P, 1); this.bestow(st, s, m, q); this.lifted = true } }
  trains(a, m) { return a.m === m || (a.two || a.turns || NONE_).some(b => b.m === m) }
  /* [seconds, action] for the mastery m up to x out of the pool, filled by the quickest action of the skill; null where a level costs more than the pool can ever pay, or the goal has masteries there itself (their order decides then) */
  filler(st, m, x, pl = null) {      // pl: the changed plan that lacks it
    const s = this.T.mskill[m]; let l = this.fill_ && this.fill_[s]; if (!l || s === this.AGI || !this.cap[s] || this.masteries(s)) return null; const n = this.level(x); if (this.X(n) - this.X(n - 1) > (Math.max(1, this.brim[s]) - 0.95) * this.cap[s]) return null
    const need = Math.max(0, -this.above(st, s)) + Math.max(0, x - st.mxp[m]), lv = this.mneed()[m], up = st.xp[s] < lv ? this.train_t(st, s, lv) : 0; if (pl && this.told_(pl)) l = this.justly(pl, st, l.filter(z => !this.trains(z[1], m)).map(z => [z[1], z[0], z[2], 0]), need, (a, r) => r.pool, ['pool', s, 0]).map(z => [z[1], z[0], z[2]]); let b = null; for (const [w, a, rq] of l) { if (this.trains(a, m)) continue; const t = w * need + up + (rq.length ? this.ulock(st, rq) : 0); if (t < 1e15 && (!b || t < b[0])) b = [t, a] } return b
  }
  /* the pool of skill s waits for this mastery (entry of order): the first one that is still open, with the flag h. Nothing goes to others until it is done, though its next level may cost more than what fits above the step and is paid only once its own action has trained the rest (see doles).
     Only when the pool is full while something else runs, the first of the others gets a level: it would be lost otherwise */
  awaits(st, s) { if (!st.ord) return null; for (const z of this.order(st, s) || NONE_) if (st.xp[s] >= z.need && this.toNext(st, z.m, z.x) > 0) return z.h ? z : null; return null }
  /* mastery goals: the first one of the list (slowest to train first) whose next level costs no more than what fits above the step (top) gets it, others wait. null: all are too dear, only the running action comes close enough to its next level */
  payee(st, s, top) { for (const z of this.order(st, s) || NONE_) { if (st.xp[s] < z.need) continue; const q = this.toNext(st, z.m, z.x); if (q > 0 && q <= top) return z } return null }
  /* skills with few masteries: a level above about 80 costs more than what fits above the step, so only the running action can be paid there, shortly before each of its levels. When the cheap levels of the others (all that cost no more than top) are less than
     what the pool may still give (about a sixth of what is open), they are kept for the times when the pool is full, and the running action comes first */
  scarce(st, s, top) {
    if (top >= this.X(99) - this.X(98)) return false; let L = 1; while (L < 99 && this.X(L + 1) - this.X(L) <= top) L++; const x = this.X(L); let c = 0, r = 0; for (const z of this.masteries(s) || NONE_) { const y = st.mxp[z.m]; if (y < z.x) { r += z.x - y; if (y < x && st.xp[s] >= z.need) c += Math.min(x, z.x) - y } } return c < r / 6
  }
  spendPool(st, s, pcap = 1, run = NONE_) {
    const l = this.order(st, s), top = (pcap - 0.95) * this.cap[s]; let P = this.above(st, s); if (!l || !(P > 80)) return; const pay = (m, q) => { this.bestow(st, s, m, q); P -= q }
    for (let H; H = this.awaits(st, s);) { let q = this.toNext(st, H.m, H.x); if (q <= P) { pay(H.m, q); continue } if (P < top - 2 || run.some(v => v[0] === H.m)) return; const z = l.find(z => z !== H && st.xp[s] >= z.need && (q = this.toNext(st, z.m, z.x)) > 0 && q <= P); if (z) pay(z.m, q); return }
    if (this.scarce(st, s, top)) {
      for (const [m] of run) { const v = this.masteries(s).find(v => v.m === m); if (!v) continue; let q; while ((q = this.toNext(st, m, v.x)) > 0 && q <= P) pay(m, q) } if (P < top - 2) return
      for (const z of l) { if (st.xp[s] < z.need) continue; const q = this.toNext(st, z.m, z.x); if (q > 0 && q <= P) { pay(z.m, q); return } } return
    }
    for (const z of l) { if (st.xp[s] < z.need) continue; let q = this.toNext(st, z.m, z.x); while (q > 0 && q <= P) { pay(z.m, q); q = this.toNext(st, z.m, z.x) } if (q > 0 && q <= top || !(P > 80)) break }
  }
  /* experience of the skill from which on a mastery can be paid */
  mneed() {
    const T = this.T; if (T.mneed_) return T.mneed_; const need = new Float64Array(this.nM).fill(Infinity), at = (l, s) => Math.max(0, ...l.filter(q => q[0] === 0 && q[1] === s).map(q => q[2])); for (const a of T.acts) if (a.m >= 0) need[a.m] = Math.min(need[a.m], at(a.reqs, a.skill)); T.boosts.forEach((b, g) => { const a = T.acts[T.obs[g]]; if (a) need[a.m] = at(b.reqs, a.skill) }); return T.mneed_ = need
  }
  /* masteries of the goal in skill s, slowest first */
  masteries(s) {
    if (!this.mg.length) return null; if (!this.mast_) {
      this.mast_ = new Map(); const T = this.T, need = this.mneed()
      for (const [m, x] of this.mg) { const s = T.mskill[m]; if (!this.mast_.has(s)) this.mast_.set(s, []); this.mast_.get(s).push({ m, x, need: need[m], w: this.fixedCost()[m] }) } for (const l of this.mast_.values()) l.sort((a, b) => b.w - a.w)
    } return this.mast_.get(s) || null
  }
  /* what the order of spending goes by: prices at the start of the game, the same whatever was computed before, so that a plan always plays the same */
  fixedCost() {
    if (this.T.mfix) return this.T.mfix; if (this.T.mfix_) return this.T.mfix_; const o = this.priced();      // mfix: written down in tables.json (pace.js), since stored plans only play the same as long as this order stays
    this.estimate(this.root()); this.T.mfix_ = this.mcost; this.priced(o); return this.T.mfix_
  }
  /* the same with those first that the plan puts first (gene 'ord'), with x only up to this amount: the first levels are the slowest ones. An entry [m, x, 2] (gene with z) leaves what m lacks above x to its own action:
     the pool pays m up to x where it stands anyway, and the rest only when nothing else of the skill is open */
  order(st, s) {
    const l = this.masteries(s), o = st.ord; if (!o || !l) return l; const c = (this.ord_ ||= new WeakMap()); let z = c.get(o); if (!z) c.set(o, z = new Map()); let r = z.get(s)
    if (!r) { const o = st.ord.filter(m => this.T.mskill[m[0] ?? m] === s), w = new Map(o.filter(m => m[2] === 2).map(m => [m[0], m[1]])), cut = y => y && w.has(y.m) ? { ...y, x: Math.min(y.x, w.get(y.m)) } : y; z.set(s, r = [...o.filter(m => m[2] !== 2).map(m => { const y = l.find(y => y.m === (m[0] ?? m)); return cut(y && m.length ? { ...y, x: Math.min(y.x, m[1]), ...(m[2] ? { h: 1 } : {}) } : y) }).filter(y => y), ...l.filter(y => !o.includes(y.m)).map(cut), ...l.filter(y => w.has(y.m))]) } return r
  }
  /* a new order b instead of a, different only in the skill s: for all others it stays as it was worked out */
  handed(a, b, s) { const c = (this.ord_ ||= new WeakMap()), z = c.get(a), n = z ? new Map(z) : new Map(); n.delete(s); c.set(b, n) }
  unmastered(st, s) { let R = 0; for (const z of this.masteries(s) || []) R += Math.max(0, z.x - st.mxp[z.m]); return R }
  needs(st, a, i, u, sec, least, set = null, c = 0) {             // how much of i (ammunition, rune) the rest of the block uses
    const T = this.T, n = T.eq.findIndex(e => e.i === i), shot = z => T.eq[z].slot === 'Quiver' || T.eq[z].thrown, own = n >= 0 && shot(n) ? this.worn(st).filter(z => z === n || !shot(z) && !(T.eq[n].thrown && T.eq[z].slot === 'Weapon')) : this.worn(st), eq = n >= 0 && !own.includes(n) ? [...own, n].sort((x, y) => x - y) : own      // (other ammunition that is worn, too, would make it look as if none of this kind were needed: then 10 pieces were asked for again and again)
    const free = set ? j => set.includes(j) : j => j === i || st.items[j] > 1e-9 || this.ci[j] < 1e15; if (this.vars[c].reqs.some(q => q[0] === 2 && q[1] === i)) free.open = true; const r = this.fight(st, a, this.levels(st), eq, undefined, free, c); if (typeof r === 'string') return least
    const q = -this.item(r, i); if (!(q > 0)) return least; const x = this.left(st, a, r, u, sec); return Math.max(least, q * (x < 1e17 ? x : 600) * 1.02)
  }
  quiver(i) { const T = this.T, e0 = T.eq.find(e => e.i === i); return e0 && !e0.thrown ? T.eq.filter(e => e.slot === 'Quiver' && !e.thrown && e.ammo === e0.ammo).map(e => e.i) : [] }
  /* which ammunition to get for the rest of a fight: time to make it and time to fight with it. Of any kind, for every weapon that is there: what is thrown now may be the last bad knives, with which it would take millions of them */
  shots(st, a, i0, u, sec, c, f = 1) {      // (f: the share of the rest that the ammunition in the bank does not do for)
    const T = this.T, e0 = T.eq.find(e => e.i === i0), n0 = Math.max(10, f * this.needs(st, a, i0, u, sec, 10, null, c)); if (!e0) return [i0, n0]; const lv = this.levels(st), eq = this.worn(st).filter(n => T.eq[n].slot !== 'Quiver' && !T.eq[n].thrown), bare = eq.filter(n => T.eq[n].slot !== 'Weapon'), l = []; if (this.now(st, i0, n0) < 1800) return [i0, n0]
    T.eq.forEach((e, n) => { if (e.slot !== 'Quiver' && !e.thrown || !e.reqs.every(([s, q]) => q <= (lv[this.cs.indexOf(s)] ?? 1))) return; const r = this.fight(st, a, lv, [...(e.thrown ? bare : eq), n].sort((x, y) => x - y), undefined, j => j === e.i || st.items[j] > 1e-9, c); if (typeof r === 'string') return; const x = this.left(st, a, r, u, sec), q = -this.item(r, e.i); if (!(q > 0) || !(x < 1e17)) return; const m = Math.max(10, f * q * x * 1.02), t = f * x + this.now(st, e.i, m); if (t < 1e16) l.push([t, e.i, m]) })
    return l.length ? this.pickLong(l).slice(1) : [i0, n0]
  }
  /* how much of the rest of a fight the ammunition that is there does for (1: all of it): one other kind (for any weapon), not much slower than the one that is used up, or several of them one after the other. No estimates in here: a plan always plays the same */
  stead(st, a, i0, u, sec, c) {
    const T = this.T, lv = this.levels(st), eq = this.worn(st).filter(n => T.eq[n].slot !== 'Quiver' && !T.eq[n].thrown), bare = eq.filter(n => T.eq[n].slot !== 'Weapon'), fits = e => (e.slot === 'Quiver' || e.thrown) && e.reqs.every(([s, q]) => q <= (lv[this.cs.indexOf(s)] ?? 1))
    const time = (e, n) => { const r = this.fight(st, a, lv, [...(e.thrown ? bare : eq), n].sort((x, y) => x - y), undefined, j => j === e.i || st.items[j] > 1e-9, c); if (typeof r === 'string') return null; const x = this.left(st, a, r, u, sec), q = -this.item(r, e.i); return q > 0 && x < 1e17 ? [x, Math.max(10, q * x)] : null }
    const n0 = T.eq.findIndex(e => e.i === i0), t0 = n0 >= 0 && fits(T.eq[n0]) ? time(T.eq[n0], n0) : null, most = t0 ? 2 * t0[0] + 1800 : Infinity; let f = 0; for (const [n, e] of T.eq.entries()) { if (!(st.items[e.i] >= 10) || !fits(e)) continue; const t = time(e, n); if (!t || !(t[0] <= most)) continue; if (st.items[e.i] >= t[1]) return 1; f += st.items[e.i] / t[1] } return Math.min(1, f)
  }
  /* for which spell to get runes: time to make them and time to fight with it. The cheapest one is often too weak to win, then a few runes were asked for again and again. [rune, how many] or null */
  chants(st, a, spells, u, sec, vi) {
    const lv = this.levels(st), eq = this.worn(st), l = []; for (const s of spells) {
      const own = new Set(s.runes.map(z => z[0])), r = this.fight(st, a, lv, eq, undefined, j => own.has(j) || st.items[j] > 1e-9, vi); if (typeof r === 'string') continue; const x = this.left(st, a, r, u, sec); if (!(x < 1e17)) continue; let t = x, most = null
      for (const [i] of s.runes) { const q = -this.item(r, i) * x * 1.02, n = q - st.items[i]; if (!(q > 0) || !(n > 0)) continue; const y = this.now(st, i, n); t += y; if (!most || y > most[2]) most = [i, Math.max(10, n), y] } if (most && t < 1e16) l.push([t, most[0], most[1]])
    } return l.length ? this.pickLong(l).slice(1) : null
  }
  /* the variant vi of a fight without what has run out (why: what `fight` says) */
  without(st, vi, why) { const v = this.vars[vi]; if (why === 'bones') return this.vary(v, { pr: [] }); if (why === 'potion') return this.vary(v, { pot: -1 }); if (why !== 'extra') return vi; const i = v.items.find(i => !(st.items[i] > 1e-9)); return v.con >= 0 && this.T.ccons[v.con].i === i ? this.vary(v, { con: -1 }) : v.fam.some(f => this.T.cfam[f].i === i) ? this.vary(v, { fam: v.fam.filter(f => this.T.cfam[f].i !== i) }) : v.wear.includes(i) ? this.vary(v, { wear: v.wear.filter(w => w !== i) }) : vi }
  lack(st, a, why, k, u, sec, vi = 0) {      // on credit (lends) the price of the materials is enough: what a source costs right now takes long to find out
    const now = this.lends ? (i, q) => q * this.unit(i) : (i, q) => this.now(st, i, q), T = this.T, lv = this.levels(st), l = s => lv[this.cs.indexOf(s)] ?? 1, can = e => e.reqs.every(([s, q]) => q <= l(s))
    if (a.event) { const f = this.fight(st, a, lv, this.worn(st), undefined, i => st.items[i] > 1e-9, vi); if (typeof f !== 'string') this.hungry(st, a, f, k, u, sec); const r = this.fight(st, a, lv, this.worn(st), undefined, () => true, vi); if (typeof r !== 'string') for (let z = 0; z < r.n; z++) { const i = r.it[z]; if (r.iq[z] < 0 && !(st.items[i] > 1e-9)) throw new Short(k, 'item', i, Math.max(10, -r.iq[z] * this.left(st, a, r, u, sec) * 1.02)) } }      // many fights in turn, each with its own runes, ammunition and food
    if (why === 'no' && T.styles[a.style].at === 'magic') {      // runs out of runes for the only spell that is strong enough
      const s = this.vars[vi].spl >= 0 ? T.spells[this.vars[vi].spl] : this.spell(st, l(this.MAG), () => true), i = s ? s.runes.map(z => z[0]).find(i => st.items[i] <= 1e-9) : undefined, r = i === undefined ? '' : this.fight(st, a, lv, this.worn(st), undefined, () => true, vi); if (i !== undefined && typeof r !== 'string') throw new Short(k, 'item', i, this.needs(st, a, i, u, sec, 10, s.runes.map(z => z[0]), vi))
    }
    if (why === 'no' && T.styles[a.style].at === 'ranged') {      // or out of the only ammunition that is strong enough
      const eq = this.worn(st), w = new Set(eq.filter(n => T.eq[n].slot === 'Weapon' && T.eq[n].atype === 'ranged' && can(T.eq[n])).map(n => T.eq[n].needs)), c = []; T.eq.forEach((e, n) => { if ((e.thrown || e.slot === 'Quiver' && w.has(e.ammo)) && st.items[e.i] < 1 - 1e-9 && can(e) && this.unit(e.i) < 1e16) c.push([now(e.i, 10), e.i, n]) })
      let top = null, tries = 0; for (const [t0, i, n] of c.sort((x, y) => x[0] - y[0])) { if (!(t0 < 1e16) || tries > 4 || top && t0 >= top[0]) break; if (typeof this.fight(st, a, lv, [...eq, n].sort((x, y) => x - y), undefined, () => true, vi) === 'string') continue; tries++; const q = this.needs(st, a, i, u, sec, 10, null, vi), t = now(i, q); if (!top || t < top[0]) top = [t, i, q] } if (top) throw new Short(k, 'item', top[1], top[2])      // what is there soonest, with the levels it takes to make it
    }
    if (why === 'no') throw new Short(k, 'no')
    if (why === 'runes') { const own = this.vars[vi].spl, x = T.spells.filter((s, n) => own < 0 ? !s.staff && !s.book && s.level <= l(this.MAG) : s.id.replace('~', '') === T.spells[own].id); if (own >= 0) this.need(st, [0, this.MAG, this.X(x[0].level)], k); const c = x.map(s => [s.runes.reduce((x, [i, q]) => x + this.unit(i) * q, 0), s]); const w = this.chants(st, a, x, u, sec, vi); if (w) throw new Short(k, 'item', w[0], w[1]); const s = c.reduce((a, b) => b[0] < a[0] ? b : a)[1]; for (const [i, q] of s.runes) if (st.items[i] <= 1e-9) throw new Short(k, 'item', i, this.needs(st, a, i, u, sec, 10 * q, s.runes.map(r => r[0]), vi)); throw new Short(k, 'no') }
    if (why === 'bow') {
      const at = T.styles[a.style].at
      const own = T.eq.filter(e => st.items[e.i] >= 1 - 1e-9 && can(e)), w = own.filter(e => (e.slot === 'Weapon' || e.thrown) && e.atype === at)
      if (!w.length) { const c = T.eq.filter(e => (e.slot === 'Weapon' && e.atype === at && (at !== 'ranged' || e.needs) || e.thrown && at === 'ranged') && can(e) && this.unit(e.i) < 1e16).map(e => [this.unit(e.i), e.i]); if (!c.length) throw new Short(k, 'no'); { const i = this.pick(c)[1], e = T.eq.find(e => e.i === i); throw new Short(k, 'item', i, e.thrown ? this.needs(st, a, i, u, sec, 10, null, vi) : 1) } }
      const nd = new Set(w.map(e => e.needs)), c = T.eq.filter(e => e.slot === 'Quiver' && !e.thrown && nd.has(e.ammo) && can(e) && this.unit(e.i) < 1e16).map(e => [this.unit(e.i), e.i]); if (!c.length) throw new Short(k, 'no'); { const i = this.pick(c)[1]; throw new Short(k, 'item', i, this.needs(st, a, i, u, sec, 10, null, vi)) }
    }
    if (why === 'slayer') throw new Short(k, 'xp', this.SLAY, this.X(T.slay[a.tasks ?? this.tierOf(T.mon[a.mon])].level))
    if (why === 'req') { for (const q of this.vars[vi].reqs) { if (q[0] === 2 && this.ammo.has(q[1]) && !this.has(st, q)) throw new Short(k, 'item', q[1], Math.max(q[2] - st.items[q[1]], this.needs(st, a, q[1], u, sec, 10, null, vi))); this.need(st, q, k) } throw new Short(k, 'no') }
    const r = this.fight(st, a, lv, this.worn(st), undefined, i => st.items[i] > 1e-9, vi); if (typeof r === 'string') throw new Short(k, 'no')
    const long = this.left(st, a, r, u, sec), rest = Math.max(60, long < 1e17 ? Math.min(long, HORIZON) : 600)
    const spare = (i, q) => { const e = new Short(k, 'item', i, q); if (this.close && long < 1e17 && !(u[0] === 'xp' && (u[1] === this.SUM || u[1] === this.PRAY))) { const c = this.without(st, vi, why), f = c === vi ? '' : this.fight(st, a, lv, this.worn(st), undefined, i => st.items[i] > 1e-9, c); if (typeof f !== 'string') { const y = this.slowed(st, a, r, f, u); if (y > 0) { e.spare = long * Math.max(0, y - 1) + this.fodder(st, (f.need * Math.max(1, y) - r.need) * long, r.stats ? r.stats.ch : r.ch); e.side = this.forgone(a, r, f, long, y); e.here = st } } } return e }
    const loss = c => { const f = this.fight(st, a, lv, this.worn(st), undefined, i => st.items[i] > 1e-9, c); if (typeof f === 'string') return f === 'no' || f === 'food' ? 1e18 : 0; const w = this.worth(a, f, u); if (!(w > 0)) return 1e18; const y = Math.max(1, this.worth(a, r, u) / w); return rest * (y - 1) + this.fodder(st, (f.need * y - r.need) * rest, r.stats ? r.stats.ch : r.ch) }      // seconds that going without costs: the fight takes longer and needs more food
    const dear = (t, o) => { if (this.close || this.lends || this.bold) return; const some = t > 0.5 * rest && this.rng.next() < 0.8; if (some || t > 3600) { const z = new Short(k, 'bare'); z.sec = sec; z.rest = long; z.c = this.vary(this.vars[vi], o); const y = z.c !== vi ? loss(z.c) : 1e18; if (y <= t && (some || y < 0.25 * t)) throw z } }      // costs more than half the fight: better without
    if (why === 'bones') { const n = i => Math.max(1, r.pp * rest / this.bonePt[i]), b = []; if (this.lends) for (const [i] of T.bonepts) b.push([now(i, n(i)), i]); else { let top = Infinity; for (const [x, i] of T.bonepts.map(([i]) => [this.roughly(st, i, n(i)), i]).sort((x, y) => x[0] - y[0])) { if (x > 4 * top) break; const t = now(i, n(i)); if (t < 1e16) { b.push([t, i]); top = Math.min(top, t) } } } for (let k = b.length - 1; k >= 0; k--) if (!(b[k][0] < 1e16)) b.splice(k, 1); if (!b.length) throw new Short(k, 'no'); if (!(u[0] === 'xp' && u[1] === this.PRAY)) dear(Math.min(...b.map(z => z[0])), { pr: [] }); const i = this.pickLong(b)[1], e = spare(i, Math.max(1, r.pp * rest / this.bonePt[i] * 1.02)); e.pts = r.pp * rest * 1.02; e.amid = [r, st, sec, long]; throw e }
    if (why === 'potion') { const i = T.cpots[this.vars[vi].pot].i, q = -this.item(r, i); if (!this.lends) dear(now(i, Math.max(1, q * rest)), { pot: -1 }); throw spare(i, Math.max(1, q * rest * 1.02)) }
    if (why === 'extra') { const v = this.vars[vi], i = v.items.find(i => !(st.items[i] > 1e-9)), own = v.con >= 0 && T.ccons[v.con].i === i; if (!this.lends && (own || v.fam.some(f => T.cfam[f].i === i))) dear(now(i, Math.max(1, -this.item(r, i) * rest)), own ? { con: -1 } : { fam: [] }); throw spare(i, Math.max(1, -this.item(r, i) * rest * 1.02)) }
    this.hungry(st, a, r, k, u, sec)
  }
  /* The part of fight x that its food lasted for (z: what it lacks, st: the state it started in). null: that is less than a quarter of it */
  fedpart(st, x, z) {
    const u = x.u, of = u[0] === 'xp' ? st.xp : u[0] === 'have' ? st.items : null; if (!of || x.h || !(z.upto > of[u[1]])) return null; const S = of[u[1]], w = u[2] - S, f = (z.upto - S) / w; return f > 0.25 && f < 1 ? { ...x, u: [u[0], u[1], S + 0.985 * f * w, ...u.slice(3)] } : null
  }
  /* Block k is a fight for experience whose food takes longer to gather than what is left of the fight: another fight for the same that is clearly cheaper with its food counted in, as a list of blocks (what the food lasts for stays), or null */
  famine(pl, k, st, z, what, amt) {
    const x = pl.genes[k], u = x.u; if (u[0] !== 'xp' || !this.cs.includes(u[1]) || x.h) return null; const rest = Math.min(z.diet, HORIZON), t = this.now(st, what, amt), y0 = this.fedpart(st, x, z), w = u[2] - (y0 ? y0.u[2] : st.xp[u[1]]); if (!(t > 3600 && t > 0.6 * rest && w > 0)) return null
    const F = pl.fed_ ||= new Map(), id = u.join(); if (F.get(id) > 2) return null; const lv = this.levels(st), eq = this.worn(st), l = this.ready(st, this.src(st, 'xp', u[1])).filter(y => y[0].kind === 'combat' && !y[0].event && y[0].dung === undefined && !(y[0].key === x.a && (y[3] || 0) === (x.c || 0)) && y[2].every(q => this.has(st, q))).sort((a, b) => a[1] - b[1]).slice(0, 6)
    let best = null, low = 0.8 * z.diet / w * (1 + t / rest); for (const y of l) { const r = this.fight(st, y[0], lv, eq, undefined, this.finite, y[3] || 0); if (typeof r === 'string') continue; const v = this.xpr(y[0], r, u[1]); if (!(v > 0)) continue; const T = Math.min(w / v, HORIZON), s = (1 + r.pp * this.cb + this.fodder(st, r.need * T, r.stats ? r.stats.ch : r.ch) / T) / v; if (s < low) { low = s; best = y } }
    if (!best) return null; F.set(id, (F.get(id) || 0) + 1); const y = this.do(best, u, x); return y0 ? [y0, y] : [y]
  }
  /* seconds it takes to gather the food for q hitpoints (a meal heals no more than ch) */
  fodder(st, q, ch) {
    if (!(q > 0)) return 0; let best = 1e18; const c = []; for (const [i, h] of this.T.food) { const x = this.unit(i); if (x < 1e16) c.push([x / Math.min(h, ch), i, Math.min(h, ch)]) } c.sort((x, y) => x[0] - y[0])
    for (let n = 0; n < c.length && n < 3; n++) best = Math.min(best, this.now(st, c[n][1], Math.max(1, q / c[n][2]))); return best < 1e16 ? best : 0
  }
  /* no food for what the block costs in hitpoints */
  hungry(st, a, r, k, u, sec) {
    const T = this.T, ch = r.stats ? r.stats.ch : r.ch, long = this.left(st, a, r, u, sec), rest = Math.max(60, long < 1e17 ? Math.min(long, HORIZON) : 600)
    if (!this.cooks_) { const raw = new Map(), other = new Set(T.shop.map(z => z[0])); for (const b of T.acts) if (b.kind !== 'combat') for (const o of b.out || []) other.add(o[0]); for (const b of T.acts) if (b.kind === 'cooking') for (const o of b.out) raw.set(o[0], (b.inp || []).map(z => z[0])); this.cooks_ = raw; this.flesh_ = new Set([...raw.values()].flat().filter(i => !other.has(i))) }
    const meat = u[0] === 'have' && this.flesh_.has(u[1]), heal = i => Math.min(this.foodHeal[i], ch); let own = 0, most = 0; for (const [i] of T.food) { const q = this.item(r, i); if (q > 0) { own += q * heal(i); most = Math.max(most, q) } }
    const hp = l => most > 0 ? Math.max(r.need * Math.min(l, Math.max(60, 2 / most)), (r.need - own) * l) : r.need * l      // what the block itself brings (loot of the people robbed) feeds it as soon as the first pieces are there
    let c = T.food.filter(f => this.unit(f[0]) < 1e16 && !(meat && (this.cooks_.get(f[0]) || NONE_).some(i => this.flesh_.has(i))))      // who fights for raw meat does not wait for a meal of meat
    c = c.map(([i, h]) => [this.unit(i) / Math.min(h, ch), i]); if (!c.length) throw new Short(k, 'no')
    if (!this.lends) for (const z of c) { const n = Math.max(1, hp(rest) / heal(z[1])), x = this.now(st, z[1], n) / n / heal(z[1]); z[0] = hp(rest) * z[0] > 1800 ? Math.min(z[0], x) : x }      // a few pieces are not worth a level for better food
    const i = this.pick(c)[1], x = this.left(st, a, r, u, sec), e = new Short(k, 'item', i, Math.max(1, hp(Math.max(60, x < 1e17 ? Math.min(x, HORIZON) : 600)) / heal(i) * 1.02)); if (a.kind === 'combat' && x < 1e17) { e.diet = x; e.amid = [r, st, sec, x]; e.upto = u[0] === 'xp' ? st.xp[u[1]] : u[0] === 'have' ? st.items[u[1]] : undefined } throw e
  }
  left(st, a, r, u, sec, pay = false) {
    const d = (n, x) => x > 0 ? n / x : BIG, G = this.goal, l = this.lasts(st, a, r, u, sec, pay); if (!(l > 60) || G.gp || G.mxp.length || !G.xp.length || !G.items.every(z => st.items[z[0]] >= z[1])) return l
    let m = 0; for (const [s, x] of G.xp) if (st.xp[s] < x) m = Math.max(m, d(x - st.xp[s], this.xpr(a, r, s))); return m > 0 ? Math.min(l, m) : l      // a block never runs longer than until the goal is reached
  }
  lasts(st, a, r, u, sec, pay) {      // pay: how much material such a block needs, so a pool block counts what the pool can pay, not what is open
    const d = (n, x) => x > 0 ? n / x : BIG; switch (u[0]) { case 'sec': return u[2] - sec
      case 'xp': return d(u[2] - st.xp[u[1]], this.xpr(a, r, u[1])); case 'have': return d(u[2] - st.items[u[1]], this.item(r, u[1])); case 'marks': return d(u[2] - st.marks[u[1]], this.mark(r, u[1])); case 'fill': return this.brims(st, a, r, u[2] - st.pool[u[1]]); case 'mxp': if (!r.per && a.m !== u[1] && a.skill === this.T.mskill[u[1]]) return this.brims(st, a, r, u[2] - st.mxp[u[1]] + Math.max(0, -this.above(st, a.skill))); if (pay && this.mg.length && a.m === u[1] && !r.per) { const z = this.helped(st, a, r, u[2]); if (z >= 0) return z } return this.matures(st, this.T.mskill[u[1]], u[1], r.per ? (r.per.find(z => z[0] === u[1]) || [0, 0])[1] : r.mxp, u[2]); case 'pool': { const p = r.pool, m = r.per ? r.per.reduce((t, z) => t + (st.mxp[z[0]] < this.X(99) ? z[1] : 0), 0) : a.m >= 0 && st.mxp[a.m] < this.X(99) ? r.mxp : 0, n = Math.max(1, (pay && !u[2] ? Math.min(this.owed(st, u[1]), this.payable(st, u[1], a, (Math.max(r.pcap || 1, this.brim[u[1]]) - 0.95) * this.cap[u[1]]) - Math.max(0, this.above(st, u[1]))) : this.owed(st, u[1])) - u[2]), f = Math.max(0, -this.above(st, u[1])) / Math.max(1e-12, p); return n <= m * f ? d(n, m) : f + d(n - m * f, m + p) } }
    const G = u[0] === 'gp' ? u[2] : this.goal.gp, fr = this.value(r); let m = 0; if (G && fr > 0) m = Math.max(m, (G - this.funds(st)) / fr)
    if (u[0] === 'goal') { for (const [s, x] of this.goal.xp) { const v = this.xpr(a, r, s); if (v > 0 && st.xp[s] < x) m = Math.max(m, (x - st.xp[s]) / v) } for (const [i, q] of this.goal.items) { const v = this.item(r, i); if (v > 0 && st.items[i] < q) m = Math.max(m, (q - st.items[i]) / v) } } return m || BIG
  }
  /* Seconds until action a has its own mastery at x while the pool pays its levels, too, as far as spendPool would give it to this one; -1: the pool is kept for others */
  helped(st, a, r, x) {
    const s = a.skill, top = (Math.max(r.pcap || 1, this.brim[s]) - 0.95) * this.cap[s]; if (!(r.mxp > 0) || !(r.pool > 0) || !this.masteries(s)) return -1
    const H = this.awaits(st, s); let lim = -1; if (H) lim = H.m === a.m ? H.x : -1; else if (this.scarce(st, s, top)) lim = this.masteries(s).find(z => z.m === a.m)?.x ?? -1; else for (const z of this.order(st, s) || NONE_) { const q = this.toNext(st, z.m, z.x); if (!(q > 0) || st.xp[s] < z.need) continue; if (z.m === a.m) { lim = z.x; break } if (q <= top) return -1 } if (lim < 0) return -1      // (lim: the pool pays this one up to here)
    const N = this.T.nm[s], b = N / 10, h = this.level(st.xp[s]) >= 99 ? 0.5 : 0.25, more = Math.max(0, r.pool - h * r.mxp); let y = st.mxp[a.m], l = this.level(y), t = N, T = 0, P = this.above(st, s); for (const q of this.mOf[s]) { const z = st.mxp[q]; if (z > 0) t += this.level(z) - 1 }
    const f = this.unl[s][this.level(st.xp[s])] / (99 * N), c = r.mxp / (f * t + b * l); for (; y < x - 1e-6 && l < 99; l++, t++) {      // (a level that ends above x is paid as a whole or not at all: e = what is left of it, o = what is left up to x)
      const v = c * (f * t + b * l), p = h * v + more, e = this.toNext(st, a.m, this.xpt[98], y), o = Math.min(e, x - y); if (y >= lim - 1e-3) { T += o / v; y += o; continue } let d = (e - P) / (v + p); if (d <= 0) { P -= e; y += e; continue } if (P + p * d > top) d = Math.max(d, (e - top) / v); if (P + p * d < 0 || d * v > o) { d = o / v; P = Math.min(top, P + p * d); y += o } else { P = Math.max(0, Math.min(top, P + p * d) - (e - v * d)); y += e } T += d
    } return T
  }
  sellTo(st, gp, part) {
    if (st.gp >= gp - 1e-3) return true; const h = this.funds(st); if (part ? h <= st.gp + 1 : h < gp - 1e-9) return false      // (a thousandth of a GP short is not short: the purchase before may have left that much, and no money step would ever make up for it)
    for (const i of this.sellable) { if (st.gp >= gp) break; if (!(st.items[i] > this.keep[i])) continue; const x = Math.min(this.spare(st, i), (gp - st.gp) / this.sell[i] + 1e-9); if (!(x > 0)) continue; st.items[i] = Math.max(0, st.items[i] - x); this.mine(st, i, Math.max(0, st.free[i] - x)); st.gp += x * this.sell[i]; st.log.push(['sell', i, x]) } return true
  }
  /* money missing for what a block of l seconds buys while it runs: less what is sold of its products, but enough until the first of them may go */
  fund(st, r, gpr, l, earn) {
    let net = -gpr, wait = Math.min(l, 600); for (let z = 0; z < r.n; z++) { const i = r.it[z], q = r.iq[z]; if (!(q > 0) || !(this.sell[i] > 0)) continue; const w = ((earn ? this.keep[i] : Math.max(this.keep[i], this.enough[i])) - st.items[i]) / q; if (w < 0.5 * l) { net -= q * this.sell[i]; wait = Math.max(wait, Math.min(l, w + 600)) } } return Math.max(1, -gpr * wait, net * l * 1.01)
  }
  /* GP for n of a material that is bought where it is used. The Leather for hides comes out of the bank as far as it goes: noted in out */
  skinned(st, i, n, out) { const s = this.skins.get(i); let gp = this.mat[i] * n; if (s && n > 0) { const w = Math.min(n, (st.items[s[0]] - this.lent[s[0]]) / s[1]); if (w > 1e-6) { gp -= w * s[2]; out.push([s[0], w * s[1]]) } } return gp }
  use(st, i, x) { this.note(i); st.items[i] = Math.max(0, st.items[i] - x); this.mine(st, i, Math.min(st.free[i], st.items[i])) }
  buy(st, g, k) {
    const T = this.T, need = z => { this.need(st, z, k); if (this.under && z[0] === 2) this.note(z[1]) }      // (what has to lie in the bank for it is not sold before, see room: in a running game; stored plans are left as they are)
    if (g.k === 'item') {                                   // shop purchase or item upgrade, until n pieces are there
      if (this.byway.has(g.i)) return      // bought where it is used
      let [i, gp, q, rq, cost] = this.shop.get(g.i); const n = g.n || 1; for (const z of rq) need(z)
      const times = Math.ceil((n - st.items[i]) / q - 1e-9); if (times <= 0) return; const out = []; for (const [j, x] of cost) if (this.mat[j]) gp += this.skinned(st, j, Math.max(0, x * times - st.items[j]), out) / times; const all = cost; cost = cost.filter(([j]) => !this.mat[j]); if (this.farm !== null) for (const [j, x] of cost) if (this.leaf[j]) this.reap(st, j, x * times + this.lent[j], this.hour_); for (const [j, x] of cost) if (st.items[j] - this.lent[j] < x * times - 1e-6) throw new Short(k, 'item', j, x * times - st.items[j] + this.lent[j])
      if (!this.sellTo(st, gp * times)) throw new Short(k, 'gp', 0, gp * times - this.funds(st)); for (const [j, x] of cost) if (st.items[j] - this.lent[j] < x * times - 1e-6) throw new Short(k, 'item', j, x * times - st.items[j] + this.lent[j])
      st.gp -= gp * times; for (const [j, x] of all) this.use(st, j, x * times); for (const [j, x] of out) this.use(st, j, x); st.items[i] += q * times; if (this.packs.has(i)) for (const [j, x] of this.packs.get(i)) { st.items[j] += x * times; if (g.s) this.mine(st, j, st.free[j] + x * times) } st.log.push(['item', i]); return      // s: a bundle whose goods are for sale
    }
    if (g.k === 'glove') { const [i, , n] = this.glove.get(g.i), gp = this.glovePrice(st, i); if (!this.sellTo(st, gp)) throw new Short(k, 'gp', 0, gp - this.funds(st)); st.gp -= gp; st.items[i] += n; st.log.push(['glove', i]); return }
    if (st.own[g.g] || st.bt[g.g] & 128) return; const ch = [...T.boosts[g.g].anc, g.g].filter(h => !st.own[h]).sort((a, b) => T.boosts[a].order - T.boosts[b].order)
    for (const h of ch) {
      const b = T.boosts[h], agi = b.kind === 'agility'; if (!b.ok || this.noBuy[h]) throw new Short(k, 'no'); if (agi) { const n = this.obstSlot[h] < 0 ? this.course_ : this.obstSlot[h]; for (let q = 0; q < n; q++) if (!T.obst[q].some(o => st.bt[o] & 128)) throw new Short(k, 'slot', q) }
      for (const z of b.reqs) need(z); let { gp, cost } = this.bill(st, h); const out = []; if (this.farm !== null) for (const [i, q] of cost) if (this.leaf[i]) this.reap(st, i, q, this.hour_); for (const [i, q] of cost) if (st.items[i] < q - 1e-9) { if (this.mat[i]) gp += this.skinned(st, i, q - st.items[i], out); else throw new Short(k, 'item', i, q - st.items[i]) }   // shop materials are paid in GP
      if (!this.sellTo(st, gp)) throw new Short(k, 'gp', 0, gp - this.funds(st)); st.gp -= gp; for (const [i, q] of cost) this.use(st, i, q); for (const [i, q] of out) this.use(st, i, q); st.log.push(['buy', h])
      if (agi) this.build(st, h); else { st.own[h] = 1; st.cm = undefined; st.ok = 0; this.lapC = null; if (b.give) { st.gp += b.gain; for (const [i, q] of b.give) { st.items[i] += q; this.note(i) } } } this.sync(st)
    }
  }
  // ---- whole plans
  geneUses(g) {
    const T = this.T; let key = g.k + (g.a || '') + '|' + (g.c || 0) + '|' + (g.g ?? g.i ?? '') + (g.u && g.u[0] === 'have' ? g.u[1] : '') + '|' + (g.d ?? '') + (g.sd ? '|' + g.sd.join() : ''), z = this.usesOf.get(key); if (z) return z; z = []
    if (g.k === 'do') { const a = this.act(g.a); if (a.kind === 'combat') { z.push(...this.food); const v = this.vars[g.c || 0]; if (v.pr.length) z.push(...this.boneList); if (v.pot >= 0) z.push(T.cpots[v.pot].i); z.push(...v.items); const at = T.styles[a.style].at; if (at === 'magic') z.push(...this.runes); if (at === 'ranged') z.push(...this.ammo) } else { z.push(...a.inp.map(i => i[0])); if (a.hit) z.push(...this.food); if (g.d >= 0) z.push(g.d); if (g.sd) for (const n of g.sd) z.push(...T.acts[n].inp.map(i => i[0])); const c = a.combos[g.c]; if (c) { z.push(...c.tabs.map(f => f[0]), ...c.cons.map(f => f[0])); if (c.pot) z.push(c.pot[0]); if (c.bf === 1) z.push(T.bonfire[a.bf][0]); if (c.bf === 2) z.push(...T.bonfire.map(b => b[0])) } } if (g.u[0] === 'have') z.push(g.u[1]) }
    else if (g.k === 'item') z.push(...this.shop.get(g.i)[4].map(c => c[0]))
    else if (g.k === 'buy') for (const h of [...T.boosts[g.g].anc, g.g]) z.push(...T.boosts[h].cost.map(c => c[0]))
    for (const i of z.slice()) { const s = this.skins.get(i); if (s && !z.includes(s[0])) z.push(s[0]) } this.usesOf.set(key, z); return z
  }
  /* Behind plan R after its block j, but ahead in something that later steps of R are there for: experience in any skill (also in tablets that give it when they are used), a mastery, a thing, GP. The time that those steps take, as far as it is done by then.
     (Only Summoning counted once: a fight for Prayer in the style of Attack, 5 h longer, was given up at once although it made 30 h of training for Attack needless) */
  aheadBy(R, j, st) {
    const N = R.genes.length, end = R.snap[N], s = R.snap[j + 1][1], S = this.SUM; let c = R.headway_; if (!c || c.end !== end) {
      c = R.headway_ = { end, m: new Map() }; for (let n = N - 1; n >= 0; n--) { const x = R.genes[n], u = x.k === 'do' ? x.u : null; if (!u || !/^(xp|mxp|have|gp)$/.test(u[0])) continue; const a = R.snap[n][1], b = R.snap[n + 1][1], t = R.snap[n + 1][0] - R.snap[n][0]; if (!(t > 1)) continue
        const y = u[0] === 'xp' ? b.xp[u[1]] - a.xp[u[1]] : u[0] === 'mxp' ? b.mxp[u[1]] - a.mxp[u[1]] : u[0] === 'have' ? b.items[u[1]] - a.items[u[1]] : b.gp - a.gp; if (!(y > 0)) continue; const k = u[0] === 'gp' ? 'gp' : u[0] + u[1]; let l = c.m.get(k); if (!l) c.m.set(k, l = { u, l: [] })
        const z = l.l[l.l.length - 1]; l.l.push([n, y + (z ? z[1] : 0), t + (z ? z[2] : 0)]) } }      // (from the end on: after step n so much of it is still to come, in so much time)
    let sum = 0; for (const { u, l } of c.m.values()) {
      let d = u[0] === 'xp' ? st.xp[u[1]] - s.xp[u[1]] : u[0] === 'mxp' ? st.mxp[u[1]] - s.mxp[u[1]] : u[0] === 'have' ? st.items[u[1]] - s.items[u[1]] : st.gp - s.gp; if (u[0] === 'xp' && u[1] === S) for (const [i, x] of this.tabsXp ||= this.T.acts.filter(a => a.skill === S && a.out.length).map(a => [a.out[0][0], 3 * SUMXP(a.level)])) d += x * (st.items[i] - s.items[i]); if (!(d > 0) || l[0][0] <= j) continue
      let m = 0, b = l.length - 1; while (m < b) { const h = m + b + 1 >> 1; if (l[h][0] > j) m = h; else b = h - 1 } sum += Math.min(1, d / l[m][1]) * l[m][2]
    } return sum
  }
  /* what is used from block k on */
  later(genes, k) { const z = new Uint8Array(this.nI); for (; k < genes.length; k++) if (genes[k].k !== 'cut' && genes[k].k !== 'ord') for (const i of this.geneUses(genes[k])) z[i] = 1; return z }
  /* What was worked out for the blocks of plan pl goes: they change */
  unlearn(pl) { pl.at = pl.last_ = pl.eats_ = pl.meals_ = pl.lows_ = pl.fought_ = pl.funds = pl.dues = pl.harvests_ = pl.spaces_ = pl.purses_ = pl.wants_ = pl.headway_ = undefined; if (this.vending_) this.vending_.delete(pl); return pl }
  simulate(pl, from = 0, limit = Infinity) {
    if (INTAB) airing()
    this.unlearn(pl)
    const g = pl.genes, R = limit < 1e15 && this.leash > 0 && pl.ref && pl.ref.snap.length > pl.ref.genes.length ? pl.ref : null, far = R ? Math.max(0, limit - R.T) + Math.max(this.leash, 0.001 * R.T) : 0, off = R ? R.genes.length : 0      // (behind the old plan by more than that at the same block: nothing made up for it in any try that was looked at)
    from = Math.min(from, pl.uses.length, pl.snap.length - 1, pl.genes.length); pl.snap.length = from + 1; pl.logs.length = from; pl.n.length = from; pl.uses.length = from      // (never from later than it was played up to)
    if (this.farm !== null) { this.past = pl.snap[0][1].hr || 0; this.sprout(pl.snap[0][1], this.past) } else if (this.tax !== null) this.past = pl.snap[0][1].hr || 0; for (let k = from; k < g.length; k++) { const [t, s0] = pl.snap[k]; if (this.done(s0)) { g.length = k; break }
      if (this.close) { const e = this.dragged(pl, k) || this.undressed(pl, k) || this.starved(pl, k); if (e) throw e } let st, t2 = t; this.did = 0; if (g[k].k === 'ord' || g[k].k === 'cut') st = this.reordered(s0, t, g[k], k); else { st = this.copy(s0); st.cm = s0.cm; st.ok = s0.ok; this.pre_ = s0; t2 = this.play(st, t, g[k], k, limit, null); if (this.farm !== null) { st.hr = t2 + this.past; this.sprout(st, st.hr, s0, t + this.past) } else if (this.tax !== null) st.hr = t2 + this.past; this.shared_(st, s0) } pl.snap.push([t2, st]); pl.logs.push(st.log); pl.n.push(this.did); pl.uses.push(this.usl); if (g[k].e && t2 - t > 1800 && (this.close || this.lends && this.without_ !== null && this.without_.size > 0) && this.slackened(pl, k)) { pl.snap.length = k + 1; pl.logs.length = pl.n.length = pl.uses.length = k; k--; continue } if (t2 >= this.upto) throw new Short(k, 'late'); if (R) { const j = k + off - g.length; if (j >= 0 && R.genes[j] === g[k] && t2 - R.snap[j + 1][0] > far && t2 - R.snap[j + 1][0] > far + this.aheadBy(R, j, st)) throw new Short(k, 'late') } }      // upto: only as far as a certain time (nest.js)
    const [t, st] = pl.snap[g.length]; if (this.farm !== null && this.goal.items) for (const [i, q] of this.goal.items) if (this.leaf[i]) this.reap(st, i, q, t + this.past); if (this.lends) { pl.T = t; return t } if (!this.done(st)) throw new Short(g.length, 'goal'); const z = this.fits(pl); if (z) { const e = new Short(z[0][0], 'bank'); e.list = z; throw e } if (this.slotsBy && limit < 1e15 && !this.given_ && this.tardySlots(pl)) throw new Short(g.length - 1, 'late'); pl.T = t; return t
  }
  plan(genes = []) { return { genes: this.farm !== null ? genes.filter(x => x.k !== 'anew' || !this.leaf[x.i]) : genes.slice(), snap: [[0, this.start_]], logs: [], n: [], uses: [], T: Infinity, from: null, ref: null, why: undefined, at: undefined, at_: undefined, last_: undefined, eats_: undefined, meals_: undefined, lows_: undefined, cost_: undefined, fought_: undefined, goods_: undefined, gonem_: undefined, bided_: undefined, over_: undefined, worded: undefined, funds: undefined, kinds: undefined, dues: undefined, sure: undefined, later: undefined } }
  clone(p) { const from = p.snap.length > p.genes.length ? p : p.from, ref = from === p ? p : p.ref; if (from === p) p.from = p.ref = null; return { genes: p.genes.slice(), snap: p.snap.slice(), logs: p.logs.slice(), n: p.n.slice(), uses: p.uses.slice(), T: p.T, from, ref, why: undefined, at: undefined, at_: undefined, last_: undefined, eats_: undefined, meals_: undefined, lows_: undefined, cost_: undefined, fought_: undefined, goods_: undefined, gonem_: undefined, bided_: undefined, over_: undefined, worded: undefined, funds: undefined, kinds: undefined, dues: undefined, sure: undefined, later: undefined } }      // from: the plan it is changed from, see makeup; ref: the plan it has to beat, see simulate (another one after loan)
  score(p) { return p.T + this.fuss(p) }
  /* small steps of the first two days that only collect something for much later: they fill the bank, and to the player they look pointless (kko 23.12. 21:08 CET). In the game each counts as ten changes of the action (mess: 5 min; more in very long plans, whose rest comes out that much different after any change), so the search does them where they are used (defer) */
  isgear(i) { return this.place[i] >= 0 && !this.stack[i] }
  mess(p) { return Math.max(10 * this.T.step || 0, 5e-5 * p.T) }
  litter(p) {
    const S = p.snap, G = p.genes; let n = 0; for (let k = 0; k < G.length && S[k + 1] && S[k][0] < 172800; k++) {
      const x = G[k], d = S[k + 1][0] - S[k][0]; if (x.k !== 'do' || x.u[0] !== 'have' || x.h || x.pin || !(d > 1) || d >= 1800 || this.isgear(x.u[1])) continue; let j = k + 1; while (j < G.length && !(p.uses[j] && p.uses[j].includes(x.u[1]))) j++; if (j < G.length && S[j] && S[j][0] - S[k + 1][0] > 7200) n++
    } return n
  }
  fuss(p) { if (this.T.step && this.block === BLOCK_S) return this.T.step * this.turns(p) + this.mess(p) * this.litter(p) + Math.min(2 * this.T.step, 5e-4 * p.T) * this.crumbs(p); let n = 0; for (const x of p.genes) if (!x.pin) n++; return this.block * n }      // (a block that only makes sure of something, see lucky, does not count)
  /* how often the player (or the mod) changes over: every block with another action or variant than the one before it, together with the purchases right before it. T.step: seconds that each change costs in the game (the mod waits that long before it
     takes up a new step); without it a block counts BLOCK_S, only so that the shorter list wins */
  turns(p) { let n = 0, was = null; for (const x of p.genes) if (x.k !== 'do') was = null; else { if (!was || was.a !== x.a || was.c !== x.c) n += was && this.crafts(x) >= 0 && this.crafts(x) === this.crafts(was) ? 1 / 3 : 1; was = x } return was ? n : n + 1 }
  /* the thing that block x makes on purpose (tablets, potions), -1: none */
  crafts(x) { if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'have') return -1; const a = this.act(x.a); return a.kind === 'artisan' && a.out.length && a.out[0][0] === x.u[1] ? x.u[1] : -1 }
  /* Does block k take less than two minutes, and is it another action or variant than the one before it? Thirty of those ("Pig tablets" from what is left of each kind of fish) save half an hour in all, and nobody wants to see them: in the game each counts as two more changes (fuss), so that only those stay that are worth it */
  crumb(p, k) { const x = p.genes[k], S = p.snap; if (x.k !== 'do' || x.a === 'AGI' || x.pin || !S[k + 1]) return false; const d = S[k + 1][0] - S[k][0], w = p.genes[k - 1]; return d > 1 && d < 120 && !(w && w.k === 'do' && (w.a === x.a && w.c === x.c || this.crafts(x) >= 0 && this.crafts(x) === this.crafts(w))) }
  crumbs(p) { let n = 0; for (let k = 0; k < p.genes.length; k++) if (this.crumb(p, k)) n++; return n }
  // ---- estimates (only to choose sources)
  unit(i) { return this.ci ? this.ci[i] : 1 }
  pick(l) { let m = Infinity; for (const z of l) if (z[0] < m) m = z[0]; m = Math.max(m, 1e-9); let s = 0; const w = l.map(z => { const x = (m / Math.max(z[0], m)) ** this.temp; s += x; return x }); let r = this.rng.next() * s; for (let n = 0; n < l.length; n++) { r -= w[n]; if (r <= 0) return l[n] } return l[l.length - 1] }
  earnkey(st) { return this.levels(st).map(l => l < 8 ? l : 8 + (l >> 2)).join() + '|' + st.own.join('') + '|' + Array.from(st.marks, m => m < 1 ? 0 : m < 16 ? 1 : m < 46 ? 2 : m < 91 ? 3 : 4).join('') }
  /* seconds for one GP by the best way that can be done at st, with its gear, tablets and potions; now: worked out if it is not known yet for about these levels. 0: unknown */
  gainful(st, now) { if (!now && !(this.earn_ && this.earn_.has(this.earnkey(st)))) return 0; let b = BIG; for (const z of this.earners(st)) if (z[1] > 0 && z[1] < b) b = z[1]; return b < 1e12 ? b : 0 }
  estimate(st = this.start_) {
    const pay = this.gainful(st, false)
    const T = this.T, nI = this.nI, lvA = this.levels(st), eq = this.worn(st), R = [], W = this.shelf_ > 12 ? this.wars(st, eq) : null; this.age_ = this.age(st)
    for (const key of this.keys) {
      const l = T.tiers[key], a = T.acts[l[0]]; if (a.reqs.some(q => q[0] === 9)) continue; const rq = a.reqs.filter(q => !this.has(st, q))
      if (a.kind === 'combat') { if (rq.length) continue; let r = W ? W.get(key) : undefined; if (r === undefined) { r = this.fight(st, a, lvA, eq, undefined, () => true); if (W) W.set(key, r) } if (typeof r !== 'string') R.push([a, rq, r, r.need]); continue }
      let s2 = st; if (rq.some(q => q[0] === 0)) { s2 = this.copy(st); for (const q of rq) if (q[0] === 0) s2.xp[q[1]] = q[2] } const r = { ...this.at(this.ctx(s2, a, 0, a.kind === 'thieving' ? this.gearFor(s2, a, 0, ['gp', 0, 1]) : []), s2) }; R.push([a, rq, r, r.hurt > 0 ? r.need : 0])      // (a thief is nothing without the right clothes)
      for (const x of l.slice(1)) { const b = T.acts[x]; R.push([b, b.reqs.filter(q => !this.has(st, q)), { ...this.at(this.ctx(s2, b, 0, []), s2) }, 0]) }
      for (const [b, c] of this.bycoal(l)) { const rq = [...b.reqs, ...b.combos[c].reqs].filter(q => !this.has(st, q)), r = this.at(this.ctx(s2, b, c, []), s2), q = this.item(r, T.coal); if (q > 0) R.push([b, rq, { ...r, xp: 0, xp2: [], marks: [], mxp: 0, gp: Math.min(0, r.gp), rare: 0 }, 0, c, [[T.coal, q]]]) }
      for (const [b, c] of this.bycook(l)) {      // (what is cooked already when it is caught)
        const rq = [...b.reqs, ...b.combos[c].reqs].filter(q => !this.has(st, q)), r = { ...this.at(this.ctx(s2, b, c, []), s2) }, r0 = this.at(this.ctx(s2, b, 0, []), s2), L = []; for (let n = 0; n < r.n; n++) if (r.iq[n] > 0 && r.iq[n] > 3 * Math.max(0, this.item(r0, r.it[n]))) L.push([r.it[n], r.iq[n]])
        if (L.length) R.push([b, rq, { ...r, xp: 0, xp2: [], marks: [], mxp: 0, gp: Math.min(0, r.gp), rare: 0 }, 0, c, L]) }
      for (const [b, c, g, n] of this.bygems(l)) {      // (the gloves: by the action, with the price of a whole pair by the share)
        const rq = b.reqs.filter(q => !this.has(st, q)); if (rq.length) continue; const r = this.at(this.ctx(s2, b, c, []), s2), w = -this.item(r, g), L = T.gems.map(([i]) => [i, this.item(r, i)]).filter(z => z[1] > 0); if (!(w > 0) || !L.length) continue
        const pay = w * this.glovePrice(st, g) / n; R.push([b, rq, { n: 0, it: [], iq: [], neg: [], fd: -1, xp: 0, xp2: [], marks: [], mxp: 0, pool: 0, gp: -pay, rare: 0, hurt: 0 }, 0, c, L.map(([i, q]) => [i, q, g, w / q])]) }
    }
    const half = (a, r) => { if (!T.signet || a.kind === 'combat' || a.idx === undefined) return 0; let q = Q.get(a.idx); if (q === undefined) { const g = (a.gear || []).find(g => g[0] === T.signet[0]); Q.set(a.idx, q = g ? this.item(this.at(this.ctx(st, a, 0, [g]), st), T.signet[1]) : 0) } return q }, Q = new Map()      // the first half of the signet ring comes only while the Gold Topaz Ring is worn
    const ci = new Float64Array(nI).fill(BIG), cm = new Float64Array(this.nF).fill(BIG); let cg = pay || BIG, cf = BIG; const tab = this.tab = Array.from({ length: this.nS }, (x, s) => [[st.xp[s], 0]])
    const lt = (s, x) => this.lt(s, x), inpOf = (r, nd) => { let c = (nd ? nd * cf : 0) + (r.gp < 0 ? -r.gp * cg : 0); for (const n of r.neg) { if (n === r.fd) continue; const i = r.it[n]; c += -r.iq[n] * Math.min(ci[i], this.mat[i] ? this.mat[i] * cg : BIG) } return c }      // (the meal that lies there is counted as nd already, and any other food does as well: what lies there may be something nobody can get, like cabbage)
    // tablets also give their experience when they are used up, in every skill: far quicker than to make some for it alone. The best action of each skill that can be done now, with every familiar and every pair: [experience they wait for, experience per second, rates, food, action, variant, marks that are missing, all requirements]
    const SM = this.SUM, team = [], teams = () => {
      const top = new Map(); for (const [a, rq, r, nd, a5] of R) { if (a5 || a.kind === 'combat' || rq.length || !(r.xp > 0) || a.skill === SM || !a.combos || a.combos.length < 2) continue; const v = (1 + inpOf(r, nd)) / r.xp, t = top.get(a.skill); if (!t || v < t[0]) top.set(a.skill, [v, a, nd]) }
      for (const [, a, nd] of top.values()) a.combos.forEach((z, c) => { if (!z.tabs.length || z.pot || z.cons.length) return; const r = this.at(this.ctx(st, a, c, []), st), x = this.xpr(a, r, SM); if (!(x > 0)) return
        const f = z.tabs.map(y => this.tabOf.indexOf(y[0])).filter(n => n >= 0), all = [...a.reqs, ...z.reqs, ...f.filter(n => !z.reqs.some(q => q[0] === 3 && q[1] === n)).map(n => [3, n, 1])], no = all.filter(q => !this.has(st, q)); if (no.every(q => q[0] === 3)) team.push([Math.max(0, ...f.map(n => T.fam[n].xp)), x, r, nd, a, c, no, all]) })
    }
    /* the rounds: prices follow from each other. What a source takes in and gives is written down as short lists of numbers first, since they are gone through up to fourteen times; one whose costs are the same as in the last round has nothing new to say, and
       once a whole round changes nothing the prices are final */
    const SG = T.signet, mat = this.mat, sell = this.sell, shelf = []; for (const [i, [, gp, q, rq, cost]] of this.shop) if (!mat[i] && !rq.some(z => z[0] === 1 && !this.has(st, z))) shelf.push([i, gp, q, cost, rq.filter(z => z[0] === 2 && !this.has(st, z))])
    const rows = R.map(([a, rq, r, nd, a5, q5]) => {
      const inn = [], out = [], marks = [], xp = []; for (const n of r.neg) if (n !== r.fd) inn.push(r.it[n], -r.iq[n]); let f = 0; for (let n = 0; n < r.iq.length; n++) if (r.iq[n] > 0) f += r.iq[n] * sell[r.it[n]]; for (let n = 0; n < r.n; n++) if (r.iq[n] > 0) out.push(r.it[n], r.iq[n])
      if (a.perfect >= 0) { const q = this.item(r, a.perfect) + this.item(r, a.out[0][0]); if (q > 0) out.push(a.out[0][0], q) } for (const [i, q] of r.marks) marks.push(i, q); if (SG && r.rare > 0) out.push(SG[2], r.rare)
      if (!rq.some(q => q[0] === 1 || q[0] === 2)) { if (r.xp > 0) xp.push(a.skill, r.xp); for (const z of r.xp2) if (z[1] > 0) xp.push(z[0], z[1]) }
      return { a, rq, r, nd: nd || 0, pay: r.gp < 0 ? -r.gp : 0, inn, out, marks, xp, f: r.gp + f, a5, q5, w: -1, g: -1, tx: null, inp: -1, ma: -1 }
    })
    const mix = this.mixtures(rows), asked = []; for (let s = 0; s < this.nS; s++) if (this.gXp[s] > st.xp[s] && T.cs.includes(s)) asked.push(s); const xb = new Float64Array(this.nS)      // xb: seconds per experience of what the goal asks for, as soon as they are known
    let hot = true; for (let rnd = 0; rnd < 14 && (hot || rnd < 6); rnd++) {
      hot = false; const less = (i, x) => { if (x < ci[i]) { ci[i] = x; hot = true } }; if (rnd === 0 && this.farm !== null) for (const [i, z] of this.farm.of) less(i, this.tilled(z, st))
      for (const [i, gp, q, cost, rq] of shelf) { let c = 0, d = 0; for (const [j, x] of cost) c += ci[j] * x; for (const z of rq) d += ci[z[1]] * z[2] / 5; less(i, (1 + gp * Math.min(cg, 1e12) + c + d) / q) }
      for (const [i, l] of this.packs) for (const [j, x] of l) less(j, ci[i] / x); { let c = BIG; for (const [i, h] of T.food) c = Math.min(c, ci[i] / h); if (c !== cf) { cf = c; hot = true } } const tr = T.skills.map(() => [])
      for (const z of rows) {
        const rq = z.rq, I = z.inn; let inp = (z.nd ? z.nd * cf : 0) + (z.pay ? z.pay * cg : 0), ma = 0, ul = 0; for (let n = 0; n < I.length; n += 2) { const i = I[n], c = ci[i], m = mat[i] ? mat[i] * cg : BIG; inp += I[n + 1] * (m < c ? m : c) }
        for (let n = 0; n < rq.length; n++) { const q = rq[n], t = q[0]; if (t === 3) ma += q[2] * cm[q[1]]; else if (t === 0) ul += lt(q[1], q[2]); else if (t === 1) ul += 3600; else if (t === 2) ul += ci[q[1]] * q[2]; else if (t === 4) ul += T.boosts[q[1]].gp * cg } if (inp > 1e17 || ma > 1e15) continue
        if (z.a5) { const w = z.w = (1 + inp) * (1 + (ul + ma) / 3600); for (const y of z.q5) less(y[0], w / y[1]); continue } const sec = 1 + inp, X = z.xp; ul += ma
        if (ul < 1e17) {
          const w = sec * (1 + ul / 3600); let got = 1; if (asked.length && z.a.kind === 'combat') { let v = 0; for (let n = 0; n < X.length; n += 2) v += xb[X[n]] * X[n + 1]; got = Math.max(0.55, 1 - 0.6 * v / sec) } if (w !== z.w || got !== z.got) {
            z.w = w; z.got = got; const O = z.out, M = z.marks; for (let n = 0; n < O.length; n += 2) { const x = w * got / O[n + 1]; if (x < ci[O[n]]) { ci[O[n]] = x; hot = true } } for (let n = 0; n < M.length; n += 2) { const x = w / M[n + 1]; if (x < cm[M[n]]) { cm[M[n]] = x; hot = true } }
            if (z.f > 0 && w / z.f < cg && this.herbal(null, z.a) && (this.barred === undefined || z.a.skill !== this.barred)) { cg = w / z.f; hot = true } if (SG && w < 4) { if (z.g < 0) z.g = half(z.a, z.r) || 0; if (z.g > 0) less(SG[1], w / z.g) }      // (it comes by the second: a source that is four times as dear as the work alone is never the best)
          }
        }
        if (!X.length) continue; if (!z.tx || rq.length || z.inp !== inp || z.ma !== ma) {
          z.tx = []; z.inp = inp; z.ma = ma; for (let n = 0; n < X.length; n += 2) { const s = X[n]; let ou = ma, own = null; for (const q of rq) if (q[0] === 0) { if (q[1] !== s) ou += lt(q[1], q[2]); else own ||= q } else if (q[0] === 4) ou += T.boosts[q[1]].gp * cg; z.tx.push(s, [own ? own[2] : 0, sec * (1 + ou / 3600) / X[n + 1]]) }
        } const V = z.tx; for (let n = 0; n < V.length; n += 2) tr[V[n]].push(V[n + 1])
      }
      for (const m of mix) {      // (m: item, recipes [row, the thing that differs, how much of it a second, how many come out], searches [row, [recipe, how much a second] ..])
        let c = BIG, b = -1; for (const [z, l] of m.gat) { if (!(z.w > 0) || z.w > 1e15) continue; let y = 0, top = 0, n = -1; for (const [k, q] of l) { const x = q / m.rec[k][2]; if (m.rec[k][0].w > 0 && m.rec[k][0].w < 1e15) { y += x; if (x > top) { top = x; n = k } } } if (y > 0 && z.w / y < c) { c = z.w / y; b = n } }
        if (b < 0) continue; const [z, j, v, q] = m.rec[b], I = z.inn; let inp = z.pay * cg, own = 0; for (let n = 0; n < I.length; n += 2) { const i = I[n], x = I[n + 1] * Math.min(ci[i], mat[i] ? mat[i] * cg : BIG); if (i === j) own = x; else inp += x } if (!(c < own)) continue
        const w = z.w * (1 + inp + c) / (1 + inp + own) / q; if (w < m.w) { m.w = w; m.b = z.a; m.v = (1 + inp + c) / q } less(m.i, w)
      }
      if (rnd === 5) teams(); for (const [l, x, r, nd, , , no] of team) { const w = (1 + inpOf(r, nd)) * (1 + no.reduce((t, q) => t + q[2] * cm[q[1]], 0) / 3600) / x; if (w < 1e15) tr[SM].push([l > st.xp[SM] ? l : 0, w]) }
      tr.forEach((l, s) => { if (!l.length) return; l.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let x0 = st.xp[s], t = 0, b = 0; const o = [[x0, 0]]; for (const [x, c] of l) { if (x > x0 && b) { t += (x - x0) * b; x0 = x; o.push([x0, t]) } if (!b || c < b) { if (x > x0 && !b) break; b = c } } if (b) o.push([Math.max(x0 + 1, this.xpt[98]), t + Math.max(1, this.xpt[98] - x0) * b])
        const p = tab[s]; let same = p.length === o.length; for (let n = 0; same && n < o.length; n++) if (p[n][0] !== o[n][0] || p[n][1] !== o[n][1]) same = false; if (!same) { tab[s] = o; hot = true } })
      for (const s of asked) { let b = BIG; for (const [x, c] of tr[s]) if (x <= this.gXp[s] && c < b) b = c; b = b < 1e12 ? b * Math.min(1, lt(s, this.gXp[s]) / 14400) : 0; if (Math.abs(b - xb[s]) > 0.01 * xb[s]) { xb[s] = b; hot = true } }
      if (!hot && rnd < 4) rnd = 4
    }
    for (const i of T.mine || []) ci[i] = st.items[i] > 1e-9 ? 0 : BIG; for (const [i, p] of T.mat) ci[i] = Math.min(ci[i], p * cg); for (const [i, , n] of T.gloves) ci[i] = this.glovePrice(st, i) / n * cg; this.ci = ci; this.cb = BIG; for (const [i, h] of T.bonepts) this.cb = Math.min(this.cb, ci[i] / h); this.cm = cm; this.cg = cg; this.cf = cf; const S = this.src_ = { item: new Map(), xp: new Map(), marks: new Map(), gp: [] }
    const push = (m, k, z) => { if (!m.has(k)) m.set(k, []); m.get(k).push(z) }
    const full = (a, a5) => a5 ? [...a.reqs, ...a.combos[a5].reqs] : a.reqs      // all that a source asks for, not only what this state lacks: these lists are also used for earlier states
    for (const [a, , r, nd, a5, q5] of R) {
      if (a.kind === 'combat') continue; const rq = full(a, a5), w = 1 + inpOf(r, nd); if (w > 1e16) continue; if (a5) { for (const y of q5) push(S.item, y[0], y.length > 2 ? [a, w / y[1], rq, a5, 0, [y[2], y[3]]] : [a, w / y[1], rq, a5]); continue }
      for (let n = 0; n < r.n; n++) if (r.iq[n] > 0) push(S.item, r.it[n], [a, w / (r.iq[n] + (a.perfect >= 0 && r.it[n] === a.out[0][0] ? this.item(r, a.perfect) : 0)), rq]); { const g = w < 4 ? half(a, r) : 0; if (g > 0) push(S.item, T.signet[1], [a, w / g, [...rq, ...this.has(st, [2, T.signet[0], 1]) ? [] : [[2, T.signet[0], 1]]]]) } for (const [i, q] of r.marks) if (q > 0) push(S.marks, i, [a, w / q, rq, 0, a.skill >= 0 ? this.xpr(a, r, a.skill) / q : 0]); const f = r.gp + r.iq.reduce((s, q, n) => q > 0 ? s + q * this.sell[r.it[n]] : s, 0); if (f > 0 && this.herbal(null, a)) S.gp.push([a, w / f, rq])
     
      if (r.xp > 0) push(S.xp, a.skill, [a, w / r.xp, rq]); for (const [s, x] of r.xp2) if (x > 0) push(S.xp, s, [a, w / x, rq])
    }
    for (const m of mix) if (m.b) for (const z of S.item.get(m.i) || []) if (z[0] === m.b && m.v < z[1]) z[1] = m.v
    { const now = new Map(), later = new Map(); for (const [l, x, r, nd, a, c, no, all] of team) {
      const v = (1 + inpOf(r, nd)) / x, z = [a, v, all, c]; if (!(v < 1e15)) continue; if (!no.length && l <= st.xp[SM]) { const b = now.get(a.skill); if (!b || v < b[1]) now.set(a.skill, z); continue }
      const w = v + no.reduce((t, q) => t + q[2] * cm[q[1]], 0) / 3e4, b = later.get(l) || []; if (!(w < 1e15)) continue; b.push([w, z]); b.sort((p, q) => p[0] - q[0]); b.length = Math.min(2, b.length); later.set(l, b) }
      for (const z of now.values()) push(S.xp, SM, z); for (const b of later.values()) for (const [, z] of b) push(S.xp, SM, z) }      // later: the best two of every level that familiars wait for
    this.fill_ = []; for (const [a, rq, r, nd] of R) if (a.m >= 0 && r.pool > 0 && a.kind !== 'course' && !rq.some(q => q[0] === 1)) (this.fill_[a.skill] ||= []).push([(1 + inpOf(r, nd)) / r.pool, a, a.reqs.filter(q => q[0] !== 1)]); for (const l of this.fill_) if (l) l.sort((a, b) => a[0] - b[0])
    this.mway = []; const mc = this.mcost = new Float64Array(this.nM).fill(BIG); for (const [a, rq, r, nd] of R) if (a.m >= 0 && r.mxp > 0) { const w = 1 + inpOf(r, nd) + rq.reduce((t, q) => t + (q[0] === 3 ? q[2] * cm[q[1]] / 1e5 : q[0] === 4 ? T.boosts[q[1]].gp * cg / 1e5 : 0), 0); if (r.per) { for (const [m, x] of r.per) if (x > 0) (this.mway[m] ||= []).push([0.6 * w / x, a]); continue } mc[a.m] = Math.min(mc[a.m], w / r.mxp); (this.mway[a.m] ||= []).push([w / r.mxp, a]) }
    if (!pay && this.gainful(st, true) < 0.95 * this.cg && this.gainful(st, false)) return this.estimate(st)      // (once more with the price of money that was just found)
    this.live_ = new Map(); this.openings()      // (exact: worked out as it will be played, not only an estimate)
  }
  /* What has several recipes that differ in one thing (Devil: a gem of five kinds) while one search brings several of these things at once: the price is that of the mixture, not of the cheapest recipe alone. rows: the sources of estimate() */
  mixtures(rows) {
    let K = this.blends_; if (!K) {
      K = this.blends_ = new Map(); const by = new Map(); for (const a of this.T.acts) if (a.kind === 'artisan' && a.key && this.T.tiers[a.key] && a.out && a.out.length && a.inp && a.inp.length) { const i = a.out[0][0]; if (!by.has(i)) by.set(i, []); by.get(i).push(a) }
      for (const [i, l] of by) { if (l.length < 2) continue; const all = l.map(a => a.inp.map(q => q[0])), own = all.map(x => x.filter(j => !all.every(y => y.includes(j)))); if (own.every(x => x.length === 1)) K.set(i, new Map(l.map((a, n) => [a.key, own[n][0]]))) }
    }
    const o = []; for (const [i, l] of K) {
      const rec = [], at = new Map(); for (const z of rows) { if (z.a5) continue; const j = l.get(z.a.key); if (j === undefined || at.has(j)) continue; const I = z.inn, O = z.out; let v = 0, q = 0; for (let n = 0; n < I.length; n += 2) if (I[n] === j) v += I[n + 1]; for (let n = 0; n < O.length; n += 2) if (O[n] === i) q = Math.max(q, O[n + 1]); if (v > 0 && q > 0) { at.set(j, rec.length); rec.push([z, j, v, q]) } } if (rec.length < 2) continue
      const gat = []; for (const z of rows) { if (z.a.kind === 'artisan' && !z.a5) continue; const g = []; if (z.a5) { for (const y of z.q5) if (at.has(y[0])) g.push([at.get(y[0]), y[1]]) } else { const O = z.out; for (let n = 0; n < O.length; n += 2) if (at.has(O[n])) g.push([at.get(O[n]), O[n + 1]]) } if (g.length > 1) gat.push([z, g]) } if (gat.length) o.push({ i, rec, gat, w: BIG, v: BIG, b: null })
    } return o
  }
  /* the fights of estimate() by tier list, for these combat levels (in steps) and the gear that would be worn: in a long plan most moments have them in common, and bonuses of other kinds change them only a little */
  wars(st, eq) { const M = this.wars_ ||= new Map(), lv = this.levels(st).map(l => l > 97 ? l : Math.max(1, l < 10 ? l - l % 3 : l - l % 8 + 3)); let k = lv.join(); for (const sid of ['Slash', 'Rapid', 'Magic', 'Block']) if (this.T.styles[sid]) { const r = this.fight(st, this.typical(sid, lv), lv, eq, eq.k, () => true); k += '|' + (typeof r === 'string' ? r : r.worn.join()) } let o = M.get(k); if (o) M.delete(k); else o = new Map(); M.set(k, o); if (M.size > 40) M.delete(M.keys().next().value); return o }
  /* mining with the gloves that bring a gem with every action: [action, variant, gloves, charges of a pair] of a tier list. All single ores give the same gems */
  bygems(l) { const m = this.gems_ ||= new Map(); let o = m.get(l); if (!o) { o = []; for (const n of l) { const a = this.T.acts[n], c = this.T.gems && a.kind === 'mining' && !a.key.includes('&') && a.combos ? a.combos.findIndex(c => !c.pot && !c.tabs.length && !c.cons.length && c.use.length === 1 && this.glove.has(c.use[0]) && this.T.items[c.use[0]].endsWith(':Gem_Gloves')) : -1; if (c > 0) o.push([a, c, a.combos[c].use[0], this.glove.get(a.combos[c].use[0])[2]]) } m.set(l, o) } return o }
  /* gloves are bought by the pair: what n of an item cost more than by the share (less when there are charges left), in seconds. z: a source with [gloves, charges for one] */
  paired(st, z, n) { if (!z[5]) return 0; const [g, w] = z[5], G = this.glove.get(g), c = this.glovePrice(st, g) * (this.cg_ ?? this.cg), need = n * w; return (Math.max(0, Math.ceil((need - st.items[g]) / G[2] - 1e-9)) - need / G[2]) * c }
  /* cooking with the synergy of Mole and Pig: every meal that fails gives coal, several times as much as mining. [action, variant] of a tier list */
  bycook(l) { const m = this.broils_ ||= new Map(); let o = m.get(l); if (!o) { o = []; for (const n of l) { const a = this.T.acts[n], c = a.kind === 'gather' && a.combos ? a.combos.findIndex(c => !c.pot && !c.use.length && !c.cons.length && c.mods.some(z => z[0] === 'fishingCookedChance')) : -1; if (c > 0) o.push([a, c]) } m.set(l, o) } return o }
  bycoal(l) { const m = this.coals_ ||= new Map(); let o = m.get(l); if (!o) { o = []; for (const n of l) { const a = this.T.acts[n], c = a.kind === 'cooking' && a.combos ? a.combos.findIndex(c => !c.pot && !c.use.length && c.mods.some(z => z[0] === 'flatCoalGainedOnCookingFailure')) : -1; if (c > 0) o.push([a, c]) } m.set(l, o) } return o }
  /* seconds to train skill s to x experience from the time of the prices on. The prices of a moment only know what can be done at that moment: fights with the present gear and levels, no bonuses, no pool. So never more than what the stored plans need from the same level on (T.pace: when every level of every skill is reached for the first time in any of them) */
  lt(s, x) { const l = this.tab[s]; let t = BIG; for (let n = 1; n < l.length; n++) if (x <= l[n][0] + 1e-6) { t = l[n - 1][1] + (x - l[n - 1][0]) / Math.max(l[n][0] - l[n - 1][0], 1e-9) * (l[n][1] - l[n - 1][1]); break } return Math.min(t, Math.max(0, this.soon(s, x) - this.soon(s, l[0][0]))) }
  soon(s, x) { const p = this.T.pace && this.T.pace[s]; if (!p || !(p[99] > 0)) return x > this.start_.xp[s] ? BIG : 0; const L = Math.min(98, this.level(x)), a = this.X(L), b = this.X(L + 1); return p[L] + (x - a) / (b - a) * (p[L + 1] - p[L]) }
  /* a monster of about the own combat level: what would be worn against it tells whether new equipment matters */
  typical(sid, lvA) {
    const T = this.T, L = (this.typ_ ||= {})[sid] ||= T.acts.filter(a => a.kind === 'combat' && a.style === sid && a.dung === undefined && a.tasks === undefined && !a.event && T.mon[a.mon].canSlayer && !T.mon[a.mon].area).sort((x, y) => T.mon[x.mon].clv - T.mon[y.mon].clv), lv = 1.3 * Math.max(...lvA); let n = 0; while (n + 1 < L.length && T.mon[L[n + 1].mon].clv <= lv) n++; return L[n]
  }
  live(st) {
    // sources are estimates: levels in steps (new pieces come at every fifth) and only the pieces that would be worn decide whether they are computed anew
    const lvA = this.levels(st).map(l => l < 10 || l > 98 ? l : l - l % 5 + (l < 60 && l % 5 > 2 ? 3 : 0)), eq = this.worn(st), ek = eq.k; let k = lvA.join(); for (const sid of ['Slash', 'Rapid', 'Magic', 'Block']) if (this.T.styles[sid]) { const r = this.fight(st, this.typical(sid, lvA), lvA, eq, ek, () => true); k += '|' + (typeof r === 'string' ? r : r.worn.join()) } for (const q of this.gates ||= [...new Map(this.T.acts.filter(a => a.kind === 'combat').flatMap(a => a.reqs).map(q => [q.join(), q])).values()]) k += this.has(st, q) ? 1 : 0; const M = this.live_, A = this.alive_ ||= new Map(); let S = M.get(k); if (S) { A.delete(S); A.set(S, M); return S } const max = +process.env.LIVE || 100; if (A.size >= max) { const [z, m] = A.entries().next().value; A.delete(z); m.delete(z.k) } S = { k, st, lvA, eq, kits: { melee: [[eq, ek, []]] }, acts: new Map(), memo: new Map() }; M.set(k, S); A.set(S, M); return S
  }
  /* fights that can give something at the state of S: only those are computed, on demand. [action, seconds per unit, requirements, variant] */
  sources(S, t, w) {
    const T = this.T, key = t === 'gp' ? t : t + w; let l = S.memo.get(key); if (l) return l; S.memo.set(key, l = [])
    if (!this.byItem) {
      this.fights_ = T.acts.filter(a => a.kind === 'combat'); this.byItem = new Map(); this.byXp = new Map(); const push = (m, k, z) => { if (!m.has(k)) m.set(k, []); m.get(k).push(z) }, loot = new Map()
      for (const a of this.fights_) {
        if (a.tasks !== undefined) { push(this.byItem, T.coins, a); for (let q = 0; q <= a.tasks; q++) push(this.byItem, T.slay[q].done, a); push(this.byXp, this.SLAY, a); continue } if (a.event) { for (const [i] of T.event.loot) push(this.byItem, i, a); push(this.byItem, T.event.done, a); for (const k of new Set(T.event.parts.flatMap(([, b]) => T.dung[b.dung].mons.flatMap(([m]) => [T.mon[m].kill, ...(T.mon[m].killw || []).map(z => z[0])])))) if (k !== undefined) push(this.byItem, k, a); if (T.event.pet >= 0) push(this.byItem, T.event.pet, a); continue }      // far too long to be trained with
        const m = T.mon[a.mon]; let it = loot.get(a.mon); if (!it) { it = new Map(m.loot.map(([i]) => [i, 1])); if (m.bones) it.set(m.bones[0], 1); this.unpack(it); const t = this.tierOf(m); if (t >= 0) { it.set(T.coins, 1); for (let q = 0; q <= t; q++) it.set(T.slay[q].done, 1) } if (a.dung !== undefined && T.dung[a.dung].bones) for (const [n] of T.dung[a.dung].mons) if (T.mon[n].bones) it.set(T.mon[n].bones[0], 1); for (const n of a.dung !== undefined ? [a.mon, ...T.dung[a.dung].mons.map(z => z[0])] : [a.mon]) { const x = T.mon[n]; if (x.kill !== undefined) it.set(x.kill, 1); for (const [k] of x.killw || []) it.set(k, 1) } if (T.signet) it.set(T.signet[0], 1).set(T.signet[2], 1); for (const i of [...it.keys()]) if (this.bonePt[i] > 0 && i !== T.pp) it.set(T.pp, 1); for (const [i] of m.pets || []) it.set(i, 1); const pd = a.dung !== undefined && (T.petDung[T.dung[a.dung].id] || T.petDung[T.dung[a.dung].id.replace(/\/\w+$/, '')]); if (pd) it.set(pd[0], 1); loot.set(a.mon, it) } for (const i of it.keys()) push(this.byItem, i, a)
        for (const s of new Set([a.skill, ...T.styles[a.style].gain.map(z => z[0]), this.HP, this.PRAY])) push(this.byXp, s, a); if (a.slayer || this.tierOf(m) >= 0) push(this.byXp, this.SLAY, a)
      }
    }
    const coin = t === 'item' && (w === T.coins || T.slay.some(z => z.done === w)), kind = t !== 'item' ? '' : T.killw?.[w] !== undefined ? 'w' + T.killw[w] : w === T.pp ? 'neck' : T.signet && w === T.signet[2] ? 'half' : '', ps = t === 'item' && this.byItem.get(w) === undefined ? this.cs.find(k => T.petOf[k].some(z => z.i === w)) : undefined, wish = t === 'xp' ? w === this.SLAY ? '' : 'xp' : t === 'gp' ? 'loot' : t !== 'item' || ps !== undefined ? '' : coin || !/^melvor/.test(T.items[w]) ? 'kills' : 'loot', put = a => { let n = 0; for (const [r, c, rq, v, f] of this.fightsOf(S, a, coin && a.tasks !== undefined ? 'coins' : kind || wish)) {
      const y = t === 'gp' ? f : t === 'item' ? this.item(r, w) : t === 'marks' ? this.mark(r, w) : this.xpr(a, r, w); if (y > 0) { l.push(t === 'item' || t === 'gp' ? [a, c / y, rq, v, undefined, undefined, r, y] : [a, c / y, rq, v]); n = 1 }
    } return n }
    const L = (t === 'gp' ? this.fights_ : t === 'item' ? ps === undefined ? this.byItem.get(w) : this.byXp.get(ps) : t === 'xp' ? this.byXp.get(w) : t === 'marks' ? [...new Set(T.fam[w].skills.flatMap(s => this.byXp.get(s) || []))] : null) || []; if (L.length < 24) { const v = kind || ps !== undefined || L.length < 4 ? null : L.map(a => this.quick(S, a, false, t === 'item' ? w : -1)), top = v ? Math.max(...v) : 0; if (top > 0) L.forEach((a, n) => { if (v[n] >= NEAR * top) put(a) }); if (!l.length) for (const a of L) put(a); return l }      // (far behind by the quick estimate: not worked out)
    // of the many fights for experience, money or slayer coins (hitpoints of the enemies) only the best of every style by a quick estimate are worked out
    const by = new Map(), one = t === 'item' || t === 'gp' || t === 'xp' && (w === this.HP || w === this.SLAY || w === this.PRAY), few = coin ? 0.5 * FEW : t === 'gp' ? 0.75 * FEW : one ? 1.5 * FEW : FEW; for (const a of L) { const v = this.quick(S, a, t === 'gp', t === 'item' && ps === undefined && !coin ? w : -1); const k = coin ? a.tasks !== undefined ? 1 : 0 : one ? 0 : a.style; if (v > 0) { if (!by.has(k)) by.set(k, []); by.get(k).push([v, a]) } } for (const z of by.values()) { z.sort((x, y) => y[0] - x[0]); let n = 0; for (const [v, a] of z) if (n > 2 && v < NEAR * z[0][0] || (n += put(a)) >= few) break } return l
  }
  /* hitpoints (or money) per second of a fight, from accuracy, strength and speed against its defences; less the food, runes and ammunition it costs; no familiars, prayers or special attacks of our own */
  quick(S, a, money, item = -1) {
    if (a.tasks !== undefined) return this.has(S.st, a.reqs[0]) ? 0.9 * Math.max(...this.tierAct[a.tasks][a.style].map(b => this.quick(S, b, money, item))) : 0
    const T = this.T, at = T.styles[a.style].at, p = (S.power ||= {})[a.style] ??= this.power(S, a.style); if (!p || !a.reqs.every(q => q[0] !== 0 || this.has(S.st, q))) return 0; let t = 0, y = 0
    for (const [k, n] of a.dung === undefined ? [[a.mon, 1]] : T.dung[a.dung].mons) { const m = T.mon[k]; const d = p.def[m.off[3]], tk = m.hp / (this.hit(p.acc, m.eva[at]) * (p.minh + p.mh) / 2 * T.tri[at][m.off[3]] * (1 - m.res / 100)) * p.iv / 1000 + p.iv / 2000; let e = 0; if (d) { let q = 1, h = this.hit(m.off[0], d.ev) * m.off[1] / 2; for (const x of m.sp || []) q -= x.p; h *= Math.max(0, q); for (const x of m.sp || []) h += x.p * x.n * (x.cant ? 1 : this.hit(m.off[0], d.ev)) * x.dmg.reduce((s, [k, v]) => s + (k === 'Normal' ? v / 100 * m.off[1] / 2 : k === 'AFixed' ? v * NUM : 0), 0); e = Math.max(0, h * (1 - d.red) * 1000 / m.off[2] - d.hp / 100 / d.regs) / NUM } t += n * (tk * (1 + p.use + e * this.cf) + 3); y += n * (money ? 0 : item >= 0 ? a.dung === undefined || T.dung[a.dung].bones && m.bones && (item === m.bones[0] || item === T.pp) ? this.drops(m).get(item) || 0 : 0 : m.hp) }
    if (item >= 0 && a.dung !== undefined) y += this.drops(T.mon[a.mon]).get(item) || 0      // (the chest at the end)
    if (money) { const m = T.mon[a.mon]; y = m.worth_ ??= m.gp + m.lc * this.loots(m).reduce((s, [i, q]) => s + q * this.sell[i], 0) + (m.bones ? m.bones[1] * this.sell[m.bones[0]] : 0); if (at === 'ranged' && T.rich && S.st.items[this.conf ??= T.items.indexOf('melvorF:Confetti_Crossbow')] >= 1) y += m.hp / 1000 * Math.max(T.rich.lo, Math.min(T.rich.hi, S.st.gp * T.rich.per)) } return y / t
  }
  drops(m) { if (m.dr_) return m.dr_; const o = new Map(); for (const [i, q] of this.loots(m)) o.set(i, q * m.lc); if (m.bones) { const b = new Map([[m.bones[0], m.bones[1]]]); this.unpack(b); for (const [i, q] of b) { o.set(i, (o.get(i) || 0) + q); if (this.bonePt[i] > 0) o.set(this.T.pp, (o.get(this.T.pp) || 0) + 2 * q * this.bonePt[i]) } } if (this.T.signet) o.set(this.T.signet[0], m.clv / 500000).set(this.T.signet[2], m.clv / 500000); for (const [i, q] of m.pets || []) o.set(i, q); if (m.kill !== undefined) o.set(m.kill, 1); for (const [k] of m.killw || []) o.set(k, 1); return m.dr_ = o }
  loots(m) { const o = new Map(m.loot); this.unpack(o); return [...o] }
  power(S, sid) {      // accuracy and strength with the first weapon, from a fight that is won
    const T = this.T, at = T.styles[sid].at, kit = (S.kits[at] ||= this.kits(S.st, S.lvA, S.eq, at))[0]; if (!kit) return null; const easy = (this.easy_ ||= {})[sid] ||= this.fights_.filter(a => a.style === sid && a.dung === undefined && a.tasks === undefined && !a.event).sort((x, y) => T.mon[x.mon].clv - T.mon[y.mon].clv)
    let o = null; const def = {}; for (const a of easy) { const k = T.mon[a.mon].off[3]; if (def[k]) continue; const r = this.fight(S.st, a, S.lvA, kit[0], kit[1], this.finite, 0); if (typeof r === 'string') continue; if (!o) { o = { ...r.stats, def, use: 0 }; for (const n of r.neg) if (!this.foodHeal[r.it[n]]) o.use -= r.iq[n] * Math.min(this.ci[r.it[n]], this.mat[r.it[n]] ? this.mat[r.it[n]] * this.cg : BIG) }      // use: runes and ammunition
      def[k] = r.stats; if (Object.keys(def).length > 2) break } return o
  }
  fightsOf(S, a, kind = '') { const l = S.acts.get(kind + a.idx); if (l) return l; const b = this.blur; this.blur = 2; try { return this.fightsOf_(S, a, kind) } finally { this.blur = b } }
  fightsOf_(S, a, kind) {      // kind: only the variants that wear a certain piece (extraVars)
    const l = []; S.acts.set(kind + a.idx, l); const st = S.st; if (!a.reqs.every(q => this.has(st, q))) return l
    const tier = this.tierOf(this.T.mon[a.mon]), at = this.T.styles[a.style].at, kit = S.kits[at] ||= this.kits(st, S.lvA, S.eq, at)
    const aim = WISHES[kind]; if (aim) kind = ''; const X = kind === 'coins' ? [] : (S.extra ||= {})[kind + at] ??= this.extraVars(st, at, kind), L = kind && kind !== 'coins' ? [] : kit.flatMap(k => [...this.pairs(st, at), ...(at === 'melee' ? S.money ??= this.money(st) : [])].map(c => [k, c])); for (const c of X) L.push([[S.eq, S.ek ||= S.eq.join(','), this.vars[c].reqs.filter(q => !this.has(st, q))], c])
    const lam = a.event ? 0 : (aim || (kind === 'coins' ? WISHES.kills : kind ? WISHES.loot : [0, 1, 2]))[this.cf < 0.1 ? 1 : this.cf > 0.7 ? 2 : 0]; for (const [[e2, ek2, rq], c9] of L) { const c0 = lam ? this.vary(this.vars[c9], { lam }) : c9; for (const c of tier > 0 && this.level(st.xp[this.SLAY]) >= this.T.slay[tier].level ? [c0, this.onTask(c0)] : kind === 'coins' ? [this.vary(this.vars[c0], { acc: -1 })] : a.tasks !== undefined && this.cf >= 0.1 ? [c0, this.vary(this.vars[c0], { acc: this.cf > 0.7 ? -20 : this.cf > 0.3 ? -15 : -12 })] : [c0]) {
      const r = this.fight(st, a, S.lvA, e2, ek2, rq.length ? this.finiteOpen : this.finite, c); if (typeof r === 'string') continue
      let w = 1 + (r.need ? r.need * this.cf : 0) + r.pp * this.cb, f = r.gp; for (const n of r.neg) w += -r.iq[n] * Math.min(this.ci[r.it[n]], this.mat[r.it[n]] ? this.mat[r.it[n]] * this.cg : BIG); if (w > 1e15) continue
      for (let n = 0; n < r.n; n++) if (r.iq[n] > 0) f += r.iq[n] * this.sell[r.it[n]]; l.push([r, w, rq, c, f])
    } } return l
  }
  /* fight a is lost because of what an obstacle of the course takes away (hitpoints, resistance, damage, ..): the obstacle to build in its place, or -1 */
  burden(st, a, vi) {
    const T = this.T, act = this.thorns.filter(o => st.own[o]); if (!act.length) return -1; const lv = this.levels(st), eq = this.worn(st), won = off => { const own = st.own.slice(); for (const o of off) own[o] = 0; return typeof this.fight({ ...st, own, cm: undefined, ok: 0 }, a, lv, eq, undefined, this.finite, vi) !== 'string' }, must = a.event ? act.filter(o => this.stings.includes(o)) : []
    if (!must.length && (won([]) || !won(act))) return -1; const o = must.length ? must[0] : act.find(o => won([o])) ?? act[0], c = T.obst[this.obstSlot[o]].filter(q => !this.thorns.includes(q) && T.boosts[q].ok && !this.noBuy[q]).map(q => [1 + this.price(q, st) + this.ulock(st, T.boosts[q].reqs), q]).filter(z => z[0] < 1e16); return c.length ? this.pick(c)[1] : -1
  }
  /* the fight a (variant vi) is lost at state st with the own gear, or with the levels lv and the pieces l besides: worked out as it is played, only food, runes and the like are taken as given. An estimate says that far more fights
     are won (who is stunned again and again while every blow takes maximum hitpoints), and what is chosen by it would be lost and chosen again */
  futile(st, a, vi = 0, lv = this.levels(st), l = NOGEAR) {
    if (a.kind !== 'combat' || a.event || a.tasks !== undefined) return false; const eq = this.worn(st), more = l.length ? [...eq, ...this.T.eq.map((e, n) => n).filter(n => l.includes(this.T.eq[n].i) && !eq.includes(n))].sort((x, y) => x - y) : eq
    return this.fight(st, a, lv, more, undefined, this.finiteTrue, vi) === 'no'
  }
  /* a fight of the plan that is lost now, but was won with the pieces `kit` before: the first one of them that is not there any more and without which it stays lost, or -1 */
  missing(st, a, vi, kit) {
    if (!kit || !a.reqs.every(q => this.has(st, q))) return -1; const lv = this.levels(st), gone = kit.filter(i => st.items[i] < 1 - 1e-9), won = l => { const s = this.copy(st); for (const i of l) s.items[i] = 1; s.cm = undefined; s.ok = 0; return typeof this.fight(s, a, lv, this.worn(s), undefined, this.finiteTrue, vi) !== 'string' }
    if (!gone.length || !won(gone)) return -1; let l = gone.sort((x, y) => this.unit(y) - this.unit(x)); for (const i of l.slice()) { const r = l.filter(j => j !== i); if (won(r)) l = r } return l.length ? l[0] : -1
  }
  /* a fight of the plan (action a, variant vi) that is lost by a hair: the plan was changed further up and a level is missing now. The blocks that train the one to three levels with which it is won again, or null. Other gear would take far longer */
  nearly(st, a, vi) {
    const lv = this.levels(st), eq = this.worn(st), won = l => typeof this.fight(st, a, l, eq, undefined, this.finiteTrue, vi) !== 'string', c = []; if (this.cs.length !== lv.length || !a.reqs.every(q => this.has(st, q)) || won(lv)) return null
    for (const d of [1, 2, 3]) { for (const [n, s] of this.cs.entries()) if (lv[n] + d <= 99) { const l = Array.from(lv); l[n] += d; if (won(l)) c.push([1 + this.train_t(st, s, this.X(l[n])), s, this.X(l[n]) + 1e-3]) } if (c.length) break }
    if (!c.length) { const l = Array.from(lv, x => Math.min(99, x + 1)); if (!won(l)) return null; const o = []; for (const [n, s] of this.cs.entries()) if (l[n] > lv[n]) { const k = l[n]; l[n] = lv[n]; if (won(l)) continue; l[n] = k; const z = this.trainer(st, s, this.X(k) + 1e-3); if (!z) return null; o.push(...z); o.t = (o.t || 0) + this.train_t(st, s, this.X(k)) } return o }
    const b = this.pick(c), o = b[0] < 1e15 ? this.trainer(st, b[1], b[2]) : null; if (o) o.t = b[0]; return o
  }
  /* seconds that the fights r take to give n pieces of item i, with their food and what else they use up */
  effort(r, [i, n]) { const q = this.item(r, i); if (!(q > 0)) return 0; let w = 1 + (r.need ? r.need * Math.min(this.cf, 0.5) : 0) + r.pp * this.cb; for (const z of r.neg) w -= r.iq[z] * Math.min(this.ci[r.it[z]], this.mat[r.it[z]] ? this.mat[r.it[z]] * this.cg : BIG); return Math.min(1e9, w * n / q) }      // (0.5 s for a hitpoint: what food costs at the most by the time that such fights are won)
  /* what it takes to win a fight that is lost now: [estimated seconds, blocks to insert, action], one entry per style and level */
  chances(st, a0, wide = false, piece = -1, want = null) {      // this.hasty: only one style, levels and prices in big steps (a try of the search, hundreds of fights would be worked out otherwise). wide: with more levels in every combat skill, not only in those the style trains (asked for when nothing else wins). piece: has to be worn. want: [item, how many]: then what the fights for it take counts, too, and higher levels are looked at as long as that saves more than they take
    if (a0.event) return this.siege(st, a0)
    const vi = piece < 0 ? undefined : this.variant([], -1, 0, [], -1, -1, -1, -1, [piece]), type = piece < 0 ? '' : this.T.eq.find(e => e.i === piece).atype || ''
    const T = this.T, lv0 = this.levels(st).slice(), own = this.worn(st), out = [], [c, mod, mon] = a0.key.split(':'); if (this.cs.length !== lv0.length) return out; const far = a0.event ? 1 : 0, st_ = far ? { ...st, own: st.own.map((x, g) => this.thorns.includes(g) ? 0 : a0.reqs.some(q => q[0] === 4 && q[1] === g) ? 1 : x), cm: undefined, ok: 0 } : st      // an event asks for a pillar: seen as if it stood already, and only with the levels of now and 99, each look takes seconds
    const rq = a0.reqs.filter(q => !this.has(st, q)), won = q => q[0] === 2 && (T.items[q[1]].startsWith('cleared:') || !(this.unit(q[1]) < 1e16) && (this.shop.has(q[1]) ? this.shop.get(q[1])[3].some(won) : this.byItem?.has(q[1]))), top = wide || this.rng.next() < 0.03 ? Infinity : this.tall(a0), base = 4e5 * rq.filter(q => won(q) && !T.items[q[1]].startsWith('cleared:')).length + this.ulock(st, rq.map(q => won(q) ? [2, q[1], 0] : q))      // base: what the place asks for; what fights give that cannot be won yet counts little more than training
    for (const [t, s, x] of rq) { const n = t === 0 ? this.cs.indexOf(s) : -1; if (n >= 0) lv0[n] = Math.max(lv0[n], this.level(x)) }      // the levels the place itself asks for have to be there anyway, and with them more can be worn
    const wall = this.walls(st, a0), haste = this.hasty && !far, late = () => this.due && Date.now() > this.due; for (const sid of haste ? [this.rng.of(Object.keys(T.styles).filter(z => T.tiers[[c, mod, mon, z].join(':')] && !(type && T.styles[z].at !== type)))].filter(z => z) : Object.keys(T.styles)) {
      const l = T.tiers[[c, mod, mon, sid].join(':')]; if (!l || type && T.styles[sid].at !== type) continue; let low = BIG, worse = 0; const a = T.acts[l[0]], grow = new Set(wide ? this.cs : [a.skill, ...T.styles[sid].gain.map(z => z[0]), ...(T.styles[sid].at === 'melee' ? this.cs.filter(s => /Attack|Strength/.test(T.skills[s])) : []), this.HP, ...this.cs.filter(s => /Defence/.test(T.skills[s]))]); let hits = 0; const grim = vi === undefined && (a.dung === undefined ? T.mon[a.mon].afflict : T.dung[a.dung].mons.some(z => T.mon[z[0]].afflict))
      for (let L = wide ? 70 : 1; L <= 99 && (hits < 3 || want && worse < 2) && !late(); L += far ? 98 : haste ? (L < 10 ? 19 : L < 80 ? 20 : 19) : L < 10 ? 9 : L < 95 ? 5 : 4) {
        const lvA = lv0.map((x, n) => grow.has(this.cs[n]) ? Math.max(x, L) : x), can = e => e.reqs.every(([s, q]) => q <= (lvA[this.cs.indexOf(s)] ?? 1)); if (L > (wide ? 70 : 1) && lvA.every((x, n) => x === lv0[n])) continue; const high = lvA.every((x, n) => x >= 90 || !grow.has(this.cs[n]))
        const up = grow_ => { let t = 0; lvA.forEach((x, n) => { if (x > lv0[n]) t += this.train_t(st, this.cs[n], this.X(x)) }); return Math.max(0, t) }, tl = up(); if (!(tl < 1e16)) break
        const train = this.cs.flatMap((s, n) => lvA[n] > lv0[n] ? [[s, this.X(lvA[n]) + 1e-6]] : []); let any = false
        for (const price of far ? [0, 1e15, 1e18, 1e19] : haste ? [0, 1800, 1e5, 1e15] : high ? [0, 1800, 36000, 3e5, 1e15, 1e16] : [0, 1800, 36000, 3e5, 1e15]) {      // with what is there, with pieces up to a price, and last with some pieces from fights that are lost now themselves
          const eq = price ? T.eq.map((_, n) => n).filter(n => own.includes(n) || can(T.eq[n]) && ((this.shop.has(T.eq[n].i) ? this.recipe(st, T.eq[n].i) : this.unit(T.eq[n].i)) < Math.min(price, 1e16) && price < 1e19 || price > 1e15 && (price < 1e18 ? (wide || this.rng.next() < 0.7) && !this.shut_?.has(T.eq[n].i) && this.deep(T.eq[n].i) <= top && !wall?.(T.eq[n].i) : (price > 1e18 || (T.eq[n].mods || []).some(m => m[0] === 'flatSlayerAreaEffectNegation' && m[1] > 0)) && !T.eq[n].only && !T.event.loot.some(z => z[0] === T.eq[n].i) && (this.shop.has(T.eq[n].i) || this.byItem?.has(T.eq[n].i) || this.unit(T.eq[n].i) < 1e16) && !wall?.(T.eq[n].i)))) : own; let f = this.fight(st_, a, lvA, eq, undefined, vi === undefined ? this.finite : this.finiteOpen, vi); if (typeof f === 'string') continue; if (grim) { f = this.fight(st_, a, lvA, eq, undefined, this.finiteTrue); if (typeof f === 'string') continue }
          const get = price ? (f.wear || f.worn).filter(i => st.items[i] < 1 - 1e-9) : []; get.n = get.map(i => { let q = 0; if (this.stack[i]) for (let z = 0; z < f.n; z++) if (f.it[z] === i) q += f.iq[z]; return Math.max(1, Math.ceil(-1.1 * q / f.aps)) }); const all = 1 + base + tl + get.reduce((t, i) => t + Math.min(this.shop.has(i) ? this.recipe(st, i) : this.unit(i), 4e5), 0) + (want ? this.effort(f, want) : 0); out.push([all, train, get, a]); if (!any) worse++; if (all < 0.99 * low) { low = all; worse = 0 } any = true; if (!price || far) break
        } if (any) hits++
      }
    } return out.length || wide || far || haste || late() ? out : this.chances(st, a0, true, piece, want)
  }
  /* the same for an event: its rounds with every level at 99 and all that can be worn. Of these pieces the ones that are hardest to get go first, each one that is not missed, then every level comes down as far as it can, the slowest one first */
  siege(st, a) {
    const T = this.T, lv0 = this.levels(st).slice(), own = this.worn(st).slice(), at = new Map(T.eq.map((e, n) => [e.i, n])), lv = lv0.map(() => 99), cost = i => { const c = this.shop.has(i) ? this.recipe(st, i) : this.unit(i); return c < 1e15 ? c : 1e15 * (2 + Math.min(1e7, this.deep(i))) }, loot = new Set(T.event.loot.map(z => z[0]))
    const st_ = { ...st, own: st.own.map((x, g) => this.thorns.includes(g) ? 0 : a.reqs.some(q => q[0] === 4 && q[1] === g) ? 1 : x), cm: undefined, ok: 0 }, won = (lv, l) => { const r = this.fight(st_, a, lv, l.map(z => z), undefined, this.finiteOpen); return typeof r === 'string' ? null : r }      // it asks for a pillar: seen as if it stood already
    const rq = a.reqs.filter(q => !this.has(st, q)), base = this.ulock(st, rq.map(q => q[0] === 2 ? [2, q[1], 0] : q)); let get = [], f = null; const set = l => [...own, ...l.map(i => at.get(i))], M = SIEGES.get(T) || new Map(), id = a.key + '|' + own.join() + '|' + lv0.join() + '|' + st.own.join(), had = M.get(id); SIEGES.set(T, M); if (had) { if (!had.lv) return []; get = had.get.slice(); f = true; had.lv.forEach((x, n) => { lv[n] = x }) } else f = won(lv, own); const keep = lv => { if (M.size > 300) M.clear(); M.set(id, { get: get.slice(), lv: lv && lv.slice() }) }
    if (!f) {
      f = won(lv, T.eq.map((_, n) => n).filter(n => own.includes(n) || !T.eq[n].only && !loot.has(T.eq[n].i) && (this.shop.has(T.eq[n].i) || this.byItem?.has(T.eq[n].i) || this.unit(T.eq[n].i) < 1e16))); if (!f) { keep(null); return [] }
      const c = new Map([...new Set(f.wear || f.worn)].filter(i => st.items[i] < 1 - 1e-9 && at.has(i)).map(i => [i, cost(i)])); get = [...c.keys()].sort((x, y) => c.get(y) - c.get(x)); if (!won(lv, set(get))) { keep(null); return [] } const drop = l => { const m = new Set(l), r = get.filter(j => !m.has(j)); if (r.length && won(lv, set(r))) get = r; else if (l.length > 1) { const h = l.length >> 1; drop(l.slice(0, h)); drop(l.slice(h)) } }; drop(get.slice()); get.sort((x, y) => c.get(x) - c.get(y))
    }
    const l = set(get), up = n => this.train_t(st, this.cs[n], this.X(lv[n])); if (had) { } else if (won(lv0, l)) lv0.forEach((x, n) => { lv[n] = x }); else for (const n of lv.map((_, n) => n).filter(n => lv0[n] < 99).sort((x, y) => up(y) - up(x))) { let lo = lv0[n], hi = 99; while (lo < hi) { const m = (lo + hi) >> 1, q = lv.slice(); q[n] = m; if (won(q, l)) hi = m; else lo = m + 1 } lv[n] = hi }
    if (!had) keep(lv)
    const train = this.cs.flatMap((s, n) => lv[n] > lv0[n] ? [[s, this.X(lv[n]) + 1e-6]] : []), tl = lv.reduce((t, L, n) => t + (L > lv0[n] ? up(n) : 0), 0); get.n = get.map(() => 1); return tl < 1e16 ? [[1 + base + tl + get.reduce((t, i) => t + Math.min(cost(i), 4e5), 0), train, get, a]] : []
  }
  /* chances looks for the best that can be worn. Of these pieces the fight is won without some: the dearest first, each one goes that costs more than the fight takes longer without it. want = [item, pieces of it] that a is fought for */
  sparing(st, a, train, get, piece = -1, want = null) {
    const T = this.T, cost = i => this.shop.has(i) ? this.recipe(st, i) : this.unit(i), dear = get.filter(i => cost(i) > 3600).sort((x, y) => cost(y) - cost(x)); if (a.event || !dear.length) return get; const own = this.worn(st), lv = this.levels(st).slice(), up = (s, x) => { const n = this.cs.indexOf(s); if (n >= 0) lv[n] = Math.max(lv[n], this.level(x)) }
    for (const [s, x] of train) up(s, x); for (const q of a.reqs) if (q[0] === 0) up(q[1], q[2]); const vi = piece < 0 ? undefined : this.variant([], -1, 0, [], -1, -1, -1, -1, [piece]), won = l => { const r = this.fight(st, a, lv, [...new Set([...own, ...l.map(i => T.eq.findIndex(e => e.i === i)).filter(n => n >= 0)])], undefined, vi === undefined ? this.finiteTrue : this.finiteOpen, vi); return typeof r === 'string' ? null : r }
    const takes = r => { let q = 0; if (want) for (let z = 0; z < r.n; z++) if (r.it[z] === want[0]) q += r.iq[z]; return q > 0 ? want[1] / q : 50 / r.aps }; let l = get.slice(), t = won(l); if (!t) return get; t = takes(t)
    for (const i of dear) { if (i === piece) continue; if (this.due && Date.now() > this.due) break; const m = l.filter(j => j !== i), r = won(m); if (r && takes(r) - t < cost(i)) { l = m; t = takes(r) } } if (get.n) l.n = l.map(i => get.n[get.indexOf(i)]); return l
  }
  stronger(st, acts, piece = -1, want = null) {
    const seen = new Set(), l = []; for (const a of acts) { const k = a.mon; if (seen.has(k)) continue; seen.add(k); l.push(...this.chances(st, a, false, piece, want)) } if (!l.length) return null; let top = this.pick(l); if (piece < 0) for (let n = 0, w = l; top && n < 12 && !(this.due && Date.now() > this.due); n++) { const lv = this.levels(st).slice(); for (const [s, x] of top[1]) { const n = this.cs.indexOf(s); if (n >= 0) lv[n] = Math.max(lv[n], this.level(x)) } if (!this.futile(st, top[3], 0, lv, top[2])) break; const y = top; w = w.filter(v => v !== y); top = w.length ? this.pick(w) : null } if (!top) return null; const [est, train, all, a] = top, get = this.sparing(st, a, train, all, piece, want), o = []
    for (const [s, x] of train) if (st.xp[s] < x) { const z = this.trainer(st, s, x); if (!z) return null; o.push(...z) } for (const [z, i] of get.entries()) { const n = get.n ? get.n[z] : 1; if (this.shop.has(i)) o.push(n > 1 ? { k: 'item', i, n: Math.ceil(n / this.shop.get(i)[2]) } : { k: 'item', i }); else { const c = this.src(st, 'item', i), b = c.length ? this.choose(st, c, n) : null; if (b) o.push(this.do(b, ['have', i, n])); else if (this.spoil(i)) { const l = this.byItem.get(i); o.push(this.do(l[Math.floor(this.rng.next() * l.length)], ['have', i, n])) } else { const l = this.bundles(i).map(([p, x]) => [this.recipe(st, p, Math.ceil(n / x)), p, Math.ceil(n / x)]); if (!l.length) return null; const w = this.pick(l), y = { k: 'item', i: w[1], n: Math.round(st.items[w[1]]) + w[2] }; this.asked_.add(y); o.push(y) } } } return [o, a, est]
  }
  /* the ways to come by item i, by GP (i = -1), by experience in skill s (i = -2 - s) or by its mastery pool (i = -1000 - s), each monster, dungeon, target and recipe once: name -> [seconds for `more` of it, only an estimate, or 1e16; source or fights]. No fight is worked out here that src() does not know */
  roads(st, i, more) {
    const M = new Map(), name = a => a.kind === 'combat' ? a.key.slice(0, a.key.lastIndexOf(':')) : a.key; if (i <= -1000) { for (const z of this.fill_ && this.fill_[-1000 - i] || []) { const t = z[0] * more + this.ulock(st, z[2]); if (t < 1e15) M.set(z[1].key, [t, z[1]]) } return M } const l = i < -1 ? this.src(st, 'xp', -2 - i) : this.src(st, i < 0 ? 'gp' : 'item', Math.max(i, 0))
    for (const z of l) { if (z[0].event) continue; const t = z[1] * more + this.ulock(st, z[2]), k = name(z[0]), y = M.get(k); if (t < 1e16 && !(y && y[0] <= t)) M.set(k, [t, z]) }
    if (i >= 0) { this.sources(this.live(st), 'gp', 0); for (const a of this.byItem?.get(i) || []) { if (a.event) continue; const k = name(a), y = M.get(k); if (!y) M.set(k, [1e16, null, [a]]); else if (y[2]) y[2].push(a); else y[2] = [a] } } return M
  }
  /* item i cannot be made any more (a well mastered kitchen makes only perfect food): block k ends here, and later blocks that need it take another recipe for the same thing */
  reroute(pl, k, s2, i, sec) {
    const T = this.T, g = pl.genes, x = g[k], up = this.brew(s2, i); let n = 0; const needs = a => (a.inp || []).some(z => z[0] === i)
    for (let p = k + 1; p < g.length; p++) {
      const y = g[p]; if (y.k !== 'do') continue; const a = this.act(y.a); if (a.kind === 'combat') { const v = this.vars[y.c]; if (v.pot >= 0 && T.cpots[v.pot].i === i) { const f = n => T.items[n].replace(/_I*V?$/, ''), l = T.cpots.map((z, n) => [z.i, n]).filter(z => z[0] > i && f(z[0]) === f(i)); g[p] = { ...y, c: this.vary(v, { pot: l.length ? (l.find(z => z[0] === up) || l[0])[1] : -1 }) }; n++ } continue } const c = a.combos[y.c]
      if (c && c.pot && c.pot[0] === i) {      // a potion of a tier that is only made as a better one now: that one, or none
        const rest = z => z.name.split('+').filter(w => !/_Potion_I*V?$/.test(w)).join('+'), l = a.combos.map((z, n) => [z.pot && z.pot[0] === up ? -1 : z.pot && this.unit(z.pot[0]) < 1e15 && z.pot[0] !== i && z.name.split('+')[0].replace(/_I*V?$/, '') === c.name.split('+')[0].replace(/_I*V?$/, '') ? 0 : z.pot ? 2 : 1, n]).filter(z => z[0] < 2 && rest(a.combos[z[1]]) === rest(c)).sort((x, y) => x[0] - y[0] || y[1] - x[1]); if (l.length) { g[p] = { ...y, c: l[0][1] }; n++; continue } return false
      }
      if (a.m < 0 || !needs(a)) continue
      const l = this.keys.map(q => T.acts[T.tiers[q][0]]).filter(b => b.m === a.m && b !== a && !needs(b)).map(b => [1 + b.inp.reduce((t, [j, q]) => t + q * Math.min(this.unit(j), this.mat[j] ? this.mat[j] * this.cg : BIG), 0), b]).filter(z => z[0] < 1e16); if (!l.length) return false; g[p] = { ...y, a: this.pick(l)[1].key }; n++ }
    if (sec > 1) g[k] = { ...x, u: ['sec', 0, sec * 0.9999] }; else g.splice(k, 1); return true }      // (nothing left that needs it: the block just goes)
  /* Block k wants n pieces of a thing that its recipe does not give any more (with full mastery a kitchen only cooks perfect food, a potion comes out a tier higher): they are made where the recipe still gave them, so far back that the mastery does not get there with them.
     When the block that needs them asks for more after that (what is made there is missing at the other blocks for the same mastery, there is only so much of it), and it only runs for its own mastery, the pool pays the rest of it. Returns the block where the plan was changed, or -1 */
  bygone(pl, k, x, n) {
    const g = pl.genes, i = x.u[1], S = pl.snap, a0 = this.act(x.a), y = g[k + 1] || i, G = pl.gonem_ ||= new Map(), t = (G.get(y) || 0) + 1; if (a0.m < 0 || !(n > 0)) return -1; G.set(y, t)
    if (t > 1 && y && y.k === 'do' && y.u[0] === 'mxp') { const a = this.act(y.a), s = a.skill, L = this.level(y.u[2]); if (a.m === y.u[1] && (a.inp || NONE_).some(q => q[0] === i) && this.X(L) - this.X(L - 1) <= (Math.max(1, this.brim[s]) - 0.95) * this.cap[s]) { const f = (this.fill_ && this.fill_[s] || NONE_).find(z => !this.trains(z[1], a.m) && !(z[1].inp || NONE_).some(q => q[0] === i) && z[2].every(q => this.has(S[k][1], q))); if (f) { g.splice(k, 2, { k: 'ord', m: a.m }, this.do(f[1], y.u)); return k } } } if (t > 4) return -1
    const gives = st => { const a = this.tier(st, x.a); if (!a.reqs.every(q => this.has(st, q)) || a.perfect >= 0 && i !== a.perfect && this.level(st.mxp[a.m]) >= 99) return 0; const r = this.at(this.ctx(st, a, 0, NOGEAR), st), q = r ? this.item(r, i) : 0; return q > 0 ? n / q * r.mxp : 0 }
    let h = k - 1, j = -1; const lo = Math.max(0, pl.g0 || 0), L = this.level(S[k][1].mxp[a0.m]); for (; h >= lo; h--) if (S[h] && S[h][1].mxp[a0.m] < S[k][1].mxp[a0.m] - 1 && this.brew(S[h][1], i) < 0) break; for (let c = 0; h >= lo && c < 400; h--, c++) { if (!S[h]) continue; const v = gives(S[h][1]); if (v > 0 && this.level(S[h][1].mxp[a0.m] + v) < L) { j = h; break } } if (j < 0) {      // no moment between two blocks where the recipe gives i: one of them ran through the whole tier, it is cut where the tier begins
      const b0 = this.makers(i).find(b => b.m === a0.m && b.out && b.out.some(o => o[0] === i)), q0 = b0 && b0.reqs.find(q => q[0] === 1 && q[1] === a0.m), X = q0 ? q0[2] : 0; let c = 0; for (h = k - 1; h >= lo; h--) if (S[h] && S[h + 1] && S[h][1].mxp[a0.m] <= X && S[h + 1][1].mxp[a0.m] > X) { c = 1; break }
      if (!c || !b0 || !b0.reqs.every(q => q === q0 || this.has(S[h][1], q))) return -1; const { h: _, b: __, ...y0 } = x; g.splice(k, 1); g.splice(h, 0, ...(S[h][1].mxp[a0.m] < X ? [{ ...y0, c: 0, u: ['mxp', a0.m, X + 1e-3], p: 0 }] : []), { ...y0, c: 0, u: ['have', i, S[h][1].items[i] + 1.01 * n + 5], p: 0 }); return h
    }
    g.splice(k, 1); g.splice(j, 0, { ...x, c: 0, u: ['have', i, S[j][1].items[i] + 1.01 * n + 5], p: 0 }); return j
  }
  /* Potions of a lower tier that the goal asks for ([item, how many], ..): once they were all there, but the blocks behind that moment used them up, and now their recipe gives the next tier. These blocks leave as many (b, the floor of the
     stock) and go on with the better potion; one that turns them into better ones goes, or brews those. Returns the first block that was changed, -1: none */
  putby(pl, k, list) {
    const g = pl.genes, S = pl.snap, gone = []; let first = k
    for (const [i, q] of list) {
      let h = Math.min(k, S.length - 1); while (h >= 0 && !(S[h][1].items[i] >= q - 1e-6)) h--; if (h < 0) continue      // (never there: bygone makes them)
      for (let j = h; j < k && S[j + 1]; j++) {
        const x = g[j]; if (!(S[j][1].items[i] - S[j + 1][1].items[i] > 1e-9)) continue
        if (x.k === 'do') { const b = x.b || NONE_; if (b.some(z => z[0] === i && z[1] > q - 1e-9)) continue; g[j] = { ...x, b: [...b.filter(z => z[0] !== i), [i, q]] } } else if (x.k === 'item' && x.i !== i) { if (this.brew(S[j][1], x.i) >= 0) gone.push(j); else g[j] = this.do(this.act(this.brews.get(x.i)[0]), ['have', x.i, x.n || 1]) } else continue
        if (j < first) first = j
      }
    }
    for (const j of [...new Set(gone)].sort((a, b) => b - a)) g.splice(j, 1); return first < k ? first : -1
  }
  /* a potion of a lower tier can only be made until the mastery of its recipe opens the next one. How many more can come of it, with those that potions of the tier before it are turned into: [at the very most (two from every action,
     nothing on that gives more mastery), when no action gives two]. Infinity: the best tier, no potion, or it can be had in another way as well */
  brewable(st, i) {
    const none = [Infinity, Infinity]; this.brew(st, i); const z = this.brews.get(i); if (!z) return none; const T = this.T, l = T.tiers[z[0]], a = T.acts[l[z[1]]], b = T.acts[l[z[1] + 1]], top = b && b.reqs.find(q => q[0] === 1); if (!top) return none
    const low = z[1] ? T.acts[l[z[1] - 1]].out[0][0] : -1, up = T.shop.filter(y => y[0] === i); if (up.some(y => y[4].length !== 1 || y[4][0][0] !== low) || T.open.some(y => this.unit(y[0]) < 1e17 && y[1].some(x => x[0] === i)) || this.byItem && (this.byItem.get(i) || []).length) return none
    const s2 = this.copy(st); for (const q of a.reqs) if (q[0] === 0) s2.xp[q[1]] = Math.max(s2.xp[q[1]], q[2]); else if (q[0] === 1) s2.mxp[q[1]] = Math.max(s2.mxp[q[1]], q[2]); let n = 0
    while (s2.mxp[a.m] < top[2] - 1e-6) { s2.cm = undefined; s2.ok = 0; this.sync(s2); const x = s2.mxp[a.m], y = Math.min(top[2], this.xpt[this.level(x)]), r = this.rec(s2, a, 0, NOGEAR); if (!(r.mxp > 0) || !(y > x)) return none; n += (y - x) / r.mxp * r.aps; s2.mxp[a.m] = y }
    n = Math.ceil(n); const m = low >= 0 && up.length ? this.brewable(st, low).map(x => (x + st.items[low]) / up[0][4][0][1] * (up[0][2] || 1)) : [0, 0]; return [2 * n + m[0], n + m[1]]
  }
  makers(i) { if (!this.makers_) { this.makers_ = new Map(); for (const k of this.keys) for (const n of this.T.tiers[k]) { const a = this.T.acts[n]; for (const [o] of a.perfect >= 0 ? [...a.out, [a.perfect]] : a.out || []) { if (!this.makers_.has(o)) this.makers_.set(o, []); this.makers_.get(o).push(a) } } } return this.makers_.get(i) || [] }      // actions that make it, also when an ingredient cannot be had yet
  /* how strong the strongest enemy of a fight is (the event: above all others), and the easiest fight that drops item i: what is still lost is not won with pieces from far stronger enemies */
  tall(a) { return a.event ? 1e6 : a.dung !== undefined ? Math.max(...this.T.dung[a.dung].mons.map(z => this.T.mon[z[0]].clv)) : a.tasks !== undefined ? 0 : this.T.mon[a.mon].clv }
  lowest(i) { const m = this.low_ ||= new Map(); let v = m.get(i); if (v === undefined) m.set(i, v = Math.min(Infinity, ...(this.byItem.get(i) || []).map(a => this.tall(a)))); return v }
  /* what can only be had once fight a is won: it drops there or in a place that opens with it, or is bought or upgraded with what drops there. No help to win it for the first time. A function of the item, or null: nothing is shut off */
  walls(st, a) {
    const T = this.T, name = b => b.dung === undefined ? b.mon : T.dung[b.dung].id.replace(/\/(mob|\d+)$/, ''), id = name(a), n = a.dung === undefined ? -1 : T.items.indexOf('cleared:' + id); if (!this.byItem || id === undefined || n >= 0 && this.has(st, [2, n, 1])) return null
    const m = this.walls_ ||= new Map(); let z = m.get(id); if (z) return z; const seen = new Map([[n, true]]), all = (q, d) => q[0] === 2 && shut(q[1], d)
    const shut = (i, d = 0) => { let v = seen.get(i); if (v !== undefined || d > 6) return !!v; seen.set(i, false); const s = this.shop.get(i), l = this.byItem.get(i); v = s ? s[3].some(q => all(q, d + 1)) || s[4].some(([j]) => shut(j, d + 1)) : !!l && l.length > 0 && !this.makers(i).length && l.every(b => name(b) === id || b.reqs.some(q => all(q, d + 1))); seen.set(i, v); return v }
    m.set(id, z = i => shut(i)); return z
  }
  spoil(i) { return !!this.byItem && this.byItem.has(i) && this.unit(i) >= 1e15 }      // drops from fights only, and none of them can be won now
  /* the strongest enemy that has to be beaten first for a piece that nothing gives now: it drops from fights that are lost, or is bought with what such fights give (upgrade kits for master tasks, fragments). Infinity: there is no such way, or it can be had already */
  deep(i, d = 0) {
    if (this.spoil(i)) return this.lowest(i); const s = this.shop.get(i); if (!s || d > 4 || this.unit(i) < 1e15) return Infinity; let v = -1
    for (const [q] of [...s[3].filter(q => q[0] === 2).map(q => [q[1]]), ...s[4]]) if (!(this.unit(q) < 1e15)) v = Math.max(v, this.deep(q, d + 1)); return v < 0 ? Infinity : v
  }
  hard(st, i, n = 1) { this.sources(this.live(st), 'gp', 0); let l = this.byItem.get(i) || []; if (this.hasty) { const m = [...new Set(l.map(a => a.mon))]; if (m.length > 2) { const on = new Set([this.rng.of(m), this.rng.of(m)]); l = l.filter(a => on.has(a.mon)) } } return this.stronger(st, l, this.T.killw?.[i], [i, n]) }     // an item from fights that cannot be won or entered yet
  /* familiars that bring money in a fight, as far as they can be made now */
  money(st) {
    const f = this.T.cfam, L = this.level(st.xp[this.SUM]), ok = n => st.items[f[n].i] >= 1 || f[n].level <= L && st.marks[f[n].mark] >= 1, a = f.findIndex(z => z.id === 'GolbinThief'), b = f.findIndex(z => z.id === 'Minotaur'), o = []; if (a < 0 || b < 0 || !ok(a)) return o
    if (ok(b) && this.has(st, [3, f[a].mark, 6]) && this.has(st, [3, f[b].mark, 6])) o.push(this.variant([], -1, 0, [a, b])); else o.push(this.variant([], -1, 0, [a])); return o
  }
  /* variants worth considering as sources: no prayer, and the strongest prayers for this kind of attack */
  pairs(st, at) {
    const L = this.level(st.xp[this.PRAY]), k = at + L; let z = (this.pairs_ ||= new Map()).get(k); if (z) return z; const T = this.T, w = T.prayers.map((p, n) => [n, p.level > L || !p.pl ? 0 : p.mods.reduce((s, [m, x]) => s + (m === at + 'MaxHit' || m === at + 'AccuracyRating' ? x : m === 'evasion' || m.endsWith('Evasion') ? 0.2 * x : 0), 0)]).filter(z => z[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 2).map(z => z[0])
    z = w.length ? [0, this.variant(w, -1)] : [0]; this.pairs_.set(k, z); return z
  }
  /* bow + ammunition (or thrown weapon) combinations worth considering at st: owned ones, otherwise the ones to get first */
  kits(st, lvA, eq, at) {
    const T = this.T, can = e => e.reqs.every(([s, q]) => q <= (lvA[this.cs.indexOf(s)] ?? 1)), W = [], A = [], rest = eq.filter(n => !(T.eq[n].slot === 'Weapon' || T.eq[n].slot === 'Quiver' || T.eq[n].thrown)), out = []
    T.eq.forEach((e, n) => { if (!can(e)) return; const own = st.items[e.i] >= 1 - 1e-9; if (!own && !(this.ci[e.i] < 1e15)) return; if (at === 'magic') { if (e.slot === 'Weapon' && e.atype === 'magic') W.push([n, e, own]) } else if (e.thrown) W.push([n, e, own]); else if (e.slot === 'Weapon' && e.atype === 'ranged') W.push([n, e, own]); else if (e.slot === 'Quiver') A.push([n, e]) })
    for (const [n, e, own] of W) for (const [m, f] of e.thrown || !e.needs ? [[-1, null]] : A.filter(z => z[1].ammo === e.needs)) {
      if (at === 'magic') { const v = (64 + (e.stats.magicAttackBonus || 0)) * (100 + (e.stats.magicDamageBonus || 0)); out.push([(own ? 1 : 1 + this.ci[e.i] / 3600) / v, [...rest, n].sort((a, b) => a - b), own ? [] : [[2, e.i, 1]]]); continue }
      const am = f || e, sp = e.stats.attackSpeed || 4000, str = 64 + (e.stats.rangedStrengthBonus || 0) + (f ? f.stats.rangedStrengthBonus || 0 : 0), acc = 64 + (e.stats.rangedAttackBonus || 0) + (f ? f.stats.rangedAttackBonus || 0 : 0), rq = []; if (!own) rq.push([2, e.i, 1])
      const dps = str * acc / sp, c = (1 + this.ci[am.i] / (sp / 1000)) / dps; out.push([c * (own ? 1 : 1 + this.ci[e.i] / 3600), [...rest, n, ...(m >= 0 ? [m] : [])].sort((a, b) => a - b), rq])
    }
    return out.sort((a, b) => a[0] - b[0]).slice(0, 4).map(([, l, rq]) => [l, l.join(','), rq])
  }
  /* A Herblore Potion makes a random tier of the potion that is brewed come up now and then (one to four actions in a hundred, each tier as often), whatever its mastery. Does variant c of a do that for item i? */
  strays(a, c, i) { return !!(c && a.tiers && a.tiers.includes(i) && this.lucks(a).some(z => z[0] === c)) }
  lucks(a) { return a.lucks_ ||= a.tiers ? a.combos.map((v, c) => [c, v.pot ? v.pot[0] : -1, v]).filter(z => (z[2].mods || []).some(m => m[0] === 'randomHerblorePotionChance') && !z[2].tabs.length && !z[2].cons.length && !z[2].use.length) : NONE_ }
  /* the ways to a potion of a higher tier than the mastery gives, by chance: [action, seconds for one, requirements (with what it takes to brew the Herblore Potion that is not there yet), variant] */
  stray(st, i) {
    this.brew(st, i); const z = this.brews.get(i); if (!z || z[1] < 1) return NONE_; const a = this.tier(st, z[0]), L = this.lucks(a); if (!L.length || a.out[0][0] === i || a.tiers.indexOf(a.out[0][0]) > z[1]) return NONE_; const l = [], cg = this.cg
    for (const [c, p, v] of L) {
      const r = this.rec(st, a, c, NOGEAR), q = r ? this.item(r, i) : 0; if (!(q > 0)) continue; let w = 1; for (const n of r.neg) { const j = r.it[n], u = this.unit(j), m = this.mat[j] ? this.mat[j] * cg : BIG; w -= r.iq[n] * Math.min(u, m) } if (!(w < 1e12)) continue
      const b = p >= 0 && st.items[p] < 1 ? this.T.acts.find(b => b.skill === a.skill && b.out.some(o => o[0] === p)) : null; if (p === i) continue; l.push([a, w / q, [...a.reqs, ...v.reqs, ...b ? b.reqs : NONE_], c])
    } return l
  }
  src(st, t, w) { const S = this.src_, l = this.sources(this.live(st), t, w); if (t === 'item' && this.brew(st, w) >= 0) return l; const o = t === 'gp' ? this.barred === undefined ? this.gpways(st, l) : this.gpways(st, l).filter(z => z[0].kind === 'combat' || z[0].skill !== this.barred) : (S[t].get(w) || []).concat(l, t === 'xp' && w === this.SUM ? this.earners(st).tabs() : NONE_, t === 'item' && this.brews.has(w) ? this.stray(st, w) : NONE_); o.of = [t, w]; return o }
  /* The ways to GP at st: fights (l), what can be done now with the rates of st itself (earners), and what is locked with what it brings on the day it opens. The fixed list of the estimate belongs to one state for the whole plan, in a long one with
     the gear and the masteries of a later time (Man with 586k an hour in the first minute of a new game): from it only the names of what opens soonest and could be better than the best of now */
  gpways(st, l) {
    const O = this.earners(st), o = l.concat(O); let b = BIG; for (const z of o) if (z[1] > 0 && z[1] < b && z[2].every(q => this.has(st, q))) b = z[1]
    const L = []; for (const z of this.src_.gp) if (z[1] < b && z[1] > 0 && !z[2].every(q => this.has(st, q)) && this.herbal(st, z[0])) { const u = this.ulock(st, z[2]); if (u < 1e12) L.push([u, z]) } L.sort((x, y) => x[0] - y[0]); let n = 0
    for (const [, z] of L) {
      if (!(z[1] < 0.97 * b)) continue; if (++n > 12) break; const s = this.copy(st), a = z[0]; s.cm = undefined; for (const [k, i, x] of z[2]) if (k === 0) { if (s.xp[i] < x) s.xp[i] = x } else if (k === 1 && s.mxp[i] < x) s.mxp[i] = x
      const v = O.net(this.rec(s, a, 0, a.kind === 'thieving' ? this.gearFor(s, a, 0, ['gp', 0, 1]) : NOGEAR)), c = v > 0 ? 1 / v : BIG; if (c < 0.97 * b) { b = c; o.push([a, c, z[2]]) }
    } return o
  }
  /* what the shipped plans use for the same thing: name of the action -> share of the time (T.lore, js/lore.js: experience by skill and tens of levels, items and GP by powers of ten). null: nothing known */
  told(st, [t, w], n) {
    const L = this.T.lore, M = L && (t === 'gp' ? L.gp : t === 'xp' ? L.xp[w] : L.items[w]); if (!M) return null; const at = t === 'xp' ? Math.floor(this.level(st.xp[w]) / 10) : Math.round(Math.log10(Math.max(1, n))); let b = null, d = 1e9; for (const k in M) { const e = Math.abs(k - at); if (e < d) { d = e; b = M[k] } } return d <= 2 ? b : null
  }
  /* an action as a way to something: a fight without the style */
  named(a) { return a.kind === 'combat' ? a.key.slice(0, a.key.lastIndexOf(':')) : a.key }
  /* the fights of the wanted kinds (ok) that give piece i, like src(): only they are worked out */
  prey(st, i, ok) { const S = this.live(st), l = [], kind = this.T.signet && i === this.T.signet[2] ? 'half' : ''; if (!this.byItem) this.sources(S, 'gp', 0); for (const a of this.byItem.get(i) || []) if (ok(a)) for (const [r, c, rq, v] of this.fightsOf(S, a, kind)) { const y = this.item(r, i); if (y > 0) l.push([a, c / y, rq, v]) } return l }
  /* the potion that is brewed now instead of potion i: with more mastery a recipe only gives the next tier. -1: i itself, or no potion */
  brew(st, i) { const B = this.brews ||= new Map(this.T.acts.flatMap(a => a.tiers ? a.tiers.map((p, n) => [p, [a.key, n]]) : [])), z = B.get(i); if (!z) return -1; const p = this.tier(st, z[0]).out[0][0], n = B.get(p); return n && n[1] > z[1] ? p : -1 }
  /* a block that asks for a potion of a higher tier than the mastery allows: the variant with the tier that is brewed now (or without a potion), when to get the better one takes longer than it can save. -1: it is worth it */
  lesser(st, x, i, amt) {
    if (this.brew(st, i) >= 0 || !this.brews.has(i)) return -1; const T = this.T, low = this.tier(st, this.brews.get(i)[0]).out[0][0], a = this.act(x.a), fight = a.kind === 'combat'; if (low === i) return -1
    const t = this.now(st, i, amt); if (!(t > 300)) return -1; let l; if (fight) { const v = this.vars[x.c || 0]; if (v.pot < 0 || T.cpots[v.pot].i !== i) return -1; l = [T.cpots.findIndex(q => q.i === low), -1].map((n, z) => n < 0 && !z ? -1 : this.vary(v, { pot: n })) } else {
      const z = a.combos[x.c || 0]; if (!z || !z.pot || z.pot[0] !== i) return -1; const rest = q => q.name.split('+').filter(w => !/_Potion_I*V?$/.test(w)).join('+'); l = [q => q.pot && q.pot[0] === low, q => !q.pot].map(f => a.combos.findIndex(q => f(q) && rest(q) === rest(z))) }
    if (l[0] >= 0) { const b = this.tier(st, this.brews.get(i)[0]), q = T.tiers[b.key].map(n => T.acts[n].reqs.find(q => q[0] === 1 && q[1] === b.m && !this.has(st, q))).find(q => q), r = q && this.at(this.ctx(st, b, 0, []), st); if (r && st.items[low] + this.left(st, b, r, ['mxp', b.m, q[2]], 0) * this.item(r, low) < amt) l[0] = -1 }      // not enough of it before the next tier
    const c = l.find(n => n >= 0); if (c === undefined) return -1; const r = fight ? this.fight(st, a, this.levels(st), this.worn(st), undefined, this.finite, c) : this.at(this.ctx(st, a, c, []), st); if (typeof r === 'string') return t > 7200 ? c : -1; const n = this.left(st, a, r, x.u, 0); return t > 0.3 * n ? c : -1
  }
  /* a small money step (under an hour) done with the action of the same skill that brings most at st, where that one brings more experience, too. For lists of blocks that were made for a new character, who can not do better there */
  abler(x, st) {
    const a = this.act(x.a); if (!this.under || x.k !== 'do' || x.u[0] !== 'gp' || x.h || x.c || !a || a.kind !== 'gather' || (a.inp || []).length) return x; if (!this.able_ || this.able_.st !== st) this.able_ = { st, of: new Map() }
    const one = z => { let v = this.able_.of.get(z.key); if (!v) { const q = this.rec(st, z, 0, NOGEAR); this.able_.of.set(z.key, v = q && !(q.hurt > 0) ? [this.value(q), q.xp] : [0, 0]) } return v }, [g, e] = one(a); let b = null, top = 1.2 * g
    for (const z of this.T.acts) if (z.skill === a.skill && z.kind === a.kind && z.key !== a.key && !(z.inp || []).length && !z.key.includes('&') && z.reqs.every(q => q[0] !== 9 && this.has(st, q))) { const [v, w] = one(this.act(z.key)); if (v > top && w > e) { top = v; b = z } }
    return b && x.u[2] < 3600 * top ? { ...x, a: b.key } : x
  }

  /* potions as a way to money: the herbs for them count as without end for the training of Herblore only (kko: Farming runs in the background and brings them). So they are one as long as the goal needs what making this one trains, else 27'000 of them
     paid 10M GP in a new game (900k an hour, out of nothing). st: null = at any time */
  herbal(st, a) {
    const H = this.brewer; if (a.skill !== H || this.farm !== null) return true; let B = this.herbal_; if (!B) {
      const G = this.goal, m = new Map(), put = (t, i, x) => { if (t === 0 && i === H) B[0] = Math.max(B[0], x); else if (t === 1 && this.T.mskill[i] === H) m.set(i, Math.max(m.get(i) || 0, x)) }; B = this.herbal_ = [0, m, 0]
      for (const [s, x] of G.xp || []) put(0, s, x); for (const [i, x] of G.mxp || []) put(1, i, x); for (const [s, x] of G.fill || []) if (s === H) B[2] = x
      for (const [i] of G.items || []) for (const b of this.T.acts) if (b.skill === H && (b.out || []).some(o => o[0] === i)) for (const [t, j, x] of b.reqs) put(t, j, x)
    }
    if (!st) return B[0] > 0 || B[2] > 0 || B[1].has(a.m); return st.xp[H] < B[0] - 1 || B[2] > 0 && st.pool[H] < B[2] || (B[1].get(a.m) || 0) > st.mxp[a.m] + 1 || this.poolpays(st)
  }
  /* the pool of Herblore is full enough to pay for masteries that the goal asks for: every brewing pays then, whatever its own mastery */
  poolpays(st) { const H = this.brewer; return this.herbal_[1].size > 0 && st.pool[H] >= 0.9499 * this.cap[H] && this.unmastered(st, H) > 1 }
  /* seconds until nothing needs any more what brewing a trains */
  brewn(st, a, r) { if (this.farm !== null || this.poolpays(st)) return BIG; const [x, M, p] = this.herbal_, H = this.brewer, m = M.get(a.m) || 0; let t = 0; if (st.xp[H] < x - 1) t = (x - st.xp[H]) / Math.max(1e-9, r.xp); if (m > st.mxp[a.m] + 1) t = Math.max(t, (m - st.mxp[a.m]) / Math.max(1e-9, r.mxp)); if (p > 0 && st.pool[H] < p) t = Math.max(t, (p - st.pool[H]) / Math.max(1e-9, r.pool)); return t + 1e-3 }
  /* money with what is there at st: the best variants (potion, tablets, gear) of the skill actions. [action, seconds per GP, requirements, variant]
     What a variant uses up costs time and money of its own, worked out here from what can be done at st (the prices of estimate() are those of the start) */
  earners(st) {
    const T = this.T, M = (this.earn_ ||= new Map()), key = this.earnkey(st); let O = M.get(key); if (O) return this.earnt(st, O); if (M.size > 300) M.delete(M.keys().next().value)
    const u = ['gp', 0, 1], ok = a => a.reqs.every(z => z[0] !== 9 && this.has(st, z)), from = this.src_.item; let cg = this.cg, dear; this.prices(st)
    const need = (i, d = 0) => {      // [seconds, GP] for one piece
      let c = dear.get(i); if (c) return c; if (this.glove.has(i)) { dear.set(i, c = [0, this.glovePrice(st, i) / this.glove.get(i)[2]]); return c } const far = (from.get(i) || []).length ? 1e15 : this.unit(i); dear.set(i, c = [far, 0]); if (d > 7) return c; let b = this.mat[i] || this.shop.has(i) && this.shop.get(i)[3].every(z => this.has(st, z)) ? BIG : far; const way = (t, g) => { if (t + g * cg < b) { b = t + g * cg; c = [t, g] } }; if (this.mat[i]) way(0, this.mat[i])
      if (this.shop.has(i)) { const [, gp, q, rq, l] = this.shop.get(i); if (rq.every(z => this.has(st, z))) { let t = 0, g = gp; for (const [j, x] of l) { const y = need(j, d + 1); t += y[0] * x; g += y[1] * x } way(t / q, g / q) } }
      for (const [a] of (from.get(i) || []).filter(z => z[0].kind !== 'combat' && ok(z[0])).sort((x, y) => x[1] - y[1]).slice(0, 6)) { const r = this.rec(st, a, 0, NOGEAR), q = this.item(r, i); if (!(q > 0)) continue; let t = 1, g = Math.max(0, -r.gp); for (const n of r.neg) { if (n === r.fd) { t += r.need * meal[0]; g += r.need * meal[1]; continue } const y = need(r.it[n], d + 1); t -= r.iq[n] * y[0]; g -= r.iq[n] * y[1] } way(t / q, g / q) }
      dear.set(i, c); return c
    }
    const meal = [0, 0], net = r => { if (!r) return 0; let f = this.value(r), w = 1; if (r.hurt > 0) { if (r.die) return 0; if (r.need > 0) { w += r.need * meal[0]; f -= r.need * meal[1] } } for (const n of r.hurt > 0 ? r.uses : r.neg) { const y = need(r.it[n]); w -= r.iq[n] * y[0]; f += r.iq[n] * y[1] } return f > 0 && w < 1e9 ? f / w : 0 }
    const A = [], W0 = []; dear = new Map(); for (const q of this.keys) { const a = this.tier(st, q); if (a.kind === 'combat' || !this.herbal(null, a) || !ok(a)) continue; const r = this.rec(st, a, 0, NOGEAR); if (!r) continue; if (r.neg.length || r.hurt > 0) W0.push([a, r]); else { const v = this.value(r); if (v > 0) A.push([v, a]) } } { let v = 0; for (const z of A) if (z[0] > v) v = z[0]; if (v > 0) cg = 1 / v } for (const [a, r] of W0) { const v = net(r); if (v > 0) A.push([v, a]) } A.sort((x, y) => y[0] - x[0]); if (A.length) cg = 1 / A[0][0]; const L = A.filter((z, n) => n < 16 || z[1].kind === 'thieving'); for (const z of L) z.push(this.gearFor(st, z[1], 0, u))
    for (let rnd = 0; rnd < 2; rnd++) { O = []; dear = new Map(); { let b = BIG, n = 0; for (const [i, h] of T.food.filter(z => this.unit(z[0]) < 1e15).sort((x, y) => this.unit(x[0]) / x[1] - this.unit(y[0]) / y[1])) { const y = need(i), v = (y[0] + y[1] * cg) / h; if (!(v < 1e9)) continue; if (v < b) { b = v; meal[0] = y[0] / h; meal[1] = y[1] / h } if (++n > 5) break } if (b === BIG) { meal[0] = 1e9; meal[1] = 0 } } for (const y of L) { const [, a, gear] = y; let b = 0, c = -1; const look = i => { const v = net(this.rec(st, a, i, gear)); if (v > b) { b = v; c = i } return v }; if (rnd) for (const [, i] of y.top) look(i); else { const W = []; a.combos.forEach((x, i) => { if (!x.reqs.every(z => this.has(st, z))) return; const v = look(i); if (v > 0) W.push([v, i]) }); y.top = W.sort((p, q) => q[0] - p[0]).slice(0, 12) } if (c >= 0) { O.push([a, 1 / b, [], c]); cg = Math.min(cg, 1 / b) } } } O.net = net; O.at = this.finger(st)
    // Summoning experience at st: tablets used up by the actions of other skills, and tablets made for it. What an action earns pays for its tablets. Worked out when it is asked for
    O.tabs = () => { if (O.tabs_) return O.tabs_; const SM = this.SUM, by = new Map(); this.prices(st); for (const q of this.keys) { const a = this.tier(st, q); if (a.kind === 'combat' || !ok(a)) continue; const own = a.skill === SM; if (!own && !(a.combos && a.combos.length > 1)) continue; (own ? [{ tabs: [1], cons: [], reqs: [] }] : a.combos).forEach((z, c) => {
      if (!z.tabs.length || z.pot || z.cons.length || !z.reqs.every(y => this.has(st, y))) return; const r = this.rec(st, a, c, NOGEAR), x = r ? this.xpr(a, r, SM) : 0; if (!(x > 0)) return; let f = this.value(r), w = 1; if (r.hurt > 0) { if (r.die) return; if (r.need > 0) { w += r.need * meal[0]; f -= r.need * meal[1] } } for (const n of r.hurt > 0 ? r.uses : r.neg) { const y = need(r.it[n]); w -= r.iq[n] * y[0]; f += r.iq[n] * y[1] }
      const p = Math.max(0.05, w - f * cg) / x; if (!(p < 1e9)) return; if (!by.has(a.skill)) by.set(a.skill, []); const l = by.get(a.skill), i = l.findIndex(y => y[0] === a); if (i >= 0) { if (p < l[i][1]) l[i] = [a, p, [], c] } else l.push([a, p, [], c]) }) }
      O.tabs_ = []; for (const l of by.values()) O.tabs_.push(...l.sort((x, y) => x[1] - y[1]).slice(0, 3)); return O.tabs_ }
    M.set(key, O); return O
  }
  /* what the rates of the ways to GP hang on besides the levels: gear, masteries, pools. A number that is hardly ever the same by chance */
  finger(st) { let h = 0; const x = st.xp, m = st.mxp, q = st.pool; for (let n = 0; n < x.length; n++) h = h * 1.0000371 + x[n]; for (let n = 0; n < m.length; n++) if (m[n] > 0) h = h * 1.0000371 + m[n]; if (q) for (let n = 0; n < q.length; n++) h = h * 1.0000371 + q[n]; return h + '|' + this.worn(st).k }
  /* The list O belongs to all states with about the same levels. The rates of st itself, with its gear, its masteries and what its pools give (a new game after 23 h: Man with 191k an hour, as at 10 h, instead of Golbin with 313k, for which the clothes of a
     thief had come in between) */
  earnt(st, O) {
    const at = this.finger(st), H = this.brewer; if (O.at === at && !O.some(z => z[0].skill === H && !this.herbal(st, z[0]))) return O; const w = this.earnt_; if (w && w.O === O && w.at === at) return w.l; const u = ['gp', 0, 1], l = []; for (const z of O) {
      const a = this.tier(st, z[0].key); if (a.skill === H && !this.herbal(st, a)) continue; let b = 0, c = -1; for (const i of z[3] > 0 ? [z[3], 0] : [0]) { if (!a.combos[i] || !a.combos[i].reqs.every(q => this.has(st, q))) continue; const v = O.net(this.rec(st, a, i, this.gearFor(st, a, i, u))); if (v > b) { b = v; c = i } } if (c >= 0) l.push([a, 1 / b, [], c])
    } l.tabs = O.tabs; l.net = O.net; this.earnt_ = { O, at, l }; return l
  }
  bundles(i) { if (this.ban) return this.bundled(i).filter(z => !this.ban.has(z[0])); return this.bundled(i) }
  bundled(i) { if (!this.packOf) { this.packOf = new Map(); for (const [p, l] of this.packs) for (const [j, x] of l) { if (!this.packOf.has(j)) this.packOf.set(j, []); this.packOf.get(j).push([p, x]) } } return this.packOf.get(i) || NONE_ }      // what comes in bundles: [bundle, how many of it]
  /* the best bundle to be sold for gp: [seconds, block]. Only for coins that blocks for money have brought */
  trade(st, gp) { let b = null; for (const p of this.wares) { const l = this.packs.get(p), v = l.reduce((s, [j, x]) => s + x * this.sell[j], 0), n = Math.ceil(gp / v), [, , , rq, [[c, q]]] = this.shop.get(p); if (!(v > 0) || n * q > st.items[c] - this.heldof(st, c) + 1e-6 || rq.some(z => !this.has(st, z))) continue; const t = 1; if (!b || t < b[0]) b = [t, { k: 'item', i: p, n: Math.round(Math.max(0, st.items[p] - this.heldof(st, p))) + n, s: 1 }] } return b }
  /* a part of the crown that has gone into it */
  forged(st, i) { const C = this.T.crown; return C && (i === C[1] || i === C[2]) && st.items[C[0]] >= 1 - 1e-9 && !(this.gItem && (this.gItem[C[1]] || this.gItem[C[2]])) }
  /* what has to be found before item i drops at all (stones of the crown), -1: nothing */
  behind(i) { if (!this.behind_) { this.behind_ = new Map(); for (const a of this.T.acts) for (const z of a.rare || []) if (z.need !== undefined) this.behind_.set(this.open.has(z.i) ? this.open.get(z.i)[0][0] : z.i, z.need) } return this.behind_.get(i) ?? -1 }
  /* the same for a purchase that is about to be put in: what it costs that has no price (found only where nobody could win when the prices were made) by what the character can do now */
  asprice(st, i, n = 1, pl = null) { return this.recipe(st, i, n, (j, q) => { const w = Math.max(0, q - st.items[j]); let u = this.unit(j); if (w > 0 && pl && j === this.T.coins && !this.fresh_ && this.told_(pl)) u = Math.min(u, this.bounty(pl, st, w)); return !(w > 1e-9) ? 0 : (u < 1e16 ? w * u : Math.min(w * u, this.now(st, j, w))) + this.lodging(st, j, w) }) }
  /* seconds of work for the places in the bank that the cheapest source of w pieces of item i takes (see clutter) */
  lodging(st, i, w) { let b = Infinity, v = 0; if (this.loot !== Infinity) for (const z of this.src(st, 'item', i)) { const t = z[1] * w, u = t + this.ulock(st, z[2]); if (!(u < b)) continue; const c = this.clutter(st, z, t); if (u + c < b) { b = u + c; v = c } } return v }
  recipe(st, i, n = 1, free = null) { const [, gp, q, rq, cost] = this.shop.get(i), m = n / q, b = Math.max(1, m), f = m / b; return gp * (this.cg_ ?? this.cg) * m + (1 + cost.reduce((s, [j, x]) => s + (free ? free(j, x * b) : Math.max(0, x * b - st.items[j]) * this.unit(j)), 0) + this.ulock(st, rq)) * f }      // seconds for n pieces, what is there already costs nothing. free(j, x): the seconds for x of its price j
  /* seconds to train skill s up to x from here; no known way = the last resort, not free. The price lists have no entries for Agility and Prayer: a course brings about 1 + 0.3 x level experience per second, a prayer in a fight 1 + 0.2 x level (without this every obstacle whose level was not reached yet cost the same) */
  train_t(st, s, x) { const x0 = Math.max(st.xp[s], this.start_.xp[s]), t = this.tab[s].length < 2 && (s === this.AGI || s === this.PRAY) ? Math.max(0, x - x0) / (1 + (s === this.AGI ? 0.3 : 0.2) * this.level(x)) : BIG, b = this.lt(s, x); return Math.min(t, b >= BIG ? 5e15 : Math.max(0, b - this.lt(s, x0))) }
  /* seconds until mastery m has x experience: an action gives U*t/(99*N) + level*N/10 (baseManager: getMasteryXPToAddForAction), so the price of today only holds for the level of today */
  mastime(st, m, x) { const t = this.owntime(st, m, x), f = t > 60 ? this.filler(st, m, x) : null; return f && f[0] < t ? f[0] : t < 1e15 ? t : 3600 }
  owntime(st, m, x) {
    const c = this.mcost ? this.mcost[m] : BIG, y = st.mxp[m]; if (y >= x) return 0; if (!(c < 1e15)) return BIG; const s = this.T.mskill[m], N = this.T.nm[s], A = this.unl[s][this.level(st.xp[s])] * this.total(st, s) / (99 * N), l0 = this.level(y); let t = 0, l = l0, v = y
    while (v < x) { const w = l < 99 ? Math.min(x, this.X(l + 1)) : x; t += (w - v) / (A + l * N / 10); v = w; l = Math.min(99, l + 1) } return c * (A + l0 * N / 10) * t
  }
  ulock(st, rq) { let t = 0; for (const [k, i, x] of rq) { if (k === 0) { if (st.xp[i] < x) t += this.train_t(st, i, x) } else if (k === 1) t += this.mastime(st, i, x); else if (k === 2) t += st.items[i] < x ? this.unit(i) * x : 0; else if (k === 3) t += st.marks[i] < x ? this.cm[i] * x : 0; else if (k === 4) t += st.own[i] ? 0 : this.price(i, st); else if (k === 5) t += 120 * Math.max(0, x - this.total(st, i)); else t += BIG } return t }
  /* what it would take to get what is missing (a Short) at the state st, in seconds */
  toget(st, { kind, what, amt }) { switch (kind) { case 'item': return this.now(st, what, amt); case 'xp': return this.train_t(st, what, amt); case 'mxp': return this.mastime(st, what, Math.min(this.xpt[98], amt)); case 'gp': return amt * (this.cg_ ?? this.cg); case 'marks': return amt * this.cm[what]; case 'boost': return this.price(what, st) + this.ulock(st, this.T.boosts[what].reqs); case 'glove': return this.glovePrice(st, what) * (this.cg_ ?? this.cg); default: return 0 } }
  /* this.tight: the same thing was asked for at the same moment again and again (what gives it asks for it itself): only what can be done right now, if there is anything */
  ready(st, l) { if (this.ban) { const o = l.filter(z => !this.ban.has(z[0].key)); if (o.length) l = o } if (!this.tight) return l; const o = l.filter(z => z[2].every(q => this.has(st, q))); return o.length ? o : l }
  /* a source that takes no material, tablets or potions (a thief may still need food) */
  /* seconds for the steps that a source asks for before it runs: each kind of material, tablet or potion that is not there means steps of its own (a tablet at least two). own: only what was made for money counts */
  kit(st, z, own) {
    const a = z[0], c = a.combos && a.combos[z[3] || 0], S = own && st.free || st.items; let n = own && a.kind === 'combat' ? 10 : 0; for (const [i] of a.inp || []) if (i !== this.T.coins && !(S[i] > 1e-9)) n++      // (a fight for money: the whole gear is changed for it, and until then it keeps its places in the bank)
    if (c) { for (const [i] of c.tabs) if (!(S[i] > 1e-9)) n += 2; for (const [i] of c.cons) if (!(S[i] > 1e-9)) n += 2; if (c.pot && !(S[c.pot[0]] > 1e-9)) n += 2 } return 30 * n
  }
  light(z) { const a = z[0], c = a.combos && a.combos[z[3] || 0]; return !(a.inp && a.inp.length) && a.kind !== 'combat' && !(c && (c.tabs.length || c.cons.length || c.pot)) }
  /* does this source use up item i (what it is made of, a tablet, a potion, something that wears out)? */
  takes(st, z, i) { const a = z[0], c = z[3] || 0; if ((a.inp || []).some(y => y[0] === i)) return true; if (a.kind === 'combat') { const r = this.fight(st, a, this.levels(st), this.worn(st), undefined, this.finite, c); return typeof r !== 'string' && r.neg.some(n => r.it[n] === i) } const q = a.combos && a.combos[c]; return !!q && (q.tabs.some(y => y[0] === i) || q.cons.some(y => y[0] === i) || !!q.pot && q.pot[0] === i) }
  /* a source that takes nothing but time */
  simple(z) { const a = z[0]; return !(a.inp && a.inp.length) && a.kind !== 'combat' && !(a.hp > 0) && a.kind !== 'thieving' }
  /* What source z costs more (or less) than its price says when amt is wanted at once: in the price of one piece the way to an input that is still closed is spread over a small amount, here it counts once. (34'000 Mole tablets were made from 58'000 Copper Ore,
     45 h, because Mithril looked dear at Mining 10.) f: the rate of what is wanted, from action and record */
  scaled(st, z, amt, f, d = 2) {
    const a = z[0]; if (a.kind === 'combat' || a.kind === 'course' || !(a.inp && a.inp.length) && !(z[3] > 0)) return 0; const r = this.rec(st, a, z[3] || 0, NOGEAR), q = f(a, r); if (!(q > 0)) return 0; let t = 0
    for (const n of r.neg) { if (n === r.fd) continue; const i = r.it[n], m = -r.iq[n] / q * amt, u = m * this.each_(i); if (u > 600 && u < 1e14) t += this.bulk(st, i, m, d) - u } return t
  }
  each_(i) { return this.mat[i] ? Math.min(this.unit(i), this.mat[i] * this.cg) : this.unit(i) }
  /* seconds for n pieces of item i as a whole */
  bulk(st, i, n, d = 2) {
    const p = this.each_(i); if (d < 1 || !(p * n > 600) || p > 1e12) return p * n; const at = this.age(st); let C = this.bulk_; if (!C || C.ci !== this.ci || C.at !== at) { C = this.bulk_ = new Map(); C.ci = this.ci; C.at = at }
    const b = Math.round(3 * Math.log2(n)), key = i + ',' + b + ',' + d, h = C.get(key); if (h !== undefined) return h * n; C.set(key, p); const N = 2 ** (b / 3)      // (p: no going round in circles)
    let t = this.mat[i] ? this.mat[i] * this.cg * N : BIG; if (this.shop.has(i)) t = Math.min(t, this.recipe(st, i, Math.ceil(N))); for (const [o, x] of this.bundles(i)) t = Math.min(t, this.recipe(st, o, Math.ceil(N / x)))
    const l = this.ready(st, this.src_.item.get(i) || NONE_).map(z => [z[1] * N + this.ulock(st, z[2]), z]).sort((x, y) => x[0] - y[0]); let c = 0; for (const [w, z] of l) { if (w > 6 * t || c > 11) break; const v = w + this.scaled(st, z, N, (a, r) => this.item(r, i), d - 1); c++; if (v < t) t = v }
    if (!(t < 1e15)) t = p * N; C.set(key, t / N); return t / N * n
  }
  /* the same for a list of choices [seconds, source] */
  scale(st, c, amt, f) { let m = Infinity; for (const z of c) if (z[0] < m) m = z[0]; if (m > 3600) for (const z of c) if (z[0] < 8 * m && !z[1].just) z[0] = Math.max(0.1 * z[0], z[0] + this.scaled(st, z[1], amt, f)); return c }
  choose(st, l, amt, not = null, own = false, of = l.of) { const c = [], long = of && of[0] === 'item' ? z => z[1] * this.finds(z[0], of[1], amt) + this.paired(st, z, amt) : z => z[1] * amt; if (this.sway && l.of && this.rng.next() < this.sway) { const M = this.told(st, l.of, amt); if (M) { let sum = 0; const o = []; for (const z of this.ready(st, l)) { const q = M[this.named(z[0])]; if (q && !(not && z[0].key === not && !(z[3] || 0)) && long(z) + this.ulock(st, z[2]) < 1e15) { o.push([q, z]); sum += q } } if (o.length) { let x = this.rng.next() * sum; for (const [q, z] of o) if ((x -= q) <= 0) return z; return o[0][1] } } } for (const z of this.ready(st, l)) { if (not && z[0].key === not && !(z[3] || 0)) continue; const d = long(z), t = d + this.ulock(st, z[2]); if (t < 1e16) c.push([t + this.clutter(st, z, d) + (t < 7200 ? this.kit(st, z, own) + (of && of[0] === 'item' && z[0].inp?.length ? this.inlet(st, z[0], of[1], amt) : 0) : 0), z]) } if (!c.length) return null; if (of && (of[0] === 'item' || of[0] === 'xp')) this.scale(st, c, amt, of[0] === 'item' ? (a, r) => this.item(r, of[1]) : (a, r) => this.xpr(a, r, of[1]))
    const T0 = this.temp; if (own && this.fresh_) this.temp *= 3; const r = this.pickLong(c); this.temp = T0; return r[1] }      // the longer the block, the less is left to chance; money for a plan that is made over, where the rest is settled: hardly anything
  pickLong(c) { const T0 = this.temp, m = Math.min(...c.map(z => z[0])); if (m > 7200) this.temp *= Math.min(6, 1 + Math.log2(m / 7200)); const r = this.pick(c); this.temp = T0; return r }
  /* about the same as `now`, a hundred times as fast: the fights that can give it only by their quick estimate */
  roughly(st, i, n) { const S = this.live(st); if (!this.byItem) this.sources(S, 'item', -1); let t = this.shop.has(i) ? this.recipe(st, i, n) : BIG, v = BIG; for (const [p, x] of this.bundles(i)) t = Math.min(t, this.recipe(st, p, Math.ceil(n / x))); for (const z of this.src_.item.get(i) || []) t = Math.min(t, z[1] * this.finds(z[0], i, n) + this.paired(st, z, n) + this.ulock(st, z[2])); for (const a of this.byItem.get(i) || []) { const q = this.quick(S, a, false, i); if (q > 0) v = Math.min(v, this.finds(a, i, n) / q) } return v < BIG ? Math.min(t, v + (i === this.T.pp && !(st.items[this.neck] > 0.5) ? this.unit(this.neck) : 0)) : t }      // (points right from a fight: only with the necklace for it)
  /* Marks fall as often with every action of the skill. So where its experience is wanted anyway, the one that brings the most of it is the cheapest (three hours of Bread for the marks of the Pig, and later six hours of Fanfish for the experience).
     l: sources of marks (their fifth entry: experience for a mark), n: how many there should be, g and k: the steps that follow */
  marker(st, g, k, l, n) {
    const more = Math.max(1, n - st.marks[l.of[1]]), M = new Map(), of = s => { let o = M.get(s); if (o) return o; let x = this.gXp[s] || 0, v = 0; for (let j = k; j < g.length; j++) { const u = g[j].u; if (g[j].k === 'do' && u[0] === 'xp' && u[1] === s && u[2] > x) x = u[2] } x -= st.xp[s]; if (x > 0) { v = BIG; for (const z of this.ready(st, this.src(st, 'xp', s))) if (z[1] < v) v = z[1]; if (!(v < 1e12)) v = 0 } M.set(s, o = [x, v]); return o }
    const o = l.map(z => { if (!(z[4] > 0)) return z; const [x, v] = of(z[0].skill); return v > 0 ? [z[0], Math.max(0.05 * z[1], z[1] - v * Math.min(z[4], x / more)), z[2], z[3]] : z }); o.of = l.of; return o
  }
  /* seconds to get n of item i with what is there now */
  now(st, i, n, B = null, free = null) { if (this.T.mine?.includes(i)) return st.items[i] > 1e-9 ? 0 : BIG; let t = this.shop.has(i) ? this.recipe(st, i, n, free) : BIG; if (this.glove.has(i)) t = Math.ceil(n / this.glove.get(i)[2]) * this.glovePrice(st, i) * (this.cg_ ?? this.cg); for (const [p, x] of this.bundles(i)) t = Math.min(t, this.recipe(st, p, Math.ceil(n / x), free)); for (const z of B ? this.unfought(B, st, i, this.src(st, 'item', i)) : this.src(st, 'item', i)) { let x = z[1] * this.finds(z[0], i, n) + this.paired(st, z, n) + this.ulock(st, z[2]); if (x < t && x < 3600 && z[0].inp?.length) x += this.inlet(st, z[0], i, n); if (x < t) t = x } return t }
  /* what has to be learnt before the first of the ingredients is there: the price of one piece does not hold that. For a few pieces it may be most of the work (15 Trout: Fishing from 1 to 20) */
  inlet(st, a, i, n) { const o = (this.deep_ || 0) < 3 && a.out.find(z => z[0] === i); if (!o) return 0; let t = 0; this.deep_ = (this.deep_ || 0) + 1; for (const [j, q] of a.inp) { const w = q * n / o[1] - st.items[j]; if (w > 1e-9) t += Math.max(0, Math.min(1e7, this.now(st, j, w) - w * this.unit(j))) } this.deep_--; return t }
  do(z, u, x) { const g = Array.isArray(z) ? { k: 'do', a: z[0].key, c: z[3] || 0, u, p: 1 } : { k: 'do', a: z.key, c: 0, u, p: 1 }; if (x && x.h) g.h = 1; const S = this.T.signet; if (S && u[0] === 'have' && u[1] === S[2] && this.act(g.a).kind === 'combat' && !this.vars[g.c].wear.includes(S[0])) g.c = this.vary(this.vars[g.c], { wear: [...this.vars[g.c].wear, S[0]] }); const w = u[0] === 'have' ? this.T.killw?.[u[1]] : undefined; if (w !== undefined && this.act(g.a).kind === 'combat' && !this.vars[g.c].wear.includes(w)) { const slot = i => this.T.eq.find(e => e.i === i).slot; g.c = this.vary(this.vars[g.c], { wear: [...this.vars[g.c].wear.filter(i => slot(i) !== slot(w)), w] }) } return g }   // z: action or source [action, cost, requirements, variant]
  /* a skill that makes a good part of what it uses up itself (bars) */
  homemade(s) { const M = this.home_ ||= new Map(); let v = M.get(s); if (v === undefined) { const own = new Set(), A = this.T.acts.filter(a => a.skill === s && a.kind !== 'combat'); for (const a of A) for (const [i] of a.out || []) own.add(i); let n = 0; for (const a of A) if ((a.inp || []).some(([i]) => own.has(i))) n++; M.set(s, v = n > 0.3 * A.length) } return v }
  /* block x lacks amt of item i (the rate of that moment for the rest of the way): what it really uses up when it is played with plenty of everything. And where the same skill makes the item (bars for Smithing), making it brings a part of the experience */
  really(st, t, x, i, amt) {
    const a = this.act(x.a), u = x.u; if (a.kind === 'combat' || a.kind === 'course' || x.f >= 0 || !/^(xp|mxp|have|pool)$/.test(u[0]) || u[0] === 'have' && u[1] === i) return amt; const R = this.rec(st, a, x.c || 0, NOGEAR), J = new Set([...R.neg.map(n => R.it[n]), ...this.supplies(a, x.c || 0)]); if (!J.has(i)) return amt
    const s = this.copy(st), BIGQ = 1e11; for (const j of J) { s.items[j] += BIGQ } s.gp += BIGQ; const pre = this.pre_; this.pre_ = null; try { this.play(s, t, { ...x }, 0, Infinity, null) } catch (e) { if (!(e instanceof Short)) throw e; return amt } finally { this.pre_ = pre }
    const used = BIGQ + st.items[i] - s.items[i]; let need = 1.01 * (used - Math.max(0, st.items[i])); if (!(used > 0) || need <= 0 && st.free[i] > 0 && this.sell[i] > 0) return amt      // (there would be enough of it: the block has sold it for what else it buys)
    if (u[0] === 'xp') { let b = null; for (const z of this.src_.item.get(i) || []) if ((!b || z[1] < b[1]) && z[2].every(q => this.has(st, q))) b = z; if (b && b[0].skill === u[1] && b[0].kind !== 'combat') { const r = this.rec(st, b[0], 0, NOGEAR), q = this.item(r, i), f = this.xpr(b[0], r, u[1]), e = (s.xp[u[1]] - st.xp[u[1]]) / used; if (q > 0 && f > 0 && e > 0) need *= e / (e + f / q) } }
    return Math.min(amt, Math.max(0.05 * amt, need))
  }
  /* Skill s needs dx more experience at the end of a plan: the best way to get some of it out of what lies there anyway (logs that are left over from Woodcutting), if that is clearly quicker than what the prices know: { z: source, f: experience, use: [[item, pieces]..] } */
  fromstock(st, s, dx, ways = null) {      // ways: the sources with what they really take here (justly)
    const l = ways || this.ready(st, this.src(st, 'xp', s)); let base = Infinity, b = null; for (const z of l) { const t = z[1] + this.ulock(st, z[2]) / dx; if (t < base) base = t } if (!(base * dx > 300)) return null
    for (const z of l) {
      const a = z[0]; if (a.kind === 'combat' || a.kind === 'course' || !(a.inp && a.inp.length) || !z[2].every(q => this.has(st, q))) continue; const r = this.rec(st, a, z[3] || 0, NOGEAR), v = this.xpr(a, r, s); if (!(v > 0)) continue
      let t = dx / v, paid = 0; const use = []; for (const n of r.neg) { if (n === r.fd) continue; const i = r.it[n], q = -r.iq[n]; let S = st.items[i] - this.keep[i]; for (const [j, y] of this.goal.items) if (j === i) S -= y; if (S > 0.03 * q * dx / v) { t = Math.min(t, 0.97 * S / q); use.push([i, q]) } else paid += q * this.each_(i) }
      const f = v * t, gain = f * (base - (1 + paid) / v); if (use.length && f > 0.02 * dx && gain > 60 && (1 + paid) / v < 0.85 * base && (!b || gain > b.gain)) b = { z, f, gain, use: use.map(([i, q]) => [i, q * t]) }
    } return b
  }
  /* a fight that trains skill s from experience x0 on, with the prayers (aura, curse) that this character has: the sources are worked out for about this level, a prayer of the next level may be among them. null = nothing left that trains it */
  fightable(st, s, z, at, x0) {
    const v = z[0].kind === 'combat' && z[3] ? this.vars[z[3]] : null; if (!v || !v.reqs.some(q => at(q) > x0 + 1e-6)) return z; let c = -1
    if (s === this.PRAY) c = this.pairs(st, this.T.styles[z[0].style].at)[1] || -1; else if (s === this.MAG) c = this.vary(v, { aur: -1, cur: -1 }); return c >= 0 ? [z[0], z[1], z[2], c, ...z.slice(4)] : null
  }
  trainer(st, s, x, pl = null, rest = false) {      // pl: the changed plan that lacks it. rest: at the end of the plan, nobody needs what lies there
    let x0 = st.xp[s]; const out = []; if (s === this.AGI) return this.train_agi(st, x); const s2 = this.copy(st), lv = new Set([x]), at = q => q[0] === 0 && q[1] === s ? q[2] : q[0] === 3 && s === this.SUM && !this.has(st, q) ? this.T.fam[q[1]].xp : 0; for (const [, , rq] of this.src_.xp.get(s) || []) for (const q of rq) if (at(q) > x0 && at(q) < x) lv.add(at(q))      // at: the experience in this skill that a source waits for (the marks of a familiar are only found from its level on)
    if (this.cs.includes(s)) { const L = this.level(x0); for (let l = L - L % 10 + 10; l < 99; l += 10) if (this.X(l) > x0 && this.X(l) < x) lv.add(this.X(l)) }
    const home = x - x0 > 1e5 && this.homemade(s) ? this.priced() : null; let last = home ? -1e9 : 0; try { for (const y of [...lv].sort((a, b) => a - b)) {
      s2.xp[s] = x0; if (home && x - x0 > 1e5 && x0 > 1.5 * last + 1000) { last = x0; s2.cm = undefined; s2.ok = 0; this.sync(s2); const w = this.longrun; this.longrun = Math.max(60, w || 0); const T0 = this.tariffs_; this.tariffs_ = this.tariffs2_ ||= []; this.quote(s2); this.tariffs_ = T0; this.longrun = w }
      if (rest) { for (let n = 0; n < 4 && y - x0 > 500; n++) { s2.xp[s] = x0; s2.cm = undefined; s2.ok = 0; this.sync(s2); const b = this.fromstock(s2, s, y - x0, this.told_(pl) ? this.justly(pl, s2, this.ready(s2, this.src(s2, 'xp', s)).filter(z => !z[2].some(q => at(q) > x0 + 1e-6)), y - x0, (a, r) => this.xpr(a, r, s), ['xp', s, y]) : null); if (!b) break; for (const [i, q] of b.use) s2.items[i] = Math.max(0, s2.items[i] - q); x0 = b.f > 0.97 * (y - x0) ? y : x0 + b.f; const p = out[out.length - 1]; if (p && p.a === b.z[0].key && p.c === (b.z[3] || 0)) out[out.length - 1] = { ...p, u: ['xp', s, x0] }; else out.push(this.do(b.z, ['xp', s, x0])) } if (x0 >= y) continue; s2.xp[s] = x0 }
      const c = []; for (const z of this.justly(pl, s2, this.ready(s2, this.src(s2, 'xp', s)), y - x0, (a, r) => this.xpr(a, r, s), ['xp', s, y])) { const [, w, rq] = z; if (rq.some(q => at(q) > x0 + 1e-6)) continue; const own = this.fightable(s2, s, z, at, x0); if (!own) continue; const t = w * (y - x0) + this.ulock(s2, rq); if (t < 1e15) c.push([t + this.clutter(s2, z, w * (y - x0)), own]) } if (!c.length) return null; this.scale(s2, c, y - x0, (a, r) => this.xpr(a, r, s))
      if (out.length) { const last = out[out.length - 1], p = c.find(z => z[1][0].key === last.a && (z[1][3] || 0) === last.c), m = Math.min(...c.map(z => z[0])); if (p && p[0] <= 1.05 * m) { out[out.length - 1] = { ...last, u: ['xp', s, y] }; x0 = y; continue } } out.push(this.do(this.pickLong(c)[1], ['xp', s, y])); x0 = y
    } } finally { if (home) this.priced(home) } return out
  }
  train_agi(st, x) {
    const T = this.T, A = this.AGI, out = [], have = new Set(); T.boosts.forEach((b, g) => { if (st.bt[g] & 128 && b.kind === 'agility' && b.group.startsWith('agi/')) have.add(+b.group.slice(4)) }); let L = st.xp[A], X = 0, I = 0, spent = 0; const run = g => T.acts[T.obs[g]], ends = [], lv = g => Math.max(0, ...T.boosts[g].reqs.filter(q => q[0] === 0 && q[1] === A).map(q => q[2]))
    T.boosts.forEach((b, g) => { if (st.bt[g] & 128 && b.kind === 'agility' && b.group.startsWith('agi/')) { X += run(g).xp; I += run(g).ms / 1000 } }); if (X > 0) ends.push([(x - L) * I / X, 0])
    for (let n = 0; T.obst[n]; n++) { if (have.has(n)) continue; const c = T.obst[n].filter(g => lv(g) < x && T.boosts[g].reqs.every(q => q[0] === 0 && q[1] === A || this.has(st, q))).map(g => [this.price(g, st) + 1, g]); if (!c.length || Math.min(...c.map(z => z[0])) > 1e16) break
      const w = c.map(([p, g]) => [p + Math.max(0, x - Math.max(L, lv(g))) * (I + run(g).ms / 1000) / (X + run(g).xp), g, p]), [, g, p] = this.pickLong(w), r = lv(g); if (r > L && X > 0) spent += (r - L) * I / X; spent += p; X += run(g).xp; I += run(g).ms / 1000; if (r > L && (out.length || have.size)) { out.push({ k: 'do', a: 'AGI', c: 0, u: ['xp', A, r] }); L = r } out.push({ k: 'buy', g }); ends.push([spent + Math.max(0, x - L) * I / X, out.length]) }
    if (ends.length) out.length = this.pickLong(ends)[1]
    return out.length || have.size ? [...out, { k: 'do', a: 'AGI', c: 0, u: ['xp', A, x] }] : null
  }
  price(g, st = null) { const b = st ? this.bill(st, g) : this.T.boosts[g]; return b.gp * (this.cg_ ?? this.cg) + b.cost.reduce((s, [i, q]) => s + this.unit(i) * q, 0) }
  // ---- repair
  repair(pl, limit = Infinity, from = 0, fixes = 80, fresh = false) {      // fresh: prices of the time where something is missing, not of the start (slower, for plans that were made under other rules; { kept, far, least }: a list of prices that is used again and again, how far in time they may be off, and up to when those of the start are good enough); this.due: when to give up (Date.now), 0 = never; this.swell: with how many blocks, 0 = 6000; this.hail: is called once with the first plan that fits, before the purchases of slots in it are made smaller (that takes a quarter of the time in a plan of thousands of blocks); this.tags: such a list for every repair that asks for nothing else
    if (!fresh && this.tags) fresh = this.tags; const age = this.age_, kept = fresh.kept || [], far = fresh.far || 0.04; let k = from, at = fresh.kept ? -1 : 0, was = null, last = null; const near = (a, b) => Math.abs(a - b) <= far * Math.max(a, b) || Math.max(a, b) < fresh.least, back = this.back_, shut = this.shut_, alt = this.alt_, purse = this.purse, ban = this.ban, stuck = this.stuck_, end = ok => { this.ban = ban; this.berth = berth; this.close = close; this.lifts_ = lifts; this.cleared_ = cleared; this.redone = redone; this.pulled_ = pulled; this.adv_ = adv; this.waived_ = waived; this.asks_ = asks; this.same_ = 0; this.stuck_ = stuck; if (was) this.priced(was); pl.from = pl.ref = null; this.tight = tight; this.purse = purse; this.back_ = back; this.shut_ = shut; this.alt_ = alt; return ok }; if (pl.ban) this.ban = pl.ban; this.stuck_ = new Map(); const berth = this.berth, close = this.close; this.berth = this.berths(pl); if (this.gentle && !pl.from) this.berth = Math.min(this.berth, 3600); this.close = !!this.gentle || !!pl.from && (!fresh || !!fresh.close); const lifts = this.lifts_; this.lifts_ = this.close ? new Map() : null; const cleared = this.cleared_, redone = this.redone, pulled = this.pulled_, asks = this.asks_; this.pulled_ = new Set(); this.clad_ = new Set(); const adv = this.adv_, waived = this.waived_; this.adv_ = new Map(); this.waived_ = new Map(); this.asks_ = new Map(); this.cleared_ = this.nibbled_ = 0; this.redone = new Map(); this.shut_ = new Set(); this.back_ = new Set(); this.alt_ = new Map(); this.purse = this.selfish ? new Map() : null; this.again_ = 0; const most_ = Math.max(6000, 1.5 * pl.genes.length + 1000), asked = new Map(), calls = new Map(), tight = this.tight, most = limit, extra = limit < 1e15 && pl.from && this.slims && this.loot < Infinity && pl.from.snap.length > pl.from.genes.length ? this.slack(pl) : 0; limit += extra      // extra: what fewer kinds of loot save in slots, counted at the end. back_: purchases that were taken out once and are asked for again: their goods were paid with what filled the bank
    for (let n = 0; ; n++) {
      try { this.simulate(pl, k, limit); const hail = this.slims && this.hail; if (hail) { this.hail = null; hail(this.clone(pl)) } if (this.slims) { const w = this.loot < Infinity ? this.loose(pl) : 0; if (!(pl.T - extra - w > this.beat + 5400) && this.slimly(pl, extra + w)) { const T0 = pl.T, id = this.slimid; this.slimmer(pl, this.fresh_ || extra > 3600, w > 60); if (!(pl.T < T0 - 0.01)) { if (this.slimno.size > 2000) this.slimno.clear(); this.slimno.set(id, (this.slimno.get(id) || 0) + 1) } } } if (extra && pl.T > most) { pl.why = new Short(pl.genes.length - 1, 'late'); return end(false) } return end(true) } catch (e) {
        if (!(e instanceof Short)) throw e; if (n >= fixes || this.due && Date.now() > this.due || e.kind === 'no' && !e.at && !(this.firm && this.beaten(pl, e.k)) && !((this.guides || this.fresh_) && this.barren(pl, e.k)) || e.kind === 'late' || pl.genes.length > (this.swell || most_)) { pl.why = e; return end(false) } if (e.kind === 'no' && !e.at) { k = e.k; continue } const [t, s] = pl.snap[Math.min(e.k, pl.snap.length - 1)], id = e.kind + e.what + '@' + t, m = asked.get(id) || 0; asked.set(id, m + 1); this.tight = m > 3; if (m > 100 && (e.kind === 'bank' || e.kind === 'gp' && pl.genes[e.k] && pl.genes[e.k].k === 'slots')) { pl.why = e; return end(false) } if (m > 300 && m > 300 + 2 * (e.kind === 'goal' ? this.goal.items.length + this.goal.mxp.length + (this.goal.own || NONE_).length : 0)) { pl.why = e; return end(false) } const who = pl.genes[e.k], own = calls.get(who) || new Map(), what = e.kind + e.what; calls.set(who, own); this.same_ = own.get(what) || 0; own.set(what, this.same_ + 1)
        if (fresh) {
          const big = e.kind === 'bare' ? e.rest > 7200 : (e.kind === 'item' ? e.amt * this.unit(e.what) : e.kind === 'gp' ? e.amt * this.cg : 0) > 10800, tie = e.kind === 'bare' ? 0.03 : 0.1, close = big ? (a, b) => Math.abs(a - b) <= Math.min(far, tie) * Math.max(a, b) || Math.max(a, b) < fresh.least : near, old = at      // many hours are at stake: prices of a time that is closer
          if (fresh.kept || !close(t, at)) { let l = null; for (const z of kept) if (close(t, z[0]) && !(l && Math.abs(l[0] - t) <= Math.abs(z[0] - t))) l = z; if (l) { if (at !== l[0]) this.priced(l[1]); at = l[0] } else { this.quote(s, 3, big ? 0.03 : 0.08); at = t; kept.push([t, this.priced()]) } }
          if (e.kind === 'bare' && big && at !== old && !m) { k = e.k; continue }      // is it still better without, at these prices?
        }      // (kept: the prices of the times that were asked for already)
        else { const a = this.age(s); if (a >= 0.5 * age) { if (was && this.age_ !== age) this.priced(was) } else if (a < 0.5 * this.age_ || a > 2 * this.age_) { was ||= this.priced(); this.quote(s) } }      // far before the time of the prices (a slot of the bank for something that is used much later): what is quick later cannot be done yet
        if (this.part && this.part(pl, e, s)) { pl.genes.splice(e.k, 1); k = e.k; continue }      // (Search.omit: what asks for it is not worth it)
        if (e.amid && this.sustain(pl, e)) { k = e.k; continue } if (e.pts && this.told_(pl)) this.marrow(pl, e); if (e.hp && this.larder(pl, e)) { k = e.k; continue } e.raw = e.amt; if (e.kind === 'gp') this.headed(pl, e); if (pl.from && !this.scant) this.makeup(pl, e); if (e.kind === 'gp' && pl.from && (k = this.tap(pl, e)) >= 0) continue; const asker = pl.genes[e.k], pack = e.k && pl.genes[e.k - 1]; const T0 = this.temp; if (this.told_(pl)) { this.cg_ = this.gpnow(pl); this.temp = Math.max(T0, this.keen) } if (this.guides && (e.kind === 'goal' ? m > 2 : this.same_ > 40 || m > 200)) { const z = this.guided(pl, e); if (z !== null) { this.cg_ = undefined; this.temp = T0; k = z; continue } } try { k = this.fix(pl, e); if (k === null && !fresh && last !== s) { last = s; was ||= this.priced(); this.quote(s); k = this.fix(pl, e) } } finally { this.cg_ = undefined; this.temp = T0 }      // the prices of another time may not know any way to it
        if (k === null && e.hp && asker && asker.fed && this.adv_.get(e.what) !== Infinity) { this.adv_.set(e.what, Infinity); pl.genes[e.k] = { ...asker, f: undefined }; k = e.k; continue }      // (nobody makes that food any more: another kind)
        if (k !== null && pack && pack.k === 'glove' && e.kind !== 'glove') k = this.rowed(pl, e.k, k, pack, asker)
        if (k === null) { const x = pl.genes[e.k], i = x && x.k === 'do' && x.u[0] === 'have' ? x.u[1] : -1; if (i >= 0 && this.eqItem[i] && this.byItem?.has(i) && !this.shut_.has(i) && !this.goal.items.some(z => z[0] === i)) { this.shut_.add(i); pl.genes.splice(e.k, 1); k = e.k; continue }      // a piece that was only wanted for another fight and cannot be won now: that fight has to do without it
          if (this.firm && e.kind === 'no' && this.beaten(pl, e.k)) { k = e.k; continue } if (this.guides && (k = this.guided(pl, e)) !== null) continue; pl.why = e; return end(false) }
      }
    }
  }
  /* The plan of a running game never meets the state that it was made for: some things came sooner, others are missing. This is the same list with all that is missing on loan, right where it is needed (blocks of the kind loan, of no use to a player). A repair of the real list with this one as the plan it comes
     from (pl.from) knows what its blocks count on, and what things cost there. Returns the plan to be repaired, null: that does not work */
  loan(genes, most = 1500, old = null, from = 0) {      // old: a plan that begins with the same blocks, up to block `from`
    const same = p => { if (old) { p.snap = old.snap.slice(0, from + 1); p.logs = old.logs.slice(0, from); p.n = old.n.slice(0, from); p.uses = old.uses.slice(0, from) } return p }, B = same(this.plan(genes)), close = this.close, due = this.due; let k = old ? from : 0, ok = false, last = null; this.close = false; this.lends = true
    try { for (let n = 0; n < most && !(due && Date.now() > due); n++) { try { this.simulate(B, k); ok = true; break } catch (e) {
      if (!(e instanceof Short)) throw e; k = Math.min(e.k, B.genes.length); const x = B.genes[k]; if (this.guides && e.kind === 'item' && x) { e.st = B.snap[k][1]; const z = this.hinted(B.genes, from, k, e); if (z) { B.genes.splice(k, 0, z); last = null; continue } } const more = last && last[0] === x && last[1] === e.kind && last[2] === e.what ? 2 * last[3] : 0, amt = Math.max(e.amt || 1, more); last = [x, e.kind, e.what, amt]; if (e.kind === 'glove') B.genes.splice(k, 0, { k: 'loan', t: 'item', i: e.what, n: this.glove.get(e.what)[2], own: this.apart(B.genes[k]) }); else if (/^(item|xp|mxp|marks|gp|boost)$/.test(e.kind)) B.genes.splice(k, 0, { k: 'loan', t: e.kind, i: e.what, n: (e.kind === 'item' || e.kind === 'gp' ? amt * 1.02 : e.amt || 1) + 1e-6, own: e.kind === 'item' && k < B.genes.length && this.apart(B.genes[k]) }); else if (k < B.genes.length) B.genes.splice(k, 1); else break } } } finally { this.close = close; this.lends = false }
    if (!ok || !(B.snap.length > B.genes.length)) return null; const p = same(this.plan(genes)); p.from = B; if (old && old.snap.length > old.genes.length) p.ref = old; return p
  }
  /* what every block of plan p makes that is left over at its end, in GP: [left over, all that it makes] by block. Only goods that are held back because they have a use somewhere in the game, the others are for sale anyway */
  goods(p) {
    const N = p.genes.length, S = p.snap, e = S[N], c = p.goods_; if (c && c.end === e && c.n === N) return c.l; const T = this.T, rest = new Float64Array(N), all = new Float64Array(N)
    for (let i = 0; i < this.nI; i++) {
      if (!(this.sell[i] > 0) || this.enough[i] !== Infinity || this.gItem[i] || /^(cleared|tasks|kills|pack|upgrade|currency)/.test(T.items[i])) continue; let low = e[1].items[i]
      for (let k = N; k > 0; k--) { const a = S[k - 1][1].items[i], b = S[k][1].items[i]; if (b > a) all[k - 1] += (b - a) * this.sell[i]; if (low > 0) { low = Math.min(low, b); if (a < low) { rest[k - 1] += (low - a) * this.sell[i]; low = a } } }
    } const l = [rest, all]; p.goods_ = { end: e, n: N, l }; return l
  }
  /* a block for experience: it may work for money for a time */
  toils(x) { return x.k === 'do' && x.a !== 'AGI' && !x.h && !x.pin && !this.earns(x.u) && /^(xp|mxp|sec|pool|fill)$/.test(x.u[0]) && this.act(x.a).kind !== 'combat' && (this.act(x.a).inp || []).every(y => this.mat[y[0]] > 0) && !(x.b && x.b.length) }      // (material that is bought for GP as it goes, like bowstrings, is no stock)
  /* block x of d seconds with the first share f of it working for money: what it makes then may be sold */
  forsale(x, d, f) { let m = this.meant(x.u); if (!m.length) m = x.u[0] === 'pool' || x.u[0] === 'fill' ? ['pool', x.u[1]] : ['xp', this.act(x.a).skill]; return [{ ...x, u: ['sec', 1, d * f, ...m] }, ...(x.u[0] !== 'sec' ? [{ ...x }] : f < 0.99 ? [this.bit(x, d * (1 - f))] : [])] }
  /* seconds to get back what the later blocks of plan B count on when the share f of its block j works for money: what is sold with the rest, and food, which has to be made for it */
  forfeit(B, j, f) {
    const S = B.snap, N = B.genes.length, a = S[j][1].items, b = S[j + 1][1].items; let t = 0; for (let i = 0; i < this.nI; i++) { const y = b[i] - a[i]; if (y < -1e-6) { if (this.foodHeal[i]) t -= f * y * Math.min(this.costof(B, i), this.unit(i)); continue } if (!(y > 1e-6) || !(this.sell[i] > 0) || this.enough[i] !== Infinity || this.gItem[i]) continue; let low = b[i]; for (let n = j + 2; n <= N && low > 0; n++) low = Math.min(low, S[n][1].items[i]); if (f * y > low + 1e-6) t += (f * y - low) * Math.min(this.costof(B, i), this.unit(i)) } return t
  }
  /* Money is missing (z): goods that blocks before it make anyway and nobody needs later pay for it, as far as they go (known from the plan this one is made from). Returns the first block that was changed, -1: there are none */
  tap(pl, z) {
    const B = pl.from, g = pl.genes; if (!B || !(B.snap.length > B.genes.length)) return -1; const [rest, all] = this.goods(B), at = B.at ||= new Map(B.genes.map((x, k) => [x, k])); let owe = z.amt * 1.01 + 1, low = -1; { const p = g[z.k - 1]; if (p && p.k === 'do' && p.u[0] === 'gp') { const [t0, a] = pl.snap[z.k - 1], [t1, b] = pl.snap[z.k], made = this.funds(b) - this.funds(a); if (made > 0 && owe * (t1 - t0) <= 1800 * made) return -1 } }      // (the block for money that stands there goes on for a while)
    const c = []; let wage; for (let k = z.k - 1; k >= (this.floor || 0); k--) { const j = at.get(g[k]); if (!(j !== undefined && rest[j] > 0 && this.toils(g[k]))) continue; const v = Math.min(rest[j], all[j]), f = Math.min(1, v / all[j], owe / all[j]); if (this.forfeit(B, j, f) > TAP * f * all[j] * (wage ??= this.gpnow(pl))) continue; c.push([v, k, j]) } c.sort((a, b) => b[0] - a[0]); const l = []; let sum = 0; for (const z of c) { if (sum >= owe || l.length > 2) break; l.push(z); sum += z[0] } if (!(sum >= owe)) return -1      // a few blocks have to do, else many small parts come out
    for (const [v, k, j] of l.sort((a, b) => b[1] - a[1])) { const d = B.snap[j + 1][0] - B.snap[j][0]; let f = Math.min(1, v / all[j], owe / all[j]); if (f > 0.8 && v >= 0.999 * all[j]) f = 1; if (!(d * f > 120)) continue; g.splice(k, 1, ...this.forsale(g[k], d, f)); owe -= all[j] * f; low = k } return low
  }
  /* ways to money (src) by what they cost less the training they save: experience that the plan this one is made from gets after block k */
  thanks(pl, k, st, l, gp) {
    const B = pl.from, g = pl.genes; if (!B || !(B.snap.length > B.genes.length)) return l; const at = B.at ||= new Map(B.genes.map((x, n) => [x, n])); while (k < g.length && !at.has(g[k])) k++; if (k >= g.length) return l; const o = this.saves(B, at.get(g[k]), st, gp), r = l.map(z => { const c = o(z), t = z[1] * gp; return c > 0 ? [z[0], Math.max(0.05 * t, t - c) / gp, z[2], z[3]] : z }); if (l.of) r.of = l.of; return r
  }
  /* what y more experience in skill s is worth at block k of plan p: the time of the blocks for experience of that skill that come next, as far as it goes */
  eased(p, k, s, y, lost = false) {      // lost: y less, what the later blocks do not make up for takes as long as the last of them, or as block k itself
    const c = p.goods_, L = c.xp ||= new Map(); let l = L.get(s); if (!l) { L.set(s, l = []); p.genes.forEach((x, n) => { if (x.k !== 'do' || !(x.u[0] === 'goal' && this.gXp[s] > 0) && !(x.u[0] === 'xp' && x.u[1] === s)) return; const a = p.snap[n], b = p.snap[n + 1], d = b[1].xp[s] - a[1].xp[s]; if (d > 0 && b[0] - a[0] > 0.01) l.push([n, d, b[0] - a[0]]) }) }
    let v = 0, r = 0; for (const [n, d, t] of l) { if (n <= k) continue; if (y <= d) return v + t * y / d; v += t; y -= d; r = t / d } if (!lost) return v
    if (!r) { const g = this.goal.xp.find(z => z[0] === s), N = p.genes.length; if (!g || !(k >= 0 && k < N)) return v; y -= Math.max(0, p.snap[N][1].xp[s] - g[1]); const a = p.snap[k], b = p.snap[k + 1], d = b[1].xp[s] - a[1].xp[s]; if (!(y > 0) || !(d > 0)) return v; r = (b[0] - a[0]) / d } return v + y * r
  }
  /* seconds of later training in plan p that a way to so much money saves at block k */
  saves(p, k, st, gp) {
    this.goods(p); return z => { const a = z[0]; if (a.kind === 'combat') return 0; const c = z[3] || 0, r = this.rec(st, a, c, this.gearFor(st, a, c, ['gp', 0, 1])), w = r ? this.value(r) : 0; if (!(w > 0)) return 0; let v = 0; for (const [s, y] of [[a.skill, r.xp], ...r.xp2]) if (y > 0) v += this.eased(p, k, s, y * gp / w); return v }
  }
  /* (In the list with everything on loan: takes more than three times as long as with what ran out. It borrows that.)
     Step k went on without what it had used up (e), as it may where only its last seconds are missing. Something before it has changed since, and now it does for hours what took minutes: it asks for what it lacks once more, at most twice for the same step. true: play it again */
  slackened(pl, k) {
    const x = pl.genes[k], [t, s] = pl.snap[k], u = x.u, d = pl.snap[k + 1][0] - t, q = u[0] === 'have' ? u[2] - s.items[u[1]] : u[0] === 'xp' ? u[2] - s.xp[u[1]] : u[0] === 'mxp' ? u[2] - s.mxp[u[1]] : 0; if (!x.c || x.a === 'AGI' || !(q > 0) || !this.lends && !this.waived_) return false
    const a = this.tier(s, x.a), r = a.kind === 'course' ? null : a.kind === 'combat' ? this.fight(s, a, this.levels(s), this.worn(s), undefined, this.finite, x.c) : this.rec(s, a, x.c, this.gearFor(s, a, x.c, u)), w = r && typeof r !== 'string' ? this.worth(a, r, u) : 0; if (!(w > 0)) return false
    const B = pl.from, j = B && B.snap.length > B.genes.length ? (B.at ||= new Map(B.genes.map((y, n) => [y, n]))).get(x) : undefined, lost = d - q / w; if (this.lends ? !(d > 3 * q / w + 1800) : !(lost > 1800 + 1.5 * (this.waived_.get(x) || 0)) || j !== undefined && d < 1.5 * (B.snap[j + 1][0] - B.snap[j][0]) + 1800) return false
    const m = pl.waives ||= new Map(), id = [x.a, x.c, u[0], u[1]].join('|'), n = m.get(id) || 0; if (n > 1) return false; m.set(id, n + 1); pl.genes[k] = { ...x, e: 0 }; return true
  }
  /* A block that fills up to an amount of its own from a poor source (the last few pieces, because they fell off there anyway) lacks far more than in the plan this one is made from: a good source has to bring that first. null: all is well */
  dragged(pl, k) {
    const x = pl.genes[k], B = pl.from; if (x.k !== 'do' || !(x.u[0] === 'have' || x.u[0] === 'xp' || x.u[0] === 'mxp') || this.pulled_.has(x) || !B || !(B.snap.length > B.genes.length)) return null; const at = B.at ||= new Map(B.genes.map((x, n) => [x, n])), j = at.get(x)
    if (j === undefined) {      // new or changed in this repair: what it had to bring when it was played for the first time is what it is there for
      if (x.u[0] !== 'have') return null; const i = x.u[1], s = pl.snap[k][1], n = x.u[2] - s.items[i], f = this.asks_.get(x); if (f === undefined) { if (n > 0) this.asks_.set(x, n); return null }
      if (!(n > 2 * f) || this.pulled_.has(x) || !(this.fairly(pl, s, i, n - f) > 1800)) return null; const y = pl.genes[k] = { ...x, u: ['have', i, s.items[i] + f] }; this.asks_.set(y, f); this.pulled_.add(y); return null
    }
    if (B.snap[j + 1][0] - B.snap[j][0] < 0.01) {      // it had nothing to do there and is only left over: whoever lacks something finds the best way to it
      const [f, to, end] = x.u, s = pl.snap[k][1], have = f === 'have' ? s.items[to] : f === 'xp' ? s.xp[to] : s.mxp[to]; if (!(end - have > 1e-6) || x.a === 'AGI') return null; const a = this.tier(s, x.a); let v = 0; if (a.kind !== 'combat') { const r = this.rec(s, a, x.c || 0, this.gearFor(s, a, x.c || 0, x.u)); if (r) v = this.worth(a, r, x.u) }
      if (v > 0 && (end - have) / v < 300) return null; this.pulled_.add(x); pl.genes[k] = { ...x, u: [f, to, have] }; return null
    } if (x.u[0] !== 'have') return null
    const i = x.u[1], st = pl.snap[k][1], [t0, a] = B.snap[j], [t1, b] = B.snap[j + 1], more = a.items[i] - st.items[i], y = b.items[i] - a.items[i]; if (!(more > 0 && y > 1e-9 && t1 > t0)) return null; const t = more * (t1 - t0) / y; if (!(t > 1800)) return null
    let need = 0; const eats = new Map(); B.genes.forEach((z, n) => { const q = B.snap[n][1].items[i] - B.snap[n + 1][1].items[i]; if (q > 1e-9) eats.set(z, q) }); for (let n = k + 1; n < pl.genes.length; n++) { const q = eats.get(pl.genes[n]); if (q) need += q } if (B.last_ ? B.last_.has(i) : true) need += 1; for (const [g, q] of this.goal.items) if (g === i) need += q
    if (need < x.u[2] - 1e-6 && need * 1.02 < st.items[i] + 0.98 * more) { pl.genes[k] = { ...x, u: ['have', i, need * 1.02] }; return null }      // (what asked for it stands before it now)
    let c = Infinity; for (const z of this.ready(st, this.src(st, 'item', i))) if (z[0].key !== x.a) c = Math.min(c, z[1] * this.finds(z[0], i, more) + this.ulock(st, z[2])); this.pulled_.add(x); return c < 0.3 * t ? new Short(k, 'item', i, more) : null
  }
  /* Block k runs for a fixed time and ends as soon as its material is used up, and nothing would tell. In the plan this one is made from there was enough, here a block before it took or sold it: it asks for the rest where that takes less than making up for what it does not bring. null: all is well */
  starved(pl, k) {
    const x = pl.genes[k], B = pl.from; if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'sec' || x.u[1] === 1 || !B || !(B.snap.length > B.genes.length)) return null; const j = (B.at ||= new Map(B.genes.map((x, n) => [x, n]))).get(x); if (j === undefined || this.pulled_.has('starved' + j)) return null
    const [t0, a] = B.snap[j], [t1, b] = B.snap[j + 1], d = t1 - t0, st = pl.snap[k][1], act = this.act(x.a); if (!(d > 600) || act.kind === 'combat' || act.kind === 'course') return null; let part = 1; const less = []
    for (const [i] of act.inp || []) { const q = a.items[i] - b.items[i]; if (this.mat[i] || !(q > 1e-6)) continue; const s = st.items[i] / q; if (s < 0.97) { less.push([i, q]); part = Math.min(part, s) } } if (!less.length || (1 - part) * d < 300) return null; const f = 1 - part, side = []
    for (let s = 0; s < this.nS; s++) { const y = b.xp[s] - a.xp[s]; if (y > 1) side.push([-1 - s, f * y]) } for (const i of new Set([...(act.out || []).map(z => z[0]), act.perfect ?? -1])) if (i >= 0 && b.items[i] - a.items[i] > 1e-6) side.push([i, f * (b.items[i] - a.items[i])])
    const m = act.m >= 0 && (this.masteries(act.skill) || NONE_).find(z => z.m === act.m), open = m && a.mxp[act.m] < m.x - 1 ? f * d : 0, loss = Math.max(open, this.sideloss(pl, { k, side }, st)) - f * d; let cost = 60; for (const [i, q] of less) cost += this.fairly(pl, st, i, q - st.items[i]); if (!(cost < 0.8 * loss)) return null
    this.pulled_.add('starved' + j); if (process.env.WAYS) console.log('   starved', x.a, 'has', (part * 100).toFixed(0) + ' %', 'cost', cost.toFixed(0), 'loss', loss.toFixed(0)); const [i, q] = less[0]; return new Short(k, 'item', i, (q - st.items[i]) * 1.001)
  }
  /* Block k is a fight in which plan B wore gear from a level on that is missed by little here: all the fights to come would be done in worse gear, and nothing would tell. That level comes first, where it takes less than the gear saves. null: all is well */
  undressed(pl, k) {
    const x = pl.genes[k], B = pl.from; if (x.k !== 'do' || x.a === 'AGI' || !B || !(B.snap.length > B.genes.length) || this.clad_.has(x)) return null; const a = this.act(x.a); if (a.kind !== 'combat') return null; const j = (B.at ||= new Map(B.genes.map((x, n) => [x, n]))).get(x); if (j === undefined) return null
    const N = B.genes.length, st = pl.snap[k][1], sb = B.snap[j][1], Q = this.eqm_ ||= new Map(this.T.eq.map(e => [e.i, e])), miss = new Map(), gear = new Set(); for (const i of B.uses[j] || []) { const e = Q.get(i); if (e && st.items[i] >= 1 - 1e-9) for (const [s, l] of e.reqs) { const y = this.X(l); if (st.xp[s] < y - 1e-6 && sb.xp[s] >= y - 1e-6) { miss.set(s, Math.max(miss.get(s) || 0, y)); gear.add(i) } } }
    if (!miss.size) return null; this.clad_.add(x); const lv = this.levels(st), l2 = this.cs.map((s, n) => Math.max(lv[n], miss.has(s) ? this.level(miss.get(s)) : 0)), free = i => st.items[i] > 1e-9, eq = this.worn(st), c = x.c || 0; l2.k = l2.join(); const f1 = this.fight(st, a, lv, eq, undefined, free, c), f2 = this.fight(st, a, l2, eq, undefined, free, c); if (typeof f2 === 'string') return null
    const w2 = this.worth(a, f2, x.u), part = !(w2 > 0) ? 0 : typeof f1 === 'string' ? 1 : 1 - this.worth(a, f1, x.u) / w2; let cost = 0, time = 0; if (!(part > 0)) return null
    for (const [s, y] of miss) { const q = this.src(st, 'xp', s).filter(z => z[2].every(r => this.has(st, r))).reduce((m, z) => Math.min(m, z[1]), BIG), g = this.goal.xp.find(z => z[0] === s); cost += (y - st.xp[s]) * q * (g && g[1] > y ? 0.3 : 1) }      // (it is needed anyway: only done earlier)
    for (let n = j; n < N; n++) { if ([...miss].every(([s, y]) => B.snap[n][1].xp[s] - sb.xp[s] > y - st.xp[s])) break; if ((B.uses[n] || []).some(i => gear.has(i))) time += B.snap[n + 1][0] - B.snap[n][0] }      // until the plan gets there by itself
    if (!(part * time > 1.2 * cost + 60)) return null; const [s, y] = [...miss].sort((p, q) => p[1] - q[1])[0]; if (miss.size > 1) this.clad_.delete(x); return new Short(k, 'xp', s, y)
  }
  /* seconds for a piece of item i (n of them) with the tools, levels and bonuses of this state, what it is made of at the same kind of price down to d stages. xp: skill -> seconds that a point of experience is worth, for what comes with it. M remembers the prices, one map for a state.
     The static prices know mithril as something for a beginner, and the plan of origin what a few pieces of it took */
  todays(st, i, n, d = 3, M = new Map(), xp = null) {
    let v = M.get(i); if (v !== undefined) return v; M.set(i, BIG); v = this.mat[i] ? this.mat[i] * (this.cg_ ?? this.cg) : BIG; if (this.shop.has(i)) v = Math.min(v, this.recipe(st, i, 1000) / 1000)
    for (const z of this.src_.item.get(i) || NONE_) {
      const a = z[0], ul = z[2].every(q => this.has(st, q)) ? 0 : this.ulock(st, z[2]); if (!(ul < 1e6)) continue; if (a.kind === 'combat' || a.kind === 'course') { v = Math.min(v, z[1] + ul / n); continue }
      const b = this.tier(st, a.key) || a, c = z[3] || 0, r = this.rec(st, b, c, this.gearFor(st, b, c, ['have', i, 1])), q = r ? this.item(r, i) : 0; if (!(q > 0)) continue; let w = 1; for (const k of r.neg) if (k !== r.fd) w -= r.iq[k] * (d > 0 ? this.todays(st, r.it[k], Math.max(1, -r.iq[k] / q * n), d - 1, M, xp) : this.each_(r.it[k]))
      if (xp) { if (a.skill >= 0 && xp.has(a.skill)) w -= this.xpr(b, r, a.skill) * xp.get(a.skill); for (const [y, e] of r.xp2 || NONE_) if (y !== a.skill && xp.has(y)) w -= e * xp.get(y) } v = Math.min(v, Math.max(0.05, w) / q + ul / n)
    } M.set(i, v); return v
  }
  /* (bold: a search move wants to know whether the supplies it has put into block x pay, so they are not taken out again before it has seen that) */
  ontrial(x, i) { if (!this.bold) return false; if (this.tabOf.includes(i)) return true; if (!x || x.k !== 'do' || x.a === 'AGI') return false; const a = this.act(x.a), c = x.c || 0; if (a.kind === 'combat') { const v = this.vars[c]; return !!v && v.pot >= 0 && this.T.cpots[v.pot].i === i } return !!(a.combos && a.combos[c]) && this.supplies(a, c).includes(i) }
  /* Block k lacks something dear. All the ways to the same result, with what lies there and is not spoken for: the plan this one is made from knows what the blocks behind it use up. Returns the block with a way that is clearly cheaper than its own, or null */
  recast(pl, k, st, what, amt) {
    const x = pl.genes[k], B = pl.from, timed = x.k === 'do' && x.u[0] === 'sec' && x.u[1] !== 1; let [kind, to, end] = timed ? x.u.slice(3) : x.u || []; if (x.k !== 'do' || x.a === 'AGI' || x.h || kind !== 'have' && kind !== 'xp' && !(RECAST && kind === 'mxp') || timed && !RECAST || !B || !(B.snap.length > B.genes.length)) return null; const of = s => (kind === 'have' ? s.items : kind === 'xp' ? s.xp : s.mxp)[to]
    if (timed) { const j = (B.at ||= new Map(B.genes.map((x, n) => [x, n]))).get(x); if (j === undefined) return null; const y = of(B.snap[j + 1][1]) - of(B.snap[j][1]); end = of(st) + y * Math.min(1, x.u[2] / Math.max(1, B.snap[j + 1][0] - B.snap[j][0])) } const id = 'way' + kind + to + '@' + Math.round(end), goal = timed ? [kind, to, end] : x.u, w = end - of(st); if (!(w > 0) || this.pulled_.has(id + '2')) return null
    let E = B.eats_; if (!E) { E = B.eats_ = new Map(); B.genes.forEach((z, n) => { const l = []; for (const i of B.uses[n] || []) { const q = B.snap[n][1].items[i] - B.snap[n + 1][1].items[i]; if (q > 1e-9) l.push([i, q]) } E.set(z, l) }) }
    const held = new Map(); for (let n = k + 1; n < pl.genes.length; n++) for (const [i, q] of E.get(pl.genes[n]) || []) held.set(i, (held.get(i) || 0) + q); this.costof(B, to); const N = B.genes.length; let j = 0; const t0 = pl.snap[k][0]; while (j < N - 1 && B.snap[j + 1][0] < t0) j++; const wage = B.cost_.gp[j]
    const crops = new Map(), sown = this.fresh_ ? this.sownby(st, what, t0) : st, grown = i => { let n = crops.get(i); if (n === undefined) crops.set(i, n = this.plotted(i === what ? st : sown, i, t0)); return n }      // (herbs: with what the plots bring until then)
    const usual = (i, m) => this.fairly(pl, st, i, m), cost = (a, c, price = usual) => { const r = this.rec(st, a, c, this.gearFor(st, a, c, goal)), v = !r ? 0 : kind === 'have' ? this.item(r, to) : kind === 'mxp' ? a.m === to ? r.mxp : 0 : this.xpr(a, r, to); if (!(v > 0)) return Infinity; const t = (kind === 'have' ? this.finds(a, to, w) : w) / v; const free = x.e && a.key === x.a ? this.supplies(a, c) : NONE_; let s = t - Math.min(0, r.gp) * t * wage; for (const z of r.neg) { const i = r.it[z], m = i === what && a.key === x.a && this.fresh_ ? Math.min(amt, -r.iq[z] * t) : -r.iq[z] * t - Math.max(0, (this.farm !== null && this.leaf[i] && this.fresh_ ? grown(i) : st.items[i]) - (held.get(i) || 0)); if (m > 0 && !free.includes(i)) s += this.mat[i] ? m * this.mat[i] * wage : price(i, m) } return a.key === x.a && c === (x.c || 0) ? s : s + lost(i => Math.max(0, this.item(r, i)) * t) + missed(a, r, t) }
    const at = B.at ||= new Map(B.genes.map((x, n) => [x, n])), jo = at.get(x), later = []; if (jo !== undefined) { const a = B.snap[jo][1].items, b = B.snap[jo + 1][1].items, e = B.snap[N][1].items; if (!B.last_) { B.last_ = new Map(); for (let n = 0; n < N; n++) for (const i of B.uses[n] || []) B.last_.set(i, n) } for (const [i, n] of B.last_) if (n > jo && !(kind === 'have' && i === to)) { const y = b[i] - a[i] - e[i]; if (y > 1e-6) later.push([i, y, this.fairly(pl, st, i, y) / y]) } }      // what it brought on the side for blocks behind it
    const lost = f => { let s = 0; for (const [i, y, q] of later) s += q * Math.max(0, y - f(i)); return s }, own = this.tier(st, x.a), r0 = own.kind === 'combat' ? null : this.rec(st, own, x.c || 0, this.gearFor(st, own, x.c || 0, goal)), v0 = !r0 ? 0 : kind === 'have' ? this.item(r0, to) : kind === 'mxp' ? r0.mxp : this.xpr(own, r0, to), T0 = v0 > 0 ? w / v0 : 0, m0 = T0 > 0 && own.m >= 0 && !(kind === 'mxp') ? (this.masteries(own.skill) || NONE_).find(z => z.m === own.m) : null, open = m0 ? Math.max(0, Math.min(1, (m0.x - st.mxp[own.m]) / (r0.mxp * T0))) : 0
    const missed = (a, r, t) => { if (!(T0 > 0)) return 0; let s = a && a.m === own.m ? 0 : open * T0; const f = this.mg.length && this.masteries(own.skill) && this.fill_?.[own.skill]?.[0]; if (f) s = Math.max(s, f[0] * Math.max(0, r0.pool * T0 - (r && a.skill === own.skill ? r.pool * t : 0))); else s = Math.max(s, this.unfilled(st, own, r0.pool * T0 - (r && a.skill === own.skill ? r.pool * t : 0), B)); const side = (r ? this.forgone(own, r0, r, T0, t / T0, a) : [[-1 - own.skill, this.xpr(own, r0, own.skill) * T0]]).filter(z => z[0] < 0 && !(kind === 'xp' && -1 - z[0] === to)); if (side.length) s = Math.max(s, this.sideloss(pl, { k, side }, st)); return s }      // experience that the block brings, too: the mastery still has to be trained, the pool filled, the skill trained as far as later blocks do that
    let best = null, low = 0.7 * (own.kind === 'combat' ? this.fairly(pl, st, what, amt) : cost(own, x.c || 0)) - 300; if (!(low > 0)) return null; const was = low, ways = []
    for (const z of kind === 'mxp' ? this.T.acts.filter(a => a.m === to && a.kind !== 'combat' && a.kind !== 'course').map(a => [a, 0, a.reqs, 0]) : this.ready(st, this.src(st, kind === 'have' ? 'item' : 'xp', to))) { const a = z[0], c = z[3] || 0; if (a.kind === 'combat' || a.key === 'AGI' || a.key === x.a && c === (x.c || 0) || !z[2].every(q => this.has(st, q))) continue; const s = cost(a, c); if (s < low) ways.push([s, z]) }
    for (const [s, z] of ways.sort((a, b) => a[0] - b[0]).slice(0, 5)) { if (!(s < low)) break; const y = this.fresh_ ? s + this.uproots(pl, k, st, x, z, goal, w, 1, i => Math.max(0, grown(i) - (held.get(i) || 0))) : s; if (y < low) { low = y; best = z } }
    let how = null; for (let n = 0; n < N && B.snap[n][0] < t0 + 3600; n++) { const z = B.genes[n], u = z.k === 'do' ? z.u[0] === 'sec' ? z.u.slice(3) : z.u : 0; if (!u || u[0] !== kind || u[1] !== to || z.h || z.a === 'AGI' || z.a === x.a && (z.c || 0) === (x.c || 0)) continue; const [ta, a] = B.snap[n], [tb, b] = B.snap[n + 1], y = of(b) - of(a); if (!(tb - ta > 60 && y > 0) || this.tier(st, z.a).kind !== 'combat') continue
      const f = w / y; let s = f * (tb - ta + Math.max(0, a.gp - b.gp) * wage); for (const i of B.uses[n] || []) { const m = f * (a.items[i] - b.items[i]) - Math.max(0, st.items[i] - (held.get(i) || 0)); if (m > 0) s += this.fairly(pl, st, i, m) } s += lost(i => f * Math.max(0, b.items[i] - a.items[i])) + missed(null, null, 0); if (s < low) { low = s; how = z } }      // (fights: their rates are known from the old plan)
    if (how) best = [{ key: how.a }, 0, 0, how.c || 0]; if (!best) return null
    if (!how && own.kind !== 'combat') { const o = this.cg_, M = new Map(), now = (i, m) => m * this.todays(st, i, m, 3, M); this.cg_ = wage; try { if (!(cost(best[0], best[3] || 0, now) < cost(own, x.c || 0, now))) return null } finally { this.cg_ = o } }      // (dear in the plan of origin, which needed a few, or for a beginner: that says little about many of them now)
    this.pulled_.add(this.pulled_.has(id + '1') ? id + '2' : this.pulled_.has(id) ? id + '1' : id); if (process.env.WAYS) console.log('   way', x.a, x.c || 0, 'for', this.T.items[to] || to, w.toFixed(0), (was / 0.7).toFixed(0), '->', best[0].key, best[3] || 0, low.toFixed(0)); return how ? { ...how, u: goal } : this.do(best, goal, x)
  }
  /* GP that lie here and that no later block of the plan of origin asks for: what that plan has at its poorest moment from here on, and what more than there lies here now */
  unclaimed(pl, k, st) {
    const B = pl.from, N = B.genes.length; if (!(B.snap.length > N)) return 0; let F = B.purses_; if (!F) { F = B.purses_ = new Float64Array(N + 1); for (let n = N, m = Infinity; n >= 0; n--) F[n] = m = Math.min(m, this.funds(B.snap[n][1])) }
    const at = B.at ||= new Map(B.genes.map((z, n) => [z, n])); let j = N; for (let n = k; n < pl.genes.length; n++) { const a = at.get(pl.genes[n]); if (a !== undefined) { j = a; break } } return Math.max(0, F[j] + this.funds(st) - this.funds(B.snap[j][1]))
  }
  /* Block k trains a mastery (or a skill) and lacks amt of a dear material: another recipe of the same thing that lives, for a while, on what lies around and no later block counts on. A block of its own before k, null: there is none */
  scraps(pl, k, st, what, amt) {
    const x = pl.genes[k], B = pl.from, [kind, to, end] = x.u || NONE_; if (x.k !== 'do' || x.a === 'AGI' || x.h || kind !== 'mxp' && kind !== 'xp' || !B || !(B.snap.length > B.genes.length)) return null; const own = this.tier(st, x.a), w = end - (kind === 'xp' ? st.xp : st.mxp)[to]; if (own.kind === 'combat' || own.kind === 'course' || !(w > 0) || kind === 'mxp' && own.m !== to) return null
    const per = (a, r) => kind === 'mxp' ? r.mxp : this.xpr(a, r, to), rate = (a, c) => { const r = this.rec(st, a, c, this.gearFor(st, a, c, x.u)); return r && per(a, r) > 0 ? r : null }, r0 = rate(own, x.c || 0); if (!r0) return null; const t0 = w / per(own, r0), held = this.heldby(pl, k + 1, -2), uses = new Map(); for (const n of r0.neg) uses.set(r0.it[n], -r0.iq[n] * t0); const dear = this.fairly(pl, st, what, amt) / Math.max(1, uses.get(what) || amt) * (uses.get(what) || amt)
    const N = B.genes.length, jo = (B.at ||= new Map(B.genes.map((z, n) => [z, n]))).get(x), side = []; if (jo !== undefined) { const a = B.snap[jo][1].items, b = B.snap[jo + 1][1].items, e = B.snap[N][1].items; for (const i of r0.it) if (b[i] - a[i] > 1e-6) side.push([i, b[i] - a[i] - e[i], b[i] - a[i]]) } else for (let n = 0; n < r0.n; n++) if (r0.iq[n] > 0) side.push([r0.it[n], Math.min(r0.iq[n] * t0, (held.get(r0.it[n]) || 0) - st.items[r0.it[n]]), r0.iq[n] * t0])
    for (const z of side) z.push(z[1] > 1e-6 ? this.fairly(pl, st, z[0], z[1]) / z[1] : 0); const lost = f => { let v = 0; for (const [, y, o, q] of side) if (q > 0) v += q * Math.max(0, y - (1 - f) * o); return v }      // [item, how much of it later blocks use up, how much it brings, seconds apiece]
    let best = null, free = -1; for (const [a, rq] of kind === 'mxp' ? this.T.acts.filter(a => a.m === to && a.kind !== 'combat' && a.kind !== 'course').map(a => [a, a.reqs]) : (this.src_.xp.get(to) || NONE_).filter(z => !z[3]).map(z => [z[0], z[2]])) {
      if (a === own || a.kind === 'combat' || a.kind === 'course' || !(a.inp || NONE_).length || !rq.every(q => this.has(st, q)) || this.tier(st, a.key) === own) continue; const r = rate(a, 0); if (!r || this.item(r, what) < 0) continue; const t = w / per(a, r); if (t > 1.5 * t0) continue; let f = 1, any = false, gp = 0
      for (const n of r.neg) { const i = r.it[n], q = -r.iq[n] * t; if (this.mat[i]) { gp += this.mat[i] * Math.max(0, q - (uses.get(i) || 0)); continue } if ((uses.get(i) || 0) >= 0.9 * q) continue; any = true; f = Math.min(f, Math.max(0, st.items[i] - (held.get(i) || 0)) / q) } if (!any || !(f * t > 60) || !(f > 0.02)) continue; if (gp > 0 && free < 0) free = this.unclaimed(pl, k, st); const gone = lost(f) + (gp > 0 ? Math.max(0, f * gp - free) * (this.cg_ ?? this.cg) : 0); if (f * (t - t0) + gone > 0.5 * f * dear) continue
      const v = f * (dear - (t - t0)) - gone; if (!best || v > best[0]) best = [v, a, f * t] }
    return best ? { ...this.do(best[1], ['sec', 0, 0.999 * best[2], kind, to], x), ...(x.p === undefined ? {} : { p: x.p }) } : null
  }
  /* the block of plan B that brings item i most quickly, -1: none does */
  soonest(B, i) {
    const N = B.genes.length, S = B.snap, c = B.cost_; let m = c.quick; if (!m) { m = c.quick = new Int32Array(this.nI).fill(-1); const r = new Float64Array(this.nI); for (let n = 0; n < N; n++) { const d = S[n + 1][0] - S[n][0], x = B.genes[n]; if (x.k !== 'do' || !(d > 10)) continue; const a = S[n][1].items, b = S[n + 1][1].items; for (let j = 0; j < m.length; j++) { let y = b[j] - a[j]; if (y > 1e-3 && this.leaf[j]) y -= this.reaped(B, n, j); if (y > 1e-3 && y / d > r[j]) { r[j] = y / d; m[j] = n } } } } return m[i]
  }
  /* sources l of item i without the fights, where an action makes it as its own product: what a fight brings on the side is estimated far too high. Fights that plan B did for it stay */
  unfought(B, st, i, l) {
    if (!l.some(z => z[0].kind === 'combat') || !l.some(z => z[0].kind !== 'combat' && this.mains(z[0].key).has(i) && z[2].every(q => this.has(st, q)))) return l; const did = B.fought_ ||= new Set(B.genes.filter(x => x.k === 'do' && (x.u[0] === 'have' || x.u[0] === 'sec' && x.u[3] === 'have')).map(x => x.a + '|' + (x.u[0] === 'have' ? x.u[1] : x.u[4]))), o = l.filter(z => z[0].kind !== 'combat' || did.has(z[0].key + '|' + i)); if (l.of) o.of = l.of; return o
  }
  /* the packs that are paid with Slayer Coins alone: [pack, coins, what has to be had for it, [item, pieces], ..] */
  vouchers() {
    const T = this.T; return this.vouchers_ ||= [...this.packs.keys()].map(p => [p, this.shop.get(p)]).filter(([, z]) => z && !(z[1] > 0) && z[4].length === 1 && z[4][0][0] === T.coins).map(([p, z]) => [p, z[4][0][1], z[3], this.packs.get(p)])
  }
  /* what a Slayer Coin brings with the best pack that can be bought at state st: [hitpoints of food, prayer points] */
  coinage(st) {
    let o = [0, 0]; for (const [, c, rq, l] of this.vouchers()) { if (!rq.every(y => this.has(st, y))) continue; let h = 0, p = 0; for (const [i, n] of l) { h += n * (this.foodHeal[i] || 0); p += n * (this.bonePt[i] || 0) } if (h / c > o[0]) o = [h / c, p / c] } return o
  }
  /* A fight that brings Slayer Coins pays for part of its own food and bones: the packs that they buy hold both. Asked for all of it before the first kill, it seemed to need days of fishing, or another fight for the coins first. e: what it lacks
     (amid: its rates, the state it stopped in, seconds since its start, seconds that it still takes). What the coins at hand buy is bought here and the fight goes on with that; where it would not carry the fight to its end in a few rounds, only so much
     is asked for (e is made smaller) that the coins can do the rest. true: the list was changed */
  sustain(pl, e) {
    const k = e.k, x = pl.genes[k], T = this.T; if (!(e.hp || e.pts || e.diet) || !x || x.k !== 'do' || x.a === 'AGI' || x.h || !/^(xp|have)$/.test(x.u[0]) || x.u[1] === T.coins && x.u[0] === 'have') return false
    const a = this.act(x.a), u = x.u, [r, s, sec, X] = e.amid, q = this.item(r, T.coins); if (a.kind !== 'combat' || a.dung !== undefined || a.event || !(q > 0) || !(X > 3600 && X < 1e9)) return false
    const ch = r.stats ? r.stats.ch : r.ch, heal = i => Math.min(this.foodHeal[i] || 0, ch), N = r.need, P = r.pp, C = s.items[T.coins] - this.lent[T.coins]; let B = 0, best = null; if (!e.pts) for (const [i, h] of T.bonepts) B += Math.max(0, s.items[i] - this.lent[i]) * h
    for (const [p, c, rq, l] of this.vouchers()) {
      if (!rq.every(y => this.has(s, y))) continue; const meal = (l.find(y => this.foodHeal[y[0]] > 0) || [-1])[0]; for (const f of x.fed ? e.pts && x.f !== meal ? [x.f, meal] : [meal] : [-1]) {
        let H = 0, hp = 0, pts = 0; for (const [i, n] of l) { if (f < 0 || i === f) hp += n * heal(i); pts += n * (this.bonePt[i] || 0) } if (e.pts || f >= 0 && f !== x.f) for (const [i] of T.food) if (f < 0 || i === f) H += Math.max(0, s.items[i] - this.lent[i]) * heal(i); if (!(e.pts ? pts > 0 : hp > 0)) continue
        const each = Math.min(N > 0 ? hp / N : Infinity, P > 0 ? pts / P : Infinity), all = Math.ceil(Math.max(N > 0 && hp > 0 ? (1.02 * N * X - H) / hp : 0, P > 0 ? (1.02 * P * X - B) / pts : 0, 1)), n = Math.min(all, Math.floor(C / c + 1e-6)); let w = 1, g = 1; const o = Math.min(1.5, q / c * each); for (let i = 0; i < 6; i++) w += g *= o
        const t = n > 0 ? Math.min(X, N > 0 ? (H + n * hp) / N : Infinity, P > 0 ? (B + n * pts) / P : Infinity) : 0, far = n === all && t >= X * 0.999 ? X : Math.min(X, t * w); if (!best || far > best[0] * 1.001 || far > best[0] * 0.999 && (far >= X ? n * c < best[1] * best[2] : w > best[6])) best = [far, n, c, p, t, f, w, o, each]
      }
    }
    if (!best) return false; const [far, n, , p, t, f, w, o, each] = best
    if (n > 0 && t >= Math.min(X, Math.max(1800, 0.05 * X)) * 0.999 && far >= 0.85 * X) {
      const s0 = pl.snap[k][1], from = u[0] === 'xp' ? s0.xp[u[1]] : s0.items[u[1]], to = u[0] === 'xp' ? s.xp[u[1]] : s.items[u[1]], y = { k: 'item', i: p, n: Math.round(s.items[p]) + n }; this.asked_.add(y)
      const part = sec > 60 && to > from + 1e-6 && to < u[2], z = x.fed && f >= 0 && f !== x.f ? { ...x, f, fed: 1 } : part ? { ...x } : x; pl.genes.splice(k, 1, ...(part ? [{ ...x, u: [u[0], u[1], to] }] : []), y, z); return true
    }
    if (!(o > 0.2)) return false; const y = Math.max(1.05 * (X - far) / w, 3600) / X; if (!(y < 0.85)) return false; e.amt = Math.max(1, e.amt * y); if (e.hp) e.hp *= y; if (e.pts) e.pts *= y
    if (e.diet) { const st = pl.snap[k][1], m = Math.ceil(y * X / each); if (this.asprice(st, p, m, pl) < this.fairly(pl, st, e.what, e.amt)) { e.what = p; e.amt = m; e.diet = undefined } } return false      // (the same packs, paid with another fight, are mostly nearer than a meal)
  }
  /* prayer points are missing (e.pts): the kind of bones that brings them soonest at this place of a changed plan */
  marrow(pl, e) {
    const st = pl.snap[e.k][1]; let best = null; for (const [i, h] of this.T.bonepts) { if (!(this.unit(i) < 1e16)) continue; const n = Math.max(1, e.pts / h), c = this.fairly(pl, st, i, n); if (!best || c < best[0]) best = [c, i, n] } if (best && best[0] < 1e12) { e.what = best[1]; e.amt = best[2] }
  }
  /* seconds for one of n Slayer Coins now, from the best fight for them, less the training that it saves */
  bounty(pl, st, n) {
    const m = Math.round(Math.log2(Math.max(1, n))); let c = this.bounty_; if (!c || c.st !== st || c.g !== pl.genes || c.k !== pl.snap.length) c = this.bounty_ = { st, g: pl.genes, k: pl.snap.length, m: new Map() }; let v = c.m.get(m); if (v !== undefined) return v
    v = Infinity; for (const z of this.schooled(pl, pl.snap.length - 1, st, this.src(st, 'item', this.T.coins), 2 ** m)) if (z[1] < v && z[2].every(q => this.has(st, q))) v = z[1]; c.m.set(m, v); return v
  }
  /* The packs for Slayer Coins hold bones and meals. A fight with prayers whose points come from them gets its food along with the bones (15 h of Beef Pies for a fight that had crabs for a month from its packs). For block k that still costs hp hitpoints:
     [the pack, how many of them, food -> pieces that come along], null: it needs no points, or they are had faster in another way */
  inpack(pl, k, st, hp) {
    const x = pl.genes[k]; if (!this.told_(pl) || x.k !== 'do' || x.a === 'AGI') return null; const a = this.act(x.a); if (a.kind !== 'combat' || !this.vars[x.c || 0].pr.length) return null; const T = this.T
    const r = this.fight(st, a, undefined, undefined, undefined, this.finite, x.c || 0); if (typeof r === 'string' || !(r.pp > 0) || !(r.need > 0)) return null
    const all = hp / r.need * r.pp; let own = st.items[T.pp]; for (const [i, h] of T.bonepts) if (i !== T.pp) own += st.items[i] * h; const pts = 1.02 * (all - own); if (!(pts > 0.3 * all)) return null
    let best = null, pack = null; for (const [i, h] of T.bonepts) { if (!(this.unit(i) < 1e16)) continue; const n = Math.max(1, pts / h), c = this.fairly(pl, st, i, n); if (!best || c < best[0]) best = [c, i, n] } if (!best) return null
    for (const [p, y] of this.bundles(best[1])) { const z = this.shop.get(p); if (!z || !z[3].every(q => this.has(st, q))) continue; const n = Math.ceil(best[2] / y), c = this.asprice(st, p, n, pl); if (!pack || c < pack[0]) pack = [c, p, n] } if (!pack || !(pack[0] <= 1.05 * best[0] + 60)) return null
    const food = new Map(); for (const [j, y] of this.packs.get(pack[1])) if (this.foodHeal[j] > 0) food.set(j, pack[2] * y); return food.size ? [pack[1], pack[2], food] : null
  }
  /* seconds for n pieces of item i now; a changed plan also knows what they took in the plan it was made from */
  fairly(pl, st, i, n) {
    const B = this.close && pl.from; if (!B || !(B.snap.length > B.genes.length)) return this.now(st, i, n); let held; const free = (j, x) => { held ||= this.heldby(pl, pl.snap.length - 1, i); const q = x - Math.max(0, st.items[j] - (held.get(j) || 0)); return q > 1e-9 ? q * Math.min(this.unit(j), this.costof(B, j), this.bargain(st, j, g, B), j === this.T.coins ? this.bounty(pl, st, q) : Infinity) : 0 }, g = this.gpnow(pl)      // (the price of a pack: what the later blocks count on is no gift)
    let c = this.costof(B, i), t = n * this.bargain(st, i, g, B); { const l = B.cost_.by.get(i), x = l && l.length ? B.genes[l[0]] : null; c *= x && x.k === 'do' && x.a !== 'AGI' ? this.finds(this.act(x.a), i, n) : n } const o = this.cg_; this.cg_ = g; try { t = Math.min(t, this.now(st, i, n, B, free)) } finally { this.cg_ = o } if (c < t && c + 600 < t) { const l = B.cost_.by.get(i), m = l ? l[0] : this.soonest(B, i); if (m >= 0 && B.snap[m][0] > pl.snap[pl.snap.length - 1][0] + 3600) { const a = B.genes[m].a, z = this.src(st, 'item', i).find(y => y[0].key === a); c += z ? this.ulock(st, z[2]) : Infinity } } t = Math.min(t, c); return t > 600 ? Math.min(t, this.atonce(pl, st, i, n)) : t }
  /* seconds for n pieces of item i at this place of a changed plan: out of the shop, the way that the plan of origin made them shortly before, on the side of the quickest block so far, or by the usual prices. What a later part of that plan can do is no help here (fairly) */
  lately(pl, st, i, n, g, deep = 0) {
    const B = pl.from, S = B.snap, N = B.genes.length, t0 = pl.snap[pl.snap.length - 1][0]; let m = this.lat_; if (!m || m.st !== st) { m = this.lat_ = new Map(); m.st = st } const o = m.get(i); if (o !== undefined && o < Infinity) return n * o; if (deep > 6) return Infinity; m.set(i, Infinity)
    const c = B.cost_; let R = c.recs; if (!R) { R = c.recs = new Map(); for (let k = 0; k < N; k++) { const d = S[k + 1][0] - S[k][0]; if (B.genes[k].k !== 'do' || !(d > 10)) continue; const a = S[k][1].items, b = S[k + 1][1].items; for (let j = 0; j < this.nI; j++) { let y = b[j] - a[j]; if (y > 1e-3 && this.leaf[j]) y -= this.reaped(B, k, j); if (!(y > 1e-3)) continue; const l = R.get(j); if (!l) R.set(j, [[k, d / y]]); else if (d / y < l[l.length - 1][1]) l.push([k, d / y]) } } }      // item -> blocks that brought it more quickly than all before: [block, seconds a piece]
    const shop = this.bargain(st, i, g, B); let p = shop; let F = null; for (const [k, w] of R.get(i) || []) { if (S[k][0] > t0 + 3600) break; if (w < p && (F ||= this.src(st, 'item', i)).some(z => z[0].key === B.genes[k].a && (!z[3] || z[3] === (B.genes[k].c || 0)) && z[1] <= 10 * w)) p = w }
    const l = c.by.get(i); if (l) { let k = -1; for (const z of l) if (S[z][0] <= t0 + 3600) k = z; if (k >= 0) { const a = S[k][1], b = S[k + 1][1], y = b.items[i] - a.items[i] - this.reaped(B, k, i); let t = y > 1e-6 ? S[k + 1][0] - S[k][0] + Math.max(0, a.gp - b.gp) * g : Infinity; for (const j of B.uses[k] || []) { const q = a.items[j] - b.items[j]; if (j !== i && q > 1e-9 && t < Infinity) t += this.lately(pl, st, j, q, g, deep + 1) } if (t < Infinity) p = Math.min(shop, t / y) } }      // (with what it used up: that is what it really took)
    const w = this.cg_; this.cg_ = g; try { p = Math.min(p, this.now(st, i, n, B) / n) } finally { this.cg_ = w } m.set(i, p); return n * p
  }
  /* what y of a rate (per) takes with action a at st: its own seconds and those for what it uses up and what does not lie here */
  waycost(st, a, c, y, per, u) {
    const r = this.rec(st, a, c, this.gearFor(st, a, c, u)), v = r && typeof r !== 'string' ? per(r) : 0; if (!(v > 0)) return BIG; const d = y / v; let t = d; for (const n of r.neg) { const i = r.it[n], q = -r.iq[n] * d - st.items[i]; if (q > 1e-6) t += this.now(st, i, q) } return t
  }
  /* seconds for the rest of a mastery (block x): by its own action (what it brings into the pool pays for it, too), and by the pool of the skill filled by the quickest of the others */
  byitself(st, x) { return this.waycost(st, this.act(x.a), x.c || 0, x.u[2] - st.mxp[x.u[1]], r => r.mxp + r.pool, x.u) }
  bypool(st, x) { const m = x.u[1], s = this.T.mskill[m]; let b = BIG, n = 0; for (const [, a, rq] of this.fill_ && this.fill_[s] || []) { if (this.trains(a, m) || !rq.every(q => this.has(st, q))) continue; if (++n > 6) break; b = Math.min(b, this.waycost(st, a, 0, x.u[2] - st.mxp[m], r => r.pool, ['pool', s, 0])) } return b }
  /* seconds for a piece of item i out of the shop where a GP takes g seconds. Infinity: it is not for sale, or not yet */
  bargain(st, i, g, B, deep = 0) { const z = this.shop.get(i); if (!z || deep > 3 || !z[3].every(q => this.has(st, q))) return Infinity; let t = z[1] * g; for (const [j, x] of z[4]) t += x * (this.mat[j] ? this.mat[j] * g : Math.min(this.unit(j), this.costof(B, j), this.bargain(st, j, g, B, deep + 1))); return t / z[2] }
  /* seconds that a GP takes where plan pl is now: as in the plan it is made from. The prices of the start are a hundred times too high for a late block */
  gpnow(pl) { const B = pl.from, S = B.snap, t = pl.snap[pl.snap.length - 1][0]; this.costof(B, 0); let a = 0, b = B.genes.length - 1; while (a < b) { const m = a + b >> 1; if (S[m][0] < t) a = m + 1; else b = m } return B.cost_.gp[a] }
  /* is pl a changed plan in repair whose plan of origin is known? */
  told_(pl) { const B = this.close && pl && pl.from; return !!B && B.snap.length > B.genes.length }
  /* Ways to get y of something (l: sources, per: how much of it a source with these rates brings in a second) with what their materials really take at this place of a changed plan. By the prices of the start a way that needs hardly any material looks
     best late in a game, though it takes six times as long */
  justly(pl, st, l, y, per, u, own = u[0] === 'gp') {      // own: what works for money may only use up what was made for it
    if (!this.told_(pl) || !(y > 0)) return l; const o = [], w = [], F = l.filter(z => z[0].kind === 'combat'), few = F.length > 40 ? new Set(F.sort((a, b) => a[1] - b[1]).slice(0, 40)) : null      // (fights: only the best by the usual prices)
    for (const z of l) { const a = z[0], c = z[3] || 0, f = a.kind === 'combat'; if (a.kind === 'course' || f && few && !few.has(z)) { o.push(z); continue } const r = f ? this.fight(st, a, this.levels(st), this.worn(st), undefined, this.finite, c) : this.rec(st, a, c, this.gearFor(st, a, c, u)), v = r && typeof r !== 'string' ? per(a, r) : 0; if (v > 0) w.push([(l.of && l.of[0] === 'item' ? this.finds(a, l.of[1], y) : y) / v, z, r]); else o.push(z) }
    w.sort((a, b) => a[0] - b[0]); const g = this.gpnow(pl); let best = Infinity, held; for (const [t, z, r] of w) {
      let c = t; const wait = z[2].length ? this.ulock(st, z[2]) : 0; if (c + wait < 3 * best) { if (r.gp < 0 && u[0] !== 'gp') c -= r.gp * t * g; for (const n of r.neg) { const i = r.it[n], q = -r.iq[n] * t; held ||= this.heldby(pl, pl.snap.length - 1, -2); const x = q - Math.max(0, st.items[i] - (own && this.enough[i] === Infinity ? this.heldof(st, i) : 0) - (held.get(i) || 0)); if (x > 1e-6) c += this.lately(pl, st, i, x, g) + (this.mat[i] || this.shop.has(i) && !this.shop.get(i)[4].length ? 0 : FEE) } } else c = 9 * t
      if (c + wait < best) best = c + wait; const val = [z[0], c / (l.of && l.of[0] === 'item' ? this.finds(z[0], l.of[1], y) : y), z[2], z[3], undefined, undefined, r, per(z[0], r)]; val.just = true; o.push(val)      // (just: scale leaves it as it is)
    } if (l.of) o.of = l.of; return o
  }
  /* Ways to get n of something (l: sources, their last two entries: the rates, and how much of it they bring a second) by what they cost less the training they save. A fight brings the same loot in every style, but only what a goal or a later block
     still asks for is worth something: in a plan for Defence 99 ten hours for Slayer Coins with Slash trained Strength, which nobody needed, and the better way to train looked dearer than the one it had */
  schooled(pl, k, st, l, n) {
    if (this.fresh_ || !(n > 0) || !l.some(z => z[7] > 0)) return l; const g = pl.genes, B = this.told_(pl) ? pl.from : null, M = new Map(), T = this.T, gp = l.of && l.of[0] === 'gp'; let at = -1; if (gp && !B) return l
    if (B) { const m = B.at ||= new Map(B.genes.map((x, j) => [x, j])); let j = k - 1; while (j >= 0 && !m.has(g[j])) j--; if (j >= 0) at = m.get(g[j]); this.goods(B) }
    const worth = (s, y) => { let o = M.get(s); if (!o) { let x = this.gXp[s], v = 0; for (let j = k; j < g.length; j++) { const u = g[j].u; if (g[j].k === 'do' && u[0] === 'xp' && u[1] === s && u[2] > x) x = u[2] } x -= st.xp[s]; if (x > 0 && !B) { v = BIG; for (const z of this.ready(st, this.src(st, 'xp', s))) if (z[1] < v) v = z[1]; if (!(v < 1e12)) v = 0 } M.set(s, o = [x, v]) } return !(o[0] > 0) ? 0 : B ? this.eased(B, at, s, Math.min(y, o[0])) : o[1] * Math.min(y, o[0]) }
    const o = l.map(z => {
      const a = z[0]; if (!(z[7] > 0) || gp && a.kind !== 'combat') return z; const N = l.of && l.of[0] === 'item' ? this.finds(a, l.of[1], n) : n, t = z[1] * N; let c = 0
      for (const s of a.kind === 'combat' ? new Set([a.skill, ...T.styles[a.style].gain.map(y => y[0]), this.HP, this.SLAY, this.PRAY]) : [a.skill]) { const x = this.xpr(a, z[6], s) / z[7] * N; if (x > 0) c += worth(s, x) }
      if (!(c > 0)) return z; const y = [a, Math.max(0.35 * t, t - 0.8 * c) / N, ...z.slice(2)]; if (z.just) y.just = true; return y
    }); if (l.of) o.of = l.of; return o
  }
  /* what the blocks from k on use up in the plan this one is made from, without those that make item i */
  heldby(pl, k, i) {
    const B = pl.from; let E = B.eats_; if (!E) { E = B.eats_ = new Map(); B.genes.forEach((z, n) => { const l = []; for (const j of B.uses[n] || []) { const q = B.snap[n][1].items[j] - B.snap[n + 1][1].items[j]; if (q > 1e-9) l.push([j, q]) } E.set(z, l) }) }
    const held = new Map(); for (let n = k; n < pl.genes.length; n++) { const z = pl.genes[n]; if (z.k === 'do' && (z.u[0] === 'have' ? z.u[1] : z.u[0] === 'sec' && z.u[3] === 'have' ? z.u[4] : -1) === i) continue; for (const [j, q] of E.get(z) || []) held.set(j, (held.get(j) || 0) + q) } return held
  }
  /* n pieces of item i made right here the way that plan makes them, with what lies here and is not spoken for: seconds */
  atonce(pl, st, i, n) {
    const B = pl.from, S = B.snap, l = B.cost_.by.get(i); if (!l) return Infinity; const k = pl.snap.length - 1, t0 = pl.snap[k][0]; let best = Infinity, held
    for (const m of l) { if (S[m][0] > t0 + 3600) break; const a = S[m][1], b = S[m + 1][1], y = b.items[i] - a.items[i] - this.reaped(B, m, i), f = n / y; if (!(y > 1e-6)) continue; let s = f * (S[m + 1][0] - S[m][0] + Math.max(0, a.gp - b.gp) * B.cost_.gp[m]); if (s < best) for (const j of B.uses[m] || []) { const q = f * (a.items[j] - b.items[j]); if (j === i || !(q > 1e-9)) continue; held ||= this.heldby(pl, k, i); const w = q - Math.max(0, st.items[j] - (held.get(j) || 0)); if (w > 1e-6) s += w * this.costof(B, j) } if (s < best) best = s }
    return best
  }
  /* What a piece of item i took in plan B, in seconds: the blocks made for it with what they used up (at the same kind of price) and spent; without such blocks the one that brings it most quickly, as if it did nothing else. Infinity: never made */
  costof(B, i) {
    const N = B.genes.length, S = B.snap; let c = B.cost_; if (!c || c.end !== S[N]) {
      c = B.cost_ = { end: S[N], by: new Map(), of: new Map(), gp: new Float64Array(N) }; let r = 0, first = 0
      for (let n = 0; n < N; n++) { const x = B.genes[n], d = S[n + 1][0] - S[n][0], a = S[n][1], b = S[n + 1][1]; if (x.k === 'do' && d > 0.01) { const u = x.u, j = u[0] === 'have' ? u[1] : u[0] === 'sec' && u[3] === 'have' ? u[4] : -1; if (j >= 0 && b.items[j] > a.items[j] + 1e-9) { const l = c.by.get(j); if (l) l.push(n); else c.by.set(j, [n]) } if (d > 60 && this.earns(u)) { const v = this.funds(b) - this.funds(a); if (v > 0) { r = r ? Math.min(r, d / v) : d / v; first ||= r } } } c.gp[n] = r }
      const w = this.wage(), top = w > 0 ? 1 / w : Infinity; for (let n = 0; n < N && !c.gp[n]; n++) c.gp[n] = first || this.cg; for (let n = 0; n < N && c.gp[n] > top; n++) c.gp[n] = top      // seconds that a GP takes at that time, at most what the best way to money takes that is open from the start: a training that ends with a purchase brings little
    }
    const v = c.of.get(i); if (v !== undefined) return v; const L = [i], on = new Set(L), of = c.of, way = []      // i and everything it is made of, as far as that is not known yet
    for (let k = 0; k < L.length; k++) {
      const i = L[k]; let l = c.by.get(i); if (!l) { const n = this.soonest(B, i); if (n < 0) { of.set(i, Infinity); continue } l = [n] } let t = 0, y = 0; const q = new Map(); for (const n of l) { const a = S[n][1], b = S[n + 1][1]; t += S[n + 1][0] - S[n][0]; y += b.items[i] - a.items[i] - this.reaped(B, n, i); if (a.gp > b.gp) t += (a.gp - b.gp) * c.gp[n]; for (const j of B.uses[n] || []) { const x = a.items[j] - b.items[j]; if (j !== i && x > 1e-9) q.set(j, (q.get(j) || 0) + x) } } if (!(y > 1e-6)) { of.set(i, Infinity); continue }
      for (const j of q.keys()) if (!on.has(j) && of.get(j) === undefined) { on.add(j); L.push(j) } way.push([i, t / y, [...q].map(([j, x]) => [j, x / y])]); of.set(i, t / y)
    }
    for (let r = 0; r < 12; r++) { let more = false; for (let k = way.length - 1; k >= 0; k--) { const [i, t, q] = way[k]; let s = t; for (const [j, x] of q) { const p = of.get(j); if (p < Infinity) s += p * x } if (s > 1.003 * of.get(i)) more = true; of.set(i, s) } if (!more) break }      // (what is made of each other: a few rounds are enough)
    return of.get(i)
  }
  /* [[item, pieces], ..]: what l seconds of a with r bring on the side and f times as many of b with r2 do not; -1 - skill: experience */
  forgone(a, r, r2, l, f, b = a) { const o = []; for (const s of new Set([a.skill, ...r.xp2.map(z => z[0])])) { const q = l * (this.xpr(a, r, s) - f * this.xpr(b, r2, s)); if (q > 1) o.push([-1 - s, q]) } for (let n = 0; n < r.n; n++) if (r.iq[n] > 0) { const q = l * (r.iq[n] - f * Math.max(0, this.item(r2, r.it[n]))); if (q > 1e-6) o.push([r.it[n], q]) } return o }
  /* seconds to make up for that (z.side), as far as the plan this one is made from uses it later on: only what is missing then to what that plan had behind this block (a new or longer block brings experience that nothing counts on) */
  sideloss(pl, z, st) {
    const B = pl.from; if (!B || !z.side || !z.side.length || !(B.snap.length > B.genes.length)) return 0; const N = B.genes.length; let m = B.last_; if (!m) { m = B.last_ = new Map(); for (let n = 0; n < N; n++) for (const i of B.uses[n] || []) m.set(i, n) }      // item -> last block that uses it
    const g = pl.genes, at = B.at ||= new Map(B.genes.map((x, n) => [x, n])); let j = at.has(g[z.k]) ? at.get(g[z.k]) + 1 : -1; if (j < 0) { let n = z.k + 1; while (n < g.length && !at.has(g[n])) n++; j = n < g.length ? at.get(g[n]) : N }
    const want = B.snap[j][1], now = z.here || st, end = B.snap[N][1].items; let t = 0; for (const [i, n] of z.side) {
      if (i < 0) { const y = Math.min(n, want.xp[-1 - i] - now.xp[-1 - i]); if (y > 0) { this.goods(B); t += this.eased(B, j - 1, -1 - i, y, true) } continue }
      const o = m.get(i), q = Math.min(n - end[i], want.items[i] - now.items[i]); if (o !== undefined && q > 0 && o >= j) t += this.fairly(pl, st, i, q) } return t
  }
  /* A plan that was changed somewhere lacks something at block z.k. The blocks behind that one count on what was there in the plan it was made from, up to the next block that fills up to an amount of its own: that much is made up for
     at once, instead of a little for each of them. Raises z.amt */
  makeup(pl, z) {
    const B = pl.from, g = pl.genes, money = z.kind === 'gp', i = z.what; if (!money && z.kind !== 'item' || !(B.snap.length > B.genes.length)) return; if (money) z.row = 1; const at = B.at ||= new Map(B.genes.map((x, k) => [x, k])); let k = z.k, bill = 0; while (k < g.length && !at.has(g[k])) { if (k > z.k && g[k].k === 'do' && (money ? g[k].u[0] === 'gp' : g[k].u[0] === 'have' && g[k].u[1] === i)) { z.amt += bill; return } if (money && k > (z.on ?? z.k) && g[k].k === 'glove') bill += this.glovePrice(pl.snap[Math.min(z.k, pl.snap.length - 1)][1], g[k].i); k++ } z.amt += bill; if (k >= g.length) return      // bill: packs of charges right behind it that are new, too
    const j = at.get(g[k]), N = B.genes.length, s = pl.snap[Math.min(z.k, pl.snap.length - 1)][1]; let need = 0, now
    if (money) {
      const F = B.funds ||= B.snap.map(x => this.funds(x[1])), paid = new Set(g.slice(0, z.k)), left = new Set(g); let done = 0; now = this.funds(s)      // done: purchases that come earlier now, or not at all any more
      for (let m = j; m < N; m++) { const x = B.genes[m]; if (x.k === 'do' && x.u[0] === 'gp') break; if (paid.has(x) || x.k !== 'do' && !left.has(x)) done += Math.max(0, F[m] - F[m + 1]); need = Math.max(need, F[j] - F[m + 1] - done) }
    } else { const own = this.apart(g[k]), v = x => own ? Math.max(0, x.items[i] - this.heldof(x, i)) : x.items[i], U = B.uses, dear = d => d * this.unit(i) > 7200 && d * (w ??= this.now(s, i, 1e3) / 1e3) > 7200; now = v(s); let left = 0, w, by = j      // dear: the price of today is only looked for where the usual one says that it matters
           // left: what the blocks since then have used up (not what was sold, nor what was made to be sold). A block that needs hours of it is left out: it asks for itself then, and may be done in another way
      for (let m = j; m < N; m++) { const x = B.genes[m]; if (x.k === 'do' && x.u[0] === 'have' && x.u[1] === i || x.k === 'anew' && x.i === i) break; const d = v(B.snap[m + 1][1]) - v(B.snap[m][1]); if (d < 0 && dear(-d)) continue; if (d > 0 ? x.k !== 'do' || x.u[0] !== 'gp' : !U || [...U[m]].includes(i)) left += d; if (-left > need) { need = -left; by = m } }
      if (this.farm !== null && !own && this.leaf[i] && need > now) now = Math.max(now, this.plotted(s, i, pl.snap[Math.min(z.k, pl.snap.length - 1)][0] + B.snap[by + 1][0] - B.snap[j][0])) }      // (herbs: with what the plots bring until those blocks are over)
    z.amt = k > z.k ? z.amt + need : Math.max(z.amt, need - now)
  }
  /* Packs of charges are bought in a row right before the block that wears them. Money that is missing somewhere in that row is made before the first pack: whatever makes it would wear them */
  headed(pl, z) { const g = pl.genes; let j = z.k, f = g[j].k === 'glove' ? j : -1; while (j > 0 && g[j - 1].k !== 'do') if (g[--j].k === 'glove') f = j; if (f >= 0 && f < z.k) { z.on = z.k; z.k = f } }
  /* the same for anything else: what was put in between the packs (up to block at) and the block that asked for it goes in front of them */
  rowed(pl, at, k, pack, asker) {
    const g = pl.genes; if (g[at - 1] !== pack || g[at] === asker) return k; const n = g.indexOf(asker, at); if (n < 0) return k; let j = at - 1; while (j > 0 && g[j - 1].k === 'glove') j--
    const a = pl.snap[j], b = pl.snap[at]; if (a && b) for (let m = at; m < n; m++) if (g[m].k === 'do' && g[m].u[0] === 'have') { const i = g[m].u[1], q = a[1].items[i] - b[1].items[i]; if (q > 1e-6) g[m] = { ...g[m], u: ['have', i, g[m].u[2] + q, ...g[m].u.slice(3)] } }      // (the packs may have been paid with the same thing: raw fish that is sold. Counted from before that, or it would be missing again and again)
    const row = g.splice(j, at - j); g.splice(n - row.length, 0, ...row); return Math.min(k, j)
  }
  /* The material bought in block k costs amt GP more than there are, and what is made of it brings a good part of its price back: only as much as there is money for, or a first share that is enough to go on from, then what is made of that, and the rest asks for itself again. (15M GP for 74'000 hides at once took 15 h of potions; the bodies made of the first 3 % of the hides pay for the next ones) */
  parcel(pl, k, st, amt) {
    const g = pl.genes, x = g[k]; let row = false; if (!(x.n > 20) || this.gearItem[x.i] || this.eqItem[x.i]) return false; const uses = z => z.k === 'do' && z.a !== 'AGI' && (this.act(z.a).inp || []).some(q => q[0] === x.i); let j = k + 1; while (j < g.length && j < k + 20 && !uses(g[j]) && !(g[j].k === 'item' && this.shop.get(g[j].i)?.[4].some(q => q[0] === x.i))) j++; const y = g[j]; if (!y || !uses(y)) return false
    const mid = g.slice(k + 1, j).filter(z => z.k === 'do' && z.a !== 'AGI'); if (g.slice(k + 1, j).some(z => z.k === 'do')) {      // (other blocks come first: there is time until then)
      const [, p0, q1, , l] = this.shop.get(x.i), miss = x.n - st.items[x.i], c = l.reduce((s, [j, z]) => s + (this.mat[j] || 0) * z, p0) * miss / q1, f = this.funds(st), digs = mid.some(z => z.u[0] === 'have' && z.u[1] === x.i), pays = mid.some(z => z.u[0] === 'gp')
      if (miss > 20 && (digs || pays) && f > 0.6 * c && f < c) { const n = Math.floor(st.items[x.i] + 0.985 * miss * f / c); if (n > st.items[x.i] + 1) { g[k] = { ...x, n }; return true } }      // a little is missing: the rest asks for itself where it is used
      if (digs) return false; if (pays && miss > 0) for (let z = k + 1; z < j; z++) if (g[z].k === 'do' && g[z].a !== 'AGI' && g[z].u[0] === 'gp') g[z] = { ...g[z], u: ['gp', g[z].u[1], g[z].u[2] + c] }      // what a block for money ends with is meant after this purchase
      g.splice(j, 0, x); g.splice(k, 1); return true }
    for (let z = j - 1; z > k; z--) if (g[z].k === 'item' && g[z].i === x.i) { if (g[z].n > g[k].n) g[k] = { ...x, n: g[z].n }; g.splice(z, 1); j--; row = true } if (row) return true      // (several purchases of it in a row are one)
    const a = this.tier(st, y.a), u = y.u, own = this.earns(u); if (a.kind === 'combat' || !/^(xp|mxp|have|sec|gp|pool)$/.test(u[0]) ) return false
    const f = this.funds(st), have = st.items[x.i], need = x.n - have, [, gp, q0, , cost] = this.shop.get(x.i), c = cost.reduce((s, [j, z]) => s + (this.mat[j] || 0) * z, gp) * need / q0; if (!(need > 20) || !(c > f) || !(c * (this.cg_ ?? this.cg) > 1200)) return false      // (amt may be more than that: all that is needed until the next block for money)
    const r = this.rec(st, a, y.c || 0, this.gearFor(st, a, y.c || 0, u)); if (!r) return false; const P = this.prices(st); let v = 0, use = 0; for (let n = 0; n < r.n; n++) { const i = r.it[n], q = r.iq[n]; if (i === x.i) use = -q; else if (q > 0 && (own || this.enough[i] < st.items[i] + 600 * q)) v += q * P[i] }
    if (!(use > 0)) return false; const all = u[0] === 'sec' ? u[2] : u[0] === 'xp' ? (u[2] - st.xp[u[1]]) / Math.max(1e-9, this.xpr(a, r, u[1])) : u[0] === 'have' ? (u[2] - this.counted(st, y)) / Math.max(1e-9, this.item(r, u[1])) : Infinity      // seconds that block y takes
    if (use * all < 0.7 * need) { const n = Math.ceil(have + 1.03 * use * all); if (!(n > have + 1)) return false; g[k] = { ...x, n }; return true }      // (a good part of it is for later blocks: they ask for it themselves)
    const back = v * need / (use * c), D = need / use, N = 8, near = 0.965 * f / c, most = near > 0.6; if (!(back > 0.4) || !(D > (most ? 300 : 1500))) return false      // back: what comes back of each GP;  D: seconds that all of it lasts
    const low = Math.abs(back - 1) < 1e-3 ? 1 / N : (back - 1) / (back ** N - 1), s = most ? near : Math.max(low, 600 / D, near); if (!most && !(s < 1 - 600 / D)) return false; const d = 0.985 * s * D, n = Math.floor(have + need * s); if (most && d >= all) { if (!(n > have + 1)) return false; g[k] = { ...x, n }; return true } if (all < d + (most ? 0 : 300)) return false      // most: only a little is missing (a running plan whose GP are a bit below what was expected), no block for money because of that
    let e; if (u[0] === 'xp') e = { ...y, u: ['xp', u[1], st.xp[u[1]] + d * this.xpr(a, r, u[1])] }; else { e = this.bit(y, d); if (u[0] === 'sec') g[j] = this.bit(y, u[2] - d) }
    g[k] = { ...x, n }; g.splice(j, 0, e); return true
  }
  /* The charges of block k are used up at z.at, and the block after the next packs goes on with the same: it ends there. More is worn out by the end of a block than at its beginning, so this is not known before (rounds) */
  runsout(pl, k, z) {
    const g = pl.genes, x = g[k], u = x.u; if (!(z.sec > 60) || !z.at || x.k !== 'do' || x.a === 'AGI' || u[0] !== 'sec' && u[0] !== 'xp') return false; let j = k + 1; while (j < g.length && g[j].k !== 'do') j++; const y = g[j]; if (!y || j === k + 1 || y.a !== x.a || (y.c || 0) !== (x.c || 0) || u[0] === 'xp' && !(y.u[0] === 'xp' && y.u[1] === u[1])) return false
    const a = pl.snap[k][1], h = z.at.items[z.what], b = a.items[z.what] - h, d = b > 1 ? 1.5 * (1.1 - h) * z.sec / b + 1e-3 : 5, v = u[0] === 'xp' ? z.at.xp[u[1]] - a.xp[u[1]] : 0; if (!(d < 0.5 * z.sec)) return false      // (one charge has to be left)
    g[k] = { ...x, u: u[0] === 'xp' ? ['xp', u[1], z.at.xp[u[1]] - v * d / z.sec] : ['sec', u[1], z.sec - d, ...u.slice(3)] }; return true
  }
  /* Gloves with charges mostly pay for themselves as they wear out (Assistant Cook with Thieving Gloves makes 242'000 GP an hour and uses up 237'000). Of the packs in a row before a block that cannot all be paid (z: where the money ran out) those are bought that there is money for, or a few to start with, then
     the block goes on for as long as they last, and the rest asks for itself again. (9'500 charges at once took nine hours of Man, for a block that needed 3'600 of them) */
  rounds(pl, z, least = 900) {
    const g = pl.genes, on = z.on ?? z.k, x = g[on]; if (!x || x.k !== 'glove' || !pl.snap[on]) return false; const i = x.i; let j = on; while (j < g.length && g[j].k !== 'do') j++; const y = g[j]; if (!y || y.a === 'AGI') return false
    const st = pl.snap[on][1], a = this.tier(st, y.a), w = a.combos && a.combos[y.c || 0], n = this.glove.get(i)[2], price = this.glovePrice(st, i), u = y.u; if (a.kind === 'combat' || !w || !w.use || !w.use.includes(i) || !/^(xp|mxp|have|sec|gp|pool|goal|fill)$/.test(u[0])) return false
    const r = this.rec(st, a, y.c || 0, this.gearFor(st, a, y.c || 0, u)), use = r ? -this.item(r, i) : 0, own = this.earns(u), P = this.prices(st); if (!(use > 0)) return false; let v = r.gp; for (let m = 0; m < r.n; m++) { const h = r.it[m], q = r.iq[m]; if (q > 0 && (own || this.enough[h] < st.items[h] + 600 * q)) v += q * P[h] }
    const all = u[0] === 'sec' ? u[2] : u[0] === 'xp' ? (u[2] - st.xp[u[1]]) / Math.max(1e-9, this.xpr(a, r, u[1])) : u[0] === 'have' ? (u[2] - this.counted(st, y)) / Math.max(1e-9, this.item(r, u[1])) : Infinity, have = st.items[i], row = []; for (let m = on; m < j; m++) if (g[m].k === 'glove' && g[m].i === i) row.push(m)
    const most = Math.max(0, Math.ceil((1.35 * use * all - have) / n)); const cut = (pl.culled ||= new Map()).get(y) || 0; if (row.length > most && cut < 3) { pl.culled.set(y, cut + 1); for (const m of row.slice(most).reverse()) g.splice(m, 1); return true }      // (packs for later blocks: these ask for them themselves)
    const back = v / (use * price / n), D = Math.min(all, (have + row.length * n) / use); if (!(back > 0.25) || !(D > 1.5 * least)) return false; let c = 0      // back: what comes back of each GP;  D: seconds that all of them last;  c: packs that are bought before the first part
    if (!(have / use >= least)) { const N = 8, low = Math.abs(back - 1) < 1e-3 ? 1 / N : (back - 1) / (back ** N - 1); c = Math.max(1, Math.ceil((Math.min(1, Math.max(low, least / D)) * D * use - have) / n - 1e-6)); if (c > 0.8 * row.length) return false }
    let s = (have + c * n) / use, e; if (all < s + 300 && !((s = 0.7 * all) > least)) return false;      // (more is worn out than at the start of the block: the last pack is bought before its last part)
     if (u[0] === 'xp') e = { ...y, u: ['xp', u[1], st.xp[u[1]] + s * this.xpr(a, r, u[1])] }; else { e = this.bit(y, s); if (u[0] === 'sec') g[j] = this.bit(y, u[2] - s) }
    g.splice(c ? row[c - 1] + 1 : on, 0, e); return true
  }
  /* does a pack of gloves i bring more than it costs in block x, which works for money? (Mithril with Mining Gloves at Mining 45: 186'000 GP an hour for 192'000 GP of gloves; every pack asked for more money, and that for more packs) */
  packpays(st, x, i) {
    const a = this.tier(st, x.a), c = a.combos && a.combos[x.c || 0]; if (!c || !c.gl) return true; let c0 = x.c || 0; if (x.e) { c0 = this.what(st, a, c0, new Set(), x.u); if (!a.combos[c0].gl) return true } const j = this.ungloved(a, c0); if (j < 0) return true      // (with e: what it really wears and uses at its start)
    const net = v => { const r = this.rec(st, a, v, this.gearFor(st, a, v, x.u)); if (!r) return null; let f = this.value(r), q = 0; for (const y of r.neg) if (r.it[y] === i) q -= r.iq[y]; else if (!this.glove.has(r.it[y])) f += r.iq[y] * this.unit(r.it[y]) / Math.max(this.cg, 1e-12); return [f, q] }, p = net(c0), q = net(j)
    return !p || !q || !(p[1] > 0) || (p[0] - q[0]) * this.glove.get(i)[2] / p[1] > this.glovePrice(st, i)
  }
  /* variant c of action a without its gloves, -1: there is none */
  ungloved(a, c) { const m = a.bare_ ||= new Map(); if (!m.has(c)) { const n = a.combos[c].name.split('+').filter(z => !/_Gloves$/.test(z)).join('+'); m.set(c, a.combos.findIndex(y => !y.gl && y.name === n)) } return m.get(c) }
  /* does variant c of action a in a step for money (u) wear gloves with charges that cost more than they bring? Charges that lie there are worth as much as new ones: they stay for a step that needs them */
  wasteful(st, a, c, u, e) { const z = a.combos && a.combos[c]; if (!z || !z.gl || !this.earns(u)) return false; const i = z.use.find(j => this.glove.has(j)); return i !== undefined && !this.packpays(st, { a: a.key, c, u, e }, i) }
  /* how many packs block k still needs: what it used in the plan this one was made from, less what it has had; a block of which nothing is known gets half as many again as stand right before it */
  packs_(pl, k, i) {
    const g = pl.genes, B = pl.from, n = this.glove.get(i)[2], at = B && B.at, j = at ? at.get(g[k]) : undefined; let c = 1
    if (j !== undefined && B.snap.length > B.genes.length) { const had = pl.snap[k][1].items[i], used = B.snap[j][1].items[i] - B.snap[j + 1][1].items[i]; c = Math.ceil((used - had) / n - 1e-6) }
    else { let r = 0; while (k - r > 0 && g[k - r - 1].k === 'glove' && g[k - r - 1].i === i) r++; c = r >> 1 }
    return Math.max(1, Math.min(200, c))
  }
  /* how far a state is: all its experience */
  age(st) { let a = 0; const x = st.xp; for (let s = 0; s < x.length; s++) a += x[s]; return a }
  /* whether an item can be had at all. Not made inside estimate(): a function that is made there keeps everything alive that it worked with, 4 MB for every price list */
  openings() { this.finite = i => this.ci[i] < 1e15; this.finiteOpen = Object.assign(i => this.ci[i] < 1e15, { open: true }); this.finiteTrue = Object.assign(i => this.ci[i] < 1e15, { exact: true }) }
  /* the prices of estimate(), to keep them; or back to those that were kept */
  priced(l) { if (!l) return PRICES.map(x => this[x]); PRICES.forEach((x, n) => { this[x] = l[n] }) }
  /* prices of about the time of state st. Working them out takes longer than most tries to mend a plan: those of a state with nearly the same experience (near: how far apart all of it may be, far: how many times as much a single skill may have) that were worked out lately do as well */
  skilled(st, l) { const o = this.copy(st), x = this.X(l); for (let m = 0; m < o.mxp.length; m++) if (o.mxp[m] < x) o.mxp[m] = x; o.cm = undefined; o.ok = 0; this.sync(o); return o }      // the same state with every mastery at level l at least
  quote(st = this.start_, far = 3, near = 0.08) {
    if (this.shelf_ > 12) { far = Math.max(far, 5); near = Math.max(near, near < 0.05 ? 0.05 : 0.15) }
    const a = this.age(st), x = st.xp, L = this.tariffs_ ||= [], n = L.findIndex(y => { if (Math.abs(y.a - a) > near * Math.max(a, y.a)) return false; for (let s = 0; far < Infinity && s < x.length; s++) { const p = x[s] + 2000, q = y.x[s] + 2000; if (p > far * q || q > far * p) return false } return true })
    if (n >= 0) { const z = L[n]; if (n) { L.splice(n, 1); L.unshift(z) } this.priced(z.l) } else { const t = Date.now(); this.estimate(this.longrun && !this.mg.length ? this.skilled(st, this.longrun) : st); this.dear_ = Date.now() - t; L.unshift({ a, x: x.slice(), l: this.priced() }); const m = this.shelf_ || 12; if (L.length > m) L.length = m }
  }
  /* block k brings nothing any more, in a list put together from several plans or a plan that is made over: first without what it should leave for later blocks (b), then it goes. What it was there for is asked for again where it is missing */
  /* the variant of the fight x with as much of it as is possible at st: without one thing (what is worn for it, consumable, familiars, potion, prayers, ..), or without several. -1: not even then, or nothing to leave out, or what it is for (l: the ways to that, src) comes in less than two thirds of the time somewhere else */
  makedo(st, x, l = null) {
    const a = x.k === 'do' && x.a !== 'AGI' ? this.act(x.a) : null, u = x.u; if (!a || a.kind !== 'combat' || a.event || !(x.c > 0)) return -1; const v = this.vars[x.c], top = l && l.length ? Math.min(...l.filter(z => z[1] > 0 && z[2].every(q => this.has(st, q))).map(z => z[1])) : Infinity
    const can = c => { const r = this.fight(st, a, undefined, undefined, undefined, null, c); if (typeof r === 'string') return false; const w = u[0] === 'xp' ? this.xpr(a, r, u[1]) : u[0] === 'have' ? this.item(r, u[1]) : 0; return !(top < Infinity) || w > 0 && 1 / w < 1.5 * top }
    const L = [['wear', []], ['con', -1], ['fam', []], ['pot', -1], ['aur', -1], ['cur', -1], ['pr', []], ['spl', -1]].filter(([n, o]) => Array.isArray(o) ? v[n].length : v[n] !== o); for (const [n, o] of L) { const c = this.vary(v, { [n]: o }); if (can(c)) return c }
    const o = {}; for (const [n, y] of L) { o[n] = y; const c = this.vary(v, o); if (can(c)) return c } return -1
  }
  /* A plan of a running game that is made over: block k makes something for the blocks behind it and ends at an XP value that is neither a level nor a goal (a search let it end there). The blocks before it brought less XP than planned, now it has to bring that, too, and lacks something dear for it. What is needed of its product until more of it is made is enough, the training behind it brings the XP. Returns the shorter block or null */
  suffice(pl, k, st) {
    const x = pl.genes[k], B = pl.from, u = x.u; if (x.k !== 'do' || x.a === 'AGI' || u[0] !== 'xp' || !B || !(B.snap.length > B.genes.length)) return null; const s = u[1], v = u[2], N = B.genes.length; for (const L of [this.level(v - 3), this.level(v + 3)]) if (Math.abs(this.X(L) - v) < 3) return null
    if (!pl.genes.some((y, n) => n > k && y.k === 'do' && y.u[0] === 'xp' && y.u[1] === s && y.u[2] > v)) return null; const j = (B.at ||= new Map(B.genes.map((x, n) => [x, n]))).get(x), w = v - st.xp[s]; if (j === undefined || !(w > 0)) return null; const a = B.snap[j][1].items, b = B.snap[j + 1][1].items; let over = 1, used = false
    for (const i of this.mains(x.a)) { const m = b[i] - a[i]; if (!(m > 1e-6)) continue; let low = b[i]; for (let n = j + 1; n < N; n++) { const y = B.genes[n]; if (y.k === 'do' && y.a !== 'AGI' && this.act(y.a).kind !== 'combat' && this.mains(y.a).has(i)) break; const z = B.snap[n + 1][1].items[i]; if (z < low - 1e-6) used = true; low = Math.min(low, z) } over = Math.min(over, Math.max(0, low) / m) }
    if (!used || !(over > 0.2)) return null; const to = st.xp[s] + Math.max(1, 1.02 * (1 - over) * w); return { ...x, u: ['xp', s, to] }
  }
  /* Block k of a plan that is made over is a purchase that asks for the experience x in skill s, and the training for it is missing (what was before it became shorter). Steps behind it that come from the old plan and train that skill far enough anyway:
     then it waits for them (once), and the one that gets there is parted at that point. Returns the block from which on the plan is played again, or null */
  holdoff_(pl, k, st, s, x) {
    const g = pl.genes, y = g[k], B = pl.from; if (!y || y.k !== 'item' && y.k !== 'buy' || !B || !(B.snap.length > B.genes.length) || !(this.train_t(st, s, x) > 1800)) return null; const once = B.heldoff_ ||= new Set(), id = y.k + (y.k === 'item' ? y.i : y.g); if (once.has(id)) return null
    const at = B.at ||= new Map(B.genes.map((z, n) => [z, n])); let v = st.xp[s]; for (let j = k + 1; j < g.length; j++) {
      const z = g[j], n = at.get(z); if (z.k !== 'do' || n === undefined) continue; const q = B.snap[n + 1][1].xp[s] - B.snap[n][1].xp[s], u = z.u; if (!(q > 0)) continue; v += q; if (v < x - 1) continue; const f = Math.min(0.98, 1.02 * (x - v + q) / q)
      const l = !(v > x + 0.05 * q) ? [z, y] : u[0] === 'sec' ? [{ ...z, u: ['sec', u[1], f * u[2], ...u.slice(3)] }, y, { ...z, u: ['sec', u[1], (1 - f) * u[2], ...u.slice(3)] }] : [{ ...z, u: ['xp', s, x + 1e-3] }, y, z]; once.add(id); g.splice(j, 1, ...l); g.splice(k, 1); return k
    } return null
  }
  /* Slayer coins are missing at block k: a slayer step before it may bring more of them with other monsters, for hardly any more time. The cheapest of these ways, if it takes less than half of what the coins cost otherwise. Returns the block that was changed, or -1 */
  coined(pl, k, st, amt) {
    const T = this.T, g = pl.genes, dear = this.now(st, T.coins, amt); if (!(dear > 900)) return -1; let best = 0.5 * dear - 60, at = -1, to = 0
    for (let j = k - 1, n = 0; j >= (this.floor || 0) && n < 12; j--) {
      const x = g[j]; if (x.k !== 'do' || x.e && x.fed || x.u[0] === 'sec' || x.u[0] === 'have' && x.u[1] === T.coins) continue; const a = x.a === 'AGI' ? null : this.act(x.a); if (!a || a.tasks === undefined || !pl.snap[j + 1]) continue
      const s = pl.snap[j][1], D = pl.snap[j + 1][0] - pl.snap[j][0], v = this.vars[x.c || 0]; if (!(D > 300)) continue; n++; const eq = this.worn(s), look = c => { const r = this.fight(s, a, undefined, eq, undefined, null, c); return typeof r === 'string' ? null : [this.item(r, T.coins), this.worth(a, r, x.u), r] }, r0 = look(x.c || 0); if (!r0 || !(r0[1] > 0)) continue
      for (const acc of [0, 1, 2, 3, 4, 5, -12, -15, -20, -1]) { if (acc === v.acc) continue; const c = this.vary(v, { acc }), r = look(c); if (!r || !(r[1] > 0)) continue; const d = D * r0[1] / r[1], more = r[0] * d - r0[0] * D; if (!(more > 0.3 * amt)) continue; let cost = Math.max(0, d - D) + Math.max(0, 1 - more / amt) * dear; if (cost < best) for (const z of r[2].neg) { const i = r[2].it[z], q = -r[2].iq[z] * d + Math.min(0, this.item(r0[2], i)) * D - st.items[i]; if (q > 0) cost += this.now(st, i, q) } if (cost < best) { best = cost; at = j; to = c } }
    } if (at < 0) return -1; g[at] = { ...g[at], c: to }; return at
  }
  /* Block k of a plan that is made over lacks amt of item i and wears something that only makes it quicker, though what it is there for comes by the time (experience from tablets): it is dressed so that the material lasts longer (w: 4),
     if nothing that later blocks count on gets lost by that which is worth more. Returns the block or null */
  unhurried(pl, k, st, i, amt) {
    const x = pl.genes[k], u = x.u; if (x.k !== 'do' || x.a === 'AGI' || x.w === 4 || !u || !(u[0] === 'xp' || u[0] === 'sec' && u[3] === 'xp')) return null; const a = this.tier(st, x.a), c = x.c || 0; if (!a || a.kind === 'combat' || a.kind === 'course' || !a.gear || !a.gear.length) return null
    const old = this.garb, rate = w => { this.garb = w; try { return this.rec(st, a, c, this.gearFor(st, a, c, u)) } finally { this.garb = old } }, r0 = rate(x.w || 0), r = rate(4), v0 = r0 ? this.worth(a, r0, u) : 0, v = r ? this.worth(a, r, u) : 0; if (!(v0 > 0) || !(v > 0.995 * v0)) return null
    const eats = r => { let q = 0; for (const n of r.neg) if (r.it[n] === i) q -= r.iq[n]; return q }, less = eats(r0) - eats(r); if (!(less > 0.01 * eats(r0))) return null; const l = u[0] === 'xp' ? (u[2] - st.xp[u[1]]) / v0 : u[2]; if (!(l > 0)) return null
    const side = this.forgone(a, r0, r, l, v0 / v).filter(y => !(y[0] < 0 && -1 - y[0] === (u[0] === 'xp' ? u[1] : u[4]))), lost = (side.length ? this.sideloss(pl, { k, side }, st) : 0) + l * (v0 / v - 1), price = this.fairly(pl, st, i, Math.min(amt, less * l)); if (!(lost < 0.8 * price)) return null
    let late = 0; for (let n = 0; n < r0.n; n++) { const j = r0.it[n], q = r0.iq[n]; if (!(q > 0) || !(this.gearItem[j] || this.eqItem[j]) || !(st.items[j] < 1 - 1e-9)) continue; const e = st.items[j] + q * l, f = st.items[j] + this.item(r, j) * l * v0 / v; if (e > f + 0.01) late += this.wanting(pl, k, j, e >= 1 - 1e-9 && f < 1 - 1e-9 ? Infinity : e < 1 ? l * (e - f) / (e - st.items[j]) : 0) }      // (a find that later steps wear)
    if (late > 0 && !(lost + late < 0.8 * price)) return null
    this.stat.unhurried = (this.stat.unhurried || 0) + 1; return { ...x, w: 4 }
  }
  /* Seconds that the blocks of the plan of origin after block k take longer when a piece of equipment n that they wear comes t seconds later (Infinity: not at all). Fights are left out */
  wanting(pl, k, n, t) {
    const B = pl.from, S = B && B.snap, N = B ? B.genes.length : 0; if (!B || !(S.length > N)) return 0; let F = (B.wants_ ||= new Map()).get(n); if (!F) {
      B.wants_.set(n, F = new Float64Array(N + 1)); const old = this.garb; for (let j = N - 1; j >= 0; j--) { F[j] = F[j + 1]; const x = B.genes[j], s = S[j][1], h = S[j + 1][0] - S[j][0], was = s.items[n]; if (x.k !== 'do' || x.a === 'AGI' || !(h > 300) || !(was >= 1 - 1e-9)) continue
        const a = this.tier(s, x.a), c = x.c || 0; if (!a || a.kind === 'combat' || a.kind === 'course' || !a.gear || !a.gear.some(y => y[0] === n)) continue; const rate = () => { const r = this.rec(s, a, c, this.gearFor(s, a, c, x.u)); return r && typeof r !== 'string' ? this.worth(a, r, x.u) : 0 }; this.garb = x.w || 0
        try { const v = rate(); s.items[n] = 0; const v0 = rate(); if (v > 0 && v0 > 0 && v > v0) F[j] += h * (v / v0 - 1) } finally { s.items[n] = was; this.garb = old } } }
    if (!(F[0] > 0)) return 0; const at = B.at ||= new Map(B.genes.map((z, j) => [z, j])); let j = N; for (let m = k + 1; m < pl.genes.length; m++) { const a = at.get(pl.genes[m]); if (a !== undefined) { j = a; break } } return j < N ? F[j] * Math.min(1, t / Math.max(1, S[N][0] - S[j][0])) : 0
  }
  /* What y of the result u takes in way z (from src) at the state st: by the rates of that moment where they can be reckoned, otherwise by its list price */
  really_(st, z, u, y) { const a = z[0]; return a.boost && a.kind !== 'course' && a.kind !== 'combat' ? this.waycost(st, a, z[3] || 0, y, u[0] === 'xp' ? r => this.xpr(a, r, u[1]) : u[0] === 'have' ? r => this.item(r, u[1]) : u[0] === 'gp' ? r => this.value(r) : r => r.mxp, u) : z[1] * (u[0] === 'have' ? this.finds(a, u[1], y) : y) }
  /* Block x of a plan that is made over lacks amt of item i (t seconds to get it), and most of what it uses up is there. l: the ways to the same result, w of it is missing. The block goes as far as the material lasts and the rest comes in
     the quickest other way, if that costs less than getting more of it. Material from the plots: the other way goes first, it grows meanwhile. Each block of the old plan is parted like that twice at most. Returns the two blocks or null */
  partway(pl, st, x, i, amt, w, l, t) {
    const a = this.act(x.a), u = x.u; if (u[0] !== 'xp' && u[0] !== 'have' || !(w > 0) || x.h || a.kind === 'combat' || a.kind === 'course') return null; const r = this.rec(st, a, x.c || 0, NOGEAR); if (!r || typeof r === 'string') return null
    let q = 0; for (const n of r.neg) if (r.it[n] === i) q -= r.iq[n]; const v = u[0] === 'xp' ? this.xpr(a, r, u[1]) : this.item(r, u[1]); if (!(q > 0) || !(v > 0)) return null; const own = w / v, gone = amt / Math.max(amt, own * q); if (!(gone < 0.7)) return null
    const id = x.a + '|' + i, M = pl.from.partway_ ||= new Map(); if ((M.get(id) || 0) >= 2) return null
    const r1 = this.rec(st, a, x.c || 0, this.gearFor(st, a, x.c || 0, u)), v1 = r1 && typeof r1 !== 'string' ? u[0] === 'xp' ? this.xpr(a, r1, u[1]) : this.item(r1, u[1]) : 0, mine = v1 > 0 ? w / v1 : own, L = []; for (const z of l) { if (z[0].key === x.a || z[0].kind === 'combat' || !z[2].every(y => this.has(st, y)) || this.takes(st, z, i)) continue; L.push([z[1] * (u[0] === 'have' ? this.finds(z[0], u[1], w * gone) : 1), z]) }
    let b = null, c = Infinity; for (const [, z] of L.sort((p, q) => p[0] - q[0]).slice(0, 8)) { const s = this.really_(st, z, u, w * gone); if (s < c && this.unplowed(st, i, pl.snap[pl.genes.indexOf(x)][0], z, u, w * gone)) { c = s; b = z } }
    const more = Math.max(0.1 * gone * own, c - gone * mine); if (!b || !(more < 0.8 * t) || !(more + this.besides(pl, st, x, b, u, w * gone) + this.uproots(pl, pl.genes.indexOf(x), st, x, b, u, w, gone) < 0.8 * t)) return null; M.set(id, (M.get(id) || 0) + 1)
    const f = Math.min(0.75, 1.02 * gone), S = u[0] === 'xp' ? st.xp[u[1]] : st.items[u[1]], at = z => [u[0], u[1], S + z * w, ...u.slice(3)], y = this.do(b, u, x); return this.leaf[i] ? [{ ...y, u: at(f) }, x] : [{ ...x, u: at(1 - f) }, y]
  }
  /* Seconds to fill the pool of an action's skill by q points, when that pool is a goal of its own and not there yet */
  unfilled(st, a, q, B = null) {
    const s = a.skill, G = q > 0 && this.goal.fill ? this.goal.fill.find(z => z[0] === s) : null; if (!G) return 0; const n = Math.min(q - (B ? Math.max(0, B.snap[B.genes.length][1].pool[s] - G[1]) : 0), G[1] - st.pool[s]); if (!(n > 0)) return 0
    let p = this.fillp_; if (!p || p[0] !== st || p[1] !== s) { let t = BIG, m = 0; for (const [, y, rq] of this.fill_?.[s] || []) { if (!rq.every(z => this.has(st, z))) continue; if (++m > 6) break; t = Math.min(t, this.waycost(st, y, 0, n, r => r.pool, ['pool', s, 0])) } p = this.fillp_ = [st, s, t / n] } return p[2] * n
  }
  /* Block x and way z (from src) to the same result u, w of it: seconds to make up for what the block brings besides and the other way does not (experience that later blocks count on, the pool that is a goal). spare: this many
     seconds, and those the block itself takes longer, are allowed (the answer is what goes beyond them) */
  besides(pl, st, x, z, u, w, spare = null) {
    const a = this.act(x.a), b = z[0]; if (!a || !b || !a.boost || !b.boost || a.kind === 'course' || a.skill < 0 || b.kind === 'course') return 0; const r = this.rec(st, a, x.c || 0, NOGEAR), r2 = this.rec(st, b, z[3] || 0, NOGEAR); if (!r || !r2 || typeof r === 'string' || typeof r2 === 'string') return 0
    const pace = (a, r) => u[0] === 'xp' ? this.xpr(a, r, u[1]) : u[0] === 'have' ? this.item(r, u[1]) : u[0] === 'mxp' && a.m === u[1] ? r.mxp : 0, v = pace(a, r), v2 = pace(b, r2); if (!(v > 0) || !(v2 > 0)) return 0; const l = w / v, t = w / v2, k = pl.genes.indexOf(x)
    const side = this.forgone(a, r, r2, l, t / l, b).filter(y => y[0] < 0 && !(u[0] === 'xp' && -1 - y[0] === u[1])), s = Math.max(side.length ? this.sideloss(pl, { k, side }, st) : 0, this.unfilled(st, a, r.pool * l - (b.skill === a.skill ? r2.pool * t : 0), pl.from)); return spare === null ? s : Math.max(0, s - spare - l)
  }
  /* Block k lacks amt of herb i, and the plots bring it a little later: the block goes as far as its herbs last, the blocks behind it come first, and the rest follows when it is ripe (fetching the herbs from a thief takes hours, another order costs
     nothing). Not past a block that counts on what this one brings. Returns the block from which on the plan is played again, or null */
  ripens(pl, k, st, i, amt) {
    const g = pl.genes, x = g[k], B = pl.from; if (this.farm === null || !this.leaf[i] || !x || x.k !== 'do' || x.a === 'AGI' || x.h || !/^(have|xp|mxp|sec|fill|pool)$/.test(x.u[0]) || !B || !(B.snap.length > B.genes.length)) return null
    const N = pl.ripe_ ||= new Map(), id = x.a + ' ' + (x.u[0] === 'sec' ? '' : x.u.join()), n = N.get(id) || 0, a = this.act(x.a); if (n > 3 || a.kind === 'combat' || a.kind === 'course') return null; const r = this.rec(st, a, x.c || 0, this.gearFor(st, a, x.c || 0, x.u)), q = r && typeof r !== 'string' ? -this.item(r, i) : 0; if (!(q > 0)) return null
    const t0 = pl.snap[k][0], has = t => this.plotted(st, i, t), sec = x.u[0] === 'sec'; let d1 = has(t0) / q; for (let z = 0; z < 4; z++) d1 = has(t0 + d1) / q; if (sec) d1 = Math.min(d1, x.u[2]); const h1 = has(t0 + d1), run = Math.min(amt / q, sec ? x.u[2] - d1 : Infinity), got = s => Math.min(1, (has(t0 + d1 + s + 0.98 * run) - h1) / Math.max(1e-9, Math.min(amt, q * run)))      // d1: when the herbs run out, got: the share of the rest (run seconds) that is ripe when it waits for s seconds
    if (!(run > 1) || got(43200) < 0.5) return null; const at = B.at ||= new Map(B.genes.map((y, n) => [y, n])), outs = new Set(), [kind, to] = sec ? x.u.slice(3) : x.u, own = a.skill, X1 = st.xp[own] + this.xpr(a, r, own) * d1, M1 = a.m >= 0 ? st.mxp[a.m] + r.mxp * d1 : 0, xp = kind === 'xp' && to === own; for (const [o] of a.out || NONE_) outs.add(o); if (kind === 'have') outs.add(to)
    let s = 0, j = k + 1, top = xp && !sec ? x.u[2] : 0, best = null; const pass = []; for (; j < g.length && s < 43200 && !(best && best[0] > 0.999); j++) {
      const z = g[j], b = at.get(z), u = z.k === 'do' ? z.u[0] === 'sec' ? z.u.slice(3) : z.u : NONE_; if (b === undefined || b >= B.genes.length) { if (z.k === 'do') break; pass.push(z); continue } const d = B.snap[b + 1][0] - B.snap[b][0]; let y = z
      if (z.k === 'do' && z.u[0] !== 'sec') { if (u[0] === 'goal' || u[0] === 'mxp' && u[1] === a.m) break; if (u[0] === 'xp' && u[1] === own) { if (!xp) break; top = Math.max(top, u[2]); y = { ...z, u: ['sec', 0, Math.max(1, d), 'xp', own] }; at.set(y, b) } }      // (it goes on for as long as it was meant to, and the rest of block k gets its end)
      if (u[0] === 'have' && outs.has(u[1]) || (B.uses[b] || NONE_).some(v => outs.has(v) && B.snap[b][1].items[v] - B.snap[b + 1][1].items[v] > 1e-6)) break; const hear = this.hear_, l = this.hear_ = []; try { this.play(this.copy(B.snap[b][1]), B.snap[b][0], { ...z }, b, Infinity, null) } catch (e) { if (!(e instanceof Short)) throw e } finally { this.hear_ = hear }
      if (l.some(v => v[0] === 0 ? v[1] === own && v[2] > X1 : v[0] === 1 ? v[1] === a.m && v[2] > M1 : v[0] === 2 && outs.has(v[1]))) break; s += d; pass.push(y); if (d > 1) { const f = got(s); if (!best || f > best[0] + 0.01) best = [f, pass.length, top] }
    }
    if (!best || best[0] < 0.5) return null; N.set(id, n + 1); this.stat.ripens = (this.stat.ripens || 0) + 1; const end = best[2] ? ['xp', own, best[2]] : sec ? ['sec', x.u[1], Math.max(1, x.u[2] - d1), ...x.u.slice(3)] : x.u, rest = end === x.u ? x : { ...x, u: end }; if (rest !== x && at.has(x)) at.set(rest, at.get(x))
    g.splice(k, 1 + best[1], ...(d1 > 60 ? [{ ...x, u: ['sec', 0, 0.998 * d1, ...(sec ? x.u.slice(3) : /^(have|xp|mxp|pool)$/.test(x.u[0]) ? x.u.slice(0, 2) : [])] }] : []), ...pass.slice(0, best[1]), rest); return k
  }
  /* The state with all the plots that are still free before the time t given to herb i. What is left then can grow something else */
  sownby(st, i, t) { if (this.farm === null || !this.leaf[i]) return st; const s = this.copy(st); this.reap(s, i, 1e12, t + this.past); return s }
  /* What came from the plots in plan B. l: one harvest after the other as they were asked for ([the one before, herb, pieces, ..]), n: how many of them before each block, of: herb -> block -> pieces (with what stood there at the start) */
  crops_(B) {
    let R = B.harvests_; if (R) return R; const N = B.genes.length, S = B.snap, l = [], of = new Map(), add = (i, k, q) => { let m = of.get(i); if (!m) of.set(i, m = new Map()); m.set(k, (m.get(k) || 0) + q) }; for (let o = S[N][1].fm ? S[N][1].fm.o : null; o; o = o[0]) l.push(o); l.reverse()
    const ix = new Map(l.map((o, n) => [o, n + 1])), n = S.map(z => z[1].fm && z[1].fm.o ? ix.get(z[1].fm.o) ?? -1 : 0); for (let k = 0; k < N; k++) { if (n[k] >= 0) for (let j = n[k]; j < n[k + 1]; j++) add(l[j][1], k, l[j][2]); const a = S[k][1].fm, b = S[k + 1][1].fm; if (a && b && a.d.length > b.d.length) { const left = new Set(b.d); for (const y of a.d) if (!left.has(y)) add(y[1], k, y[2]) } }
    return B.harvests_ = { l, n, of }
  }
  /* Pieces of item i that the plots brought in block k of plan B: nothing that the action there can take credit for */
  reaped(B, k, i) { if (this.farm === null || !this.leaf[i]) return 0; const m = this.crops_(B).of.get(i); return m ? m.get(k) || 0 : 0 }
  /* The blocks behind block k use herbs as they did in the plan this one is made from (out of the stock and from the plots, until the time they had them): seconds to get what is missing then if `uses` ([[herb, pieces], ..]) are taken now, beyond what
     is missing if `own` are */
  displaced(pl, k, st, uses, own) {
    const B = pl.from; if (this.farm === null || !st.fm || !uses.length || !B || !(B.snap.length > B.genes.length)) return 0; const R = this.crops_(B), N = B.genes.length, at = B.at ||= new Map(B.genes.map((x, n) => [x, n])), g = pl.genes; let j = k; while (j < g.length && !at.has(g[j])) j++; if (j >= g.length) return 0
    let E = R.eats; if (!E) { E = R.eats = []; const L = []; this.leaf.forEach((v, i) => { if (v) L.push(i) }); for (let n = 0; n < N; n++) { const a = B.snap[n][1].items, b = B.snap[n + 1][1].items; for (const i of L) { const q = a[i] - b[i] + this.reaped(B, n, i); if (Math.abs(q) > 1e-3) E.push([n, i, q, B.snap[n + 1][0]]) } } }      // (less than none: herbs that were stolen)
    const jo = at.get(g[j]), n0 = j === k ? jo + 1 : jo, rows = []; for (const z of E) if (z[0] >= n0 && rows.push(z) > 150) break; if (!rows.length) return 0
    const t0 = pl.snap[k][0], dt = t0 - B.snap[jo][0] + this.past, miss = l => { const s = this.copy(st), m = new Map(); for (const [i, q] of l) { if (s.items[i] < q) this.reap(s, i, q, t0 + this.past); s.items[i] = Math.max(0, s.items[i] - q) } for (const [, i, q, t] of rows) { if (q > s.items[i]) this.reap(s, i, q, t + dt); const y = q - s.items[i]; if (y > 1e-3) m.set(i, (m.get(i) || 0) + y); s.items[i] = Math.max(0, -y) } return m }
    const a = miss(uses); if (!a.size) return 0; const b = miss(own); let t = 0; for (const [i, q] of a) { const y = q - (b.get(i) || 0); if (y > 1) t += this.fairly(pl, st, i, y) } return t
  }
  /* seconds to get what later blocks lack once way z (from src) brings `part` of w of the result u, instead of block x or beside the rest of it: its herbs come from the stock and the plots, as far as free says (the rest is paid for) */
  uproots(pl, k, st, x, z, u, w, part = 1, free = null) {
    if (this.farm === null || !z[0].boost || z[0].kind === 'combat' || z[0].kind === 'course' || x.a === 'AGI') return 0; const of = (a, c, y) => { if (!a || !a.boost || a.kind === 'combat') return []; const r = this.rec(st, a, c, this.gearFor(st, a, c, u)), v = !r ? 0 : u[0] === 'xp' ? this.xpr(a, r, u[1]) : u[0] === 'have' ? this.item(r, u[1]) : r.mxp, o = []; if (v > 0) for (const n of r.neg) if (this.leaf[r.it[n]]) o.push([r.it[n], -r.iq[n] * y / v]); return o }
    const l = of(z[0], z[3] || 0, w * part).map(([i, q]) => [i, free ? Math.min(q, free(i)) : q]).filter(y => y[1] > 1); if (!l.length) return 0; const o = of(this.act(x.a), x.c || 0, w); return this.displaced(pl, k, st, part < 1 ? [...o, ...l] : l, o)
  }
  /* A way z to the result u (w of it) instead of one that lacks the herb i: are its own herbs there, or do the plots bring them by the time t as well when i gets all it can? If not, each of its crops is one of i less, and i is what is missing */
  unplowed(st, i, t, z, u, w) {
    if (this.farm === null || !this.leaf[i]) return true; const a = z[0], r = a && a.boost ? this.rec(st, a, z[3] || 0, NOGEAR) : null; if (!r || typeof r === 'string') return true; const v = u[0] === 'xp' ? this.xpr(a, r, u[1]) : u[0] === 'have' ? this.item(r, u[1]) : u[0] === 'mxp' ? r.mxp : 0; if (!(v > 0)) return true; let s = null
    for (const n of r.neg) { const j = r.it[n], q = -r.iq[n] * w / v; if (j === i || !this.leaf[j] || st.items[j] >= 0.98 * q) continue; s ||= this.sownby(st, i, t); if (this.plotted(s, j, t) < 0.98 * q) return false } return true
  }
  /* Block x lacks amt of item i, block y brings the same result without it, but takes longer: x as far as the material lasts and y for the rest, or y first where the item grows on the plots meanwhile. null: too little of it is there */
  halved(st, x, y, i, amt) {
    const u = x.u; if (u[0] !== 'xp' && u[0] !== 'have' && u[0] !== 'mxp' || y.u[0] !== u[0] || x.a === 'AGI' || y.a === 'AGI') return null; const a = this.act(x.a), b = this.act(y.a), of = u[0] === 'xp' ? st.xp : u[0] === 'have' ? st.items : st.mxp, S = of[u[1]], w = u[2] - S; if (a.kind === 'combat' || b.kind === 'combat' || !(w > 0)) return null
    const pace = (a, c) => { const r = this.rec(st, a, c || 0, NOGEAR); if (!r || typeof r === 'string') return [0, 0]; let q = 0; for (const n of r.neg) if (r.it[n] === i) q -= r.iq[n]; return [u[0] === 'xp' ? this.xpr(a, r, u[1]) : u[0] === 'have' ? this.item(r, u[1]) : r.mxp, q] }, [v, q] = pace(a, x.c), [v2] = pace(b, y.c); if (!(q > 0) || !(v > v2)) return null
    const gone = amt / Math.max(amt, w / v * q); if (!(gone < 0.7)) return null; const f = Math.min(0.75, 1.02 * gone), at = z => [u[0], u[1], S + z * w, ...u.slice(3)]; return this.leaf[i] ? [{ ...y, u: at(f) }, x] : [{ ...x, u: at(1 - f) }, y]
  }
  barren(pl, k) { const g = pl.genes, x = g[k]; if (!x) return false; if (x.b) { const { b, ...y } = x; g[k] = y } else g.splice(k, 1); return true }
  /* block k is a fight that is lost (a plan made under other rules, this.firm): training goes on in another way, what has to be won needs more levels or better gear first, and the rest is left out */
  beaten(pl, k) {
    const g = pl.genes, x = g[k], a = x && x.k === 'do' && x.a !== 'AGI' ? this.act(x.a) : null, st = pl.snap[k][1]; if (!a || a.kind !== 'combat') return false; const u = x.u, put = l => { g.splice(k, 1, ...l); return true }
    if (u[0] === 'xp') { const l = this.trainer(st, u[1], u[2]); return l ? put(l) : false } if (u[0] === 'have') { const w = this.stronger(st, [a], this.T.killw?.[u[1]], [u[1], u[2]]); return w ? put([...w[0], this.do(w[1], u)]) : false }
    if (u[0] === 'gp' || u[0] === 'marks') { const b = this.choose(st, u[0] === 'gp' ? this.src(st, 'gp') : this.src(st, 'marks', u[1]), u[2], x.a); return b ? put([this.do(b, u)]) : false } return put([])
  }
  fix(pl, z) {
    if (z.kind === 'item' && this.lifts_) {      // more of it was made before, but blocks in between use it up: that is taken back, and it is made right where it is needed
      const L = this.lifts_.get(pl.genes[z.k]), y = L && L.get(z.what); this.leak_ = !!(y && y.leak); if (y && !y.leak && z.raw > 0.5 * y.raw) { y.leak = this.leak_ = true; const q = pl.genes.indexOf(y.now); if (q >= 0) { pl.genes[q] = y.was; const r = this.mends(pl, z); return r === null ? null : Math.min(r, q) } }
    } return this.mends(pl, z)
  }
  /* so much of item i is there from block k of plan B on and never needed again */
  floorof(B, k, i) { const m = B.lows_ ||= new Map(); let l = m.get(i); if (!l) { const N = B.genes.length; m.set(i, l = new Float64Array(N + 1)); let v = Infinity; for (let j = N; j >= 0; j--) l[j] = v = Math.min(v, B.snap[j][1].items[i]) } return l[k] }
  /* the fight x, new in a plan that is made out of plan B, at time t and state st: as one or more blocks, each with food that no later block of B counts on, or that B makes more of later than it ever needs (left: what fights put in before it leave of that). What is missing then is asked for (fed, see larder) */
  dine(B, t, st, x, left = new Map()) {
    if (x.k !== 'do' || x.f >= 0 || x.a === 'AGI' || this.act(x.a).kind !== 'combat') return [x]; const a = this.act(x.a), T = this.T, r = this.fight(st, a, this.levels(st), this.worn(st), undefined, this.finite, x.c), l = typeof r === 'string' ? 0 : this.left(st, a, r, x.u, 0), D = l > 0 && l < 1e17 ? r.need * l * 1.05 : 0, u = x.u, cap = l > 0 && r.stats ? r.stats.ch : Infinity; if (l > 0 && !(r.need > 0)) return [x]
    let n = 0, b = B.genes.length; while (n < b) { const m = n + b >> 1; if (B.snap[m][0] < t - 1) n = m + 1; else b = m } const e = B.snap[n][1].items, L = []; for (const [i] of T.food) { const q = left.has(i) ? left.get(i) : Math.min(st.items[i], st.items[i] - e[i] + B.snap[B.genes.length][1].items[i]); if (q >= 20) L.push([q * Math.min(this.foodHeal[i], cap), i, q]) } L.sort((y, z) => z[0] - y[0]); if (!D) return [L.length ? { ...x, f: L[0][1], fed: 1 } : { ...x, fed: 1 }]
    const at = u[0] === 'have' ? st.items[u[1]] : u[0] === 'xp' ? st.xp[u[1]] : u[0] === 'sec' ? 0 : -1, whole = u[0] === 'have' && T.items[u[1]].startsWith('cleared:'), o = []; let got = 0, from = at
    for (const [h, i, q] of L) {
      if (got + h >= 0.98 * D || at < 0) { left.set(i, q * Math.max(0, 1 - (D - got) / h)); o.push({ ...x, f: i, fed: 1 }); got = D; break } if (o.length >= 5 || h < 0.08 * D) break
      let to = at + (u[u.length > 3 ? 2 : u.length - 1] - at) * (got + h) / D; if (whole) to = Math.floor(to); if (!(to > from + 1e-6)) continue; left.set(i, 0); o.push({ ...x, u: u[0] === 'sec' ? ['sec', u[1], to - from, ...u.slice(3)] : [u[0], u[1], to], f: i, fed: 1 }); from = to; got += h
    } if (got < D) o.push({ ...x, u: u[0] === 'sec' ? ['sec', u[1], u[2] - from, ...u.slice(3)] : u, fed: 1 }); return o
  }
  /* the food of a new fight is used up (e.hp: hitpoints that it still costs): the kind that is had most quickly at this place, or a part of it. What the plan of origin makes later on and never needs is only made earlier (adv: how much of that is used already). true: the list was changed, to be played again from block e.k on */
  larder(pl, e) {
    const B = pl.from && pl.from.snap.length > pl.from.genes.length ? pl.from : null, [t, s0] = pl.snap[e.k], g = pl.genes[e.k], own_ = this.apart(g), st = own_ ? this.seen(s0, g) : s0, N = B ? B.genes.length : 0, T = this.T; let n = 0, b = N; while (n < b) { const m = n + b >> 1; if (B.snap[m][0] < t - 1) n = m + 1; else b = m } const old = B && B.snap[n][1].items, gift = e.hp > 3000 ? this.inpack(pl, e.k, st, e.hp) : null; let best = null, own = null
    for (const [i] of T.food) {
      if (!(this.unit(i) < 1e16) || this.adv_.get(i) === Infinity) continue; const h = Math.min(this.foodHeal[i], e.cap), q = Math.max(1, e.hp / h * 1.02), free = B ? Math.min(q, B.snap[N][1].items[i] - old[i] - (this.adv_.get(i) || 0)) : 0, l = q <= 2e5 ? [[e.hp < 300 ? this.now(st, i, q) : this.fairly(pl, st, i, q), q, null]] : [], y = free > 0.12 * q ? this.sooner_(pl, st, n, i, free) : null; if (y) l.push([0.2 * y[0], free, y[1]])
      const came = gift ? Math.min(1, (gift[2].get(i) || 0) * h / e.hp) : 0; for (const [c, x, a] of l) { const z = [c * (1 - came) / x / h, i, x, a, came]; if (!best || z[0] < best[0]) best = z; if (i === g.f && (!own || z[0] < own[0])) own = z }
    }
    if (!best || !(best[0] < 1e6)) return false; if (own && (g.fed === 2 || own[0] * e.hp <= 1.1 * best[0] * e.hp + (Math.max(0, st.items[best[1]]) * Math.min(this.foodHeal[best[1]], e.cap) > 0.5 * e.hp ? 0 : 120))) best = own; const [, i, x, a] = best
    if (i === g.f) {      // (fed 2: just changed over to this one, or two kinds would take turns for ever)
      e.what = i; e.amt = x; pl.genes[e.k] = { ...g, fed: 1 }; if (!a && best[4] > 0.3) { e.what = gift[0]; e.amt = gift[1] } if (!a) return false; this.adv_.set(i, (this.adv_.get(i) || 0) + x); this.makeup(pl, e); let p = e.k - 1; const at = B.at, l = pl.genes, S = pl.snap; while (p >= 0 && !at.has(l[p]) && !(l[p].k === 'do' && l[p].a === a.key && l[p].u[0] === 'have' && l[p].u[1] === i && !own_ === !l[p].h)) if (S[p + 1][1].items[i] < S[p][1].items[i] - 1e-9) p = -1; else p--      // (who eats of it in between would eat the new pieces, too)
      if (p >= 0 && !at.has(l[p])) { l[p] = { ...l[p], u: ['have', i, l[p].u[2] + e.amt] }; e.k = p } else l.splice(e.k, 0, this.do(a, ['have', i, st.items[i] + e.amt], own_ ? { h: 1 } : undefined)); return true
    }
    const y = { ...g, f: i, fed: 2 }, u = g.u, whole = u[0] === 'have' && T.items[u[1]].startsWith('cleared:'), at = u[0] === 'have' ? st.items[u[1]] : u[0] === 'xp' ? st.xp[u[1]] : 0
    if (g.f >= 0 && /^(have|xp|sec)$/.test(u[0])) { const to = whole ? Math.floor(e.got + 1e-6) : e.got; if (to > at + 1e-6 && e.sec > 300 && !(u[0] === 'have' && to > u[2] * (1 - 1e-9))) { pl.genes.splice(e.k, 1, { ...g, u: u[0] === 'sec' ? ['sec', u[1], to, ...u.slice(3)] : [u[0], u[1], to] }, u[0] === 'sec' ? { ...y, u: ['sec', u[1], u[2] - to, ...u.slice(3)] } : y); return true } } pl.genes[e.k] = y; return true
  }
  /* the block of plan B behind block n that makes most of food i, brought forward: [seconds for x pieces at st, its action]. null: there is none, or it cannot be done yet */
  sooner_(pl, st, n, i, x) {
    const B = pl.from; let M = B.meals_, w = null; if (!M) { M = B.meals_ = new Map(); B.genes.forEach((z, k) => { if (z.k !== 'do' || z.a === 'AGI') return; const a = B.snap[k][1].items, b = B.snap[k + 1][1].items; for (const [j] of this.T.food) if (b[j] - a[j] > 1) { const l = M.get(j); if (l) l.push([k, b[j] - a[j], z.a]); else M.set(j, [[k, b[j] - a[j], z.a]]) } }) }
    for (const l of M.get(i) || []) if (l[0] >= n && !(w && l[1] <= w[1])) w = l; if (!w) return null; const a = this.tier(st, w[2]); if (a.kind === 'combat' || a.kind === 'course' || !a.reqs.every(q => this.has(st, q))) return null; const r = this.rec(st, a, 0, this.gearFor(st, a, 0, ['have', i, x])), v = r ? this.item(r, i) : 0; if (!(v > 0)) return null
    const t = x / v; let s = t; for (const z of r.neg) { const j = r.it[z], q = -r.iq[z] * t - st.items[j]; if (q > 0 && !this.mat[j]) s += this.fairly(pl, st, j, q) } return [s, a]
  }
  /* what a fix has changed in a list of blocks: the places of the new ones and the blocks that are gone. Everything outside of the changed part is the same object at both ends, so thousands of blocks need no sets */
  differ(was, g) {
    let a = 0, m = was.length, n = g.length; while (a < m && a < n && was[a] === g[a]) a++; while (m > a && n > a && was[m - 1] === g[n - 1]) { m--; n-- }
    const old = new Set(), on = new Set(), fresh = [], lost = []; for (let i = a; i < m; i++) old.add(was[i]); for (let i = a; i < n; i++) { on.add(g[i]); if (!old.has(g[i])) fresh.push(i) } for (const x of old) if (!on.has(x)) lost.push(x); return { fresh, lost }
  }
  mends(pl, z) {
    if (this.told_(pl) && z.kind !== 'bank') {      // new fights eat what is left over
      const was = pl.genes.slice(), k = this.mendin(pl, z), to = [], left = new Map(); if (k === null || k === undefined) return k; const id = x => x.a + '|' + (x.a.startsWith('tasks:') ? '' : x.c) + '|' + x.u[0] + '|' + x.u[1]; let gone = null
      const { fresh, lost } = this.differ(was, pl.genes); for (const n of fresh) { const x = pl.genes[n]; if (x.k !== 'do' || x.f >= 0 || x.a === 'AGI' || this.act(x.a).kind !== 'combat') continue; gone ||= new Set(lost.filter(y => y.k === 'do').map(id)); if (gone.has(id(x)) || !pl.snap[k]) continue; const [t, st] = pl.snap[Math.min(n, k)] || pl.snap[k]; to.push([n, this.dine(pl.from, t, st, x, left)]) } for (const [n, l] of to.reverse()) pl.genes.splice(n, 1, ...l); return k
    } return this.mendin(pl, z)
  }
  /* does block g ask for what is made for money? Not where it is a piece of a training that lacks tablets or potions: they are made as for the rest of it (trappings) */
  forcash(g, z) { return this.apart(g) && !(z.kind === 'item' && (this.trappings(g) || NONE_).includes(z.what)) }
  mendin(pl, z) {
    if (z.kind === 'bank' || !this.forcash(pl.genes[z.k], z)) return this.mend(pl, z)
    const was = pl.genes.slice(), k = this.mend(pl, z), g = pl.genes; for (const n of this.differ(was, g).fresh) { const x = g[n]; if (!x.h && (x.k === 'item' || x.k === 'do' && x.u[0] === 'have')) { const y = g[n] = { ...x, h: 1 }; if (this.asked_.has(x)) this.asked_.add(y) } } return k      // what is gathered for money leaves the stock alone, too
  }
  /* seconds that n more of item i would take in block p, by what it made */
  /* now(), but no action that brings the item counts as quicker than it is with the levels and the gear of that moment */
  atlast(st, i, n) {
    const t = this.now(st, i, n); if (!(t > 3600) || !(t < BIG)) return t; const l = this.src(st, 'item', i).map(z => [z[1] * this.finds(z[0], i, n) + this.paired(st, z, n) + this.ulock(st, z[2]), z]).sort((a, b) => a[0] - b[0]); if (!l.length || t < 0.999 * l[0][0]) return t
    let b = Infinity; for (const [c, z] of l.slice(0, 4)) { if (c >= b) break; const a = z[0]; if (a.kind === 'course' || !z[2].every(q => this.has(st, q))) { b = Math.min(b, c); continue }
      const r = a.kind === 'combat' ? this.fight(st, a, undefined, undefined, undefined, null, z[3] || 0) : this.rec(st, a, z[3] || 0, NOGEAR), q = r && typeof r !== 'string' ? this.item(r, i) : 0; b = Math.min(b, q > 0 ? Math.max(c, n / q) : c) }
    return b
  }
  there(pl, p, i, n) { const [t0, a] = pl.snap[p], [t1, b] = pl.snap[p + 1], q = b.items[i] - a.items[i]; return q > 1e-9 ? n * (t1 - t0) / q : Infinity }
  /* block p makes item i, but far too slowly for n more of it: a fight that dropped a few runes on the side is no way to get 40'000 of them */
  poor(pl, p, st, i, n) {
    const x = pl.genes[p], [t0, a] = pl.snap[p], [t1, b] = pl.snap[p + 1], q = b.items[i] - a.items[i], e = q > 1e-9 ? null : this.src(st, 'item', i).find(z => z[0].key === x.a && (z[3] || 0) === (x.c || 0)), w = n * (q > 1e-9 ? (t1 - t0) / q : e ? e[1] : 0)
    const c = Math.min(3e4, this.berth || 0), y = (c > 1 && w > 0 && w < 1e12 && x.a !== 'AGI' ? w + c * this.crowds(st, this.act(x.a), w) : w) + this.wanting_(pl, p, st, i, n); return y > 900 && y > 300 + 1.5 * this.now(st, i, n)
  }
  /* Herb i is missing at block k: timed steps before it that ran out of their own herbs and had the plots grow a few more of another kind for their last part end there now, where the same plots bring clearly more of herb i. Returns the first block that was changed, or -1 */
  weeded(pl, k, st, i) {
    const F = this.farm, z = F.of.get(i), g = pl.genes, S = pl.snap, t = S[k][0]; if (!z || !st.fm) return -1; const rate = (z, st) => { const n = st.fm.n[z.j]; this.tended(z, n + 1); return (z.Y[n + 1] - z.Y[n]) / z.S[n] }, best = rate(z, st), cut = new Map()
    for (let o = st.fm.o, m = 0; o && m < 60; o = o[0], m++) {
      const at = o[6] - this.past; if (o[1] === i || !(at >= 0) || o[4] - this.past + z.S[st.fm.n[z.j]] > t || !(o[5] - this.past > 0)) continue; let lo = 0, hi = k; while (hi - lo > 1) { const q = (lo + hi) >> 1; if (S[q][0] <= at + 1e-6) lo = q; else hi = q } const x = g[lo], a = x.k === 'do' && x.u[0] === 'sec' && !x.pin && x.a !== 'AGI' ? this.act(x.a) : null
      if (!a || !(a.inp || []).some(q => q[0] === o[1])) continue; const own = S[lo][1].items[o[1]], y = F.of.get(o[1]); if (!(o[3] <= 8 || o[2] < 0.35 * (own + o[2])) || !(best > 1.5 * rate(y, S[lo][1]))) continue; const d = at - S[lo][0]; if (!(cut.get(lo) <= d)) cut.set(lo, d)
    }
    let low = -1; for (const [b, d] of [...cut].sort((p, q) => q[0] - p[0])) { const x = g[b]; if (!(d < x.u[2])) continue; if (d > 5) g[b] = { ...x, u: ['sec', x.u[1], 0.999 * d, ...x.u.slice(3)] }; else g.splice(b, 1); low = b } return low
  }
  /* pieces of herb i at time t with all that the plots can give by then: a step that asks for a stock gets it from them first */
  plotted(st, i, t) { const s = this.copy(st); this.reap(s, i, 1e12, t + this.past); return s.items[i] }
  /* seconds for the material that block p lacks for n more of item i: what is left of it in between is there, the rest has to be got, with the training that this takes */
  wanting_(pl, p, st, i, n) {
    const x = pl.genes[p], a = x.k === 'do' && x.a !== 'AGI' ? this.act(x.a) : null; if (!a || a.kind === 'combat' || a.kind === 'course') return 0; const r = this.rec(st, a, x.c || 0, NOGEAR), v = r ? this.item(r, i) : 0; if (!(v > 0)) return 0; let t = 0
    for (const z of r.neg) { const j = r.it[z]; if (j === i || j === this.T.coins) continue; let q = -r.iq[z] * n / v, f = q; for (let m = p + 1; m < pl.snap.length && f > 0; m++) f = Math.min(f, pl.snap[m][1].items[j]); q -= Math.max(0, f); if (q > 1e-6 && q * Math.min(BIG, this.unit(j)) > 600) t += this.now(st, j, q) } return t
  }
  /* this.same_: how many times block k has lacked this thing already. What a block far before it makes more is used up on the way (a fight takes all the runes it can get), so it is made right before k then */
  /* does block q run until item i is used up? More of it from before does not get past that block. The same for one that goes on without what has run out, and for a fight that takes another spell when its runes are gone */
  /* block q has eaten up item i: it would hardly take more of it, measured by the n pieces that a block behind it lacks, if there were plenty */
  sated(pl, q, i, n) {
    if (!(n * Math.min(BIG, this.unit(i)) > 3600)) return false; const [t, a] = pl.snap[q], s = this.copy(a), B = 1e11, pre = this.pre_; s.items[i] += B; this.pre_ = null; try { this.play(s, t, { ...pl.genes[q] }, 0, Infinity, null) } catch (e) { if (!(e instanceof Short)) throw e; return false } finally { this.pre_ = pre }
    return B - s.items[i] < 0.1 * n
  }
  eaten(pl, q, i) { const x = pl.genes[q]; return x.k === 'do' && (x.u[0] === 'sec' || x.u[0] === 'empty' || x.e || this.runes.has(i) && x.a !== 'AGI' && this.act(x.a).kind === 'combat') && pl.snap[q + 1][1].items[i] < 1e-6 && pl.snap[q][1].items[i] > 1e-6 }
  /* Tablets of familiar f lack its first mark, which the plan has expected by now (it comes by chance), and blocks behind them bring it anyway, because they train its skill: the tablets wait for it, and the blocks before them go on without
     this familiar. Another action that looks for the mark first took hours of a training nobody had planned. Returns the block from which on the plan is played again, or null */
  bides(pl, k, st, f, n) {
    const g = pl.genes, y = g[k], B = pl.from; if (!y || y.k !== 'do' || y.a === 'AGI' || y.u[0] !== 'have' || !B || !(B.snap.length > B.genes.length)) return null; const tab = this.act(y.a), once = pl.bided_ ||= new Set(); if (!tab.out || tab.out[0]?.[0] !== y.u[1] || !(tab.reqs || NONE_).some(q => q[0] === 3 && q[1] === f) || once.has(f)) return null
    const at = B.at ||= new Map(B.genes.map((z, n) => [z, n])), asks = (a, c) => ((a.kind === 'combat' ? this.vars[c] : a.combos[c]) || a).reqs.some(q => q[0] === 3 && q[1] === f && q[2] > st.marks[f]) || (a.kind === 'combat' ? this.vars[c].fam.some(q => this.T.cfam[q].i === y.u[1]) : a.combos && a.combos[c] && (a.combos[c].tabs || NONE_).some(q => q[0] === y.u[1])), pass = []; let need = n - st.marks[f], late = 0
    for (let j = k + 1; j < g.length && late < 7200; j++) {
      const z = g[j], b = at.get(z); if (z.k !== 'do') { pass.push(z); continue } if (b === undefined || b >= B.genes.length) return null; const s = B.snap[b][1], dur = B.snap[b + 1][0] - B.snap[b][0]; if (z.a === 'AGI') { late += dur; pass.push(z); continue } const a = this.act(z.a); let c = z.c || 0
      if (asks(a, c)) { if (a.kind === 'combat') return null; const own = a.combos[c].name.split('+'); let most = -1, v = -1; a.combos.forEach((o, i) => { if (i === c || asks(a, i)) return; const l = o.name.split('+'); if (l.length > most && l.every(q => own.includes(q))) { most = l.length; v = i } }); if (v < 0) { if (asks(a, 0)) return null; v = 0 } c = v }
      const r = a.kind === 'combat' ? null : this.rec(s, a, c, this.gearFor(s, a, c, z.u)), m = r ? this.mark(r, f) * dur : 0; if (!(m >= need)) { need -= Math.max(0, m); late += dur; pass.push(c === (z.c || 0) ? z : { ...z, c }); continue }
      const q = need / m; late += q * dur; if (late > 7200) return null; const l = [{ ...z, c, u: ['marks', f, n] }, y]; if (z.u[0] !== 'sec') l.push(z); else if ((1 - q) * z.u[2] > 30) l.push({ ...z, u: ['sec', z.u[1], (1 - q) * z.u[2], ...z.u.slice(3)] }); once.add(f); this.stat.bides = (this.stat.bides || 0) + 1; g.splice(k, j - k + 1, ...pass, ...l); return k
    } return null
  }
  /* A block whose two tablets only work together with more marks of familiar f than there are (n are needed), and marks come by chance: the same block without this pair, where the missing marks would take longer than the pair can save in this block and in the ones behind it. null: they are worth it */
  spurn(pl, k, st, f, n) {
    const g = pl.genes, x = g[k], cost = (n - st.marks[f]) * this.cm[f]; if (!x || x.k !== 'do' || x.a === 'AGI' || x.u[0] === 'marks' || !(cost > 600)) return null
    const a = this.act(x.a), fight = a.kind === 'combat', asks = (a, c) => ((a.kind === 'combat' ? this.vars[c] : a.combos[c]) || a).reqs.some(q => q[0] === 3 && q[1] === f && q[2] > st.marks[f]), c = x.c || 0; if (!asks(a, c)) return null; const L = []
    if (fight) { const v = this.vars[c]; for (const y of v.fam) L.push(this.vary(v, { fam: v.fam.filter(z => z !== y) })) } else { const own = a.combos[c].name.split('+'), l = []; a.combos.forEach((o, b) => { if (b === c || asks(a, b)) return; const z = o.name.split('+'); if (z.every(q => own.includes(q))) l.push([z.length, b]) }); l.sort((p, q) => q[0] - p[0] || p[1] - q[1]); for (const [, b] of l.slice(0, 4)) L.push(b) }
    const sum = s => s.xp.reduce((q, y) => q + y, 0), run = (c, all) => { const s = this.copy(st); s.cm = st.cm; if (all) { s.marks = Array.from(s.marks); s.marks[f] = n } const x0 = sum(s); try { return [this.play(s, 0, { ...x, c }, k, Infinity, null), sum(s) - x0, s.items] } catch (e) { if (e instanceof Short) return null; throw e } }
    const w = L.length ? run(c, true) : null; if (!w) return null; let best = -1, less = Infinity, part = 0; for (const c of L) { const o = run(c, false); if (!o) continue; let s = x.u[0] === 'sec' ? w[0] * (1 - o[1] / Math.max(1, w[1])) : o[0] - w[0]; for (let i = 0; i < this.nI; i++) { const d = w[2][i] - o[2][i]; if (d > 0 && d > 0.01 * w[2][i] && this.ci[i] < 1e12) s += Math.min(d, this.enough[i]) * this.ci[i] } if (globalThis.SPY) globalThis.SPY(this, x, f, n, cost, c, w, o, s); if (s < less) { less = s; best = c; part = s / Math.max(1, o[0]) } } if (best < 0) return null
    let all = less; for (let j = k + 1; j < g.length && all < cost; j++) { const y = g[j]; if (y.k === 'do' && y.a !== 'AGI' && asks(this.act(y.a), y.c || 0)) all += y.u[0] === 'sec' ? part * y.u[2] : Math.max(0, less) } return all < cost ? { ...x, c: best } : null
  }
  mend(pl, z) {
    const T = this.T, k = z.k, g = pl.genes, own = !!g[k] && this.forcash(g[k], z), st = own ? this.seen(pl.snap[k][1], g[k]) : pl.snap[k][1], G = this.goal, ins = l => { if (!l || !l.length) return null; g.splice(k, 0, ...l); return k }; let { kind, what, amt } = z; if (this.same_ > 6 && amt > 0) { const w = kind === 'gp' ? this.cg_ ?? this.cg : kind === 'item' ? this.unit(what) : BIG; if (amt * w < 600) amt = Math.min(amt * 2 ** (this.same_ - 6), 3600 / Math.max(w, 1e-6)) }      // (the same block asks for a little more of the same thing again and again)
    if (kind === 'goal') {
      for (const [s, x] of G.xp) if (st.xp[s] < x) return ins(this.trainer(st, s, st.xp[s] > x - 0.01 ? x + 0.01 : x, pl, true)); let hit = false;      // (a block that ran for a time may end a hair before its goal)
      for (const [i, q] of G.items) if (st.items[i] < q - 1e-6) { kind = 'item'; what = i; amt = q - st.items[i]; hit = true; break }
      if (hit && this.brew(st, what) >= 0) { const e = this.putby(pl, k, G.items.filter(([i, q]) => st.items[i] < q - 1e-6 && this.brew(st, i) >= 0)); if (e >= 0) return e; g.splice(k, 0, { k: 'do', a: this.brews.get(what)[0], c: 0, u: ['have', what, st.items[what] + amt], p: 1 }); const j = this.bygone(pl, k, g[k], amt); if (j >= 0) return j; g.splice(k, 1) }
      if (!hit) { for (const [m, x] of G.mxp) if (st.mxp[m] < x - 1e-6) return ins(this.master(st, T.mskill[m], pl)); for (const [s, x] of G.fill || []) if (st.pool[s] < x - 1e-3) return ins(this.brimful(st, s, x)); const b = G.own ? G.own.find(b => !this.gained(st, b)) : undefined; if (b !== undefined) return ins([{ k: 'buy', g: b }]); if (G.gp) { const a = this.choose(st, this.src(st, 'gp'), G.gp - this.funds(st)); return a ? ins([this.do(a, ['goal', 0, 0])]) : null } return null }
    }
    if (kind === 'item' && what === T.coins && g[k] && !own) { const y = this.coined(pl, k, st, amt); if (y >= 0) return y }
    if (kind === 'item' && what === T.coins && g[k] && g[k].k === 'item' && (g[k].s || this.packs.has(g[k].i) && !this.asked_.has(g[k]) && this.now(st, what, amt) > 600)) { const x = g[k], w = ((this.shop.get(x.i) || [])[4] || []).find(y => y[0] === what), n = w ? Math.floor((x.n || 1) - Math.ceil(amt / w[1] - 1e-9) * (this.shop.get(x.i)[2] || 1) + 1e-9) : 0; if (n > st.items[x.i] + 0.5) g[k] = { ...x, n }; else g.splice(k, 1); return k }      // bundles for sale are only worth it for coins that are left over; what is needed of the others is asked for again by the blocks behind
    switch (kind) {
      case 'no': {
        const x = g[k], u = x.u, s2 = z.at, half = T.signet; if (x.k === 'do') { const a = this.act(x.a), dear = a.kind === 'combat' && (a.dung !== undefined || a.event), h = dear ? this.burden(s2 || st, a, x.c || 0) : -1; if (h >= 0) { const w = z.sec > 1 ? null : this.nearly(s2 || st, a, x.c || 0); return ins(w && w.length && w.t < 7200 ? w : [{ k: 'buy', g: h }]) }      // (another obstacle costs its bonus for the rest of the plan: a level that is soon there is better)
        if (dear && !(z.sec > 1)) { const w = this.nearly(s2 || st, a, x.c || 0); if (w && w.length) return ins(w); const i = this.missing(s2 || st, a, x.c || 0, this.won.get(x.a + '|' + (x.c || 0))); if (i >= 0) return this.mend(pl, { ...z, kind: 'item', what: i, amt: 1 - st.items[i] }) } }
        if (half && u[0] === 'have' && u[1] === half[1] && s2 && !this.has(s2, [2, half[0], 1])) return this.mend(pl, { ...z, kind: 'item', what: half[0], amt: 1 }); const l = u[0] === 'xp' ? this.src(s2, 'xp', u[1]) : u[0] === 'have' ? this.schooled(pl, k, s2, this.src(s2, 'item', u[1]), Math.max(1, u[2] - s2.items[u[1]])) : u[0] === 'gp' ? this.close ? this.stowed(pl, k, st, this.src(s2, 'gp'), u[2] - this.funds(s2)) : this.src(s2, 'gp') : null; if (!l) { if (this.fresh_ && x.k === 'do' && u[0] === 'sec') { g.splice(k, 1); return k } return null } const cur = x.k === 'do' ? this.act(x.a) : null; if (z.lost && !(z.sec > 60)) { const c = this.makedo(s2 || st, x, l); if (c >= 0) { g[k] = { ...x, c }; return k } }
        if (cur && u[0] === 'have' && this.foodHeal[u[1]] > 0 && (cur.kind === 'combat' || cur.hit) && !z.lost && s2.items[u[1]] >= 0.5 && this.same_ < 16) {      // it eats what it has to collect: another meal (lost: the fight cannot be won, no meal helps)
          const y = g[k - 1], o = T.food.filter(f => f[0] !== u[1] && s2.items[f[0]] >= 0.5).sort((a, b) => s2.items[b[0]] * b[1] - s2.items[a[0]] * a[1])[0]; if (o && !(x.f >= 0)) { g[k] = { ...x, f: o[0] }; return k }
          if (x.f >= 0 && y && y.k === 'do' && y.u[0] === 'have' && y.u[1] === x.f && y.u[2] < 1e5) { g[k - 1] = { ...y, u: ['have', x.f, 2 * y.u[2]] }; return k - 1 } const l = T.food.filter(f => f[0] !== u[1] && this.unit(f[0]) < 1e12).map(([i, h]) => [this.unit(i) / h, i]), i = l.length ? this.pick(l)[1] : -1, w = i >= 0 ? this.choose(s2, this.src(s2, 'item', i), 20) : null
          if (w) { g.splice(k, 1, this.do(w, ['have', i, st.items[i] + 20]), { ...x, f: i }); return k }
        }
        // (a piece of a fight that cannot be won any more, in a plan that is made over: what it brought is asked for again where it is missing)
        const more_ = u[0] === 'xp' ? u[2] - s2.xp[u[1]] : u[2]; let b = this.choose(s2, l, more_, x.a); if (cur && cur.kind === 'combat') for (let n = 0, w = l; b && n < 12 && b[2].every(q => this.has(s2, q)) && this.futile(s2, b[0], b[3] || 0); n++) { const y = b; w = w.filter(v => v !== y && !(v[0] === y[0] && v[3] === y[3])); b = this.choose(s2, w, more_, x.a) } if (cur && cur.kind === 'combat' && u[0] === 'have' && z.sec < 1 && (!b || this.rng.next() < 0.3)) { const w = this.stronger(st, [cur], T.killw?.[u[1]], [u[1], u[2]]); if (w) { g.splice(k, 1, ...w[0], this.do(w[1], u)); return k } } if (!b) { if (u[0] === 'have' && this.reroute(pl, k, s2, u[1], z.sec)) return k; const e = cur && u[0] === 'have' ? this.bygone(pl, k, x, u[2] - s2.items[u[1]]) : -1; if (e >= 0) return e; if (!(this.fresh_ || this.lease)) return null; g.splice(k, 1); return k } const y = this.do(b, u, x); g.splice(k, 1, ...(z.sec > 1 ? [this.bit(x, z.sec * 0.9999), y] : [y])); return k
      }
      case 'bank': { this.cramped_ = (this.cramped_ || 0) + 1; const few = this.petty(pl, z.list); if (this.close && !few && (this.cleared_ = (this.cleared_ || 0) + 1) <= 5) { const q = this.makeroom(pl); if (q >= 0) return q } if (this.close && !few && (this.nibbled_ = (this.nibbled_ || 0) + 1) <= 8) { const q = this.nibble(pl); if (q >= 0) return q } this.again_++; const seen = this.stuck_ ||= new Map(); let low_ = k; for (const e of z.list) if (e[2] === -1) { const id = Math.round(pl.snap[e[0]][0] / 600) + '|' + e[1], c = (seen.get(id) || 0) + 1; seen.set(id, c); const m = c > 1 ? this.sofar(pl, e[0], e[1]) : 0; if (m > 0) { e[4] = e[1]; e[1] = m } else if (c > 2) e[0] = Math.max(0, e[0] - 2 ** Math.min(8, c - 2)); low_ = Math.min(low_, e[0]) }      // the same purchase for the third time: the block that earns its money has no place itself where it stands, so it is made earlier
        const purse = this.purse, left = purse ? pl.snap.map(s => this.funds(s[1])) : null, low = left && left.slice(); if (low) for (let j = low.length - 2; j >= 0; j--) if (low[j + 1] < low[j]) low[j] = low[j + 1]; for (const [j, n, set, q, full, alone] of z.list.slice().reverse().sort((a, b) => b[0] - a[0])) { const y = g[j - 1]; if (set === -2 && this.close) continue; if (set === -2) { const d = this.slotp[g[j].n] - this.slotp[pl.snap[j][1].bank], id = Math.round(pl.snap[j][0]) + '|' + g[j].n, on = this.back_ ? g.findIndex((q, h) => h > j && q.k === 'slots' && q.n > g[j].n) : -1; if (on > 0 && this.back_.has(id)) { g[j] = { k: 'slots', n: g[on].n }; g.splice(on, 1); continue } if (this.back_) this.back_.add(id); g.splice(j, 1); if (y && y.k === 'do' && y.u[0] === 'gp' && y.u[2] - d > pl.snap[j - 1][1].gp + 1) g[j - 1] = { ...y, u: ['gp', y.u[1], y.u[2] - d] } } else if (set >= 0) { const id = 'set' + set; seen.set(id, (seen.get(id) || 0) + 1); g.splice(j, 0, { k: 'buy', g: set }) } else { if (y && y.k === 'slots') { const kept = !!this.sure && this.sure.has(y); g[j - 1] = { ...y, n: n > y.n ? n + (this.again_ > (kept ? 12 : 3) && !full ? 3 : 0) : y.n, ...(q && { q: 1 }) }; if (kept) { this.sure.add(g[j - 1]); if (this.lean_ && this.lean_.has(y)) this.lean_.add(g[j - 1]) } } else g.splice(j, 0, { k: 'slots', n, ...(q && { q: 1 }) }); const own = g[y && y.k === 'slots' ? j - 1 : j], now = own.n; if (alone) { (this.sure ||= new WeakSet()).add(own); (this.lean_ ||= new WeakSet()).add(own) }; if (purse) purse.set(own, left[j] - low[j]); for (let h = j + 1; h < g.length; h++) if (g[h].k === 'slots' && g[h].n <= now) { const e = g[h - 1], m = h - 1 > j && e.k === 'do' && e.u[0] === 'gp' && !e.h ? 2 : 1; g.splice(h - m + 1, m); h -= m } } } return Math.max(0, low_ - 1) }      // (a later purchase that has nothing left to buy now goes with the money that was earned for it; a slot gene right before the block was only made larger; when that happens again and again by a few more, slimmer takes them back)
      case 'bare': { const x = g[k], on = z.sec > 1 ? z.sec * 0.9999 : 0, rest = { ...x, c: z.c }; if (on && x.u[0] === 'sec') rest.u = ['sec', x.u[1], Math.max(0, x.u[2] - on), ...x.u.slice(3)]; g.splice(k, 1, ...(on ? [this.bit(x, on)] : []), rest); return k }      // (a block that is told how long it takes: the rest of it only takes what is left)
      case 'brew': {      // potions for money that nothing needs any more: up to that moment the block stays (with an end of its own), then the best way to money of that moment. What was a training that also brings money stays the training alone
        const x = g[k], s2 = z.at || st, H = this.brewer, [B, M, F] = this.herbal_, u = x.u, l = [], put = (t, i, a, b, c) => { if (b > a + 1) l.push([(b - a) / Math.max(1, c - a), [t, i, b]]) }; if (z.sec > 0.5) { put('xp', H, st.xp[H], B, s2.xp[H]); put('mxp', what, st.mxp[what], M.get(what) || 0, s2.mxp[what]); if (F > 0) put('fill', H, st.pool[H], F, s2.pool[H]) } l.sort((a, b) => b[0] - a[0])
        const on = l.length ? [{ ...x, h: 1, u: l[0][1] }] : []; let rest = []; const y = g[k + 1]; if (u[0] === 'sec' && (u[3] ? u[3] !== 'gp' : y && y.k === 'do' && y.a === x.a && !this.apart(y)) || !this.earns(u)) { const { h, s, ...y } = x; rest = [u[0] === 'sec' ? { ...y, u: ['sec', 0, Math.max(1, u[2] - (z.sec || 0)), ...u.slice(3)] } : y] } else if (u[0] !== 'sec') { const b = this.choose(s2, this.src(s2, 'gp'), Math.max(1, (u[0] === 'gp' ? u[2] : G.gp) - this.funds(s2))); if (!b) return null; rest = [this.do(b, u)] }      // (a piece of so many seconds just goes: what needs its money asks for it; the first part of a training of the same action is that training)
        g.splice(k, 1, ...on, ...rest); return k
      }
      case 'xp': { const w = this.fresh_ ? this.holdoff_(pl, k, st, what, amt) : null; if (w !== null) return w; return ins(this.trainer(st, what, amt + 1e-3, pl)) } case 'mxp': return ins(this.masts(st, what, Math.min(this.xpt[98], amt + 1e-3), pl)); case 'glove': { const x = g[k]; if (this.runsout(pl, k, z)) return k; if (x.k === 'do' && x.u[0] === 'gp' && !x.e && x.a !== 'AGI' && !this.packpays(st, x, what)) { g[k] = { ...x, e: 1 }; return k } return ins(Array.from({ length: this.packs_(pl, k, what) }, () => ({ k: 'glove', i: what }))) } case 'boost': return ins([{ k: 'buy', g: what }]); case 'course': return ins([{ k: 'buy', g: this.pick(this.T.obst[0].map(o => [1 + this.price(o, st), o]))[1] }])
      case 'total': { const l = this.mOf[what].filter(m => st.mxp[m] < this.X(99)).map(m => [this.mcost[m] < 1e15 ? this.mastime(st, m, this.X(Math.min(99, this.level(st.mxp[m]) + amt - this.total(st, what)))) : BIG, m]).filter(z => z[0] < 1e16); if (!l.length) return null; const m = this.pick(l)[1]; return ins(this.masts(st, m, this.X(Math.min(99, this.level(st.mxp[m]) + amt - this.total(st, what))) + 1e-3, pl)) }
      case 'slot': { const c = this.T.obst[what].filter(o => this.T.boosts[o].ok && !this.noBuy[o]).map(o => [1 + this.price(o, st) + this.ulock(st, this.T.boosts[o].reqs.filter(q => q[0] !== 0 || q[1] !== this.AGI)), o]); return c.length ? ins([{ k: 'buy', g: this.pick(c)[1] }]) : null }
      case 'marks': { const w = this.bides(pl, k, st, what, amt); if (w !== null) return w; const y = this.spurn(pl, k, st, what, amt); if (y) { g[k] = y; return k } const a = this.choose(st, this.marker(st, g, k, this.src(st, 'marks', what), amt), amt); return a ? ins([this.do(a, ['marks', what, amt])]) : null }
      case 'gp': { 
        if (g[k].k === 'item' && this.parcel(pl, k, st, amt)) return k; if (g[k].k === 'glove' && this.rounds(pl, z)) return k
        const x = g[k], p = g[k - 1]; if (x.k === 'glove' && !z.row) { const on = z.on ?? k; let r = on + 1; while (r < g.length && g[r].k === 'glove' && g[r].i === x.i) r++; amt += (r - on - 1) * this.glovePrice(st, x.i) }      // (all packs of a row at once: those behind the one that cannot be paid)
        const cg = this.cg_ ?? this.cg; if (x.k === 'do' && x.u[0] === 'sec' && amt * cg > 2 * x.u[2]) { const D = pl.spurned_ ||= new Map(), id = x.a + '|' + (x.c || 0) + '|' + (g[k + 1]?.a || ''), n = D.get(id) || 0; if (n < 4) { D.set(id, n + 1); g.splice(k, 1); return k } }      // a part of a longer block that costs too much money for its length: the rest of the plan says what is still needed
        if (x.k !== 'do' && x.k !== 'slots' && amt * cg > 300 && !((this.fresh_ || this.lease || pl.from) && x.k === 'item' && !this.gearItem[x.i] && !this.eqItem[x.i]) && this.rng.next() < (this.fresh_ || this.close ? 0 : this.thrift)) { g.splice(k, 1); return k }      // or do without it, if nothing asks for it again: only while a new plan is made, a plan that was good with it would lose hours for a few thousand GP (an obstacle of the course left out: 9 h of Agility) (material for a block behind it stays in a plan that is made over: without it that block would end early, and another way of training comes in)
        amt = this.funds(st) + amt * 1.001 + 1e-3; if (k && p.k === 'do' && p.u[0] === 'gp') { const s0 = pl.snap[k - 1], f = this.funds(st), made = f - this.funds(s0[1]); if (made > 0 && (amt - f) * (pl.snap[k][0] - s0[0]) <= 1800 * made) { g[k - 1] = { ...p, u: ['gp', 0, Math.max(amt, p.u[2] * 1.0001)] }; return k - 1 } }      // (only a little more: no need to look for a better way)
        let l = this.justly(pl, st, this.src(st, 'gp'), amt - this.funds(st), (a, r) => this.value(r), ['gp', 0, 1]); if (x.k === 'item') { const e = l.filter(y => !(y[0].inp || []).some(z => z[0] === x.i)); if (e.length) l = e }      // (what is made of it would ask for the same purchase first)
        if (this.close) l = this.stowed(pl, k, st, l, amt - this.funds(st))
        if (x.k === 'glove') { const e = l.filter(y => { const c = y[0].combos && y[0].combos[y[3] || 0]; return !(c && c.use && c.use.includes(x.i)) }); if (e.length) l = e }      // (nor is it paid for by what wears the same gloves)
        const m = l.filter(y => y[2].every(q => this.has(st, q))); if (k && p.k === 'do' && p.u[0] === 'gp') {      // the block for money that is there already earns that, too, unless it is a poor way to it and hours are missing
          const more = amt - this.funds(st), e = m.find(y => y[0].key === p.a && (y[3] || 0) === (p.c || 0)), [t0, s0] = pl.snap[k - 1], made = this.funds(st) - this.funds(s0), w = e ? e[1] : made > 0 ? (pl.snap[k][0] - t0) / made : 0; const least = Math.min(...m.map(y => y[1])); if (!(w * more > 1800 && (w > 1.15 * least || w > 1.05 * least && (w - least) * more > 1800))) { g[k - 1] = { ...p, u: ['gp', 0, Math.max(amt, p.u[2] * 1.0001)] }; return k - 1 } }
        if (x.k === 'slots') { if (m.length) l = m; if ((this.stuck_?.get(Math.round(pl.snap[k][0] / 600) + '|' + x.n) || 0) > 1) { this.room_ ||= new Set(this.lying); const e = l.slice().sort((a, b) => a[1] - b[1]).slice(0, 40).map(y => [this.novel(st, y, amt - this.funds(st)), y]), least = Math.max(0.05, 1.1 * Math.min(...e.map(q => q[0]))); if (least < Infinity) l = e.filter(q => q[0] <= least).map(q => q[1]) }      // (the block for that money has asked for these slots itself)
          const b = Math.min(...l.map(y => y[1])), big = this.fresh_ && b * (amt - this.funds(st)) > 3600, t = (big ? 1.05 : 1.25) * b, e = l.filter(y => y[1] <= t && this.simple(y)), f = e.length || !big ? e : l.filter(y => y[1] <= 1.1 * b && this.light(y)); if (f.length) l = f }      // a full bank: with what can be done now, training would need slots itself; food or material, too
        else if (this.fresh_) { const b = Math.min(...l.map(y => y[1])), t = b * (amt - this.funds(st)) > 10800 ? 1.1 * b : 1.3 * b, f = m.filter(y => y[1] <= t && this.light(y)); if (f.length) l = f }      // (a plan that is made over: without tablets and potions of its own, which would ask for ten more steps)
        if (this.close && x.k === 'do' && this.apart(x)) { const f = l.filter(y => this.light(y) && y[2].every(q => this.has(st, q))); if (f.length) l = f }      // (tablets for a block that works for money: their price is not earned with tablets)
        if (pl.from && !this.fresh_) l = this.thanks(pl, k, st, this.schooled(pl, k, st, l, amt - this.funds(st)), amt - this.funds(st)); const a = this.choose(st, l, amt - this.funds(st), null, true), y = this.wares.length ? this.trade(st, amt - this.funds(st)) : null; if (y && (!a || y[0] < a[1] * (amt - this.funds(st)) * (0.3 + this.rng.next()))) return ins([y[1]]); return a ? ins([this.do(a, ['gp', 0, amt])]) : null }
      case 'item': {
        if (this.farm !== null && this.leaf[what]) { const y = this.weeded(pl, k, st, what); if (y >= 0) return y; if (this.close && this.pulled_ && g[k] && this.fairly(pl, st, what, amt) > 60) { const q = this.ripens(pl, k, st, what, amt), x = g[k]; if (q !== null) return q; if (x.k === 'do' && x.u[0] === 'sec' && (x.u[3] === 'xp' || x.u[3] === 'mxp') && this.whole_) { const S = this.spent_ ||= new WeakSet(); if (!S.has(x)) { S.add(x); return k } if (!x.u[1] && this.fairly(pl, st, what, amt) > 2 * x.u[2]) { g.splice(k, 1); return k } } } }
        if (this.close && g[k] && g[k].b && g[k].b.some(z => z[0] === what) && !this.goal.items.some(z => z[0] === what)) { const { b, ...y } = g[k], l = b.filter(z => z[0] !== what); g[k] = l.length ? { ...y, b: l } : y; return k }
        if (this.close && this.pulled_ && g[k] && amt * Math.min(BIG, this.unit(what)) > 300) { const y = this.unhurried(pl, k, st, what, amt); if (y) { g[k] = y; return k } }
        if (this.fresh_ && g[k] && amt * Math.min(BIG, this.unit(what)) > 600 && !(g[k].k === 'do' && g[k].u[0] === 'xp' && g[k].u[1] === this.SUM && this.tabOf.includes(what))) { const y = this.suffice(pl, k, st); if (y) { g[k] = y; return k } }
        if (z.diet > 1800 && g[k] && g[k].k === 'do') { const y = this.famine(pl, k, st, z, what, amt); if (y) { g.splice(k, 1, ...y); return k } }
        if (g[k] && g[k].k === 'do' && g[k].a !== 'AGI' && amt * this.unit(what) > 1200) amt = this.really(st, pl.snap[k][0], g[k], what, amt)
        if (z.spare !== undefined && g[k].k === 'do' && !g[k].e && !this.ontrial(g[k], what) && !(1.2 * this.fairly(pl, st, what, amt) + 60 < z.spare + this.sideloss(pl, z, st))) { g[k] = { ...g[k], e: 1 }; if (this.waived_) this.waived_.set(g[k], z.spare); return k }      // (it goes on without: less is lost than it takes to get more of it)
        if (this.close && this.pulled_ && g[k] && this.fairly(pl, st, what, amt) > 600) { const e = this.same_ > 6 ? null : this.scraps(pl, k, st, what, amt); if (e) return ins([e]); const x = g[k], y = this.ontrial(x, what) ? null : this.recast(pl, k, st, what, amt); if (y) { const h = this.fresh_ && pl.from ? this.halved(st, x, y, what, amt) : null; if (h) { g.splice(k, 1, ...h); return k } g[k] = y; return k } }
        let i = what; const up = g[k] ? this.brew(st, i) : -1; if (up >= 0) {      // a potion that is no longer brewed because the mastery gives a better one: that one is used, and bought up only where it is still below what is wanted
          const x = g[k]; if (x.k === 'item' && x.i !== i) { g.splice(k, 1, ...this.brew(st, x.i) >= 0 ? [] : [this.do(this.act(this.brews.get(x.i)[0]), ['have', x.i, x.n || 1])]); return k }
          if (x.k === 'do') { const a = x.a === 'AGI' ? this.course : this.act(x.a); let c = -1; if (a.kind === 'combat') { const v = this.vars[x.c || 0], n = T.cpots.findIndex(q => q.i === up); if (v.pot >= 0 && T.cpots[v.pot].i === i && n >= 0) c = this.vary(v, { pot: n }) } else { const z = a.combos[x.c || 0]; if (z.pot && z.pot[0] === i) c = a.combos.findIndex(y => y.pot && y.pot[0] === up && y.name.split('+').slice(1).join('+') === z.name.split('+').slice(1).join('+')) } if (c >= 0) { g[k] = { ...x, c }; return k } } }
        if (up < 0 && g[k] && g[k].k === 'do' && g[k].a !== 'AGI') { const c = this.lesser(st, g[k], i, amt); if (c >= 0) { g[k] = { ...g[k], c }; return k } }
        if (this.foodHeal[i] && g[k] && g[k].k === 'do' && !g[k].fed && /combat|thieving/.test(this.act(g[k].a).kind) && this.rng.next() < 0.9) for (let p = k - 1; p >= (this.floor || 0); p--) if (g[p].k === 'do' && g[p].u[0] === 'have' && this.foodHeal[g[p].u[1]]) { const j = g[p].u[1], n = amt * this.foodHeal[i] / this.foodHeal[j]; if (j !== i && this.now(st, j, n) > 60 + 1.3 * this.now(st, i, amt)) break; amt = n; i = j; break }      // more of the food that is made already, unless another one is much quicker by now
        if (g[k] && g[k].k === 'do' && g[k].a !== 'AGI') {      // what is missing costs far more than the same result in another way: change the block
          const x = g[k], u = x.u, w = u[0] === 'xp' ? u[2] - st.xp[u[1]] : u[0] === 'have' ? u[2] - st.items[u[1]] : u[0] === 'gp' ? u[2] - this.funds(st) : 0, l = w > 0 ? this.src(st, u[0] === 'have' ? 'item' : u[0], u[1]) : [], t = l.length ? this.fairly(pl, st, i, amt) : 0
          if (u[0] === 'mxp' && i !== T.coins) { const s = T.mskill[u[1]], o = s === this.AGI ? null : this.masteries(s); if (o && (Math.max(1, this.brim[s]) - 0.95) * this.cap[s] >= this.X(99) - this.X(98) && o.some(z => z.m === u[1])) { const e = this.fairly(pl, st, i, amt); if (e > 7200 && this.byitself(st, x) > 1.3 * this.bypool(st, x) && this.rng.next() < 0.8) { g.splice(k, 1); return k } } }      // the pool of the skill pays it, filled by a quicker action
          if (u[0] === 'mxp' && i !== T.coins && this.trains(this.act(x.a), u[1])) { const f = this.filler(st, u[1], u[2]), e = f ? this.fairly(pl, st, i, amt) : 0; if (f && e > 1800 + 2 * f[0] && (e > 7200 + 8 * f[0] || this.rng.next() < 0.8)) { g.splice(k, 1, this.do(f[1], u)); return k } }
          if (t > 1800 && this.fresh_ && pl.from) { const y = this.partway(pl, st, x, i, amt, w, l, t); if (y) { g.splice(k, 1, ...y); return k } }
          if (t > 7200 && !this.ontrial(x, i)) { const id = i + '|' + u[0] + '|' + u[1], old = this.alt_?.get(id), m = l.filter(z => (z[0].key !== x.a || (z[3] || 0) !== (x.c || 0)) && z[2].every(q => this.has(st, q)) && !(old && old.has(z[0].key + '|' + (z[3] || 0)))).map(z => [z[1] * (u[0] === 'have' ? this.finds(z[0], u[1], w) : w), z]).sort((p, q) => p[0] - q[0]).slice(0, 12).map(z => [this.really_(st, z[1], u, w), z[1]]).filter(z => z[0] < 0.3 * t && !this.takes(st, z[1], i) && this.unplowed(st, i, pl.snap[k][0], z[1], u, w) && this.besides(pl, st, x, z[1], u, w, 0.3 * t - z[0]) <= 0 && this.uproots(pl, k, st, x, z[1], u, w) <= 0.3 * t - z[0]); if (m.length) { const y = this.do(this.pickLong(m)[1], u, x); if (this.alt_) { if (!old) this.alt_.set(id, new Set([x.a + '|' + (x.c || 0), y.a + '|' + (y.c || 0)])); else old.add(y.a + '|' + (y.c || 0)) } const y0 = z.diet > 0 ? this.fedpart(st, x, z) : null; g.splice(k, 1, ...y0 ? [y0, y] : [y]); return k } }      // every other way only once: it may lack the same thing
        }
        if (own && this.heldof(pl.snap[k][1], i) > 0.3 * amt && !(this.same_ > 12) && !(amt * this.unit(i) < 300) && this.rng.next() < 0.9) for (let p = k - 1; p >= (this.floor || 0); p--) {      // a block before has made it: then that one works for money, too. Not what came on the side (gems, loot): that stays
          if (g[p].k === 'anew' && g[p].i === i || p < k - 1 && this.eaten(pl, p + 1, i)) break; const y = g[p]; if (y.k === 'do' && y.h && y.u[0] === 'have' && y.u[1] === i) break; if (y.k !== 'do' || y.h || y.a === 'AGI' || this.apart(y) || !this.mains(y.a).has(i) || !(pl.snap[p + 1][1].items[i] > pl.snap[p][1].items[i] + 1e-6)) continue
          if (p > (this.floor || 0) && g[p - 1].h && g[p - 1].a === y.a && g[p - 1].u[0] === 'sec' && pl.snap[p][0] - pl.snap[p - 1][0] < 0.98 * g[p - 1].u[2]) break      // (the part before it that works for money ended early: what was made for money of its own material is used up, more time brings nothing)
          const s = pl.snap[p][1], e = pl.snap[p + 1][1], u = y.u, q = e.items[i] - s.items[i], j = u[1], w = Math.max(0, s.items[j] - this.heldof(s, j)), b = g[p - 1], same = p > (this.floor || 0) && b.k === 'do' && b.h && b.a === y.a && (b.c || 0) === (y.c || 0) && b.u[0] === u[0] && b.u[1] === u[1] && b.u.length === u.length && b.u[3] === u[3] && b.u[4] === u[4], less = same ? q / (pl.snap[p + 1][0] - pl.snap[p][0]) * (pl.snap[p][0] - pl.snap[p - 1][0]) / Math.max(1e-9, s.items[i] - pl.snap[p - 1][1].items[i]) : 1, part = amt * (same ? Math.min(30, Math.max(1.1, 1.15 * less)) : 1.05) / q, f = part < 0.8 && /^(have|xp|sec)$/.test(u[0]) ? part : 1, x = { ...y, h: 1 }      // only as much of it as is asked for, the rest stays what it was
          if (u[0] === 'have') x.u = ['have', j, Math.max(1e-6, w + (f < 1 ? f * (e.items[j] - s.items[j]) : u[2] - s.items[j]))]; else if (f < 1) x.u = u[0] === 'xp' ? ['xp', j, s.xp[j] + f * (Math.min(e.xp[j], u[2]) - s.xp[j])] : ['sec', u[1], f * (pl.snap[p + 1][0] - pl.snap[p][0]), ...u.slice(3)]
          if (f < 1 && f * (pl.snap[p + 1][0] - pl.snap[p][0]) < 600 && x.c) { const c = (this.act(x.a).combos || []).findIndex(z => !z.tabs.length && !z.cons.length && !z.pot); if (c >= 0 && !same) x.c = c }      // (a few minutes: without tablets and potions, which would have to be made for it)
          const rest = f < 1 ? [u[0] === 'sec' ? { ...y, u: ['sec', u[1], u[2] * (1 - f), ...u.slice(3)] } : y] : []; if (same) { g.splice(p - 1, 2, { ...b, u: u[0] === 'sec' ? ['sec', u[1], b.u[2] + x.u[2], ...u.slice(3)] : x.u }, ...rest); return p - 1 } g.splice(p, 1, x, ...rest); return p      // (a part that works for money stands there already: it gets longer. The first hours of a block bring less than the later ones, so that this could go on for ever)
        }
        const have = this.farm !== null && !own && this.leaf[i] ? this.plotted(st, i, pl.snap[k][0]) : st.items[i], over = []; for (let p = k - 1; p >= (this.floor || 0) && !(g[p].k === 'anew' && g[p].i === i) && !(p < k - 1 && this.eaten(pl, p + 1, i) && !(this.fresh_ && pl.from && this.sated(pl, p + 1, i, amt))); p--) if (g[p].k === 'do' && g[p].u[0] === 'have' && g[p].u[1] === i) { if (!g[p].h !== !own) { over.push(p); continue } if (!own && this.isdust(i) && !this.shines(pl, p)) break; if (this.same_ > 6 || this.leak_ || this.close && p < k - 2 && pl.snap[k][0] - pl.snap[p + 1][0] > 3600 + 0.05 * pl.snap[k][0] && (this.fresh_ && pl.from ? this.atlast(st, i, amt) : this.now(st, i, amt)) < Math.max(3600, FAR * this.there(pl, p, i, amt)) ? p === k - 1 : p >= k - 2 || !this.exact && have < amt * 3 && amt < 3 * g[p].u[2]) { const more = Math.max(this.exact ? amt * 1.05 + 1 : amt, this.exact ? 0 : Math.min((g[p].u[2] > 1e4 ? 0.1 : 0.02) * g[p].u[2], amt + (pl.from ? this.spill : 600) * 3 ** Math.min(6, this.same_) / Math.max(1e-9, this.unit(i)))), y = Math.max(g[p].u[2], (own ? this.seen(pl.snap[p][1], g[k]) : pl.snap[p][1]).items[i]) + more, d = y - g[p].u[2]; if (this.poor(pl, p, st, i, more)) break; { const was = g[p]; g[p] = { ...g[p], u: ['have', i, y] }; if (this.lifts_ && g[k] && p < k - 1) { let L = this.lifts_.get(g[k]); if (!L) this.lifts_.set(g[k], L = new Map()); const o = L.get(i); if (!o) L.set(i, { raw: z.raw ?? amt, was, now: g[p] }); else if (!o.leak) { o.raw = z.raw ?? amt; o.now = g[p]; o.was = was } } } if (own) for (const q of over) g[q] = { ...g[q], u: ['have', i, g[q].u[2] + d] }; return p } break }      // (over: blocks for the stock that come after it say how much there is in all, they would make that much less)
        { const first = this.behind(i); if (first >= 0 && !(st.items[first] >= 1 - 1e-9)) return this.mend(pl, { ...z, kind: 'item', what: first, amt: 1 }) }      // the crown before its stones
        if (this.glove.has(i)) return ins([{ k: 'glove', i }]); if (this.packs.has(i) && this.shop.has(i)) { const y = { k: 'item', i, n: Math.ceil(have + amt - 1e-6) }; this.asked_.add(y); return ins([y]) } let l = this.src(st, 'item', i); if (l.length > 1 && g.slice(k, k + 6).some(y => y.k === 'do' && y.u[0] === 'have' && y.u[1] === i)) { const e = l.filter(y => y[0].kind !== 'combat'); if (e.length) l = e } if (l.length > 1 && this.close && pl.from) l = this.justly(pl, st, this.unfought(pl.from, st, i, l), amt, (a, r) => this.item(r, i), ['have', i, 1], own); if (l.length > 1) l = this.schooled(pl, k, st, l, amt); if (!own && this.isdust(i)) { const b = this.sky(st), e = b ? l.filter(z => z[0].key === b.key) : NONE_; if (e.length) l = e } const a = l.length ? this.choose(st, l, amt, null, false, ['item', i]) : null      // (what stands here already is on the way to the same thing: a fight that needs its own loot, arrows for example, would go round in a circle)
        const bn = this.bundles(i); if (bn.length) { const c = bn.map(([p, x]) => [this.asprice(st, p, Math.ceil(amt / x), pl), p, Math.ceil(amt / x)]); if (a) c.push([a[1] * this.finds(a[0], i, amt) + this.ulock(st, a[2]), -1]); if (this.shop.has(i)) c.push([this.asprice(st, i, amt), -1]); const b = this.pick(c); if (b[1] >= 0) { const y = { k: 'item', i: b[1], n: Math.round(st.items[b[1]]) + b[2] }; this.asked_.add(y); return ins([y]) } }
        if (this.shop.has(i) && !(a && this.shop.get(i)[4].some(([j, q]) => st.items[j] < q * amt && this.brew(st, j) >= 0))) { const c = [[this.asprice(st, i, amt), 0]]; if (a) c.push([a[1] * this.finds(a[0], i, amt) + this.ulock(st, a[2]), 1]); if (this.pick(c)[1] === 0) return ins([{ k: 'item', i, n: Math.ceil(have + amt - 1e-6) }]) }
         const u = ['have', i, Math.max(have + amt, Math.ceil(have + amt - 1e-6))]; if (!a) { const ev = T.event && (i === T.event.done || T.event.loot.some(z => z[0] === i)) ? T.acts.find(b => b.event) : null, q0 = ev && ev.reqs.find(q => !this.has(st, q)); if (q0) return q0[0] === 0 ? ins(this.trainer(st, q0[1], q0[2] + 1e-3)) : q0[0] === 4 ? ins([{ k: 'buy', g: q0[1] }]) : this.mend(pl, { ...z, kind: 'item', what: q0[1], amt: q0[2] - st.items[q0[1]] })      // an event: first what it asks for, one after the other
           const tz = T.slay.find(z => z.done === i); if (tz && st.xp[this.SLAY] < this.X(tz.level)) return ins(this.trainer(st, this.SLAY, this.X(tz.level) + 1e-3)); const w = this.hard(st, i); if (w) return ins([...w[0], this.do(w[1], u)]); const m = this.makers(i), x = g[k]; if (x && x.k === 'do' && x.u[0] === 'have') { const c = this.src(st, 'item', x.u[1]).filter(z => z[0] !== x.a && (z[0].key || '') !== x.a), y = c.length ? this.choose(st, c, x.u[2]) : null; if (y && this.do(y, x.u).a !== x.a) { g.splice(k, 1, this.do(y, x.u)); return k } } if (!m.length) return null; const b = m[Math.floor(this.rng.next() * m.length)], q = b.reqs.find(q => q[0] === 1 && !this.has(st, q)); return ins([...(q ? this.masts(st, q[1], q[2] + 1e-3) || [] : []), this.do(b, u)]) }
         return ins([this.do(a, u)])
      }
    } return null
  }
  /* the constellation for stardust, which falls at the same rate in all of them: the one with the most experience, with the skill at its highest level the one with the most mastery below 99. null: none is open */
  sky(st) {
    const T = this.T, A = this.astro_ ??= T.skills.indexOf('melvorD:Astrology'); if (A < 0) return null; const L = this.stars_ ||= T.acts.filter(a => a.skill === A && a.m >= 0 && T.tiers[a.key] && a.combos), top = this.X(99) - 1e-6, full = st.xp[A] >= top; let b = null, w = 0
    for (const a of L) { const v = full ? st.mxp[a.m] < top ? 1 + st.mxp[a.m] : 0 : a.xp; if (v > w && a.reqs.every(q => this.has(st, q))) { b = a; w = v } } return b
  }
  isdust(i) { return (this.dust_ ||= new Set(['melvorF:Stardust', 'melvorF:Golden_Stardust'].map(n => this.T.items.indexOf(n)))).has(i) }
  /* block p gathers stardust: does more of it belong there? Where its constellation is the best one, or its mastery is trained further on anyway */
  shines(pl, p) { const g = pl.genes, s = pl.snap[p + 1][1], b = this.sky(s), a = this.act(g[p].a); return !b || b.key === g[p].a || a.m >= 0 && g.some((y, n) => n > p && y.k === 'do' && y.u[0] === 'mxp' && y.u[1] === a.m && y.u[2] > s.mxp[a.m] + 1) }
  /* fills the mastery pool of skill s up to x */
  brimful(st, s, x) {
    const u = ['fill', s, x]; if (s === this.AGI) return [{ k: 'do', a: 'AGI', c: 0, u }]; const l = (this.fill_ && this.fill_[s] || []).map(z => [z[0] * (x - st.pool[s]) + this.ulock(st, z[2]), z[1]]).filter(z => z[0] < 1e15); return l.length ? [this.do(this.pick(l)[1], u)] : null
  }
  /* the masteries of skill s that are still open: train a quick one itself, or let the quickest action of all fill the pool for the slow ones */
  master(st, s, pl = null) {      // pl: the changed plan that lacks them
    const l = this.masteries(s), o = l.filter(z => st.mxp[z.m] < z.x - 1e-6), lv = Math.max(...o.map(z => z.need)); if (st.xp[s] < lv) return this.trainer(st, s, lv + 1e-3); if (s === this.AGI) return this.masts(st, this.pick(o.map(z => [z.w, z.m]))[1], o[0].x)
    const f = l.length < this.mOf[s].length && this.fill_ && this.fill_[s] && this.fill_[s].find(z => z[2].every(q => this.has(st, q))); if (f) {      // only some masteries of the skill are asked for: any other action may fill the pool for them
      const top = (Math.max(1, this.brim[s]) - 0.95) * this.cap[s], low = Math.max(0, -this.above(st, s)) / o.length, own = o.map(z => [this.fallow(st, s, z.m) ? BIG : this.owntime(st, z.m, z.x), this.X(this.level(z.x)) - this.X(this.level(z.x) - 1) > top ? BIG : f[0] * (low + z.x - st.mxp[z.m]), z]), c = own.filter(z => this.pick([[Math.min(z[0], 1e15), 1], [Math.min(z[1], 1e16), 0]])[1])
      if (c.length) { const z = this.pick(c)[2]; return [this.mast(z.m, z.x, pl, st)] } return [this.do(f[1], ['pool', s, 0])]
    }
    if (pl && this.told_(pl)) { const c = []; for (const z of o.slice().sort((a, b) => a.w - b.w).slice(0, 8)) if (!this.fallow(st, s, z.m)) for (const [t, a] of this.inways(pl, st, z.m, z.x)) c.push([t / Math.max(1, z.x - st.mxp[z.m]), a, z]); if (c.length) {
        const y = this.pick(c), z = y[2], left = z.x - st.mxp[z.m], L = this.level(z.x), f = left > 0 && this.fill_ && this.fill_[s] && this.fill_[s].find(q => q[1].m !== z.m && q[2].every(r => this.has(st, r))); if (f && y[0] * left > 600 && y[0] * left > 1.5 * f[0] * (left + Math.max(0, -this.above(st, s))) && this.X(L) - this.X(L - 1) <= (Math.max(1, this.brim[s]) - 0.95) * this.cap[s]) return [{ k: 'ord', m: z.m }, this.do(f[1], ['mxp', z.m, z.x])]      // the pool pays for what is dear to train, the quickest action fills it
        return [this.do(y[1], ['mxp', z.m, z.x])]
      } }
    const best = Math.min(...l.map(z => z.w)), c = o.filter(z => z.w <= best * 3); if (c.length) { const m = this.pick(c.map(z => [z.w, z.m]))[1]; return [this.mast(m, l.find(z => z.m === m).x)] }
    if (!this.payee(st, s, (Math.max(1, this.brim[s]) - 0.95) * this.cap[s])) { const m = this.pick(o.map(z => [z.w, z.m]))[1]; return [this.mast(m, o.find(z => z.m === m).x)] }      // the dear ones: first what the pool can pay, then the levels that cost more than it ever has to spare
    const m = this.pick(l.map(z => [z.w, z.m]))[1]; return [{ ...this.mast(m, 0), u: ['pool', s, 0] }]
  }
  /* a dish made of crops (core.crop): it cannot be trained itself as long as the pool can pay its next level */
  fallow(st, s, m) { const l = this.mway[m]; return !!l && l.length > 0 && l.every(w => (w[1].inp || NONE_).some(q => this.crop[q[0]])) && !this.steep(st, s, m, Math.max(1, this.brim[s])) }
  /* mastery of one action; for an obstacle: build it, and in the other slots obstacles that still need mastery */
  masts(st, m, x, pl = null) {
    const T = this.T; if (T.mskill[m] !== this.AGI) { const w = this.inways(pl, st, m, x); if (w.length) { const f = this.filler(st, m, x, pl), c = w.map(([t, a]) => [t, a]); if (f) c.push(f); return [this.do(this.pick(c)[1], ['mxp', m, x])] } const f = this.filler(st, m, x); if (f) { const t = this.owntime(st, m, x); if (this.pick([[Math.min(t, 1e16), 0], [f[0], 1]])[1]) return [this.do(f[1], ['mxp', m, x])] } return [this.mast(m, x)] }
    const of = this.obstOf ||= new Map(T.boosts.map((b, g) => [T.obs[g] === undefined ? -1 : T.acts[T.obs[g]].m, g]).filter(z => z[0] >= 0)), g = of.get(m); if (g === undefined) return null; if (!(st.bt[g] & 128) && T.boosts[g].reqs.some(q => !this.has(st, q) && this.ulock(st, [q]) >= 1e15)) return [{ k: 'do', a: 'AGI', c: 0, u: ['pool', this.AGI, 0] }]      // it asks for a level that is not planned (Farming): the pool has to pay
    const out = [], open = o => { const a = T.acts[T.obs[o]]; return a && a.m >= 0 && st.mxp[a.m] < x }
    for (let n = 0; T.obst[n]; n++) {
      const l = T.obst[n], own = l.find(o => st.bt[o] & 128); if (l.includes(g)) { if (own !== g) out.push({ k: 'buy', g }); if (own === undefined) break; continue } if (own !== undefined && open(own)) continue
      const c = l.filter(o => T.boosts[o].ok && !this.noBuy[o] && open(o) && T.boosts[o].reqs.every(q => this.has(st, q))).map(o => [1 + this.price(o, st), o]); if (c.length && own !== undefined) out.push({ k: 'buy', g: this.pick(c)[1] })
    }
    out.push({ k: 'do', a: 'AGI', c: 0, u: ['mxp', m, x] }); return out
  }
  /* ways to train mastery m itself up to x with what their materials really take at this place of a changed plan: [[seconds, action], ..]; none: it is no such plan */
  inways(pl, st, m, x) {
    const l = pl && this.told_(pl) && this.T.mskill[m] !== this.AGI ? (this.mway[m] || []).filter(z => z[0] < 1e15) : NONE_; if (!l.length) return l; const c = this.mcost[m], q = Math.max(1, c < 1e15 ? this.owntime(st, m, x) / c : x - st.mxp[m])
    return this.justly(pl, st, l.map(z => [z[1], z[0], z[1].reqs || NONE_, 0]), q, (a, r) => { if (a.m === m || !r.per) return r.mxp; const z = r.per.find(z => z[0] === m); return z ? z[1] : 0 }, ['mxp', m, x]).map(z => [z[1] * q + this.ulock(st, z[2]), z[0]]).filter(z => z[0] < 1e15)
  }
  mast(m, x, pl = null, st = null) { const own = pl ? this.inways(pl, st, m, x) : NONE_; if (own.length) return this.do(this.pick(own)[1], ['mxp', m, x]); const T = this.T, w = (this.mway[m] || []).filter(z => z[0] < 1e15); if (!w.length) { const k = this.keys.find(k => T.acts[T.tiers[k][0]].m === m); return this.do(T.acts[T.tiers[k][0]], ['mxp', m, x]) } return this.do(this.pick(w)[1], ['mxp', m, x]) }     // some have several recipes
  begin(tries = 12, secs = 30, fixes = 400) { let best = null, lim = Infinity; const t0 = Date.now(); for (let n = 0; n < tries; n++) { if (best && Date.now() - t0 > secs * 1000) break; const p = this.plan(); if (this.repair(p, lim, 0, fixes) && (!best || this.score(p) < this.score(best))) { best = p; lim = p.T * 1.5 } else this.why = p.why } return best }
  /* true for an obstacle that is replaced before it has stood for a second */
  passing(p, k) { const n = this.obstSlot[p.genes[k].g]; if (!(n >= 0)) return false; for (let i = k + 1; i < p.genes.length && p.snap[i + 1] && p.snap[i + 1][0] - p.snap[k][0] < 1; i++) { const x = p.genes[i]; if (x.k === 'buy' && this.obstSlot[x.g] === n) return true } return false }
  alike(a, b) { if (a.gp !== b.gp || a.bank !== b.bank || a.ord !== b.ord || a.mo !== b.mo) return false; for (const k of ['xp', 'mxp', 'pool', 'items', 'marks']) { const x = a[k], y = b[k]; for (let n = 0; n < x.length; n++) if (x[n] !== y[n]) return false } for (let n = 0; n < this.nB; n++) if (a.own[n] !== b.own[n] || a.bt[n] !== b.bt[n]) return false; for (let i = 0; i < this.nI; i++) if (a.free[i] !== b.free[i] || this.heldof(a, i) !== this.heldof(b, i)) return false; return true }
  /* The plan p (played) without the blocks that do nothing at all any more, because what they were for is there already: more than a third of a long plan. They cost time in every replay, and the first change wakes them up, often in a bad way (a fight of 16 hours for some diamonds).
     The rest plays exactly as before; p itself comes back where that is not so. Only the blocks that make sure of something (secure) are there afterwards, whether they were before or not */
  strip(p) {
    const g = p.genes.filter((x, k) => { if (x.k === 'ord') return true; if (x.k === 'cut') return k > 0 && p.genes[k - 1].k !== 'cut'; const a = p.snap[k], b = p.snap[k + 1]; return b[0] !== a[0] || p.logs[k].length > 0 || !a[1].ab || !b[1].ab || !this.alike(a[1], b[1]) }), play = (g, p) => { const q = this.plan(g); try { this.simulate(q) } catch (e) { if (e instanceof Short) return p; throw e } return Math.abs(q.T - p.T) < 1e-3 ? q : p }
    if (g.length < p.genes.length) p = play(g, p); const s = this.secure(p); return s.length > p.genes.length ? play(s, p) : p
  }
  /* Blocks that run for a time (weave.js, guide.js) get what they are for as their target again: what they have reached at their end. The plan plays the same, but later changes know what a block is good for. p (played) comes back where a block would play otherwise */
  settle(p) {
    const val = (s, u) => u[0] === 'xp' ? s.xp[u[1]] : u[0] === 'have' ? s.items[u[1]] : u[0] === 'mxp' ? s.mxp[u[1]] : u[0] === 'pool' || u[0] === 'fill' ? s.pool[u[1]] : u[0] === 'marks' ? s.marks[u[1]] : u[0] === 'gp' ? this.funds(s) : NaN; let n = 0
    const g = p.genes.map((x, k) => {
      if (x.k !== 'do' || x.u[0] !== 'sec' || !(x.u.length === 5 || x.u.length === 3 && x.u[1] === 1)) return x; const [t0, a] = p.snap[k], [t1, b] = p.snap[k + 1], w = x.u.length === 5 ? x.u.slice(3) : ['gp', 0], v = val(b, w); if (!(t1 - t0 > 1) || !(v > val(a, w))) return x
      const y = { ...x, u: [...w, v] }; if (x.u[1] === 1 && w[0] !== 'gp') y.h = 1; const st = this.copy(a); st.cm = a.cm; try { const t = this.play(st, t0, y, k, Infinity, null); if (Math.abs(t - t1) > 1e-4 || Math.abs(st.gp - b.gp) > 0.01) return x; for (let i = 0; i < this.nI; i++) if (Math.abs(st.items[i] - b.items[i]) > 0.001) return x } catch (e) { if (e instanceof Short) return x; throw e } n++; return y })
    if (!n) return p; const q = this.plan(g); try { this.simulate(q) } catch (e) { if (e instanceof Short) return p; throw e } return Math.abs(q.T - p.T) < 1 ? q : p
  }
  /* two blocks that do the same, the second right after the first, as one block; null where that would be something else: a block for money sells what it makes, and what the second one asks for may only be there because of the first */
  join(y, x) {
    if (x.k !== 'do' || y.k !== 'do' || x.apart || y.a !== x.a || (y.c || 0) !== (x.c || 0) || !['e', 'h', 'f', 'd', 'sd'].every(i => String(x[i] || '') === String(y[i] || '')) || this.earns(x.u) !== this.earns(y.u)) return null
    const [k, i, n] = x.u, [q, j, m] = y.u; if (k === 'sec') return q === 'sec' ? { ...x, u: [k, i, m + n, ...x.u.slice(3)] } : null; return q !== 'sec' && (k === q && i === j || k === 'xp' || k === 'mxp') ? x : null
  }
  clean(p) {
    const o = [], M = this.lucky(p); let firm = false; p.genes.forEach((x, k) => {
      if (x.k === 'buy' && this.passing(p, k)) return; if (x.k === 'cut') { if (o.length && o[o.length - 1].k !== 'cut') o.push(x); return } if (!p.n[k] && !p.logs[k].length) return
      const y = o[o.length - 1], z = y && !firm && this.join(y, x), l = M.get(k); firm = !!l; if (z) o[o.length - 1] = z; else o.push(x); if (l) for (const u of l) if (!this.asked(x, u)) o.push(this.waiting(x, u)) }); return o
  }
  /* What a plan relies on without asking for it. Gear of which one piece is enough and that comes by the way (from a fight that ends by time, as a side product) and only just, in mean values, and levels that gear asks for and that are only just reached on the side.
     A plan that comes out a percent lower somewhere is left without it, without any notice, and everything it was to be worn for takes longer (a War Axe that was missing by two hundredths of a piece: 28 hours, Defence 60 missed by three percent: 15 hours). In the game a fight
     that ends by time brings such a piece in two of three cases. So the block that brings it is followed by one that goes on until it is there (waiting): it takes no time as long as it is there. Only for what is worn for an hour or more later on, and where getting it takes little
     time compared with that. p: a plan that was played. Returns block k -> the targets to wait for after it (also where the block itself has this target: it must not be joined with the next one) */
  lucky(p, spare = 3, ratio = 0.05) {
    const T = this.T, N = p.genes.length, M = new Map(), s0 = p.snap[0][1], W = new Map(), L = new Map(), C = T.crown, add = (k, u) => { if (!M.has(k)) M.set(k, []); M.get(k).push(u) }; if (p.snap.length <= N) return M
    if (!T.reg.asks) { const A = T.reg.asks = new Map(), put = (i, s, x) => { if (!A.has(i)) A.set(i, []); if (!A.get(i).some(z => z[0] === s && z[1] === x)) A.get(i).push([s, x]) }; for (const e of T.eq) for (const [s, q] of e.reqs) put(e.i, s, this.xpt[q - 1]); for (const a of T.acts) for (const g of a.gear || []) for (const q of g[3]) if (q[0] === 0) put(g[0], q[1], q[2]) }      // the levels that a piece asks for
    p.uses.forEach((l, k) => { const d = p.snap[k + 1][0] - p.snap[k][0]; if (d > 0) for (const i of l) if (this.place[i] >= 0 && !this.stack[i]) { if (!(s0.items[i] >= 1 - 1e-9)) { const w = W.get(i); if (w) { w[0] += d; w[2] = k } else W.set(i, [d, k, k]) } for (const [s, x] of T.reg.asks.get(i) || []) if (s0.xp[s] < x) { const n = s + '|' + x, w = L.get(n); if (w) { if (w[4] !== k) { w[0] += d; w[4] = k } } else L.set(n, [d, k, s, x, k]) } } })
    for (const [i, [d, f, last]] of W) {
      if (d < 3600) continue; let k = 0; while (k < last && !(p.snap[k + 1][1].items[i] >= 1 - 1e-9)) k++; const x = p.genes[k], a = p.snap[k], b = p.snap[k + 1]; if (k >= last || x.k !== 'do' || x.a === 'AGI') continue
      let low = Infinity, top = 0; for (let j = k + 1; j <= last; j++) { const n = p.snap[j][1].items[i]; low = Math.min(low, n); if (j <= f || j === k + 1) top = Math.max(top, n) } if (low < 1 - 1e-9 || top > spare) continue      // (top: how many there are before it is worn for the first time)
      for (const n of C && i === C[0] ? [C[1], C[2]].filter(n => !(a[1].items[n] >= 1 - 1e-9)) : [i]) if ((b[0] - a[0]) / Math.max(1e-9, b[1].items[n] - a[1].items[n] + (n === i ? 0 : 1)) <= ratio * d) add(k, ['have', n, 1])      // (the crown comes by itself with its last stone, which goes into it)
    }
    for (const [d, f, s, x] of L.values()) {
      if (d < 3600 || p.snap[f][1].xp[s] > 1.1 * x) continue; let k = 0; while (k < f && !(p.snap[k + 1][1].xp[s] >= x - 1e-6)) k++; const g = p.genes[k], a = p.snap[k], b = p.snap[k + 1]; if (g.k !== 'do' || g.a === 'AGI' || b[1].xp[s] < x - 1e-6 || k === f && b[1].xp[s] > 1.1 * x) continue
      if (0.05 * x * (b[0] - a[0]) / Math.max(1e-9, b[1].xp[s] - a[1].xp[s]) <= 0.2 * ratio * d) add(k, ['xp', s, x])
    } return M
  }
  /* does block x itself go on until this is there? */
  asked(x, [t, i, n]) { return x.u[0] === t && x.u[1] === i && x.u[2] >= n - 1e-6 }
  /* block x, going on until this is there */
  waiting(x, u) { const { h, ...y } = x; return { ...y, u, pin: 1 } }
  /* the blocks of the plan p (played) with those that wait for what it relies on */
  /* a plan is over as soon as its goal is reached, so its last step may ask for far more: Agility 90 in a plan for Agility 80. In front of other steps it would really go on that long. The steps of the plan (played) with an end for the last one that is just reached */
  shut(p) {
    let k = p.genes.length - 1; while (k >= 0 && p.genes[k].k !== 'do') k--; const x = p.genes[k]; if (!x || x.u.length < 3 || typeof x.u[2] !== 'number') return p.genes; const [kind, w, n] = x.u, a = p.snap[k], b = p.snap[k + 1], z = kind === 'mxp' && this.goal.mxp.find(z => z[0] === w); let v = n
    if (kind === 'xp') v = this.gXp[w] > a[1].xp[w] + 1e-3 ? this.gXp[w] + 1e-3 : b[1].xp[w]; else if (kind === 'mxp') v = z && z[1] > a[1].mxp[w] + 1e-3 ? z[1] + 1e-3 : b[1].mxp[w]; else if (kind === 'sec') v = b[0] - a[0]; else if (kind === 'have' && !this.apart(x)) v = Math.max(b[1].items[w], this.gItem[w])
    if (!(v > 0 && v < n * (1 - 1e-6))) return p.genes; const l = p.genes.slice(); l[k] = { ...x, u: x.u.map((y, j) => j === 2 ? v : y) }; return l
  }
  secure(p) {
    const M = this.lucky(p), G = p.genes, N = G.length; if (!M.size) return G; const o = []; G.forEach((x, k) => {
      o.push(x); for (const u of M.get(k) || []) { if (this.asked(x, u)) continue; let j = k + 1; while (j < N && G[j].k === 'do' && !this.asked(G[j], u) && p.snap[j + 1][0] === p.snap[k + 1][0]) j++; if (!(j < N && G[j].k === 'do' && this.asked(G[j], u))) o.push(this.waiting(x, u)) }
    }); return o
  }
  /* the plan without everything that hangs on a rare thing: the actions (no fights) that ask for item i, what only they can make and the blocks that use it, and i itself. The gaps are closed in other ways: while limit, fixes, these actions cannot be chosen.
     One by one these blocks never go, because the way to i is paid as long as one of them is left */
  shun(p, i, limit = Infinity, fixes = 200) {
    const T = this.T, L = T.acts.filter(a => a.kind !== 'combat' && a.reqs.some(q => q[0] === 2 && q[1] === i && !(this.start_?.items[i] >= 1))), no = new Set(L), lost = new Set([i]); if (!L.length) return null; this.sources(this.live(p.snap[0][1]), 'gp', 0)
    for (const a of L) for (const [o] of a.perfect >= 0 ? [...a.out, [a.perfect]] : a.out || []) if (this.makers(o).every(b => no.has(b)) && !this.byItem.has(o) && !T.shop.some(z => z[0] === o)) lost.add(o)
    const out = x => x.k === 'do' && x.a !== 'AGI' && (T.tiers[x.a].some(n => no.has(T.acts[n])) || x.u[0] === 'have' && lost.has(x.u[1])) || this.geneUses(x).some(j => j !== i && lost.has(j)), g = p.genes.filter(x => !out(x)).map(x => lost.has(x.f) ? { ...x, f: undefined } : x); if (g.length === p.genes.length) return null
    let f = 0; while (f < g.length && g[f] === p.genes[f]) f++; const q = this.plan(g), stop = [9, 0, 1]; for (const a of L) a.reqs.push(stop); try { return this.repair(q, limit, 0, fixes) ? q : null } finally { for (const a of L) a.reqs.splice(a.reqs.indexOf(stop), 1) }
  }
  /* rare things that cost a good part of the plan only to open an action: is it better without them? */
  shunned(p, secs = 8, share = 0.005) { const T = this.T, end = Date.now() + 1000 * secs, t = new Map(); p.genes.forEach((x, k) => { if (x.k === 'do' && x.u[0] === 'have' && x.u[2] <= 1) t.set(x.u[1], (t.get(x.u[1]) || 0) + p.snap[k + 1][0] - p.snap[k][0]) }); for (const [i, s] of [...t].sort((a, b) => b[1] - a[1])) { if (s < share * p.T) break; for (let n = 0; n < 3 && (!n || Date.now() < end); n++) { let q = this.shun(p, i, 1.3 * p.T); if (q && this.score(q) >= this.score(p) - 1e-3) q = this.leaner(q, secs / 4); if (q && this.score(q) < this.score(p) - 1e-3) { p = q; break } } } return p }      // (what was put in to close the gaps is looked through before the two are compared)
  /* leaves out the longest blocks one by one where the plan gets shorter without them: after a change of the rules, blocks that used to be reached on the side can come to life and cost far more than they are worth */
  leaner(p, secs = 30, n = 25) {
    const end = Date.now() + secs * 1000, no = new Set(), g0 = this.clean(p); if (g0.length < p.genes.length) { const q = this.plan(g0); if (this.repair(q, p.T + 1, 0, 40) && q.T <= p.T + 1) p = q }
    for (let on = true; on && Date.now() < end;) {
      on = false; const last = p.snap[p.genes.length][1].items, idle = (g, k) => g.u[0] === 'have' && last[g.u[1]] >= 0.5 * (p.snap[k + 1][1].items[g.u[1]] - p.snap[k][1].items[g.u[1]]) ? 1 : 0      // gathered for nothing
      const l = p.genes.map((g, k) => [p.snap[k + 1][0] - p.snap[k][0], k, g]).filter(z => z[2].k === 'do' && z[0] > 0.0005 * p.T).map(z => [...z, idle(z[2], z[1])]).filter(z => z[3] || !no.has(z[2])).sort((x, y) => y[3] - x[3] || y[0] - x[0]).slice(0, n)
      for (const [, k, g] of l) { if (Date.now() > end) break; if (no.has(g) && no.has(p)) continue; const q = this.clone(p); q.genes.splice(k, 1); if (this.repair(q, p.T - 1, k, 40) && q.T < p.T - 1) { p = q; on = true; break } no.add(g) }
    } return p
  }
}
module.exports = { Planner, Rng, BLOCK_S }
