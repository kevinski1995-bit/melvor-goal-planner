'use strict'
/* Rate model and block simulation: the JavaScript twin of model.rates / bound3.finish_rates / fights.rates / improve.Env.play.
   T = tables (js/tables.json; in the mod built from the game's registries). Everything is expected value ("mean model"). */
const NUM = 10, BIG = 1e18
class Short { constructor(k, kind, what = 0, amt = 0) { this.k = k; this.kind = kind; this.what = what; this.amt = amt } }
const pyround = x => { const f = Math.floor(x), d = x - f; return d < 0.5 ? f : d > 0.5 ? f + 1 : f % 2 ? f + 1 : f }
const AGAINST = { melee: 'flatResistanceAgainstMelee', ranged: 'flatResistanceAgainstRanged', magic: 'flatResistanceAgainstMagic' }, REGEN = { melee: 'flatHPRegenBasedOnMeleeMaxHit', ranged: 'flatHPRegenBasedOnRangedMaxHit', magic: 'flatHPRegenBasedOnMagicMaxHit' }, SUMXP = L => L / ((L + 10) / 10)      // XP per second and tablet
const addm = (m, l) => { for (const [k, x] of l) m[k] = (m[k] || 0) + x }
const r50 = x => Math.max(250, pyround(x / 50) * 50)

/* what js/extend.js leaves out because it is the same in several places: two trees have the bonuses of their first one, obstacles the variants (potion) and the equipment of the course */
const link = T => {
  if (!T.ext || T.linked) return T; for (const a of T.acts) if (a.pair) { const [x, y] = a.pair.map(n => T.acts[n]); for (const k of ['boost', 'mast', 'pool', 'side', 'fams', 'gear', 'combos', 'sets']) if (x[k]) a[k] = x[k]; a.two = [x, y] }
  const c = [{ name: '', reqs: [], tabs: [], mods: [], use: [], cons: [] }, ...T.agipot]; for (const n of Object.values(T.obs)) if (n !== null && T.acts[n]) T.acts[n].combos = c; Object.defineProperty(T, 'laps', { value: c, enumerable: false }); Object.defineProperty(T, 'linked', { value: true, enumerable: false }); return T
}
const TANK = [3, 15, 60, 1000]      // what a percent of damage reduction counts for in the choice of armour
const active = (x, turns) => Math.min(1, x.p * turns)      // share of a monster's turns with an effect of its attack x
class Core {
  constructor(T, goal) {
    this.T = link(T); const nI = T.items.length, nS = T.skills.length
    this.nI = nI; this.nS = nS; this.nM = T.mids.length; this.nF = T.marks.length; this.nB = T.boosts.length
    this.sell = Float64Array.from(T.sell); this.xpt = Float64Array.from(T.xpt)
    this.sellable = []; for (let i = 0; i < nI; i++) if (T.sell[i] > 0) this.sellable.push(i)
    this.enough = this.demand(); this.sellable.sort((a, b) => (this.enough[a] === Infinity) - (this.enough[b] === Infinity) || T.sell[a] - T.sell[b]); this.sellL = Int32Array.from(this.sellable)
    this.open = new Map(T.open); for (const [i] of goal?.items || []) this.open.delete(i);      // chests are opened at once, but not those that are the goal
    this.mat = new Float64Array(nI); for (const [i, p] of T.mat) this.mat[i] = p
    this.gearItem = new Uint8Array(nI); for (const i of T.gearitems) this.gearItem[i] = 1
    this.pas = new Uint8Array(nI); for (const i of T.pas) this.pas[i] = 1; this.eqItem = new Uint8Array(nI); for (const e of T.eq) this.eqItem[e.i] = 1
    this.foodHeal = new Float64Array(nI); for (const [i, h] of T.food) this.foodHeal[i] = h
    this.glove = new Map(T.gloves.map(g => [g[0], g])); this.shop = new Map(T.shop.map(g => [g[0], g]))
    this.ms = T.milestones.map(l => this.nextTable(l)); this.mm = T.mm.map(l => this.nextTable(l)); this.mtier = T.mm.map(l => { const t = new Uint8Array(100); for (let L = 1; L < 100; L++) t[L] = l.filter(x => x <= L).length; return t })
    this.unl = T.skills.map((_, s) => { const t = new Float64Array(100); for (let L = 1; L < 100; L++) t[L] = T.ulev[s].filter(x => x <= L).length; return t })
    this.cap = T.nm.map(n => n * 500000)
    this.mOf = T.skills.map((_, s) => T.mskill.map((x, m) => x === s ? m : -1).filter(m => m >= 0))
    this.runes = new Set(T.spells.flatMap(s => s.runes.map(r => r[0]))); this.ammo = new Set(T.eq.filter(e => e.slot === 'Quiver' || e.thrown).map(e => e.i))
    this.cs = T.cs; this.HP = T.skills.indexOf('melvorD:Hitpoints'); this.MAG = T.skills.indexOf('melvorD:Magic'); this.AGI = T.skills.indexOf('melvorD:Agility'); this.SLAY = T.skills.indexOf('melvorD:Slayer')
    this.THIEV = T.skills.indexOf('melvorD:Thieving'); this.ATT = T.skills.indexOf('melvorD:Attack'); this.STR = T.skills.indexOf('melvorD:Strength'); this.DEF = T.skills.indexOf('melvorD:Defence'); this.RNG = T.skills.indexOf('melvorD:Ranged')
    this.SUM = T.skills.indexOf('melvorD:Summoning'); this.PRAY = T.skills.indexOf('melvorD:Prayer'); this.cboosts = T.boosts.map((b, g) => g).filter(g => T.boosts[g].cm.length); this.om = new Map(); const reg = T.reg || Object.defineProperty(T, 'reg', { value: { vars: [], vn: new Map(), core: this }, enumerable: false }).reg; this.vars = reg.vars; this.vn = reg.vn
    this.bonePt = new Float64Array(nI); for (const [i, h] of T.bonepts) this.bonePt[i] = h
    this.tierMon = T.slay.map((_, n) => T.acts.filter(a => a.kind === 'combat' && this.tierOf(T.mon[a.mon]) === n && a.style === Object.keys(T.styles)[0]).map(a => a.reqs)); this.avm = new Map(); this.variant([], -1); this.boneList = T.bonepts.map(z => z[0])
    this.ctxs = new Map(); this.fc = new Map(); this.sc = new Map(); this.xc = new Map(); this.gene = 0; this.steps = 0
    this.course = { key: 'AGI', id: 'AGI', skill: this.AGI, kind: 'course', m: -1, reqs: [], inp: [], boost: [], gear: T.agigear || [], combos: T.laps || [{ name: '', reqs: [], tabs: [], mods: [], use: [], cons: [] }] }
    this.FM = T.skills.indexOf('melvorD:Firemaking')
    if (goal) this.setGoal(goal)
  }
  setGoal(g) {
    this.goal = g; this.gItem = new Float64Array(this.nI); for (const [i, q] of g.items) this.gItem[i] = q
    this.gXp = new Float64Array(this.nS); for (const [s, x] of g.xp) this.gXp[s] = x
    this.keep = new Float64Array(this.nI); for (const i of this.T.keep) this.keep[i] = 1
    for (const [i, q] of g.items) this.keep[i] = Math.max(q, this.keep[i]); for (const [i] of this.T.gloves) this.keep[i] = BIG
    this.noBuy = new Uint8Array(this.nB); for (const b of g.buy || []) this.noBuy[b] = 1
  }
  nextTable(l) { const t = new Uint8Array(100); for (let L = 0; L < 100; L++) { const n = l.find(m => m > L); t[L] = n || 0 } return t }
  level(x) { const t = this.xpt; let lo = 0, hi = 99; while (lo < hi) { const m = (lo + hi) >> 1; if (t[m] <= x) lo = m + 1; else hi = m } return lo < 1 ? 1 : lo }
  X(L) { return this.xpt[L - 1] }
  root() {
    const s = { xp: new Float64Array(this.nS), mxp: new Float64Array(this.nM), pool: new Float64Array(this.nS), items: new Float64Array(this.nI), marks: new Float64Array(this.nF), own: new Uint8Array(this.nB), free: new Float64Array(this.nI), hold: null, gp: 0, log: [] }
    for (const [k, x] of this.T.root.xp) s.xp[k] = x; return s
  }
  /* the most of each item that any goal can still use: without limit what recipes, fights or other skills use up, one piece of equipment, and what all purchases and upgrades together cost. Only what is above that may be sold, or what a block for money has made */
  demand() {
    const T = this.T, n = new Float64Array(T.items.length), all = i => { if (i >= 0) n[i] = Infinity }
    for (const a of T.acts) { for (const [i] of a.inp || []) all(i); for (const c of a.combos || []) { for (const z of [...c.tabs, ...c.cons]) all(z[0]); if (c.pot) all(c.pot[0]) } }
    for (const l of [T.food, T.bonepts, T.open, T.mat]) for (const z of l) all(z[0]); for (const l of [T.cpots, T.ccons, T.cfam]) for (const z of l) all(z.i); for (const s of T.spells) for (const z of s.runes) all(z[0]); for (const l of [T.auras, T.curses]) for (const z of l) for (const r of z.runes || []) all(r[0])
    for (const e of T.eq) if (e.slot === 'Quiver' || e.thrown || e.slot === 'Consumable') all(e.i); for (const [i, q] of T.useful || []) n[i] += q < 0 ? Infinity : q
    for (const i of [...T.keep, ...T.gearitems, ...T.eq.map(e => e.i)]) n[i] = Math.max(1, n[i])
    for (const b of T.boosts) for (const [i, q] of b.cost) n[i] += q
    const own = n.slice(); for (let k = 0; k < 12; k++) { const m = own.slice(); for (const [i, , q, , cost] of T.shop) if (n[i] > 0) for (const [j, x] of cost) m[j] += x * Math.ceil(n[i] / q); let same = true; for (let i = 0; i < n.length; i++) if (n[i] !== m[i]) { n[i] = m[i]; same = false } if (same) break } return n      // upgrades of upgrades
  }
  /* how much of item i may be sold: free = made by blocks for money */
  spare(st, i) { const h = st.items[i], f = st.free[i], m = h - this.enough[i]; return Math.max(0, Math.min(h - this.keep[i], f > m ? f : m)) }
  /* copy of a state: all numbers in one piece of memory, which is much faster than nine arrays. free is shared until one of the two writes to it (see mine) */
  copy(s) {
    const S = this.nS * 8, M = this.nM * 8, I = this.nI * 8, F = this.nF * 8, e = 2 * S + M + I + F; let b; if (s.ab) b = s.ab.slice(0); else { b = new ArrayBuffer(e + this.nB); let o = 0; for (const x of [s.xp, s.mxp, s.pool, s.items, s.marks]) { new Float64Array(b, o, x.length).set(x); o += x.length * 8 } new Uint8Array(b, e, this.nB).set(s.own) }
    s.sf = 1; return { free: s.free, sf: 1, hold: s.hold && s.hold.slice(), ord: s.ord, xp: new Float64Array(b, 0, this.nS), mxp: new Float64Array(b, S, this.nM), pool: new Float64Array(b, S + M, this.nS), items: new Float64Array(b, 2 * S + M, this.nI), marks: new Float64Array(b, 2 * S + M + I, this.nF), own: new Uint8Array(b, e, this.nB), gp: s.gp, cm: undefined, log: [], ab: b }
  }
  mine(st, i, x) { if (st.free[i] === x) return; if (st.sf) { st.free = st.free.slice(); st.sf = 0 } st.free[i] = x }
  has(st, r) { const [t, i, x] = r; return t === 0 ? st.xp[i] >= x : t === 1 ? st.mxp[i] >= x : t === 2 ? st.items[i] >= x - 1e-9 : t === 3 ? st.marks[i] >= x : t === 4 ? st.own[i] > 0 : false }      // 4: a purchase or constellation that is owned
  funds(st) { let f = st.gp; const l = this.sellL, it = st.items, k = this.keep, p = this.sell, fr = st.free, en = this.enough; for (let n = 0; n < l.length; n++) { const i = l[n], h = it[i]; if (h > k[i]) { const a = fr[i], m = h - en[i], x = a > m ? a : m, y = h - k[i], z = y < x ? y : x; if (z > 0) f += z * p[i] } } return f }
  done(st) {
    const g = this.goal
    for (const [s, x] of g.xp) if (st.xp[s] + 1e-6 < x) return false
    for (const [i, q] of g.items) if (st.items[i] + 1e-6 < q) return false
    for (const [m, x] of g.mxp) if (st.mxp[m] + 1e-6 < x) return false
    return !(g.gp && st.gp + 1e-6 < g.gp && this.funds(st) + 1e-6 < g.gp)
  }
  // ---- rates that only depend on owned boosts, combo, gear, mastery tier, pool step (and the level for thieving)
  sums(a, c, gear, own, mt, ps) {
    const S = Object.create(null), sp = []
    const add = (l, n = 1) => { for (const m of l) if (m.length === 3) sp.push([m[0], m[1] * n, m[2]]); else S[m[0]] = (S[m[0]] || 0) + m[1] * n }
    for (const [g, l] of a.boost) if (own[g]) add(l)
    for (const [L0, sl, mx, l] of a.mast) if (mt >= L0) add(l, sl ? Math.floor((Math.min(mt, mx) - L0) / sl) + 1 : 1)
    for (let n = 0; n < a.pool.length; n++) if (n < ps) add(a.pool[n][1])
    if (c) add(c.mods); for (const g of gear) add(g[2]); if (a.sets && gear.length > 1) for (const [l, m] of a.sets) if (l.every(i => gear.some(g => g[0] === i))) add(m); return [S, sp]
  }
  rates(a, c, gear, own, ml, ps, lvl) {
    const T = this.T, [S_, sp] = this.sums(a, c, gear, own, ml, ps), S = k => S_[k] || 0, WC = 'melvorD:Woodcutting', sk = T.skills[a.skill]
    const pct = S('skillInterval') + (a.id === 'melvorF:FISHERMAN' ? S('summoningSynergy_Octopus_Leprechaun') : 0)
    const I0 = a.ms * (1 + pct / 100) + S('flatSkillInterval'), I = this.raw ? Math.max(250, I0) : r50(I0); let dbl = Math.min(100, Math.max(0, S('skillItemDoublingChance') + S('globalItemDoublingChance')))
    if (S('halveWoodcuttingDoubleChance') && sk === WC) dbl /= 2
    const pres = Math.min(80 + S('skillPreservationCap'), Math.max(0, S('skillPreservationChance'))), xpm = S('skillXP') + S('nonCombatSkillXP') + (a.kind === 'altmagic' ? S('altMagicSkillXP') : 0), mxm = S('masteryXP')
    let succ = 1, cycle = I
    if (a.kind === 'cooking') succ = Math.min(1, (70 + S('successfulCookChance')) / (100 + S('cookingSuccessCap')))
    if (a.kind === 'thieving') { succ = Math.min(1, (100 + lvl + S('thievingStealth')) / (100 + a.perc)); cycle = I + (1 - succ) * 3000 * (1 + S('thievingStunInterval') / 100) }
    if (a.kind === 'mining') { const hp = 5 + S('flatMiningNodeHP'), nd = Math.min(100, S('noMiningNodeDamageChance')) / 100; cycle = I + Math.max(250, a.respawn * (1 + S('miningNodeRespawnInterval') / 100)) / (nd < 1 ? hp / (1 - nd) : 1e9) }
    const aps = 1000 / cycle, items = new Map(), xp2 = [], marks = []; let gpb = a.gp
    const add = (i, q) => { if (q) items.set(i, (items.get(i) || 0) + q) }
    if (a.kind === 'thieving' && a.gpmax) { const mn = Math.max(1, Math.floor(a.gpmax * S('minThievingCurrencyGain') / 100)); gpb = (mn + a.gpmax) / 2 + S('flatThievingCurrencyGain') }
    const bf = c && c.bf ? T.bonfire[c.bf === 1 ? a.bf : lvl] : null, bi = bf ? Math.max(250, r50(bf[2] * (1 + S('firemakingBonfireInterval') / 100))) : 0; let prod = null      // bonfire: of the logs that burn, or the best one of the level
    let xp = aps * a.xp * succ * (1 + xpm / 100) * (bf ? 1 + bf[3] / 100 : 1) * (a.rune ? 1 + S('runecraftingBaseXPForRunes') / 100 : 1), gp = aps * succ * gpb * (1 + S('currencyGain') / 100), fishq = 1, dblf = 1 + dbl / 100, js = null
    if (a.fish) {
      let { fc, jc, sc } = a.fish; sc += S('bonusFishingSpecialChance') / 100; fc -= S('bonusFishingSpecialChance') / 100; const sh = Math.min(fc, S('fishingSpecialChance') / 100); fc -= sh; sc += sh
      if (S('cannotFishJunk')) { fc += jc; jc = 0 } fc = Math.max(0, fc); xp = aps * (a.fish.bxp * (fc + sc) + jc) * (1 + xpm / 100); fishq = fc; js = [jc, sc]; dblf *= 1 + Math.min(100, S('fishingMasteryDoublingChance')) / 100
    }
    const red = S('skillCostReduction')
    for (const [it, q0] of a.out) {
      const q = sk === 'melvorD:Fishing' ? fishq : q0, base = (q + S('flatBasePrimaryProductQuantity') + Math.min(100, S('flatBasePrimaryProductQuantityChance')) / 100) * (1 + S('basePrimaryProductQuantity') / 100)
      let qty = base * dblf * 2 ** S('doubleItemsSkill') + S('flatAdditionalPrimaryProductQuantity') + S('additionalPrimaryProductChance') / 100
      if (a.kind === 'cooking' && a.perfect >= 0) { const pc = Math.min(100, Math.max(0, S('perfectCookChance'))) / 100; add(a.perfect, aps * succ * qty * pc); qty *= 1 - pc }
      if (sk === WC) prod = [it, qty, sp.filter(z => z[0] === 'additionalItemBasedOnPrimaryQuantityChance').map(z => [z[2], z[1] / 100])]
      add(it, aps * succ * qty); for (const [k, v, j] of sp) if (k === 'additionalItemBasedOnPrimaryQuantityChance') add(j, aps * qty * v / 100)
    }
    for (const [k, v, j] of sp) { if (k === 'randomProductChance') add(j, aps * v / 100 * (1 + S('flatBaseRandomProductQuantity'))); else if (k === 'additionalRandomSkillItemChance') add(j, aps * v / 100); else if (k === 'flatAdditionalSkillItem') add(j, aps * v) }
    let gemm = 1; if (a.kind === 'mining') { if (S('bonusCoalMining')) add(T.coal, aps * S('bonusCoalMining')); gemm = (1 + S('miningGemChance')) * (1 + S('offItemChance') / 100) }
    if (a.log !== undefined) gp += aps * this.sell[a.log] * S('firemakingLogCurrencyGain') / 100
    const rpres = a.kind === 'altmagic' ? Math.min(80, S('runePreservationChance') + S('altMagicRunePreservationChance')) : 0
    for (const [it, q, shard, rune, hide] of a.inp) {
      let qq = q; const sc = sk === 'melvorD:Smithing' && it === T.coal
      if (red || sc) { const rr = red + (sc ? -S('smithingCoalCost') : 0); if (rr || S('flatSmithingCoalCost')) qq = Math.max(1, Math.ceil(q * (1 - Math.min(80, rr) / 100)) + (sc ? S('flatSmithingCoalCost') : 0)) }
      if (sk === 'melvorD:Summoning') qq = shard ? Math.max(1, q + S('flatSummoningShardCost') + S(`flatTier${a.tier}SummoningShardCost`)) : Math.max(1, Math.ceil(q * (1 - Math.min(80, S('nonShardSummoningCostReduction')) / 100)))
      if (sk === 'melvorD:Crafting' && hide && S('flatCraftingDragonhideCost')) qq = Math.max(1, qq + S('flatCraftingDragonhideCost'))
      add(it, -aps * qq * (1 - (a.kind === 'altmagic' && rune ? rpres : pres) / 100))
    }
    const w = S('woodcuttingXPAddedAsFiremakingXP'); if (w && sk === WC) xp2.push([T.skills.indexOf('melvorD:Firemaking'), xp * w / 100])
    const tp = Math.min(80, Math.max(0, S('summoningChargePreservationChance'))) / 100, eq = new Set()
    if (c) for (const [it, n0, L, f, n1 = 0, n2 = 0] of c.tabs) { const n = n0 + n1 * succ + n2 * (1 - succ); eq.add(f); if (n) { add(it, -aps * n * (1 - tp)); xp2.push([T.skills.indexOf('melvorD:Summoning'), aps * n * (I / 1000) * L / ((L + 10) / 10) * (1 + S('nonCombatSkillXP') / 100)]) } }      // n tablets per action: every time, when it works, when it fails
    for (const [f, d] of a.fams) marks.push([f, aps * Math.min(1, (eq.has(f) ? (a.m >= 0 ? 2.5 : 2) : 1) * I / d / 100)])
    // side products (finish_rates)
    for (const [i, q] of a.side) add(i, aps * succ * q * (i === T.nest && S('woodcuttingJewelryChance') ? 1 - Math.min(100, S('woodcuttingJewelryChance')) / 100 : 1))
    if (a.kind === 'thieving') {
      let im = 1, gm = 1; if (S('summoningSynergy_Leprechaun_Devil') > 0) { im = 1.9; gm = 1.35 }
      if (S('summoningSynergy_Ent_Leprechaun') > 0 && a.id === 'melvorF:LUMBERJACK') { add(T.nest, aps * succ * S('summoningSynergy_Ent_Leprechaun')); gm = 0 } gp *= gm
      const bonus = S('summoningSynergy_Octopus_Leprechaun') > 0 && a.id === 'melvorF:FISHERMAN' ? 2 : 0; let tot = 0; for (const [, q] of a.loot) tot += q; const pd = tot ? 0.75 : 0
      if (S('thievingAutoSellPrice') > 0) for (const [i, q] of a.loot) gp += aps * succ * q * this.sell[i] * S('thievingAutoSellPrice')
      else for (const [i, q] of a.loot) add(i, aps * succ * im * (q + (bonus + S('flatAdditionalThievingCommonDropQuantity')) * q / (tot || 1) * 0.75))
      if (a.id === 'melvorF:MINER' && S('thievingMinerRandomBarChance') > 0) for (const b of T.bars) add(b, aps * succ * pd * S('thievingMinerRandomBarChance') / 100 / T.bars.length)
      if (a.id === 'melvorF:BOB_THE_FARMER' && S('thievingFarmerHerbSackChance') > 0) add(T.sack, aps * succ * pd * S('thievingFarmerHerbSackChance') / 100)
      for (const [i, q] of a.auniq) add(i, aps * succ * (q + S('thievingAreaUniqueChance') / 100) * (1 + S('thievingAreaUniqueChancePercent') / 100))
    }
    if (a.kind === 'cooking' && S('flatCoalGainedOnCookingFailure') > 0) add(T.coal, aps * (1 - succ) * S('flatCoalGainedOnCookingFailure'))
    if (S('additionalRandomGemChance') > 0) for (const [i, q] of T.gems) add(i, aps * Math.min(100, S('additionalRandomGemChance')) / 100 * q)
    if (a.kind === 'mining' && S('miningBarChance') > 0) for (const b of a.bar) add(b, aps * Math.min(100, S('miningBarChance')) / 100)
    if (js) {
      const [jc, sc] = js, sm = 1 + Math.min(100, S('fishingAdditionalSpecialItemChance')) / 100, y = Math.min(100, S('summoningSynergy_4_5')) / 100
      for (const [i, q] of a.fish.junk) add(i, aps * jc * q)
      for (const [i, q, gem] of a.fish.special) { add(i, aps * sc * q * sm); if (gem && y > 0) for (const [gi, gq] of T.gems) add(gi, aps * sc * q * y * gq) }
      if (S('fishingCookedChance') > 0) for (const o of a.fish.cooked) add(o, aps * (1 - jc - sc) * Math.min(100, S('fishingCookedChance')) / 100)
    }
    if (a.gems) for (const [i, q] of a.gems) add(i, aps * q * gemm * (1 + Math.min(100, S('summoningSynergy_4_5')) / 100))
    if (c && c.pot) { const ch = Math.max(1, Math.floor((c.pot[1] + S('flatPotionCharges')) * (1 + S('potionCharges') / 100))) / (1 - Math.min(80, S('potionChargePreservationChance')) / 100); add(c.pot[0], -(c.bf ? 1000 / bi : aps) / ch) }
    if (bf && c.bf < 3) add(bf[0], -bf[4] * 1000 / bi); if (a.rune && S('elementalRuneChance') > 0) for (const i of T.elem) add(i, aps * Math.min(100, S('elementalRuneChance')) / 100 * Math.max(1, S('elementalRuneQuantity')) / T.elem.length)
    if (a.nu) add(a.nu[0], aps * a.nu[1] * 1.99 / a.perc / 100)
    if (c) { for (const i of c.use) add(i, -aps); for (const [i, ok] of c.cons) add(i, -aps * (ok ? succ : 1)) }
    this.unpack(items); const mi = (a.mint || I) / 1000
    return this.pack({ aps, xp, gp, xp2, marks, mk: a.m >= 0 ? aps * mi / 2 * (1 + mxm / 100) : 0, pcap: 1 + S('masteryPoolCap') / 100, tok: 1 + S('flatMasteryTokens'), prod }, items)
  }
  unpack(items) { for (const [i, q] of [...items]) if (q > 0 && this.open.has(i)) { items.delete(i); for (const [o, x] of this.open.get(i)) items.set(o, (items.get(o) || 0) + q * x) } }
  pack(r, items) {
    r.n = 0; r.it = new Int32Array(items.size); r.iq = new Float64Array(items.size); r.fr = 0; for (const [i, q] of items) if (q) { r.it[r.n] = i; r.iq[r.n++] = q }
    r.neg = []; for (let n = 0; n < r.n; n++) if (r.iq[n] < 0) r.neg.push(n); return r
  }
  item(r, i) { for (let n = 0; n < r.n; n++) if (r.it[n] === i) return r.iq[n]; return 0 }
  xpr(a, r, s) { let x = a.skill === s ? r.xp : 0; for (const z of r.xp2) if (z[0] === s) x += z[1]; return x }
  mark(r, f) { for (const z of r.marks) if (z[0] === f) return z[1]; return 0 }
  value(r) { let f = r.gp; for (let n = 0; n < r.n; n++) if (r.iq[n] > 0) f += r.iq[n] * this.sell[r.it[n]]; return f }
  tier(st, key) { const l = this.T.tiers[key]; if (l.length > 1) for (let n = l.length - 1; n > 0; n--) { const a = this.T.acts[l[n]]; if (a.reqs.every(q => q[0] !== 1 || this.has(st, q))) return a } return this.T.acts[l[0]] }
  poolStep(st, s) { const l = this.T.pct[s]; if (!this.cap[s]) return 0; const f = 100 * st.pool[s] / this.cap[s]; let n = 0; for (const p of l) if (f >= p) n++; return n }
  /* context of a block: action, variant and worn gear are fixed, owned boosts too -> table of rate records */
  ctx(st, a, ci, gear) {
    let k = `${a.key}|${a.idx}|${ci}|`; for (const g of gear) k += g[0] + ','; k += '|'; for (const b of a.boost) if (st.own[b[0]]) k += b[0] + ','
    let z = this.ctxs.get(k); if (!z) { if (this.ctxs.size > 60000) this.ctxs.clear(); z = { a, ci, c: a.combos ? a.combos[ci] : null, gear, own: st.own, tab: new Map() }; this.ctxs.set(k, z) } return z
  }
  at(z, st) {
    if (z.a.two) return this.both(z, st); const a = z.a, s = a.skill, ml = a.m >= 0 ? this.level(st.mxp[a.m]) : 0, mt = a.m >= 0 ? this.mtier[s][ml] : 0, ps = a.m >= 0 ? this.poolStep(st, s) : 0, lv = a.kind === 'thieving' ? this.level(st.xp[s]) : z.c && z.c.bf > 1 ? this.fire(st) : 0, k = (mt * 8 + ps) * 128 + lv
    let r = z.tab.get(k); if (!r) { r = this.rates(a, z.c, z.gear, st.own, ml, ps, lv); z.tab.set(k, r) }
    if (a.m >= 0) {                              // mastery and pool XP follow the levels of the whole skill
      const L = this.level(st.xp[s]), N = this.T.nm[s], U = this.unl[s][L]; let t = N; const l = this.mOf[s]; for (let n = 0; n < l.length; n++) { const x = st.mxp[l[n]]; if (x > 0) t += this.level(x) - 1 }
      r.mxp = r.mk * (U * t / (99 * N) + ml * N / 10); r.pool = (L >= 99 ? 0.5 : 0.25) * r.mxp + r.aps * (U / 18500) * Math.floor(this.cap[s] * r.pcap * 0.001) * r.tok
    } else { r.mxp = 0; r.pool = 0 }
    return r
  }
  /* rates of any action that is no fight, the agility course too */
  rec(st, a, ci, gear) { return a.kind === 'course' ? this.lap(st, ci, gear) : this.at(this.ctx(st, a, ci, gear), st) }
  fire(st) { const l = this.T.bonfire, x = st.xp[this.FM]; let n = l.length - 1; while (n > 0 && x < this.X(l[n][1])) n--; return n }      // the best bonfire of the level
  /* two trees at once: the longer interval counts. The faster tree gives that many times more experience and logs (whole logs only), everything else comes once per action, and both get the mastery experience of the whole time */
  both(z, st) {
    const [x, y] = z.a.two, c = z.two ||= [this.ctx(st, x, z.ci, z.gear), this.ctx(st, y, z.ci, z.gear)], r1 = this.at(c[0], st), r2 = this.at(c[1], st), one = r1.aps <= r2.aps, s = one ? r1 : r2, f = one ? r2 : r1; let m = z.tab.get(r1); if (!m) z.tab.set(r1, m = new Map()); let r = m.get(r2)
    if (!r) {
      const k = f.aps / s.aps, it = new Map(), add = (i, q) => it.set(i, (it.get(i) || 0) + q); for (let n = 0; n < s.n; n++) add(s.it[n], s.iq[n])
      const [i, q, l] = f.prod, lo = Math.floor(q + 1e-9), p = q - lo, logs = s.aps * ((1 - p) * Math.floor(lo * k + 1e-9) + p * Math.floor((lo + 1) * k + 1e-9)); add(i, logs); for (const [j, v] of l) add(j, logs * v)
      const xp2 = s.xp2.map(v => v.slice()); for (const [t, v] of f.xp2) if (t === this.FM) { const o = xp2.find(o => o[0] === t); if (o) o[1] += v; else xp2.push([t, v]) }
      m.set(r2, r = this.pack({ ...s, xp: s.xp + f.xp, xp2, per: [[x.m, 0], [y.m, 0]] }, it))
    }
    r.per[0][1] = r1.mxp; r.per[1][1] = r2.mxp; r.mxp = r1.mxp; r.pool = s.pool + (st.xp[z.a.skill] >= this.xpt[98] ? 0.5 : 0.25) * f.mxp; return r
  }
  // ---- fights
  stat(lv, b) { return (lv + 9) * (b + 64) }
  maxhit(lv, sb) { const e = lv + 9; return Math.floor(NUM * (1.3 + e / 10 + sb / 80 + e * sb / 640)) }
  hit(a, e) { return a < e ? 0.5 * a / e : 1 - 0.5 * e / a }
  attacks(hp, p, mn, mh) {
    mn = Math.max(1, Math.min(mn, mh)); const n = mh - mn + 1
    if (hp > 20 * mh) { const mu = (mn + mh) / 2; return (hp + ((n * n - 1) / 12 + mu * mu - mu) / (2 * mu)) / mu / p }
    const k = hp * 1e7 + mn * 1e4 + mh, key = k + p; let z = this.xc.get(key); if (z !== undefined) return z
    const E = new Float64Array(hp + 1), P = new Float64Array(hp + 1)
    for (let r = 1; r <= hp; r++) { const lo = Math.max(1, r - mh), hi = r - mn; E[r] = (1 + (hi >= lo ? p / n * (P[hi] - P[lo - 1]) : 0)) / p; P[r] = P[r - 1] + E[r] }
    if (this.xc.size > 200000) this.xc.clear(); this.xc.set(key, E[hp]); return E[hp]
  }
  levels(st) { return this.cs.map(s => this.level(st.xp[s])) }
  worn(st) { const l = this.T.eq, o = []; for (let n = 0; n < l.length; n++) if (st.items[l[n].i] >= 1 - 1e-9) o.push(n); return o }
  /* modifiers of owned upgrades, obstacles and constellations that act in combat, as one interned record {id, m} per state */
  ownMods(st) {
    if (st.cm) return st.cm; let k = ''; for (const g of this.cboosts) if (st.own[g]) k += g + ','; let z = this.om.get(k); if (!z) { const m = Object.create(null); for (const g of this.cboosts) if (st.own[g]) addm(m, this.T.boosts[g].cm); z = { id: this.om.size, m }; this.om.set(k, z) } return st.cm = z
  }
  /* variant of a fight: active prayers, a potion, one or two familiars, for magic an aurora and a curse. Index 0 = none.
     Names: "Clarity of Thought+Superhuman Strength|melvorD:Melee_...#fam=Wolf+Minotaur#aura=SurgeI#curse=AnguishI#task" */
  variant(pr, pot, task = 0, fam = [], aur = -1, cur = -1, con = -1) {
    pr = pr.slice().sort((a, b) => a - b); fam = fam.slice().sort((a, b) => a - b); const T = this.T, name = pr.map(p => T.prayers[p].id).join('+') + (pot >= 0 ? '|' + T.items[T.cpots[pot].i] : '') + (fam.length ? '#fam=' + fam.map(f => T.cfam[f].id).join('+') : '') + (aur >= 0 ? '#aura=' + T.auras[aur].id : '') + (cur >= 0 ? '#curse=' + T.curses[cur].id : '') + (con >= 0 ? '#use=' + T.ccons[con].id : '') + (task ? '#task' : ''); let n = this.vn.get(name); if (n !== undefined) return n
    const m = Object.create(null), em = Object.create(null), sy = fam.length > 1 ? T.csyn.find(s => s.a === fam[0] && s.b === fam[1]) : null, rec = l => { const o = Object.create(null); addm(o, l); return o }; let ratio = 0; for (const p of pr) { addm(m, T.prayers[p].mods); addm(em, T.prayers[p].emods || []); ratio += T.prayers[p].pl / 3 } if (pot >= 0) addm(m, T.cpots[pot].mods)
    for (const f of fam) { addm(m, T.cfam[f].mods); addm(em, T.cfam[f].emods) } if (sy) { addm(m, sy.mods); addm(em, sy.emods || []) } if (aur >= 0) addm(m, T.auras[aur].mods); if (con >= 0) addm(m, T.ccons[con].mods); const au = aur >= 0 ? T.auras[aur] : null, cu = cur >= 0 ? T.curses[cur] : null, reqs = []; if (pr.length) reqs.push([0, this.PRAY, Math.max(...pr.map(p => this.X(T.prayers[p].level)))]); if (sy) reqs.push(...sy.reqs); if (au || cu) reqs.push([0, this.MAG, this.X(Math.max(au ? au.level : 1, cu ? cu.level : 1))]); if (au && au.item >= 0) reqs.push([2, au.item, 1])
    n = this.vars.length; this.vars.push({ name, pr, pot, task, fam, aur, cur, con, m, em, ratio, reqs, smax: fam.reduce((s, f) => s + T.cfam[f].max, 0), each: sy ? 2 : 1, tm: sy && sy.task.length ? rec(sy.task) : null, tem: sy && sy.etask.length ? rec(sy.etask) : null, vs: sy ? Object.fromEntries(Object.entries(sy.vs).map(([k, l]) => [k, rec(l)])) : null, hit: [...fam.flatMap(f => T.cfam[f].hit), ...(sy && sy.hit || [])], curse: cu ? rec(cu.mods) : null, casts: [au, cu], items: [...fam.map(f => T.cfam[f].i), ...(au ? au.runes : []).map(z => z[0]), ...(cu ? cu.runes : []).map(z => z[0]), ...(con >= 0 ? [T.ccons[con].i] : [])] }); this.vn.set(name, n); return n
  }
  variantOf(name) {
    if (!name || name === 'eat' || name === 'rest') return 0; const n = this.vn.get(name); if (n !== undefined) return n; const T = this.T, [main, ...ex] = name.split('#'), [a, b] = main.split('|'), pot = b ? T.cpots.findIndex(p => T.items[p.i] === b) : -1, get = k => { const z = ex.find(x => x.startsWith(k + '=')); return z ? z.slice(k.length + 1) : null }, f = get('fam')
    return this.variant(a ? a.split('+').map(x => T.prayers.findIndex(p => p.id === x)) : [], pot, ex.includes('task') ? 1 : 0, f ? f.split('+').map(x => T.cfam.findIndex(z => z.id === x)) : [], T.auras.findIndex(z => z.id === get('aura')), T.curses.findIndex(z => z.id === get('curse')), T.ccons.findIndex(z => z.id === get('use')))
  }
  worthHits(e, at) { let v = 0; for (const [st, w, x] of e.hit || []) if (st.includes(at)) v += x[1] * (w === 'in' ? 100 : x[0] === 'stun' ? 150 : 120); return v }
  worthMods(l, at, sk) {                         // rough worth of modifiers in points of attack bonus, only used to choose what to wear
    let v = 0; for (const [k0, x] of l) {
      const [k, sc] = k0.split(':'); switch (k) {
        case 'bigRon': v += 60; break; case 'stormsnap': v += 400; break; case 'slayerBow': v += 30; break; case 'obsidian': v += 15; break; case 'accuracyRating': v += 1.2 * x; break; case at + 'AccuracyRating': v += (sc ? 0.4 : 1.2) * x; break; case 'maxHit': case 'damageDealtToAllMonsters': v += 2.2 * x; break; case at + 'MaxHit': v += (sc ? 0.8 : 2.2) * x; break
        case 'attackInterval': v -= 3.4 * x; break; case 'flatAttackInterval': v -= 0.11 * x; break; case at + 'CritChance': v += 1.1 * x; break; case 'minHitBasedOnMaxHit': v += 1.1 * x; break; case 'magicMinHitBasedOnMaxHit': if (at === 'magic') v += 0.5 * x; break; case 'flatMagicMinHit': if (at === 'magic') v += 4 * x; break
        case 'rampAcc': v += 2.5 * x; break; case 'rampHit': v += 7 * x; break; case 'rampEva': v += 0.6 * x; break;
        case 'skillXP': if (!sc || +sc === sk) v += 2.2 * x; break; case 'flatResistance': v += 3 * x; break; case 'lifesteal': v += 0.5 * x; break; case 'magicLifesteal': if (at === 'magic') v += 0.5 * x; break; case 'flatHiddenSkillLevel': v += x; break
        case 'evasion': v += 0.2 * x; break; case 'maxHitpoints': v += 0.2 * x; break; case 'combatLootDoublingChance': case 'globalItemDoublingChance': case 'currencyGain': case 'currencyGainFromCombat': v += 0.05 * x; break
        case 'ammoPreservationChance': if (at === 'ranged') v += 0.2 * x; break; case 'runePreservationChance': if (at === 'magic') v += 0.4 * x; break; case 'flatHPRegen': case 'flatMaxHitpoints': v += x; break; case 'hitpointRegeneration': v += 0.05 * x; break
      }
    } return v
  }
  em(e, at) { return e.cond && e.cond[at] ? (e.by_ ||= {})[at] ||= [...e.mods, ...e.cond[at]] : e.mods }      // modifiers of a piece with this kind of attack
  best(c, sid, at, tank = 0, two = false) {
    const ACC = { Stab: 'stabAttackBonus', Slash: 'slashAttackBonus', Block: 'blockAttackBonus' }, sk = this.T.styles[sid].gain[0][0], [k0, k1] = { melee: [ACC[sid] || 'stabAttackBonus', 'meleeStrengthBonus'], ranged: ['rangedAttackBonus', 'rangedStrengthBonus'], magic: ['magicAttackBonus', 'magicDamageBonus'] }[at], sl = new Map()
    for (const e of c) { if (two && e.slot === 'Shield') continue; const s = e.stats; e.wm ||= {}; const wm = e.mods.length || e.cond || e.hit ? e.wm[sid] ??= this.worthMods(this.em(e, at), at, sk) + this.worthHits(e, at) : 0, sc = (s[k0] || 0) + 2 * (s[k1] || 0) + 0.3 * ((s.meleeDefenceBonus || 0) + (s.rangedDefenceBonus || 0) + (s.magicDefenceBonus || 0)) + TANK[tank] * (s.damageReduction || 0) + wm; if (sc > (sl.has(e.slot) ? sl.get(e.slot)[0] : 0)) sl.set(e.slot, [sc, e]) }
    const t = {}, ch = []; for (const [, e] of sl.values()) { ch.push(e); for (const k in e.stats) t[k] = (t[k] || 0) + e.stats[k] } return [t, ch]
  }
  /* the slayer item that has to be worn in the area of the monster */
  areaItem(a) { if (a.wear === undefined) { const q = a.reqs.find(q => q[0] === 2 && this.eqItem[q[1]] && q[1] !== this.T.mist && !(a.dung !== undefined && (this.T.dung[a.dung].wear || []).includes(q[1]))); a.wear = q ? q[1] : -1 } return a.wear }
  /* pieces.pas = the one in the passive slot, which only gives its modifiers */
  /* the pieces for the three enhancement slots: a superior one fits in any of them, but not together with others of its stronghold. val = what a piece is worth */
  enhance(l, val) {
    const c = l.map(e => ({ e, s: e.slot, f: this.T.items[e.i].split('_Enh')[0], v: val(e) })).filter(z => z.v > 0).sort((x, y) => y.v - x.v), S = ['Enhancement1', 'Enhancement2', 'Enhancement3']; let best = [0, []]
    const go = (k, sum, got, out) => { if (sum > best[0]) best = [sum, out]; if (k > 2) return; go(k + 1, sum, got, out); const seen = new Set(); for (const z of c) { if (z.s !== S[k] && z.s !== 'EnhancementS' || seen.has(z.f + z.s) || got.some(g => g.f === z.f && (g.s === 'EnhancementS' || z.s === 'EnhancementS'))) continue; seen.add(z.f + z.s); go(k + 1, sum + z.v, [...got, z], [...out, z.e]) } }
    if (c.some(z => z.s === 'EnhancementS')) go(0, 0, [], []); else best[1] = S.flatMap(s => { const z = c.find(z => z.s === s); return z ? [z.e] : [] }); return best[1]
  }
  /* zone: 1 in a dungeon, or the enhancement pieces that a stronghold asks for */
  dress(lvA, eq, ek, sid, must = -1, tank = 0, zone = 0) {                      // best equipment for a style: [stats, pieces, modifiers]
    const T = this.T, lv = s => lvA[this.cs.indexOf(s)] ?? 1, use = eq.filter(n => T.eq[n].slot !== 'Summon1' && T.eq[n].reqs.every(([s, q]) => q <= lv(s))), k = sid + (tank || '') + '|' + must + '|' + zone + '|' + use.join(','); let z = this.sc.get(k); if (z) return z
    const at = T.styles[sid].at, enh = [], c = use.map(n => T.eq[n]).filter(e => !e.slot.startsWith('Enh') || !enh.push(e)), wp = c.filter(e => (e.slot === 'Weapon' || e.thrown) && (e.atype || 'melee') === at), me = must < 0 ? null : c.find(e => e.i === must) || null, open = c.some(e => e.slot === 'Key'), rest = c.filter(e => e.slot !== 'Weapon' && e.slot !== 'Key' && e.slot !== 'Quiver' && !(me && e.slot === me.slot)), hold = []
    for (const w of wp) {
      if (at !== 'ranged' || w.thrown || !w.needs) { hold.push([w, null]); continue }
      let b = null; for (const e of c) if (e.slot === 'Quiver' && !e.thrown && e.ammo === w.needs && (!b || (e.stats.rangedStrengthBonus || 0) > (b.stats.rangedStrengthBonus || 0))) b = e; if (b) hold.push([w, b])
    }
    if (at === 'melee') hold.push([null, null])                     // fists are melee: spells need a staff or wand
    const ACC = { Stab: 'stabAttackBonus', Slash: 'slashAttackBonus', Block: 'blockAttackBonus' }, [ac, sb] = { melee: [ACC[sid] || 'stabAttackBonus', 'meleeStrengthBonus'], ranged: ['rangedAttackBonus', 'rangedStrengthBonus'], magic: ['magicAttackBonus', 'magicDamageBonus'] }[at]; let best = null
    const sk = T.styles[sid].gain[0][0], extra = e => e.wx ??= {}, bonus = e => extra(e)[sid] ??= this.worthMods(this.em(e, at), at, sk) + this.worthHits(e, at), spare = me && open && this.pas[me.i] ? [me, null] : [me]      // the piece the area asks for may be in the passive slot
    const own_ = new Set(c.map(e => e.i)), sets = T.csets.filter(z => z[0].every(i => own_.has(i))), fits = (z, w) => !z[2] || !!w && (z[2] === 'thrown' ? w.thrown : w.two && at === 'melee'), full = (z, w, ch) => fits(z, w) && z[0].every(i => ch.some(e => e.i === i))
    for (const [w, am] of hold) for (const own of spare) for (const set of [null, ...sets.filter(z => fits(z, w))]) {      // set: its pieces are worn instead of the best single ones
      if (own && own.slot === 'Shield' && w && w.two) continue; const fix = set ? c.filter(e => set[0].includes(e.i) && e !== w && e !== am && e !== own) : null
      if (fix && (fix.some(e => e.slot === 'Weapon' || e.slot === 'Quiver' || own && e.slot === own.slot || w && w.two && e.slot === 'Shield') || !fix.length)) continue
      let l = own ? rest : me ? c.filter(e => e.slot !== 'Weapon' && e.slot !== 'Quiver' && e.slot !== 'Key' && e !== me) : rest; if (fix) l = l.filter(e => !fix.some(f => f.slot === e.slot))
      const [s, ch] = this.best(l, sid, at, tank, w && w.two)
      for (const e of [w, am, own, ...(fix || [])]) if (e) { ch.push(e); for (const q in e.stats) s[q] = (s[q] || 0) + e.stats[q] }
      let more = 0; if (fix) for (const e of fix) more += bonus(e)
      let p = own === me ? null : me; if (open && !p) { let v = 0; for (const e of c) if (this.pas[e.i] && !ch.includes(e)) { const x = bonus(e) + (tank ? TANK[tank] / 100 * e.mods.reduce((y, [k, q]) => y + (k === 'flatResistance' ? q : 0), 0) : 0); if (x > v) { v = x; p = e } } }
      for (const z of sets) if (full(z, w, p ? [...ch, p] : ch)) { more += this.worthMods(z[1], at, sk); for (const q in z[3]) s[q] = (s[q] || 0) + z[3][q] }
      const wm = (w ? (w.wm ||= {})[sid] ??= this.worthMods(this.em(w, at), at, sk) : 0) + (p ? bonus(p) : 0) + more, sc = (64 + (s[ac] || 0)) * (64 + (s[sb] || 0)) / (s.attackSpeed || 4000) * (1 + wm / 220 + (w && w.prov ? 0.02 : 0)) * (w && w.spec ? w.spx ??= this.specWorth(w.spec, w.stats.attackSpeed || 4000) : 1) * (tank ? Math.exp([0, 0.03, 0.06, 0.1][tank] * (s.damageReduction || 0)) : 1) + 1e-6 * (s.damageReduction || 0); if (!best || sc > best[0]) { if (p) { ch.push(p); ch.pas = p } best = [sc, s, ch, w] }
    }
    if (best && enh.length) best[2].push(...zone.length ? enh.filter(e => zone.includes(e.i)) : this.enhance(enh, e => bonus(e) + (zone ? 2.2 * e.mods.reduce((x, [q, y]) => x + (q === 'dungeonDamage' ? y : 0), 0) : 0)))
    const m = Object.create(null); if (best) for (const e of best[2]) { addm(m, this.em(e, at)); if (e.hit) for (const h of e.hit) if (h[0].includes(at)) (m.fx ||= []).push(h) }
    if (best) for (const z of sets) if (full(z, best[3], best[2])) addm(m, z[1])
    z = best ? [best[1], best[2], m] : [{}, [], m]; if (this.sc.size > 50000) this.sc.clear(); this.sc.set(k, z); return z
  }
  /* fight of player (a hit of lo..hi with chance hc every iv s) and familiars (1..top with chance hs every si s) against hp hitpoints, event after event:
     [mean seconds, own attacks, attacks of the familiars, share of the damage that is the player's] */
  pair(hp, iv, hc, lo, hi, si, hs, top) {
    const B = Math.max(20, Math.min(120, Math.ceil(8 * hp / Math.max(hi, top)))), u = hp / B; let P = new Float64Array(B + 1), Q = new Float64Array(B + 1), alive = 1, tie = 0, t = 0, n1 = 0, n2 = 0, d1 = 0, k1 = 1, k2 = 1; P[B] = 1; const S = new Float64Array(B + 2)
    const hit = (c, l, h) => {                   // damage in whole units, the part of a unit is spread so that the mean stays the same
      const w = Math.max(1, Math.round((h - l) / u) + 1), m = (l + h) / 2 / u - (w - 1) / 2, f = Math.max(0, Math.floor(m)), r = Math.max(0, m - f); S[0] = 0; for (let x = 0; x <= B; x++) S[x + 1] = S[x] + P[x]; let before = 0, after = 0, live = 0
      const from = (a, b) => S[Math.min(B, b) + 1] - S[Math.min(B + 1, Math.max(1, a))]; for (let x = 1; x <= B; x++) { const g = ((1 - r) * Math.max(0, from(x + f, x + f + w - 1)) + r * Math.max(0, from(x + f + 1, x + f + w))) / w; before += P[x] * x; const q = Q[x] = (1 - c) * P[x] + c * g; after += q * x; live += q } Q[0] = 0; const z = P; P = Q; Q = z; alive = live; return before - after
    }
    for (let e = 0; e < 40 && alive > 3e-3; e++) { const a = k1 * iv <= k2 * si, now = a ? k1++ * iv : k2++ * si; { const w = alive; if (a) { n1 += w; tie = Math.abs(k1 * iv - iv - k2 * si) < 0.024 ? w : 0 } else { n2 += tie || w; tie = 0 } const d = hit(a ? hc : hs, a ? lo : 1, a ? hi : top); if (a) d1 += d; t += now * (w - alive) } if (e === 39 || !(alive > 3e-3)) { if (alive > 0) { let R = 0; for (let x = 1; x <= B; x++) R += P[x] * x; const v1 = hc * (lo + hi) / 2 / u / iv, v2 = hs * (1 + top) / 2 / u / si, x = (R + alive * (v1 * (lo * lo + lo * hi + hi * hi) / (lo + hi) + v2 * top) / (v1 + v2) / 3 / u) / (v1 + v2); t += alive * now + x; n1 += x / iv; n2 += x / si; d1 += v1 * x } } }
    return [t, n1, n2, d1 / B]
  }
  /* a monster that heals by the share p of its hitpoints after every n attacks: how much more damage than its hitpoints it takes in the mean. Luck counts, few can be beaten by the mean alone.
     Attacks hit with chance c for lo..hi (shares of the full hitpoints); expected number of rounds from every state after a heal */
  regrow(p, n, c, lo, hi) {
    const step = n * c * (lo + hi) / 2; if (step > 2) return 1; const key = [p, n, c, lo, hi].map(x => x.toPrecision(3)).join(), R = this.regrow_ ||= new Map(); let f = R.get(key); if (f !== undefined) return f
    const G = 50, one = new Float64Array(G + 1), put = (o, x, w) => { x = Math.max(0, Math.min(G, x)); const k = Math.min(G - 1, Math.floor(x)); o[k] += w * (k + 1 - x); o[k + 1] += w * (x - k) }, S = 200; for (let k = 0; k < S; k++) put(one, (lo + (hi - lo) * (k + 0.5) / S) * G, c / S); one[0] += 1 - c
    let D = new Float64Array(G + 1), E = null; D[0] = 1; const fl = Math.floor(n), more = d => { const o = new Float64Array(G + 1); for (let i = 0; i <= G; i++) if (d[i]) for (let j = 0; j <= G; j++) if (one[j]) o[Math.min(G, i + j)] += d[i] * one[j]; return o }; for (let k = 0; k < fl; k++) D = more(D); E = more(D); const u = n - fl; for (let i = 0; i <= G; i++) D[i] = D[i] * (1 - u) + E[i] * u
    const A = [], N = G; for (let h = 1; h <= N; h++) { const r = new Float64Array(N + 2); r[h] += 1; let t = 0; for (let d = 0; d <= G; d++) if (d < h) { const q = new Float64Array(G + 1); put(q, (h - d) * (1 + p), D[d]); for (let j = 0; j <= G; j++) if (q[j]) r[Math.max(1, j)] -= q[j]; t += D[d] } else t += D[d] * Math.min(1, h / Math.max(d, 1)); r[N + 1] = t; A.push(r) }
    for (let k = 1; k <= N; k++) { const r = A[k - 1]; if (Math.abs(r[k]) < 1e-9) { f = Infinity; break } for (let i = k; i < N; i++) { const q = A[i][k] / r[k]; if (q) for (let j = k; j <= N + 1; j++) A[i][j] -= q * r[j] } }
    if (f === undefined) { const x = new Float64Array(N + 2); for (let k = N; k >= 1; k--) { let t = A[k - 1][N + 1]; for (let j = k + 1; j <= N; j++) t -= A[k - 1][j] * x[j]; x[k] = t / A[k - 1][k] } f = x[N] > 0 ? Math.max(1, x[N] * step) : Infinity }
    if (R.size > 2e4) R.clear(); R.set(key, f); return f
  }
  duel(a, lvA, stats, spell, ml = [], v = this.vars[0], ws = null, others = 20) {   // {kps, need, xp ...} or null; ml = modifier records that apply
    const w0 = ml[0]; if (w0 && a.ramp === undefined && (w0.rampAcc || w0.rampHit || w0.rampEva)) { const f = this.duel({ ...a, ramp: 0 }, lvA, stats, spell, ml, v, ws, others); if (!f) return null; const n = Math.max(1, f.att / f.kps); return this.duel({ ...a, ramp: n <= 6 ? (n - 1) / 2 : 5 - 15 / n }, lvA, stats, spell, ml, v, ws, others) }      // grows with the turns of a fight, five times at most
    const T = this.T, m = T.mon[a.mon], s = T.styles[a.style], at = s.at, area = m.area, worn0 = ml[0]; if (v.vs && v.vs[m.off[3]]) ml = [...ml, v.vs[m.off[3]]]
    const ms = m.special && !m.frost && !this.raw ? m.sp : null
    const M0 = k => { let x = 0; for (const o of ml) x += o[k] || 0; return x }
    if (worn0 && worn0.bigRon) { const n = Math.min(5, Math.floor(m.hp / NUM / 200)) * (m.boss ? 2 : 1); if (n) ml = [...ml, RON[n] ||= { meleeMaxHit: 9 * n, minHitBasedOnMaxHit: 3 * n, flatResistance: n }] }      // Big Ron grows with the hitpoints of the monster
    if (worn0 && worn0.slayerBow && (a.slayer || this.tierOf(m) === 0 || this.tierOf(m) > 0 && v.task)) ml = [...ml, SBOW]
    if (worn0 && worn0.stormsnap) ml = [...ml, { flatRangedStrengthBonus: Math.floor(130 + m.mlv * 6 / 33), flatRangedAttackBonus: Math.floor(124 * (1 + m.mlv * 6 / 5500)) }]      // grows with the magic level of the monster
    if (worn0 && worn0.obsidian) ml = [...ml, { flatMeleeDefenceBonus: lvA[this.cs.indexOf(this.DEF)], flatRangedDefenceBonus: lvA[this.cs.indexOf(this.RNG)] }]
    const am = Object.create(null); if (area && area.mods.length && !(area.id === 'Runic_Ruins' && at === 'magic')) { const g = Math.max(0, area.mag - M0('flatSlayerAreaEffectNegation')); for (const [k, x] of area.mods) am[k] = x * g }
    if (a.ramp) for (const [k, q] of [['rampAcc', 'accuracyRating'], ['rampHit', 'maxHit'], ['rampEva', 'evasion']]) if (worn0[k]) am[q] = (am[q] || 0) + worn0[k] * a.ramp
    const tier = this.tierOf(m), task = tier === 0 || tier > 0 && v.task, tm = task && v.tm, M = k => M0(k) + (am[k] || 0) + (tm && tm[k] || 0)
    const lv = k => (lvA[this.cs.indexOf(k)] ?? 1) + (s.hid[k] || 0) + M('flatHiddenSkillLevel:' + k), hp = Math.floor((lvA[this.cs.indexOf(this.HP)] * NUM) * (1 + M('maxHitpoints') / 100)) + NUM * M('flatMaxHitpoints'), miv = m.off[2], mat = m.off[3]
    // enemy: what prayers, synergies and the curse do to it. A curse lasts 3 of its turns and is cast again with the next own attack
    const cu = at === 'magic' ? v.curse : null, turn3 = 3 * miv + 1000, up = cu ? 3 * miv / turn3 : 0, EM = k => (v.em[k] || 0) + (task && v.tem && v.tem[k] || 0) + (cu && cu[k] || 0) * up, less = x => Math.max(0, 1 + x / 100), macc = m.off[0] * less(EM('accuracyRating')), mmh = m.off[1] * less(EM('maxHit')), evam = EM('evasion') + EM(at + 'Evasion'), meva = evam ? Math.max(1, Math.floor(m.eva[at] * less(evam))) : m.eva[at]
    const red0 = Math.max(0, Math.min(95, ((stats.damageReduction || 0) + M('flatResistance') + (task ? M('flatResistanceAgainstSlayerTasks') : 0) + M(AGAINST[mat])) * T.red[at][mat])) / 100, resist = 100 * red0, red = m.deal ? 1 - m.deal : red0; const db = { melee: (stats.meleeDefenceBonus || 0) + M('flatMeleeDefenceBonus') + M('flatMeleeDefenceBonusBasedOnResistance') * resist, ranged: (stats.rangedDefenceBonus || 0) + M('flatRangedDefenceBonus') + M('flatRangedDefenceBonusBasedOnResistance') * resist, magic: (stats.magicDefenceBonus || 0) + M('flatMagicDefenceBonus') }; const plain = !ms || ms.reduce((s, x) => s + x.p, 0) < 0.999; if (plain && mmh * (1 - red) >= hp) return null      // the combat triangle scales the damage of the player only
    const iv = Math.max(250, r50((stats.attackSpeed || 4000) * (1 + M('attackInterval') / 100) + s.iv + M('flatAttackInterval'))), ACC = { Stab: 'stabAttackBonus', Slash: 'slashAttackBonus', Block: 'blockAttackBonus' }; let acc, mh, accm = M('accuracyRating') + M(at + 'AccuracyRating'), mhm = M('maxHit') + M(at + 'MaxHit'), minh = 0, flat = 0, minp = 0
    if (spell) for (const c of spell.cat) { accm += M('magicAccuracyRating:' + c); mhm += M('magicMaxHit:' + c); minp += M('magicMinHitBasedOnMaxHit:' + c); minh += NUM * M('flatMagicMinHit:' + c); flat += NUM * M('flatMagicMaxHit:' + c) }
    if (at === 'magic') { minh += NUM * M('flatMagicMinHit'); flat += NUM * M('flatMagicMaxHit') }
    if (at === 'melee') { acc = this.stat(lv(this.ATT), (stats[ACC[a.style]] || 0) + M('flat' + a.style + 'AttackBonus')); mh = this.maxhit(lv(this.STR), Math.floor(((stats.meleeStrengthBonus || 0) + M('flatMeleeStrengthBonus')) * (1 + M('meleeStrengthBonus') / 100))) }
    else if (at === 'ranged') { acc = this.stat(lv(this.RNG), (stats.rangedAttackBonus || 0) + M('flatRangedAttackBonus')); mh = this.maxhit(lv(this.RNG), Math.floor(((stats.rangedStrengthBonus || 0) + M('flatRangedStrengthBonus')) * (1 + M('rangedStrengthBonus') / 100))) }
    else { const g = lv(this.MAG); acc = this.stat(g, stats.magicAttackBonus || 0); mh = spell ? Math.floor(NUM * spell.max * (1 + Math.floor((stats.magicDamageBonus || 0) * (1 + M('magicDamageBonus') / 100)) / 100) * (1 + (g + 1) / 200)) : 0 }
    if (mh <= 0) return null
    if (accm) acc = Math.floor(acc * (1 + accm / 100)); if (mhm) mh = Math.max(1, Math.floor(mh * (1 + mhm / 100))); mh += flat + NUM * M('flatMaxHit'); minh = Math.max(1, Math.min(mh, 1 + minh + NUM * M('flatMinHit') + Math.floor(mh * (minp + M('minHitBasedOnMaxHit') + (task ? M(at + 'MinHitBasedOnMaxHitSlayerTask') : 0)) / 100)))
    if (ms) for (const x of ms) for (const f of x.fx) if (f[0] === 'stack' && f[2].accuracyRating < 0) {      // the longer the fight, the less the player hits
      const turn = miv + ms.reduce((s, y) => s + y.p * (y.n - 1) * y.d * 1000, 0), most = f[3], T1 = most * turn / (x.p * x.n * f[1]), a0 = acc; let g = 1; for (let k = 0; k < 6; k++) { const t = m.hp / (this.hit(a0 * g, meva) * (minh + mh) / 2 * T.tri[at][mat] * (1 - m.res / 100)) * iv; g = 1 + f[2].accuracyRating / 100 * (t < T1 ? most * t / T1 / 2 : most * (1 - T1 / t / 2)) } acc = Math.floor(a0 * g)
    }
    let hc = this.hit(acc, meva), W = null; const hc1 = hc; const rolls = M('attackRolls'); if (rolls) hc = 1 - (1 - hc) ** (1 + rolls)
    const crit = Math.min(100, Math.max(0, M(at + 'CritChance'))) / 100, share0 = 1, dealt = 1 + (M('damageDealtToAllMonsters') + (task ? share0 * M('damageDealtToSlayerTasks') : 0) + (a.dun ? M('dungeonDamage') : 0)) / 100
    const res = Math.max(0, Math.min(95, m.res + EM('flatResistance'))), fac = T.tri[at][mat] * (1 - res / 100) * dealt * less(EM('damageTaken')) * (1 + crit / 2), dps = hc * (minh + mh) / 2 * fac / (iv / 1000); if (dps <= 0) return null
    const vfx = v.hit && v.hit.filter(h => h[0].includes(at)), fx = vfx && vfx.length ? [...(worn0 && worn0.fx || []), ...vfx] : worn0 && worn0.fx; let mean = 0; if (fx) {                // effects of worn pieces: part of every own attack
      const ev0 = M('evasion') + M(mat + 'Evasion'), dl0 = lv(this.DEF), e0 = Math.max(1, Math.floor((mat === 'melee' ? this.stat(dl0, db.melee) : mat === 'ranged' ? this.stat(dl0, db.ranged) : this.stat(Math.floor(dl0 * 0.3 + lv(this.MAG) * 0.7), db.magic)) * (1 + ev0 / 100))), h0 = this.hit(macc, e0), back = Math.min(1, h0 * iv / miv / hc)
      let q = 1, sum = 0; if (ms) for (const x of ms) { q -= x.p; let h = 0; for (const [k, a] of x.dmg) h += k === 'Normal' ? a / 100 * mmh / 2 : k === 'AFixed' ? a * NUM : k === 'TCurrentHP' || k === 'TMaxHP' ? a / 200 * hp : 0; sum += x.p * h } mean = (Math.max(0, q) * mmh / 2 + sum) * (1 - red)
      const E = fx.map(([, w, [k, ch, sz, tn]]) => [k === 'dotDamageTaken' ? 'dotFixed' : k, w === 'in' ? ch * back : w === 'post' ? ch / hc : ch, k === 'dotDamageTaken' ? sz / 100 * mean / NUM : sz, tn]), p0 = Math.max(0, 1 - (ws || []).reduce((s, x) => s + x.p, 0))
      ws = (ws || []).map(x => ({ ...x, fx: [...x.fx, ...E] })); if (p0 > 0) ws.push({ p: p0, n: 1, d: 0, cant: false, dmg: [['Normal', 100, 0]], fx: E, life: 0, normal: false })
    }
    if (ws && m.passive && m.passive.includes('melvorF:Purity')) ws = ws.pure ||= ws.map(x => ({ ...x, fx: x.fx.filter(f => ['stack', 'combo', 'haste'].includes(f[0])) }))      // immune to all effects
    if (ws) { W = this.special(ws, { acc, mh, minh, hc, iv, miv, fac, hp, mhp: m.hp, eva: meva, at, mag: lv(this.MAG), stun: 1 + M('stunDurationIncreaseChance') / 100 }); hc = W.hc }
    let lost = 1, heal = 0, nh = 1, shut = 0, slowed = 1, healed = 0, stuns = 0, stunT = 0, again = 0, off = 0, quick = 1; if (ms) { const ev0 = M('evasion') + M(mat + 'Evasion'), dl0 = lv(this.DEF), e0 = Math.max(1, Math.floor((mat === 'melee' ? this.stat(dl0, db.melee) : mat === 'ranged' ? this.stat(dl0, db.ranged) : this.stat(Math.floor(dl0 * 0.3 + lv(this.MAG) * 0.7), db.magic)) * (1 + ev0 / 100))), h0 = this.hit(macc, e0), h1 = W ? W.hc : hc; let turn = miv
      for (const x of ms) { turn += x.p * (x.n - 1) * x.d * 1000; if (x.life) for (const [k, a] of x.dmg) heal += x.p * x.n * (x.cant ? 1 : h0) * (k === 'AFixed' ? a * NUM : k === 'Normal' ? a / 100 * mmh / 2 : 0) * (1 - red) * x.life / 100 }
      for (const x of ms) for (const [k, ch, sz, tn] of x.fx) { const q = x.p * (1 - (1 - (x.cant ? 1 : h0) * ch) ** x.n) * iv / miv; if (k === 'regen') heal += x.p * m.hp * sz / 100; if (k === 'stack' && sz.flatResistance) shut += x.p * (x.n - 1) * x.d * 1000 * sz.flatResistance * Math.min(tn, (x.n - 1) * x.d * 500 / iv * h1) / Math.max(5, 100 - m.res); if (k === 'guard') { const s = active(x, tn), w = 1 + (sz.attackInterval || 0) / 100, e = (sz.evasion || 0) + (sz[at + 'Evasion'] || 0), g = Math.min(95, m.res + (sz.flatResistance || 0)); shut += turn * s * w / (s * w + 1 - s) * (1 - this.hit(acc, meva * (1 + e / 100)) / this.hit(acc, meva) * (100 - g) / (100 - Math.min(95, m.res))) } if (k === 'stun') { const L = h => -Math.log(1 - Math.min(0.95, x.p * (1 - (1 - h * ch) ** x.n))) * iv, l = L(x.cant ? 1 : h0); stuns += l; stunT += l * tn; if (!x.normal) again += L(1) } else if (k === 'haste') quick += active(x, tn) * sz / 100; else if (k === 'slow') lost += Math.min(1, q * tn) * sz / 100 }
      if (stuns) { const Te = turn * quick, l = stuns / Te, r = again / Te, n = stunT / stuns, X = r ? (Math.exp(r * n) - 1) / r : n; lost += (Math.exp(l) - 1) * (1 / l + X) - 1; off = l * n / (1 + l * n) }      // a stun starts the attack over again, also the turn lost to an earlier stun (nobody evades then): mean time until one gets through. off: share of time stunned
      if (heal || shut) { const mine = W ? m.hp / (W.turns * W.iv) : dps / 1000, net = mine * (1 - shut / turn) - heal / turn; if (net < 0.05 * mine) return null; slowed = mine / net; healed = heal / turn / net } }       // the monster heals itself or shields: nobody wins who hits too weakly
    if (area && area.heal && !this.raw) { const p = Math.max(0, area.heal[1] - M0('flatSlayerAreaEffectNegation')) / 100; if (p) {      // heals so much of what it has left every few of its turns
      const n = area.heal[0] * (miv + (ms ? ms.reduce((s, y) => s + y.p * (y.n - 1) * y.d * 1000, 0) : 0)) * quick / (iv * slowed * lost), hit = W ? 2 * m.hp / W.turns / hc : 0, f = this.regrow(p, n, hc, (W ? 0 : minh * fac) / m.hp, (W ? hit : mh * fac) / m.hp); if (!(f < 100)) return null
      slowed *= f; healed = (1 + healed) * f - 1 } }
    const wait = this.raw && (m.heals ??= !!m.area?.heal || !!m.sp?.some(x => x.life || x.fx.some(z => z[0] === 'regen'))) ? 0.25 : Math.max(250, 3000 + M('flatMonsterRespawnInterval')) / 1000, tk0 = slowed * (W ? W.turns * W.iv / 1000 : Math.max(m.hp / dps, this.attacks(Math.trunc(m.hp), hc, Math.max(1, Math.floor(minh * fac)), Math.max(1, Math.floor(mh * fac))) * iv / 1000)), natt0 = W ? W.turns * slowed : tk0 / iv * 1000
    // familiars attack every 3 s of the fight, the wait starts anew with every monster: mean number for a fight of length t. Their damage brings no experience
    let own = 1, sn = 0, sdmg = 0, si = 3, tk1 = tk0, na = natt0; const extra = cu && cu.currentHPDamageTakenOnAttack ? up * cu.currentHPDamageTakenOnAttack / 100 * 0.35 * (1 - res / 100) * 1000 / miv : 0
    if (v.smax || extra) { si = Math.max(0.25, r50(3000 * (1 + M('summoningAttackInterval') / 100) + M('flatSummoningAttackInterval')) / 1000); const top = Math.floor(v.smax * (1 + M('summoningMaxHit') / 100)), t1 = tk0 * lost; sdmg = v.smax ? hc1 * (1 + top) / 2 * T.tri[at][mat] * (1 - res / 100) : 0; if (v.smax) { const T1 = (W ? W.iv / 1000 : iv / 1000) * slowed * lost, f1 = W ? fac * W.D / (hc * (minh + mh) / 2) : fac, l = Math.max(1, minh * f1), h = Math.max(1, mh * f1), c = hc, z = this.pair(m.hp, T1, c, l, h, si, hc1, top * T.tri[at][mat] * (1 - res / 100)); own = z[3]; sn = z[2]; tk1 = z[0] / lost; na = z[1] * slowed } if (extra) { const f = 1 / (1 + extra * (v.smax ? tk1 : t1)); own *= f; sn *= f; tk1 *= f; na *= f } }
    const tk = tk1, natt = na, tkill = tk * lost + wait, kps = 1 / tkill, dmg = m.hp / NUM * (1 + healed) * (W ? W.direct : 1) * own, xp = new Map(), fs = 1 - wait / tkill
    const gxp = 1 + M('skillXP') / 100, xf = k => gxp + M('skillXP:' + k) / 100
    for (const [k, r] of s.gain) xp.set(k, r * dmg * kps); xp.set(this.HP, (xp.get(this.HP) || 0) + 1.33 * dmg * kps); if (v.ratio) xp.set(this.PRAY, v.ratio * dmg * kps)
    const dl = lv(this.DEF), evm = M('evasion') + M(mat + 'Evasion'); let ev = mat === 'melee' ? this.stat(dl, db.melee) : mat === 'ranged' ? this.stat(dl, db.ranged) : this.stat(Math.floor(dl * 0.3 + lv(this.MAG) * 0.7), db.magic); if (evm) ev = Math.max(1, Math.floor(ev * (1 + evm / 100)))
    const prot = M(mat + 'Protection'); let mhc = prot ? Math.max(0, 1 - prot / 100) : this.hit(macc, ev); if (m.frost) mhc = 0.7 * mhc + 0.3
    let eatt, d, big = plain ? mmh * (1 - red) : 0
    if (ms) {                                    // special attacks of the monster: damage of its mean turn
      let p0 = 1, D = 0, tt = 0, haste = 1; const dots = [], hurt = (1 - off) * mhc + 1.3 * off; for (const x of ms) p0 -= x.p; D += Math.max(0, p0) * hurt * (1 + mmh) / 2; tt += miv
      for (const x of ms) {
        const c = x.cant ? 1 : (1 - off) * mhc + off, br = x.breath ? 1 + M('dragonBreathDamage') / 100 : 1; let h = 0, top = 0; tt += x.p * (x.n - 1) * x.d * 1000; nh += x.p * (x.n - 1)
        for (const [k, a, b] of x.dmg) { const u = k === 'Normal' ? a / 100 * mmh : k === 'AFixed' ? a * NUM : k === 'ACurrentHP' ? a / 100 * m.hp : k === 'TMaxHit' ? a / 100 * mh : k === 'TCurrentHP' || k === 'TMaxHP' ? a / 100 * hp : k === 'AMaxHP' ? a / 100 * m.hp : 0; top += u; h += k === 'Normal' ? a / 100 * (1 + mmh) / 2 : k === 'ACurrentHP' || k === 'TCurrentHP' ? (1 + b / a) / 2 * u / 2 : u }
        D += x.p * x.n * (x.cant ? 1 + 0.3 * off : hurt) * h * br; big = Math.max(big, top * br * (1 - red)); if (x.life) heal += x.p * x.n * c * h * br * (1 - red) * x.life / 100
        for (const [k, ch, sz, tn] of x.fx) { const q = x.p * (1 - (1 - c * ch) ** x.n); if (k.startsWith('dot')) dots.push([q, k === 'dotDamageDealt' ? sz / 100 * h : Math.min(1000, sz / 100 * hp * (k === 'dotCurrentHP' ? 0.55 : 1)), tn]); else if (k === 'frost') D += q * 2 * 0.03 * 0.55 * hp; else if (k === 'haste') haste += active(x, tn) * sz / 100 }
      }
      tt *= haste; for (const [q, x, s] of dots) { const l = q / (tt / 1000); D += tt / 1000 * x * l / (1 + l * s) }   // an effect does not stack: it runs again only when it has ended
      if (off) big *= 1.3      // a stunned player takes 30 % more
      if (big >= hp) return null; eatt = this.enemyAttacks(natt, (W ? W.iv : iv) / tt) * lost * kps; d = D * (1 - red) * eatt; eatt *= nh
    } else { eatt = this.enemyAttacks(natt, (W ? W.iv : iv) / miv) * kps; d = mhc * (1 + mmh) / 2 * (1 - red) * eatt }
    if (m.afflict && big >= hp * (1 - Math.min(50, Math.ceil(0.7 * eatt / kps)) / 100)) return null      // every attack takes one more percent of the maximum hitpoints
    if (area && area.poison) { const l = eatt * mhc * Math.max(0, area.mag - M0('flatSlayerAreaEffectNegation')) / 100; d += Math.min(1000, 0.1 * hp) * l / (1 + 10 * l) * (1 - red) }      // poison: a tenth of the hitpoints in 10 s
    if (W && W.enemy < 1) { eatt *= W.enemy; d *= W.enemy } if (m.frost) d += 0.3 * 0.03 * 0.8 * hp * (1 - red) / (iv / 1000) * fs
    let sl = 0; if (a.slayer) sl += dmg / 2; const len = task ? T.slay[tier].base + 2 * ((lvA[this.cs.indexOf(this.SLAY)] ?? 1) + 1) : 0, share = task ? len * tkill / (len * tkill + others) : 0; if (task) sl += dmg * share; if (sl) xp.set(this.SLAY, (xp.get(this.SLAY) || 0) + sl * kps)
    if (sn) xp.set(this.SUM, sn * v.each * v.fam.reduce((x, f) => x + SUMXP(T.cfam[f].level), 0) * si * kps)
    for (const [k, x] of xp) { const f = xf(k); if (f !== 1) xp.set(k, x * f) }
    const items = new Map(), dbl = 1 + Math.min(100, Math.max(0, M('globalItemDoublingChance') + M('combatLootDoublingChance'))) / 100; for (const [i, q] of m.loot) items.set(i, (items.get(i) || 0) + kps * m.lc * q * dbl); if (m.bones) items.set(m.bones[0], (items.get(m.bones[0]) || 0) + kps * m.bones[1] * dbl); this.unpack(items)
    if (task) { const cg = 1 + M('coinsGain') / 100; items.set(T.coins, kps * share * (m.hp / NUM * cg + M('coinsPerTaskDamage:' + at) / 100 * dmg * cg - others * T.slay[tier].roll / len)); for (let q = 0; q <= tier; q++) items.set(T.slay[q].done, kps * share / len) }   // rolls until this monster comes up again
    const gm = 1 + (M('currencyGain') + M('currencyGainFromCombat')) / 100, gp = m.gp > 0 ? Math.max(0, (m.gp + M('flatCurrencyGainFromMonsterDrops')) * (gm + (task ? share * M('gpTaskDrops') / 100 : 0)) - this.floorLoss(m.gp, gm)) * kps : 0, hits = M('flatCurrencyGainOnEnemyHit')
    const regs = Math.max(1000, 10000 + M('flatRegenerationInterval')) / 1000, regen = Math.max(0, Math.floor((hp / 100 + NUM * M('flatHPRegen') + M(REGEN[at]) * mh / 100) * (1 + (M('hitpointRegeneration') + (task ? M('hitpointRegenerationAgainstSlayerTasks') : 0)) / 100)) / regs), att = kps * natt, drain = (M('lifesteal') + M(at + 'Lifesteal') + (W ? W.life : 0)) / 100 * m.hp * own * kps, steal = drain + M('summoningAttackLifesteal') / 100 * sn * sdmg * kps + M('healingOnAttackBasedOnResistance') / 100 * resist * NUM * att
    /* Hitpoints fall with drift mu and variance s2 from full (reflecting) to zero, where the mod eats: hp / E[time]. Regeneration at full hitpoints is lost. */
    const mxd = big, mu = d - regen - steal, s2 = mhc * mxd * mxd / 3 * eatt, z = s2 > 0 ? 2 * mu * hp / s2 : 0
    const life = d <= 0 ? Infinity : z < -500 ? Infinity : Math.abs(z) < 1e-4 ? hp * hp / s2 : hp / mu - s2 / (2 * mu * mu) * (1 - Math.exp(-z))
    let need = Math.min(d, hp / life); const raw = need = need < 1e-3 ? 0 : need, ticks = (regen > 0 ? Math.min(1, 1.1 * Math.max(0, d - steal - need) / regen) : 1) / regs
    need = need / (1 + M('foodHealingValue') / 100) * (1 - Math.min(80, M('foodPreservationChance')) / 100)
    // money that depends on what happens in the fight
    const hitgp = hits * hc * att + gm * (M('gpPerDamage:' + at) / 100 * dmg * kps + M('gpPerEvasion') / 100 * Math.max(...Object.values(m.eva)) * kps + M('gpPerHitTaken') * resist * mhc * eatt + M('gpPerRegen') / 100 / NUM * regen * (regen > 0 ? Math.min(1, 1.1 * Math.max(0, d - steal - raw) / regen) : 0)); if (task && M('coinsPerLifesteal')) items.set(T.coins, (items.get(T.coins) || 0) + drain / NUM * M('coinsPerLifesteal') / 100)
    // prayer points per second
    let pp = 0, ppn = 0; if (v.pr.length) { const c = n => n > 0 ? Math.max(1, Math.floor((n + M('flatPrayerPointCost')) * (1 + M('prayerPointCost') / 100))) : 0; for (const p of v.pr) { const q = T.prayers[p]; pp += c(q.pl) * att + c(q.en) * eatt + c(q.re) * ticks; ppn += (q.pl > 0 ? att : 0) + (q.en > 0 ? eatt : 0) + (q.re > 0 ? ticks : 0) } pp *= 1 - Math.min(80, Math.max(0, M('prayerPointPreservationChance'))) / 100 }
    let pot = 0; if (v.pot >= 0) { const c = T.cpots[v.pot], on = { PlayerAttack: att, EnemyAttack: eatt, PlayerHitpointRegeneration: ticks, PrayerPointConsumption: ppn, FoodEaten: need / 500 }[c.on]; pot = on / (c.charges + M('flatPotionCharges')) * (1 - Math.min(80, M('potionChargePreservationChance')) / 100) }
    const marks = []; T.fam.forEach((f, n) => { let w = 0; for (const s of f.skills) w += T.styles[a.style].gain.some(z => z[0] === s) || s === this.HP || s === this.PRAY && v.pr.length ? 1 : s === this.SLAY ? share : 0; if (w) marks.push([n, w * (v.fam.length && v.fam.some(q => T.cfam[q].mark === n) ? 2 : 1) * att * hc * Math.min(1, iv / f.d / 100)]) })   // rolled for every hit
    const x0 = xp.get(a.skill) || 0; xp.delete(a.skill); return { own, marks, kps, need, att, ppn, dmg, xp: x0, xp2: [...xp], gp: gp + hitgp, hitgp, items, sn: sn * kps, cast: cu ? Math.max(1, tk * lost * 1000 / turn3 + 0.5) * kps : 0, pres: 1 - Math.min(80, Math.max(0, M('summoningChargePreservationChance'))) / 100, pp, pot, ammo: 1 - Math.min(80, Math.max(0, M('ammoPreservationChance'))) / 100, rune: 1 - Math.min(80, Math.max(0, M('runePreservationChance'))) / 100, prov: M('doubleRuneProvision') ? 2 : 1, stats: { acc, mh, minh, iv, hc: hc, ev, hp, red, mhc, eatt, tk, raw, regs, ch: Math.max(1, (hp - Math.min(hp, big) / 2) / (1 + M('foodHealingValue') / 100) / NUM) } }      // ch: more than this a piece of food cannot heal, it is eaten when the next hit could kill
  }
  /* mean number of turns to take hp away; mix = [chance, least, most damage] of a turn, the rest misses */
  attacksMix(hp, mix) {
    const N = 300, u = Math.max(1, hp / N), n = Math.ceil(hp / u - 1e-9), E = new Float64Array(n + 1), S = new Float64Array(n + 2); let P = 0; for (const z of mix) P += z[0]; if (!(P > 0)) return Infinity
    for (let h = 1; h <= n; h++) { let s = 1; for (const [p, a, b] of mix) { const lo = Math.max(1, Math.round(a / u)), hi = Math.max(lo, Math.round(b / u)), t = h - lo; if (t >= 1) s += p * (S[t + 1] - S[Math.max(1, h - hi)]) / (hi - lo + 1) } E[h] = s / P; S[h + 1] = S[h] + E[h] }
    return E[n]
  }
  specWorth(ws, iv) { const z = this.special(ws, { acc: 5000, mh: 300, minh: 1, hc: this.hit(5000, 5000), iv, miv: 3000, fac: 1, hp: 700, mhp: 1500, eva: 5000, at: 'melee', mag: 60 }); return 1500 / (this.hit(5000, 5000) * 150.5) / z.turns * iv / z.iv }
  /* special attacks of the weapon: {hc, iv = mean time of a turn, time = factor on the kill time, life = lifesteal in %, enemy = share of the turns the monster keeps} */
  special(ws, f) {
    const n = Math.max(1, f.mhp / (f.hc * (f.minh + f.mh) / 2 * f.fac)), fill = (q, mx) => { let s = 0; const k = Math.max(1, Math.min(200, Math.round(n))); for (let i = 0; i < k; i++) s += mx === 1 ? 1 - (1 - q) ** i : Math.min(mx, q * i); return s / k }; let acc = f.acc, iv = f.iv, mh = f.mh, eva = f.eva, life = 0
    const cb = ws.find(x => x.fx.some(z => z[0] === 'combo')); if (cb) {      // combo: a stack with every hit of this attack, all gone with the first miss
      const [, , sz, mx] = cb.fx.find(z => z[0] === 'combo'), pn = Math.max(0, 1 - ws.reduce((s, x) => s + x.p, 0)), k = Math.max(1, Math.min(60, Math.round(n))); let miss = pn * (1 - f.hc), s = new Float64Array(mx + 1), sum = 0; for (const x of ws) if (x !== cb && !x.cant) miss += x.p * (1 - f.hc ** x.n); s[0] = 1
      for (let i = 0; i < k; i++) { for (let j = 1; j <= mx; j++) sum += s[j] * j; let c = s; for (let h = 0; h < cb.n; h++) { const d = new Float64Array(mx + 1); d[0] = 1 - f.hc; for (let j = 0; j <= mx; j++) d[Math.min(mx, j + 1)] += c[j] * f.hc; c = d } const o = new Float64Array(mx + 1); o[0] = miss; for (let j = 0; j <= mx; j++) o[j] += (1 - cb.p - miss) * s[j] + cb.p * c[j]; s = o }
      mh *= 1 + (sz.maxHit || 0) * sum / k / 100; acc *= 1 + (sz.accuracyRating || 0) * sum / k / 100; iv = Math.max(250, iv + (sz.flatAttackInterval || 0) * sum / k)
    }
    for (const x of ws) for (const [k, ch, sz, mx] of x.fx) { const q = x.p * ch * (x.cant ? 1 : f.hc); if (k === 'stack') { const s = fill(k === 'stack' ? x.p * ch : q, mx); iv += (sz.flatAttackInterval || 0) * s; acc *= 1 + (sz.accuracyRating || 0) * s / 100; mh *= 1 + (sz.maxHit || 0) * s / 100 } else if (k === 'weak') eva *= 1 + (sz[f.at + 'Evasion'] || sz.evasion || 0) / 100 * fill(q, 1); else if (k === 'haste') iv *= 1 + Math.min(1, x.p * mx) * sz / 100 }
    const hc = f.hc * this.hit(acc, eva) / this.hit(f.acc, f.eva), avg = hc * (f.minh + mh) / 2; let p0 = 1, D = 0, tt = iv, stun = 0, slow = 0, open = 0; const dots = []
    for (const x of ws) p0 -= x.p; D = Math.max(0, p0) * avg; const mix = [[Math.max(0, p0) * hc, f.minh, mh]]
    for (const x of ws) {
      const c = x.cant ? 1 : hc, amps = x.dmg.filter(z => z[0] === 'Normal'); let h = 0; tt += x.p * (x.n - 1) * x.d * 1000
      if (amps.length > 1) h = amps.reduce((s, z) => s + z[1], 0) / 100 * (f.minh + mh) / 2 / x.n; else for (const [k, u] of x.dmg) h += k === 'Normal' ? u / 100 * (f.minh + mh) / 2 : k === 'AFixed' ? u * NUM : k === 'AMaxHit' || k === 'AMaxHitScaledByHP' ? u / 100 * mh * (k === 'AMaxHit' ? 1 : 0.6) : k === 'AMagicScaling' ? u / 100 * (f.mag + 1) * NUM : k === 'AFixedPlusMaxHit50' ? u * NUM + mh / 2 : k === 'APoisonMax35' ? (u + 15) / 100 * (f.minh + mh) / 2 : 0
      const fix = x.dmg.length && x.dmg[0][0] !== 'Normal' && x.dmg[0][0] !== 'APoisonMax35', am = h / ((f.minh + mh) / 2); mix.push([x.p * (1 - (1 - c) ** x.n), fix ? h * x.n * c : am * f.minh * Math.max(1, x.n * c), fix ? h * x.n * c : am * mh * (x.n > 1 ? Math.max(1, 0.5 + x.n * c / 2) : 1) + (x.n > 1 ? 0 : 0)])
      D += x.p * x.n * c * h; life += x.p * x.n * c * h * x.life / 100
      for (const [k, ch, sz, tn] of x.fx) { const q = x.p * (1 - (1 - c * ch) ** x.n); if (k.startsWith('dot')) dots.push([q, k === 'dotDamageDealt' || k === 'dotRend' ? sz / 100 * h : k === 'dotFixed' ? sz * NUM : Math.min(1000, sz / 100 * f.mhp * (k === 'dotCurrentHP' ? 0.55 : 1)), tn]); else if (k === 'stun') { stun += q * tn * (f.stun || 1); open += q * tn * (f.stun || 1) * 30 } else if (k === 'slow') slow += Math.min(1, q * tn) * sz / 100; else if (k === 'open') open += q * tn * sz }
    }
    const hits = D; for (const [q, x, s] of dots) { const l = q / (tt / 1000); D += tt / 1000 * x * l / (1 + l * s) }      // damage over time gives no XP
    const off = stun * f.miv / tt; D *= 1 + open * f.miv / tt / 100 / (1 + off); const turns = Math.max(f.mhp / (D * f.fac), this.attacksMix(f.mhp, mix.map(([p, a, b]) => [p, Math.max(1, a * f.fac), Math.max(1, b * f.fac)])) * mix.reduce((s, [p, a, b]) => s + p * (a + b) / 2, 0) / D); return { hc, iv: tt, D, turns, direct: this.raw || !D ? 1 : hits / D, life: 100 * life / D, enemy: 1 / ((1 + off) * (1 + slow)) }
  }
  /* mean loss by rounding down x * g for whole x around mean */
  floorLoss(mean, g) { if (g === 1) return 0; const lo = Math.max(1, Math.round(mean * 0.5)), hi = Math.max(lo, Math.round(mean * 1.5)), st = Math.max(1, Math.floor((hi - lo) / 30)); let s = 0, n = 0; for (let x = lo; x <= hi; x += st, n++) s += x * g + 1e-9 - Math.floor(x * g + 1e-9); return s / n }
  /* mean number of whole enemy attacks in a fight of n (mean) player attacks, r = player interval / enemy interval; a tie counts */
  enemyAttacks(n, r) {
    if (Math.abs(r - Math.round(r)) < 1e-9) return n * r
    const w = n * 0.6, lo = Math.max(1, Math.ceil(n - w)), hi = Math.max(lo, Math.floor(n + w)), step = Math.max(1, Math.floor((hi - lo) / 40)); let s = 0, f = 0
    for (let k = lo; k <= hi; k += step) { const g = 1 - Math.abs(k - n) / (w + 1); s += g; f += g * (k * r + 1e-9 - Math.floor(k * r + 1e-9)) }
    return Math.max(0, n * r - f / s)
  }
  /* Easy slayer tasks cost nothing to roll: the mod rolls (1 s each) until the monster of the block comes up */
  tierOf(m) { return m.canSlayer ? this.T.slay.findIndex(e => m.clv >= e.lo && m.clv <= e.hi) : -1 }
  /* mean number of rolls until one monster of the tier comes up again: the others that can be assigned (areas that are open) */
  rolls(st, tier) { const l = this.tierMon[tier]; let k = tier + '|'; const L = st.xp[this.SLAY]; for (const rq of l) k += rq.every(q => q[0] === 0 ? (q[1] === this.SLAY ? L >= q[2] : st.xp[q[1]] >= q[2]) : this.has(st, q)) ? '1' : '0'; let z = this.avm.get(k); if (z === undefined) { z = 0; for (let n = k.indexOf('|') + 1; n < k.length; n++) z += +k[n]; z = Math.max(1, z - 1); this.avm.set(k, z) } return z }
  spell(st, L, any) { let b = null; for (const s of this.T.spells) if (s.level <= L && (!b || s.max > b.max) && (any ? s.runes.every(r => any(r[0])) : s.runes.every(r => st.items[r[0]] > 1e-9))) b = s; return b }
  /* rate record of a fight at st, or a string saying what is missing. free: food, runes and ammunition are at hand (for estimates), free.open: also what the variant requires. c = variant */
  fight(st, a, lvA = this.levels(st), eq = this.worn(st), ek = eq.join(','), free = null, c = 0) {
    const T = this.T, at = T.styles[a.style].at, v = this.vars[c]; let sp = null, food = -1, bone = -1
    if (at === 'magic') { sp = this.spell(st, lvA[this.cs.indexOf(this.MAG)], free); if (!sp) return 'runes' }
    if (!free?.open) for (const q of v.reqs) if (!this.has(st, q)) return 'req'; if (at !== 'magic' && (v.aur >= 0 || v.cur >= 0) || v.con >= 0 && T.ccons[v.con].at && T.ccons[v.con].at !== at) return 'no'
    const tier = this.tierOf(T.mon[a.mon]), others = tier === 0 || tier > 0 && v.task ? this.rolls(st, tier) : 0; if (v.task && (tier < 0 || lvA[this.cs.indexOf(this.SLAY)] < T.slay[tier].level)) return tier < 0 ? 'no' : 'slayer'; if (tier === 0 && v.task) return 'no'
    if (!free) {
      let b = -1; for (const [i, h] of T.food) { const q = st.items[i]; if (q >= 0.5 && q * h >= b) { b = q * h; food = i } } if (this.meal >= 0 && st.items[this.meal] >= 0.5) food = this.meal
      if (v.pr.length) { b = 0; for (const [i, h] of T.bonepts) { const q = st.items[i]; if (q > 1e-9 && q * h > b) { b = q * h; bone = i } } if (bone < 0) return 'bones' }
      if (v.pot >= 0 && !(st.items[T.cpots[v.pot].i] > 1e-9)) return 'potion'; for (const i of v.items) if (!(st.items[i] > 1e-9)) return 'extra'
    }
    const om = this.ownMods(st), k = `${a.key}|${lvA.join()}|${ek}|${sp ? sp.id : ''}|${free ? 'F' : food}|${om.id}|${c}|${bone}|${others}`; let r = this.fc.get(k); if (r) return r
    r = this.fight_(a, lvA, eq, ek, sp, at, food, free, om, v, bone, others); const Z = T.mon[a.mon].area; if (Z && Z.heal && typeof r === 'string') { const l = this.calm(lvA, eq); if (l) r = this.fight_(a, lvA, l, ek + '~', sp, at, food, free, om, v, bone, others) } if (this.fc.size > (+process.env.FC || 25000)) this.fc.clear(); this.fc.set(k, r); return r
  }
  calm(lvA, eq) {      // lost because the monster heals: in every slot with such a piece only those that negate most of it
    const T = this.T, neg = this.neg_ ||= T.eq.map(e => (e.mods.find(z => z[0] === 'flatSlayerAreaEffectNegation') || [0, 0])[1]), top = new Map(); for (const n of eq) { const e = T.eq[n]; if (neg[n] > 0 && e.reqs.every(([s, q]) => q <= (lvA[this.cs.indexOf(s)] ?? 1))) top.set(e.slot, Math.max(top.get(e.slot) || 0, neg[n])) }
    return top.size ? eq.filter(n => !top.has(T.eq[n].slot) || neg[n] === top.get(T.eq[n].slot)) : null
  }
  fight_(a, lvA, eq, ek, sp, at, food, free, om, v, bone, others, tank = 0) {      // tank: lost with the strongest gear, so once more with more and more weight on damage reduction, 3 = as much as there is
    const [stats, worn, wm] = this.dress(lvA, eq, ek, a.style, this.areaItem(a), tank, a.dung === undefined ? 0 : this.T.dung[a.dung].wear || 1); let am = -1
    if (at !== 'melee') { const w = worn.find(e => e.slot === 'Weapon' || e.thrown); if (!w) return 'bow'; if (at === 'ranged') am = w.thrown ? w.i : (worn.find(e => e.slot === 'Quiver') || { i: -1 }).i }
    const ws = this.raw ? null : (worn.find(e => e.slot === 'Weapon' || e.thrown) || { spec: null }).spec || null, ml = [wm, om.m, v.m], f = a.dung === undefined ? this.duel(a, lvA, stats, sp, ml, v, ws, others) : this.run(a, lvA, stats, sp, ml, v, ws); if (!f) return tank > 2 ? 'no' : this.fight_(a, lvA, eq, ek, sp, at, food, free, om, v, bone, others, tank + 1)
    if (f.need > 1e-12 && food < 0 && !free) return 'food'
    const it = new Map(f.items), eat = f.need > 1e-12, use = (i, q) => it.set(i, (it.get(i) || 0) - q)
    if (eat && !free) use(food, f.need / (Math.min(this.foodHeal[food], f.stats.ch) * NUM))
    if (sp) { const pv = new Map(); for (const e of worn) if (e.prov) for (const [i, q] of e.prov) pv.set(i, (pv.get(i) || 0) + q * f.prov); for (const [l, n] of [[sp.runes, f.att], [v.casts[0] ? v.casts[0].runes : [], f.att], [v.casts[1] ? v.casts[1].runes : [], f.cast]]) for (const [i, q] of l) use(i, Math.max(1, q - (pv.get(i) || 0)) * n * f.rune) }
    if (am >= 0) use(am, f.att * f.ammo); if (v.con >= 0) { const c = this.T.ccons[v.con]; use(c.i, c.on === 'att' ? f.att : c.on === 'pray' ? f.ppn : f.att * (v.casts[0] ? 2 : 1) + (v.casts[1] ? f.cast : 0)) } if (f.pot > 0) use(this.T.cpots[v.pot].i, f.pot); if (f.sn > 0) for (const n of v.fam) use(this.T.cfam[n].i, f.sn * v.each * f.pres); if (v.casts[0] && v.casts[0].item >= 0 && !worn.some(e => e.i === v.casts[0].item)) return 'no'; if (f.pp > 0 && !free) use(bone, f.pp / this.bonePt[bone])
    return this.pack({ aps: f.kps, xp: f.xp, gp: f.gp, xp2: f.xp2, marks: f.marks, mxp: 0, pool: 0, need: f.need / NUM, pp: f.pp, eat, worn: worn.map(e => e.i), pas: worn.pas ? worn.pas.i : -1, task: others > 0, stats: f.stats }, it)
  }
  /* a whole dungeon: its monsters one after another, no loot but the chest at the end; kps = dungeons per second */
  run(a, lvA, stats, sp, ml, v, ws) {
    const T = this.T, D = T.dung[a.dung], L = []; let t = 0; for (const [m, n] of D.mons) { const f = this.duel({ mon: m, style: a.style, skill: a.skill, slayer: false, dun: !D.wear }, lvA, stats, sp, ml, v, ws); if (!f) return null; L.push([f, n / f.kps, m, n]); t += n / f.kps }
    const o = { ...L[0][0], kps: 1 / t, items: new Map() }, xp = new Map(); for (const k of ['need', 'att', 'xp', 'pp', 'ppn', 'pot', 'sn', 'cast']) o[k] = L.reduce((s, [f, d]) => s + f[k] * d, 0) / t
    for (const [f, d] of L) for (const [k, x] of f.xp2) xp.set(k, (xp.get(k) || 0) + x * d / t); o.xp2 = [...xp]; const mk = new Map(); for (const [f, d] of L) for (const [k, x] of f.marks) mk.set(k, (mk.get(k) || 0) + x * d / t); o.marks = [...mk]; const boss = L[L.length - 1]; o.gp = (D.wear ? L.reduce((s, [f, d]) => s + (f.gp - f.hitgp) * d, 0) : (boss[0].gp - boss[0].hitgp) / boss[0].kps) / t + L.reduce((s, [f, d]) => s + f.hitgp * d, 0) / t
    let dbl = 1; { let x = 0; for (const m of ml) x += (m.globalItemDoublingChance || 0) + (m.combatLootDoublingChance || 0); dbl += Math.min(100, Math.max(0, x)) / 100 } for (const [i, q] of D.loot) o.items.set(i, q * dbl / t); if (D.bones) for (const [, , m, n] of L) { const b = T.mon[m].bones; if (b) o.items.set(b[0], (o.items.get(b[0]) || 0) + b[1] * n * dbl / t) } this.unpack(o.items); o.items.set(D.done, 1 / t); o.stats = { ...o.stats, ch: Math.min(...L.map(z => z[0].stats.ch)) }; if (D.use) for (const [i, q] of D.use) o.items.set(i, -q / t); return o
  }
  lap(st, ci = 0, gear = NONE) {                                      // agility course: all built obstacles in turn
    let L = this.lapC; if (!L || L.own !== st.own || L.gear !== gear || L.ci !== ci) {      // kept while the obstacles stay: buy() clears it
      const T = this.T, l = []; for (let n = 0; T.obst[n]; n++) { const g = T.obst[n].find(g => st.own[g]); if (g === undefined) break; l.push(T.acts[T.obs[g]]) } if (!l.length) return null; L = this.lapC = { own: st.own, gear, ci, l, z: l.map(a => { a.idx ??= 0; return this.ctx(st, a, ci, gear) }) }
    }
    const l = L.l, rs = L.z.map(z => this.at(z, st)), lap = rs.reduce((x, r) => x + 1 / r.aps, 0), it = new Map(), mk = new Map(), t = { aps: 1, xp: 0, gp: 0, pool: 0, mxp: 0, xp2: [], per: [], pcap: 1 }
    rs.forEach((r, n) => { const f = 1 / r.aps / lap; t.xp += r.xp * f; t.gp += r.gp * f; t.pool += r.pool * f; t.pcap = r.pcap; for (let q = 0; q < r.n; q++) it.set(r.it[q], (it.get(r.it[q]) || 0) + r.iq[q] * f); for (const [i, q] of r.marks) mk.set(i, (mk.get(i) || 0) + q * f); t.per.push([l[n].m, r.mxp * f]) })
    t.marks = [...mk]; return this.pack(t, it)
  }
}
const NONE = [], SBOW = { rangedStrengthBonus: 33 }, RON = []
const MODEL = 12                                    // 12: upgrades for 50'000'000 GP behind the dungeons of the gods, better ammunition only in lots; 11: two trees at once, +150 % base experience for runes, bonfires, potions for agility, runes and bonfires, equipment for agility; 10: only what no goal can use is sold, money comes from blocks for money; 9.8: weapons with a combo get faster and less exact with every stack; 9.6: monsters that heal every few turns, shields, stuns start an attack over, items an area asks for take a slot; 9.4: food heals no more than what is missing; 9.2: strongholds, stacks of Ahrenia; 9: Slayer Crossbow, Stormsnap, familiar pairs with resistance; 8: familiars, auroras and curses in fights; 7: tablets are used up by their own and by their synergy's event; 6: Into the Mist, monsters that heal, combos; 4: slayer tasks, coins, upgrades, dungeons; 5: marks, armour for hard fights; rises when plans of an older model are no longer comparable (2: fights with all bonuses, prayers, potions; 3: special attacks of monsters and weapons)
const modelOf = g => g.mxp.length ? MODEL + 0.1 : MODEL      // of a goal; +0.1: the pool is spent on masteries in an order that no longer changes with the search
module.exports = { link, SUMXP, MODEL, modelOf, Core, Short, NUM, BIG }
