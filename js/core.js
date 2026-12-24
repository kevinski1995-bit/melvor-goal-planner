'use strict'
/* Rate model and block simulation: the JavaScript twin of model.rates / bound3.finish_rates / fights.rates / improve.Env.play.
   T = tables (js/tables.json; in the mod built from the game's registries). Everything is expected value ("mean model"). */
const NUM = 10, BIG = 1e18
class Short { constructor(k, kind, what = 0, amt = 0) { this.k = k; this.kind = kind; this.what = what; this.amt = amt } }
const AGAINST = { melee: 'flatResistanceAgainstMelee', ranged: 'flatResistanceAgainstRanged', magic: 'flatResistanceAgainstMagic' }, REGEN = { melee: 'flatHPRegenBasedOnMeleeMaxHit', ranged: 'flatHPRegenBasedOnRangedMaxHit', magic: 'flatHPRegenBasedOnMagicMaxHit' }, SUMXP = L => L / ((L + 10) / 10)      // XP per second and tablet
/* adds up modifiers. A name with @ counts only for a share of the fight and is kept apart as [share, name, value], E. in front marks those of the enemy */
const addm = (m, l) => { for (const [k, x] of l) { const c = k.indexOf('@'); if (c > 0) { m.cnd = [...(m.cnd || []), [k.slice(c + 1), k.slice(0, c), x]]; continue } if (k[1] === '.') m.E = 1; else if (k.startsWith('ignore:')) m.ign = 1; m[k] = (m[k] || 0) + x } }
/* n numbers (of x) in a plain array of doubles, the way a state keeps them. Typed arrays lie outside the heap of V8, which starts a full collection for every 64 MB of them: that was a third of the time of a long plan */
const BLANK = new Map(), dbls = (x, n = x.length) => { let t = BLANK.get(n); if (!t) { t = []; for (let i = 0; i < n; i++) t.push(0.5); BLANK.set(n, t) } const a = t.slice(); for (let i = 0; i < n; i++) a[i] = x ? x[i] : 0; return a }, twin = x => Array.isArray(x) ? x.slice() : dbls(x)
const TURNS = new Float64Array(302), HITP = new Float64Array(64), HITL = new Int32Array(64), HITH = new Int32Array(64)      // attacksMix: TURNS[1] stays 0
const r50 = x => Math.max(250, Math.floor(x / 50) * 50)      // the game rounds down to ticks of 50 ms, also when the computer makes 6699.999 out of 6700
/* The fight of Core.brawl. Plans with such fights spend most of their time here: numbers only, in tables that stay the same, so that all of it becomes one piece of machine code, and the random numbers come from a table */
const ON = new Float64Array(5), HOW = new Float64Array(5), ENDS = new Float64Array(3), TAKES = new Float64Array(3), ME = new Float64Array(5), SUM = new Float64Array(6), ODDS = 1 << 19; let DICE = null      // ME: own hitpoints, time they are counted up to, food, damage, what comes back per ms
const throws = () => { const a = new Float32Array(ODDS); let s = 1; for (let i = 0; i < ODDS; i++) { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; a[i] = ((t ^ t >>> 14) >>> 8) / 16777216 } return a }
const flow = t => { const seen = ME[1]; let y = ME[4] * (t - seen); for (let k = 0; k < 3; k++) if (ENDS[k] > seen) { const x = TAKES[k] * (Math.min(ENDS[k], t) - seen); y -= x; ME[3] += x } ME[1] = t; let o = Math.min(1, ME[0] + y); if (o <= 0) { ME[2]++; o++ } ME[0] = o }      // what comes back while the hitpoints are full is lost
const hurt = d => { ME[3] += d; let o = ME[0]; if (d >= o) { ME[2] += 1 - o; o = 1 } ME[0] = o - d }      // food comes with the hit that would kill and fills them up
const which = (l, n, w, u) => { for (let i = 0; i < n; i++) if ((u -= l[i * w]) < 0) return i * w; return -1 }
const bout = (p, N, own, miv, hc, size, moves, foes, gain, stacks, self, most = 1.2e5) => {
  if (!DICE) { DICE = throws(); bout(0.4, 2, 3000, 2800, 0.7, 1e-4, [[0.2, 1, 0, 0, 500, 400, null, [1.1, 0], null, null, 0], [0.2, 5, 150, 0, 300, 200, null, [1.1, 1], null, [0.5, 2, 0.3], 0], [0.2, 1, 50, 1, 500, 400, null, [1.1, 0], [0.5, 0.5, 2, 0.25], null, 0], [0.2, 3, 300, 1, 400, 300, [1, 2, 3], [1.1, 0], null, null, 0], [0.2, 1, 50, 1, 900, 400, null, [1.1, 0], null, null, 2]], [[0.2, 1, 50, 0.8, [[0, 0.5, 2, 0.2], [1, 0.5, 2, 0.1], [2, 0.5, 1, 2]], 0.1, 0.2, 0.1, 0, 0], [0.2, 3, 300, 0.8, [[3, 1, 2, 0.7], [4, 1, 2, 0.5, 0.8]], 0.1, 0.1, 0, 0.05, 1], [0.3, 1, 50, 1, [[5, 0.5, 9000, 0.1], [6, 0.5, 9000, 0.1], [7, 0.5, 9000, 0.1], [8, 0.5, 9000, 0.1]], 0.1, 0.3, 0, 0.05, 0], [2, 1, 0, 0.7, [], 0.01, 0.3, 0, 0, 0]], 0.01, [0.2, 5], [0.1, 1e-6, 3000, 1.3, 0.03, 0.05], 2e4) }      // once with everything that can happen: machine code made for a part of it is thrown away whenever something new comes
  const nm = moves.length, nf = foes.length, H = Math.max(...moves.map(m => m[1])), m = new Float64Array(nm * 16), amps = new Float64Array(nm * H).fill(1), f = new Float64Array(nf * 11), fx = new Float64Array(6 * foes.reduce((s, x) => s + x[4].length, 0) + 6), dice = DICE, odds = ODDS - 1, each = stacks[0], top = stacks[1], mine = !!self
  moves.forEach((x, i) => { m.set([x[0], x[1], x[2], +!!x[3], x[4] * size * (x[10] || 1), x[10] ? 0 : x[5] * size, +!!x[10], x[7] && x[7][0] ? 1 / x[7][0] : 0, +!!(x[7] && x[7][1]), ...(x[8] ? [x[8][0], 1 + x[8][1], 1 + x[8][3], x[8][2]] : [0, 1, 1, 0]), ...(x[9] ? [x[9][0], x[9][1] + 1, x[9][2]] : [0, 0, 0])], i * 16); if (x[6]) { const s = x[6].length / x[6].reduce((a, b) => a + b, 0); x[6].forEach((y, k) => { amps[i * H + k] = y * s }) } })      // 0 share, 1 hits, 2 ms between, 3 sure, 4 damage, 5 range, 6 by the own hitpoints, 7 stacks, 8 starts them, 9 stun, 10 more damage, 11 without the effect of the attack, 12 turns, 13 slow, 14 turns, 15 by
  let e = 0; foes.forEach((x, i) => { f.set([x[0], x[1], x[2], x[3], x[5], Math.max(0, x[6] - x[5]), x[7], x[8], +!!x[9], e, e + 6 * x[4].length], i * 11); for (const [k, q, n, a, b] of x[4]) { fx.set([k, q, n, a, b || 0, k > 7 ? 2 : k > 4 ? k - 5 : 0], e); e += 6 } })      // 0 share, 1 hits, 2 ms between, 3 lands, 4 least, 5 range, 6 of what is left, 7 more while bleeding, 8 gives way, 9 to 10 effects: kind, chance, turns, size, size 2, damage over time
  const life = mine ? self[0] : 0, pause = mine ? self[2] : 0, worse = mine ? self[3] : 1, cold = mine ? self[4] : 0, thorn = mine ? self[5] || 0 : 0, usual = (nf - 1) * 11, base = r50(miv + 0.5); let r = 0, T = 0, D = 0, K = 0, a = 0, less = 1, came = 0, met = 0; ME.fill(0); ME[0] = 1; ME[4] = mine ? self[1] : 0
  while (K < 4000 && a < (K ? most : 2e4)) {
    ON.fill(0); ENDS.fill(0); ME[1] = 0; ME[0] = Math.min(1, ME[0] + ME[4] * pause); let h = 1, x = Math.max(0, which(m, nm, 16, dice[r++ & odds])), i = 0, w = 0, to = r50(own + 0.5), sl = 0, ss = 0, te = base, y = which(f, nf, 11, dice[r++ & odds]), j = 0, c = 0, st = 0, amp = 1, held = 0, frail = 0, plain = 1, fresh = true
    for (;;) if (to <= te) {      // a hit of the player, or a turn that a stun takes
      if (!held) {
        if (!i) fresh = true; a++; if (m[x + 3] || st || dice[r++ & odds] < (ON[4] ? hc * HOW[4] : hc)) {
          if (mine) flow(to); let d = m[x + 6] ? m[x + 4] * ME[0] : m[x + 4] + m[x + 5] * (2 * dice[r++ & odds] - 1); d *= amps[(x >> 4) * H + i] * amp; if (m[x + 7]) d *= (1 + each * w) * m[x + 7]; if (ON[4]) d *= less; if (d > h) d = h; D += d; h -= d
          if (thorn && fresh) { const v = Math.max(0, Math.min(d * thorn, ME[0] - 1e-4)); ME[3] += v; ME[0] -= v } fresh = false; if (life) ME[0] = Math.min(1, ME[0] + d * life); if (w || m[x + 8]) w = Math.min(top, w + 1); if (h <= 1e-9) { T += to; K++; break }
          if (m[x + 12] && !st && dice[r++ & odds] < m[x + 9]) { st = m[x + 12]; if (!frail) frail = st + 1; amp = m[x + 10]; plain = m[x + 11]; te = to + r50(miv * (1 + (ON[3] ? HOW[3] - 1 : 0) + (sl ? ss : 0)) + 0.5) - 50 }
          if (m[x + 14] && !sl && dice[r++ & odds] < m[x + 13]) { sl = m[x + 14]; ss = m[x + 15] }
        } else w = 0
        if (++i < m[x + 1]) { to += m[x + 2]; continue } if (a >= (K ? most : 2e4)) { T += to; break } x = Math.max(0, which(m, nm, 16, dice[r++ & odds])); i = 0
      } else held--
      if (cold && ON[1]) { flow(to); hurt(cold * ME[0]) } if (ON[0]) ON[0]--; if (ON[1]) ON[1]--; if (ON[2]) ON[2]--; to += r50(own * (1 + (ON[0] ? HOW[0] : 0) + (ON[1] ? HOW[1] : 0)) + 0.5)
    } else {      // a hit of the monster, or a turn that a stun takes
      if (frail && !--frail && st) amp = plain; if (st) { if (!--st) amp = 1 } else {
        if (y >= 0) {
          const hit = held > 0 || f[y + 3] >= 1 || dice[r++ & odds] < f[y + 3]; came++; if (hit) { met++; if (mine) { flow(te); let d = f[y + 4] + f[y + 6] * ME[0]; if (f[y + 5]) d += f[y + 5] * dice[r++ & odds]; if (ENDS[2] > te) d += f[y + 7]; hurt(held ? d * worse : d) } }
          for (let n = f[y + 9]; n < f[y + 10]; n += 6) { const k = fx[n], q = fx[n + 1]
            if (k > 4) { const v = fx[n + 5]; if (hit && ENDS[v] <= te && (k < 8 || ENDS[0] > te) && (q >= 1 || dice[r++ & odds] < q)) { ENDS[v] = te + fx[n + 2]; TAKES[v] = fx[n + 3] / fx[n + 2] } }
            else if (!ON[k] && (k > 2 ? !j : hit) && (q >= 1 || dice[r++ & odds] < q)) { if (k === 2) { held = fx[n + 2]; i = 0; x = Math.max(0, which(m, nm, 16, dice[r++ & odds])); ON[2] = fx[n + 3]; to = te + r50(own * (1 + (ON[0] ? HOW[0] : 0) + (ON[1] ? HOW[1] : 0)) + 0.5) - 50 } else { ON[k] = fx[n + 2] + 1; HOW[k] = fx[n + 3]; if (k === 4) less = fx[n + 4] } } }
          if (++j < f[y + 1]) { te += f[y + 2]; continue }
        }
        h = Math.min(1, h + gain) }
      if (++c % N === 0) h = Math.min(1, h * (1 + p)); if (ON[3]) ON[3]--; if (ON[4]) ON[4]--; if (sl) sl--; j = 0; y = -1
      if (!st) { y = which(f, nf, 11, dice[r++ & odds]); if (y >= 0 && f[y + 8]) for (let n = f[y + 9]; n < f[y + 10]; n += 6) if (fx[n] > 4 ? ENDS[fx[n + 5]] > te : ON[fx[n]]) { y = usual; break } } te += r50(miv * (1 + (ON[3] ? HOW[3] - 1 : 0) + (sl ? ss : 0)) + 0.5)
    }
  }
  SUM.set([T, D, ME[2], came, met, ME[3]]); return K      // (divided by whoever asks: what comes after the loop would be compiled anew every time)
}

/* what js/extend.js leaves out because it is the same in several places: two trees have the bonuses of their first one, obstacles the variants (potion) and the equipment of the course */
const link = T => {
  if (!T.ext || T.linked) return T; for (const a of T.acts) if (a.pair) { const [x, y] = a.pair.map(n => T.acts[n]); for (const k of ['boost', 'mast', 'pool', 'fams', 'gear', 'combos', 'sets', 'rare']) if (x[k]) a[k] = x[k]; a.two = [x, y] } else if (a.rota) { a.turns = a.rota.map(n => T.acts[n]); for (const k of ['boost', 'mast', 'pool', 'fams', 'gear', 'combos', 'sets', 'rare']) if (a.turns[0][k]) a[k] = a.turns[0][k] }
  const c = [{ name: '', reqs: [], tabs: [], mods: [], use: [], cons: [] }, ...T.agipot]; for (const n of Object.values(T.obs)) if (n !== null && T.acts[n]) T.acts[n].combos = c; Object.defineProperty(T, 'laps', { value: c, enumerable: false }); Object.defineProperty(T, 'linked', { value: true, enumerable: false }); return T
}
const nB_ = T => T.boosts.length, TANK = [3, 15, 60, 1000]      // what a percent of damage reduction counts for in the choice of armour
/* chance that a monster chooses its attack x while the effect of it does not run (x.p counts the attacks it really makes: some give way to a usual one while it runs) */
const draws = (x, turns) => x.normal ? x.p / Math.max(0.05, 1 - x.p * turns) : x.p
/* share of a monster's turns that start under an effect of its attack x on itself: it holds for so many whole turns after the one it is made in and is not started again before. en: share of its turns without a stun */
const active = (x, turns, en = 1) => { const q = draws(x, turns) * en * turns; return q / (1 + q) }
const PER = { dotCurrentHP: 10, dotMaxHP: 4, dotDamageDealt: 20, dotRend: 20, dotDamageTaken: 20, dotFixed: 20, dotPoisoned: 20 }      // hits of damage over time
const PROCS = { Burn: 10, Poison: 4, Bleed: 20, Frost: 2 }      // damage over time comes in so many parts, each rounded down
/* 64 values spread like a normal distribution (quantiles, by bisection of the error function's series) */
/* results by key: when it is full the older half goes, what is asked for again stays */
let RID = 0
const NODBL = Array.from({ length: 64 }, () => 0.5).fill(0)      // short lists of numbers are plain arrays: small typed arrays cost far more to make
class Store {
  constructor(max) { this.max = max; this.a = new Map(); this.b = new Map() }
  get(k) { let r = this.a.get(k); if (r === undefined && (r = this.b.get(k)) !== undefined) this.set(k, r); return r }
  set(k, r) { if (this.a.size >= this.max) { this.b = this.a; this.a = new Map() } this.a.set(k, r) }
}
const SPREAD = (() => { const cdf = x => { let s = x, t = x; for (let n = 1; n < 60; n++) { t *= -x * x / (2 * n) * (2 * n - 1) / (2 * n + 1); s += t } return 0.5 + s / Math.sqrt(2 * Math.PI) }; return Array.from({ length: 64 }, (_, k) => { const p = (k + 0.5) / 64; let a = -4, b = 4; for (let n = 0; n < 50; n++) { const m = (a + b) / 2; if (cdf(m) < p) a = m; else b = m } return (a + b) / 2 }) })()
class Core {
  constructor(T, goal) {
    this.T = link(T); const nI = T.items.length, nS = T.skills.length
    this.nI = nI; this.nS = nS; this.nM = T.mids.length; this.nF = T.marks.length; this.nB = T.boosts.length
    /* summoning: a second mark can only be found once a tablet of the familiar was found. st.marks: up to 1 the first mark (1 = found, no tablet yet), more than 1 once a tablet was made. Mastery says nothing about it, the pool can pay for it before.
       T.found: one value per familiar (order of T.marks) from the save of a running game, 1 = a tablet was found at some time (game.stats.itemFindCount), also one from a Township task */
    this.famOf = new Int32Array(this.nM).fill(-1); this.tabOf = new Int32Array(this.nF).fill(-1); T.fam.forEach((f, n) => { this.famOf[f.m] = n }); for (const a of T.acts) if (a.kind === 'artisan' && a.m >= 0 && this.famOf[a.m] >= 0) this.tabOf[this.famOf[a.m]] = a.out[0][0]
    /* T.pools (from the game mod, may be missing): how far the mastery pool of each skill (order of T.skills) goes in the running game, as a multiple of its plain cap, boni included. 1 = the game's own cap, about 10 with a mod that lets it overflow by +900 %.
       The 95 % step stays a share of the plain cap. What a mastery token gives is counted from the game's own cap */
    this.brim = Float64Array.from({ length: T.skills.length }, (_, i) => T.pools ? Math.max(0, +T.pools[i] || 0) : goal && goal.pools || 0)      // goal.pools: plans that are stored for players with such a mod
    /* crops of the fields: they come from Farming, which is not planned, and otherwise only a few an hour from pickpocketing (apples not at all). The pool may pay the masteries of the dishes made of them only up to a level (planner.js: spendPool, about 94 in Cooking).
       For the levels after that, and for nothing else, the crops count as there, like the herbs; the dishes made of them are not counted */
    this.crop = Uint8Array.from(T.items, id => ['melvorD:Tomatoes', 'melvorD:Strawberries', 'melvorD:Onions', 'melvorD:Cherry', 'melvorD:Sweetcorn', 'melvorD:Carrot', 'melvorF:Apple'].includes(id) ? 1 : 0)
    this.found = Uint8Array.from({ length: this.nF }, (_, f) => T.found && T.found[f] > 0 ? 1 : 0)
    this.sell = this.sellA = Float64Array.from(T.sell); this.xpt = Float64Array.from(T.xpt); this.names = T.skills.map(s => s.split(':')[1]); this.runeSet = new Set(T.items.flatMap((x, i) => /_Rune$/.test(x) ? [i] : []))
    const up = T.boosts[T.logSale]?.sale; this.LS = up ? T.logSale : -1; this.sellB = this.sellA.slice(); if (up) for (const i of T.logs) this.sellB[i] *= 1 + up / 100      // logs sell for more behind a step of the pool
    const most = T.most, dust = ['melvorF:Stardust', 'melvorF:Golden_Stardust'].map(x => T.items.indexOf(x)).filter(i => i >= 0)      // T.most, from the running game: the most of each item that is still of use there
    this.autos = T.auto || []; this.obstSlot = new Int8Array(nB_(T)).fill(-1); for (const [n, l] of Object.entries(T.obst)) for (const g of l) this.obstSlot[g] = +n; this.pillars = T.boosts.map((b, g) => g).filter(g => T.boosts[g].kind === 'agility' && T.boosts[g].group.startsWith('pillar')); this.course_ = Object.keys(T.obst).length
    this.vx = [0]; for (let L = 1, t = 0; L < 200; L++) { t += Math.floor(L + 300 * 2 ** (L / 7)); this.vx.push(Math.floor(t / 4)) }      // experience of the levels above 99
    this.sellable = []; for (let i = 0; i < nI; i++) if (T.sell[i] > 0) this.sellable.push(i)
    this.enough = this.demand(); const E = this.enough.slice(); this.sellable.sort((a, b) => (E[a] === Infinity) - (E[b] === Infinity) || T.sell[a] - T.sell[b]); if (most) for (let i = 0; i < nI; i++) if (most[i] >= 0) this.enough[i] = Math.max(this.enough[i], most[i]); for (const i of dust) this.enough[i] = most && most[i] >= 0 ? most[i] : Infinity      // both kinds of stardust stay until no star of any constellation is missing
    this.sellL = Int32Array.from(this.sellable)
    this.open = new Map(T.open); for (const [i] of goal?.items || []) this.open.delete(i);      // chests are opened at once, but not those that are the goal
    this.mat = new Float64Array(nI); for (const [i, p] of T.mat) this.mat[i] = p
    this.gearItem = new Uint8Array(nI); for (const i of T.gearitems) this.gearItem[i] = 1
    this.swp = T.items.indexOf('upgrade:Dungeon_Equipment_Swapping'); this.swpS = T.items.indexOf('upgrade:Stronghold_Equipment_Swapping'); this.packs = new Map((T.packs || []).map(i => [i, T.open.find(z => z[0] === i)[1]])); this.wares = (T.packs || []).filter(i => T.shop.find(z => z[0] === i)[4][0][0] === T.coins); this.pas = new Uint8Array(nI); for (const i of T.pas) this.pas[i] = 1; this.twoH = new Set(T.twoH || []); this.eqItem = new Uint8Array(nI); for (const e of T.eq) this.eqItem[e.i] = 1
    this.foodHeal = new Float64Array(nI); for (const [i, h] of T.food) this.foodHeal[i] = h; this.foodM = new Int32Array(nI).fill(-1); T.food.forEach(([i], n) => { this.foodM[i] = T.foodM ? T.foodM[n] : -1 }); this.neck = T.items.indexOf('melvorD:Bone_Necklace')
    this.glove = new Map(T.gloves.map(g => [g[0], g])); this.permit = T.permit ?? -1; this.shop = new Map(T.shop.map(g => [g[0], g]))
    this.ms = T.milestones.map(l => this.nextTable(l)); this.mm = T.mm.map(l => this.nextTable(l)); this.mtier = T.mm.map(l => { const t = new Uint8Array(100); for (let L = 1; L < 100; L++) t[L] = l.filter(x => x <= L).length; return t })
    this.unl = T.skills.map((_, s) => { const t = new Float64Array(100); for (let L = 1; L < 100; L++) t[L] = T.ulev[s].filter(x => x <= L).length; return t })
    this.cap = T.nm.map(n => n * 500000)
    this.mOf = T.skills.map((_, s) => T.mskill.map((x, m) => x === s ? m : -1).filter(m => m >= 0))
    this.runes = new Set(T.spells.flatMap(s => s.runes.map(r => r[0]))); this.ammo = new Set(T.eq.filter(e => e.slot === 'Quiver' || e.thrown).map(e => e.i))
    this.cs = T.cs; this.HP = T.skills.indexOf('melvorD:Hitpoints'); this.MAG = T.skills.indexOf('melvorD:Magic'); this.AGI = T.skills.indexOf('melvorD:Agility'); this.SLAY = T.skills.indexOf('melvorD:Slayer'); this.aug = new Set(T.eq.filter(e => e.mods.some(m => m[0] === 'augment')).map(e => e.i))      // aug: weapons that let auroras and curses go with a melee weapon (Miolite Sceptre)
   
    this.THIEV = T.skills.indexOf('melvorD:Thieving'); this.ATT = T.skills.indexOf('melvorD:Attack'); this.STR = T.skills.indexOf('melvorD:Strength'); this.DEF = T.skills.indexOf('melvorD:Defence'); this.RNG = T.skills.indexOf('melvorD:Ranged')
    this.SUM = T.skills.indexOf('melvorD:Summoning'); this.PRAY = T.skills.indexOf('melvorD:Prayer'); this.cboosts = T.boosts.map((b, g) => g).filter(g => T.boosts[g].cm.length); const reg = T.reg || Object.defineProperty(T, 'reg', { value: { vars: [], vn: new Map(), core: this, om: new Map() }, enumerable: false }).reg; this.om = reg.om; this.vars = reg.vars; this.vn = reg.vn
    this.bonePt = new Float64Array(nI); for (const [i, h] of T.bonepts) this.bonePt[i] = h
    this.tierMon = T.slay.map((_, n) => T.acts.filter(a => a.kind === 'combat' && this.tierOf(T.mon[a.mon]) === n && a.style === Object.keys(T.styles)[0])); { const by = new Map(T.acts.filter(a => a.kind === 'combat').map(a => [a.key, a])); this.tierAct = this.tierMon.map(l => Object.fromEntries(Object.keys(T.styles).map(s => [s, l.map(a => by.get(`combat:${a.mon}:${s}`))]))); this.tierMon = this.tierMon.map(l => l.map(a => a.reqs)) } this.avm = new Map();  this.variant([], -1); this.boneList = T.bonepts.map(z => z[0])
    this.ctxs = new Map(); this.fights = null; this.sc = new Map(); this.xc = new Map(); this.gene = 0; this.steps = 0
    this.course = { key: 'AGI', id: 'AGI', skill: this.AGI, kind: 'course', m: -1, reqs: [], inp: [], boost: [], gear: T.agigear || [], ...(T.agisets && T.agisets.length ? { sets: T.agisets } : {}), combos: T.laps || [{ name: '', reqs: [], tabs: [], mods: [], use: [], cons: [] }] }
    this.FM = T.skills.indexOf('melvorD:Firemaking'); this.bankInit()
    if (goal) this.setGoal(goal)
  }
  setGoal(g) {
    this.goal = g; for (const [s, x] of g.fill || []) if (!(x <= this.cap[s] * Math.max(1, this.brim[s]) + 1e-3)) throw new Error(`the mastery pool of ${this.T.skills[s]} never holds ${x}`)
    this.gItem = new Float64Array(this.nI); for (const [i, q] of g.items) this.gItem[i] = q
    this.gXp = new Float64Array(this.nS); for (const [s, x] of g.xp) this.gXp[s] = x
    this.keep = new Float64Array(this.nI); for (const i of [...this.T.keep, ...this.T.read || []]) this.keep[i] = 1
    for (const [i, q] of g.items) this.keep[i] = Math.max(q, this.keep[i]); for (const [i] of this.T.gloves) this.keep[i] = BIG
    this.noBuy = new Uint8Array(this.nB); for (const b of g.buy || []) this.noBuy[b] = 1
  }
  glovePrice(st, i) { return this.glove.get(i)[1] * (this.permit >= 0 && st.items[this.permit] >= 1 ? 0.9 : 1) }
  nextTable(l) { const t = new Uint8Array(100); for (let L = 0; L < 100; L++) { const n = l.find(m => m > L); t[L] = n || 0 } return t }
  /* from a table with the level of every 512th experience point: only the first levels are closer together */
  level(x) { const t = this.xpt; if (x >= t[98]) return 99; if (!(x > 0)) return 1; let L = (this.lev_ ||= this.levels512())[x / 512 | 0]; while (t[L] <= x) L++; return L }
  levels512() { const t = this.xpt, a = new Uint8Array((t[98] / 512 | 0) + 1); let L = 1; for (let i = 0; i < a.length; i++) { while (L < 99 && t[L] <= i * 512) L++; a[i] = L } return a }
  X(L) { return this.xpt[L - 1] }
  /* bank: every kind of item takes a slot, whatever its number; the slots become dear quickly (5'000'000 GP each from the 139th on). What is worn is not in the bank, and every further set of equipment
     holds one more piece for each place */
  bankInit() {
    const T = this.T, F = new Map(); this.lying = Int32Array.from(T.items.map((x, i) => /^(pet|cleared|upgrade|currency|tasks|pack|skill|town|kills):/.test(x) || T.read?.includes(i) ? -1 : i).filter(i => i >= 0)); this.place = new Int8Array(this.nI).fill(-1); const put = (i, s) => { if (!F.has(s)) F.set(s, F.size); this.place[i] = F.get(s) }
    for (const a of T.acts) for (const g of a.gear || []) put(g[0], g[1].startsWith('EnhancementS') ? 'Enhancement3' : g[1]); for (const e of T.eq) if (e.slot !== 'Key') put(e.i, e.slot === 'EnhancementS' ? 'Enhancement3' : e.slot); const TB = new Set(T.cfam.map(z => z.i)); for (const a of T.acts) for (const c of a.combos || []) for (const z of c.tabs) TB.add(z[0]); for (const i of TB) put(i, 'Summon'); for (const [i] of T.food) put(i, 'Food'); this.holds = new Uint8Array(F.size).fill(1); if (F.has('Summon')) this.holds[F.get('Summon')] = 2; this.meals = F.get('Food') ?? -1; if (this.meals >= 0) this.holds[this.meals] = 3      // three places for food, whatever the number of sets
    this.stack = new Uint8Array(this.nI); for (const e of T.eq) if (e.slot === 'Quiver' || e.thrown || e.slot === 'Consumable') this.stack[e.i] = 1; for (const i of TB) this.stack[i] = 1; for (const [i] of T.food) this.stack[i] = 1; for (const a of T.acts) for (const c of a.combos || []) for (const z of c.cons) { this.stack[z[0]] = 1; put(z[0], 'Consumable') } this.worn_ = new Float64Array(F.size); this.slotp = [0]; for (let b = 0; b < 2000; b++) this.slotp.push(this.slotp[b] + Math.min(5e6, Math.floor(2654570 * 50 * (b + 2) / Math.pow(142015, 163 / (122 + b)))))
    this.more = ['shop:melvorD:Extra_Equipment_Set_I', 'shop:melvorF:Extra_Equipment_Set_II', 'shop:melvorF:Extra_Equipment_Set_III'].map(k => T.boosts.findIndex(b => b.key === k)).filter(g => g >= 0); this.tokenI = T.items.indexOf('melvorF:Bank_Slot_Token'); this.giver = T.boosts.findIndex(b => /PillarofGenerosity/.test(b.key))
  }
  /* how many slots a state fills: kinds of items that stay (what may be sold goes at once) and are not worn. sets: with so many sets of equipment */
  filled(st, sets = 1 + this.more.reduce((t, g) => t + st.own[g], 0)) {
    let n = 0; const it = st.items, W = this.worn_.fill(0), L = this.lying; for (let z = 0; z < L.length; z++) {
      const i = L[z], h = it[i]; if (!(h > 1e-9) || i === this.tokenI) continue; const k = h - this.spare(st, i); if (!(k > 1e-9)) continue; const q = k < 1 ? k : 1, s = this.place[i]; n += q
      if (s >= 0 && (k <= 1 + 1e-6 || this.stack[i])) { const d = Math.min(q, this.holds[s] * (s === this.meals ? 1 : sets) - W[s]); if (d > 0) { W[s] += d; n -= d } }
    } return n
  }
  slots(st) { return 20 + (this.lease || 0) + st.bank + (this.tokenI >= 0 ? Math.floor(st.items[this.tokenI] + 1e-6) : 0) + (this.giver >= 0 && st.own[this.giver] ? 10 : 0) }
  root() {
    const z = n => dbls(null, n), s = { bank: 0, xp: z(this.nS), mxp: z(this.nM), pool: z(this.nS), items: z(this.nI), marks: z(this.nF), own: new Uint8Array(this.nB), bt: new Uint8Array(this.nB), free: z(this.nI), hold: z(this.nI), gp: 0, log: [] }
    for (const [k, x] of this.T.root.xp) s.xp[k] = x; return s
  }
  /* the most of each item that any goal can still use: without limit what recipes, fights or other skills use up, one piece of equipment, and what all purchases and upgrades together cost. Only what is above that may be sold, or what a block for money has made */
  demand() {
    const T = this.T, n = new Float64Array(T.items.length), all = i => { if (i >= 0) n[i] = Infinity }
    for (const a of T.acts) { if (a.alch) continue; for (const [i] of a.inp || []) all(i); for (const c of a.combos || []) { for (const z of [...c.tabs, ...c.cons]) all(z[0]); if (c.pot) all(c.pot[0]) } }
    for (const l of [T.food, T.bonepts, T.open, T.mat]) for (const z of l) all(z[0]); for (const l of [T.cpots, T.ccons, T.cfam]) for (const z of l) all(z.i); for (const s of T.spells) for (const z of s.runes) all(z[0]); for (const l of [T.auras, T.curses]) for (const z of l) for (const r of z.runes || []) all(r[0])
    for (const e of T.eq) if (e.slot === 'Quiver' || e.thrown || e.slot === 'Consumable') all(e.i); for (const [i, q] of T.useful || []) n[i] += q < 0 ? Infinity : q
    for (const i of [...T.keep, ...T.gearitems, ...T.eq.map(e => e.i)]) n[i] = Math.max(1, n[i])
    for (const b of T.boosts) for (const [i, q] of b.cost) n[i] += q
    const own = n.slice(); for (let k = 0; k < 12; k++) { const m = own.slice(); for (const [i, , q, , cost] of T.shop) if (n[i] > 0) for (const [j, x] of cost) m[j] += x * Math.ceil(n[i] / q); let same = true; for (let i = 0; i < n.length; i++) if (n[i] !== m[i]) { n[i] = m[i]; same = false } if (same) break } return n      // upgrades of upgrades
  }
  /* how much of item i may be sold: free = made by blocks for money */
  spare(st, i) { const h = st.items[i], f = st.free[i], m = h - this.enough[i]; return Math.max(0, Math.min(h - this.keep[i], f > m ? f : m)) }
  /* copy of a state. free is shared until one of the two writes to it (see mine) */
  copy(s) {
    const B = this.nB; let b; if (s.ab) b = s.ab.slice(0); else { b = new ArrayBuffer(2 * B); new Uint8Array(b, 0, B).set(s.own); new Uint8Array(b, B, B).set(s.bt || this.standing(s)) }
    s.sf = 1; return { bank: s.bank, free: s.free, sf: 1, hold: s.hold ? twin(s.hold) : dbls(null, this.nI), ord: s.ord, xp: twin(s.xp), mxp: twin(s.mxp), pool: twin(s.pool), items: twin(s.items), marks: twin(s.marks), own: new Uint8Array(b, 0, B), bt: new Uint8Array(b, B, B), mo: s.mo, gp: s.gp, cm: undefined, ok: 0, log: [], ab: b, old: s.old }
  }
  mine(st, i, x) { if (st.free[i] === x) return; if (st.sf) { st.free = twin(st.free); st.sf = 0 } st.free[i] = x }
  has(st, r) { const [t, i, x] = r; return t === 0 ? st.xp[i] >= x : t === 1 ? st.mxp[i] >= x - 1e-6 : t === 2 ? st.items[i] >= x - 1e-9 : t === 3 ? st.marks[i] >= x : t === 4 ? st.own[i] > 0 : t === 5 ? this.total(st, i) >= x : false }      // 4: a purchase or constellation that is owned, 5: all mastery levels of a skill together
  total(st, s) { let t = 0; for (const m of this.mOf[s]) { const x = st.mxp[m]; t += x > 0 ? this.level(x) : 1 } return t }
  virtual(x) { const v = this.vx; let L = 1; if (x >= v[98]) L = 99; else return this.level(x); while (L < 199 && v[L] <= x) L++; return L }
  prices(st) { return this.sell = this.LS >= 0 && st.own[this.LS] ? this.sellB : this.sellA }
  /* obstacles: bt = how often one was built, 128 = it stands. It works (own) only while every slot before it is filled, a pillar behind all of them */
  standing(s) { const b = new Uint8Array(this.nB); for (let g = 0; g < this.nB; g++) if (s.own[g] && (this.obstSlot[g] >= 0 || this.pillars.includes(g))) b[g] = 129; return b }
  relink(st) {
    const T = this.T, o = st.own, b = st.bt; let gap = false; for (let n = 0; n < this.course_; n++) { let any = 0; for (const g of T.obst[n]) { const on = b[g] & 128 ? 1 : 0; o[g] = on && !gap ? 1 : 0; any |= on } if (!any) gap = true } for (const g of this.pillars) o[g] = b[g] & 128 && !gap ? 1 : 0; st.cm = undefined; st.ok = 0; this.lapC = null
  }
  /* obstacle or pillar g stands from now on, in the place of what stood in its slot */
  build(st, g) { const n = this.obstSlot[g]; for (const o of n < 0 ? this.pillars : this.T.obst[n]) st.bt[o] &= 127; st.bt[g] = 128 | Math.min(127, st.bt[g] + 1); this.relink(st) }
  /* what obstacle g costs now: mastery, pool, a cape that is worn and every time it was built before make it cheaper */
  bill(st, g) {
    const T = this.T, b = T.boosts[g], C = T.cut, n = this.obstSlot[g]; if (!C || n < 0) return b; const s = this.AGI, a = T.acts[T.obs[g]], L = this.level(st.mxp[a.m]), f = 100 * st.pool[s] / this.cap[s]; let m = 0, i = 0, w = 0
    for (const [l, x] of C.mast) if (L >= l) m += x; for (const [p, x, y] of C.pool) if (f >= p) { m += x; i += y } for (const [j, x, rq] of C.gear) if (x < w && st.items[j] >= 1 - 1e-9 && rq.every(q => this.has(st, q))) w = x; m += w; const cap = C.full >= 0 && st.own[C.full] ? 100 : C.cap; i = Math.max(-cap, m + i + C.build * Math.min(C.builds, st.bt[g] & 127)); m = Math.max(-cap, m)
    return { gp: Math.floor(b.gp * (1 + m / 100)), cost: b.cost.map(([j, q]) => [j, Math.floor(q * (1 + (j === T.coins ? m : i) / 100))]).filter(z => z[1] > 0) }
  }
  /* what comes by itself: pets that were found, masteries at level 99, steps of a pool, half of what is bad about an obstacle; and the crown out of its two parts. True when something changed */
  sync(st, s = -1) {      // s: only this skill has been trained since the last time
    const o = st.own, it = st.items, X = this.xpt[98], pm = this.T.petMark; let ch = false; if (pm >= 0 && it[pm] < 1 && st.marks.every(m => m >= 31 - 1e-9)) { it[pm] = 1; st.log.push(['item', pm]) }      // 31 of every mark bring a pet
    const A = s < 0 ? this.autos : this.autosOf(s); for (let n = 0; n < A.length; n++) {
      const z = A[n]; let v = 0; if (z.k === 'item') v = it[z.i] >= 1 - 1e-9 ? 1 : 0; else if (z.k === 'half') v = o[z.o] && st.mxp[z.m] >= X ? 1 : 0; else if (z.k === 'pool') v = 100 * st.pool[z.s] / this.cap[z.s] >= z.p ? 1 : 0; else for (const m of z.ms) if (st.mxp[m] >= X) v++; if (o[z.g] !== v) { o[z.g] = v; ch = true }
    }
    const C = this.T.crown; if (C && it[C[0]] < 1 - 1e-9 && it[C[1]] >= 1 - 1e-9 && it[C[2]] >= 1 - 1e-9 && !(this.gItem && (this.gItem[C[1]] || this.gItem[C[2]]))) { it[C[1]] -= 1; it[C[2]] -= 1; it[C[0]] = 1; st.log.push(['item', C[0]]); ch = true }
    if (ch) { st.cm = undefined; st.ok = 0; this.lapC = null } return ch
  }
  autosOf(s) { const M = this.autoS_ ||= []; return M[s] ||= this.autos.filter(z => z.k === 'item' || (z.k === 'pool' ? z.s === s : z.k === 'half' ? this.T.mskill[z.m] === s : z.ms.some(m => this.T.mskill[m] === s))) }
  funds(st) { let f = st.gp; const l = this.sellL, it = st.items, k = this.keep, p = this.prices(st), fr = st.free, en = this.enough; for (let n = 0; n < l.length; n++) { const i = l[n], h = it[i]; if (h > k[i]) { const a = fr[i], m = h - en[i], x = a > m ? a : m, y = h - k[i], z = y < x ? y : x; if (z > 0) f += z * p[i] } } return f }
  done(st) {
    const g = this.goal, X = g.xp, I = g.items, M = g.mxp
    for (let n = 0; n < X.length; n++) { const z = X[n]; if (st.xp[z[0]] + 1e-6 < z[1]) return false }
    for (let n = 0; n < I.length; n++) { const z = I[n]; if (st.items[z[0]] + 1e-6 < z[1]) return false }
    for (let n = 0; n < M.length; n++) { const z = M[n]; if (st.mxp[z[0]] + 1e-6 < z[1]) return false }
    if (g.fill) for (const [s, x] of g.fill) if (st.pool[s] + 1e-3 < x) return false
    return !(g.gp && st.gp + 1e-6 < g.gp && this.funds(st) + 1e-6 < g.gp)
  }
  // ---- rates that only depend on owned boosts, combo, gear, mastery tier, pool step (and the level for thieving)
  sums(a, c, gear, own, mt, ps) {
    const S = Object.create(null), sp = []
    const add = (l, n = 1) => { for (const m of l) if (m.length === 3) sp.push([m[0], m[1] * n, m[2]]); else S[m[0]] = (S[m[0]] || 0) + m[1] * n }
    for (const [g, l] of a.boost) if (own[g]) add(l, own[g])      // a count for what every mastery at level 99 adds
    for (const [L0, sl, mx, l] of a.mast) if (mt >= L0) add(l, sl ? Math.floor((Math.min(mt, mx) - L0) / sl) + 1 : 1)
    for (let n = 0; n < a.pool.length; n++) if (n < ps) add(a.pool[n][1])
    const sets = a.sets || (a.kind === 'agility' ? this.T.agisets : null); if (c) add(c.mods); for (const g of gear) add(g[2]); if (sets && gear.length > 1) for (const [l, m] of sets) if (l.every(i => gear.some(g => g[0] === i))) add(m); return [S, sp]
  }
  unpack(items) { for (const [i, q] of [...items]) if (q > 0 && this.open.has(i)) { items.delete(i); for (const [o, x] of this.open.get(i)) items.set(o, (items.get(o) || 0) + q * x) } }
  pack(r, items, dyn) {
    const m = items.size + (dyn ? dyn.size : 0) + (r.hurt > 0 ? 2 : 0); r.n = 0; r.it = new Array(m).fill(0); r.iq = NODBL.slice(0, m); while (r.iq.length < m) r.iq.push(0.5); r.iq.fill(0); r.fr = 0; for (const [i, q] of items) if (q) { r.it[r.n] = i; r.iq[r.n++] = q } r.dy = null; if (dyn && dyn.size) { r.dy = []; for (const [i, z] of dyn) { r.dy.push([r.n, z]); r.it[r.n++] = i } }
    r.neg = []; for (let n = 0; n < r.n; n++) if (r.iq[n] < 0) r.neg.push(n); if (r.hurt > 0) { r.uses = r.neg; r.fd = r.n++; r.wd = r.n++; r.e0 = r.eats = [...r.neg, r.fd]; r.e1 = [...r.eats, r.wd] } return r
  }
  item(r, i) { for (let n = 0; n < r.n; n++) if (r.it[n] === i) return r.iq[n]; return 0 }
  xpr(a, r, s) { let x = a.skill === s ? r.xp : 0; for (const z of r.xp2) if (z[0] === s) x += z[1]; return x }
  mark(r, f) { for (const z of r.marks) if (z[0] === f) return z[1]; return 0 }
  value(r) { let f = r.gp; for (let n = 0; n < r.n; n++) if (r.iq[n] > 0) f += r.iq[n] * this.sell[r.it[n]]; return f }
  tier(st, key) { const l = this.T.tiers[key]; if (l.length > 1) for (let n = l.length - 1; n > 0; n--) { const a = this.T.acts[l[n]]; if (a.reqs.every(q => q[0] !== 1 || this.has(st, q))) return a } return this.T.acts[l[0]] }
  poolStep(st, s) { const l = this.T.pct[s]; if (!this.cap[s]) return 0; const f = 100 * st.pool[s] / this.cap[s]; let n = 0; for (const p of l) if (f >= p) n++; return n }
  /* number of the set of boosts of a state (ok: forgotten wherever cm is), and of those among them that matter for action a: short keys, without going through the list every time */
  ownId(st) { if (st.ok) return st.ok; const R = this.T.reg, M = R.owns ||= new Map(), k = String.fromCharCode.apply(null, st.own); let n = M.get(k); if (!n) { if (M.size > 40000) M.clear(); M.set(k, n = R.ownN = (R.ownN || 0) + 1) } return st.ok = n }
  owned(st, a) {
    const n = this.ownId(st), Q = a.owns_ ||= new Map(); let z = Q.get(n); if (z !== undefined) return z; if (Q.size > 3000) Q.clear(); const I = this.T.reg.ownK ||= new Map(); let k = ''; for (const b of a.boost) { const n = st.own[b[0]]; if (n) k += n > 1 ? b[0] + 'x' + n + ',' : b[0] + ',' }
    z = I.get(k); if (z === undefined) I.set(k, z = I.size); if (Q.size > 3000) Q.clear(); Q.set(n, z); return z      // (the number belongs to the text: several actions may have the same key)
  }
  /* context of a block: action, variant and worn gear are fixed, owned boosts too -> table of rate records */
  ctx(st, a, ci, gear) {
    let k = `${a.key}|${a.idx}|${ci}|${this.owned(st, a)}|`; for (let n = 0; n < gear.length; n++) { const g = gear[n]; k += g[4] ? g[0] + '*,' : g[0] + ',' }
    let z = this.ctxs.get(k); if (!z) { if (this.ctxs.size > 25000) this.ctxs.clear(); z = { a, ci, c: a.combos ? a.combos[ci] : null, gear, own: st.own, tab: new Map() }; this.ctxs.set(k, z) } return z
  }
  at(z, st) {
    if (z.a.two) return this.both(z, st); if (z.a.turns) return this.rotate(z, st); const a = z.a, s = a.skill, ml = a.m >= 0 ? this.level(st.mxp[a.m]) : 0, mt = a.m >= 0 ? this.mtier[s][ml] : 0, ps = this.poolStep(st, s), lv = a.kind === 'thieving' ? this.level(st.xp[s]) : z.c && z.c.bf > 1 ? this.fire(st) : 0, k = (mt * 8 + ps) * 128 + lv
    let r = z.tab.get(k); if (!r) { r = this.rates(a, z.c, z.gear, st.own, ml, ps, lv); z.tab.set(k, r) }
    let t = 0; if (a.m >= 0) {                              // mastery and pool XP follow the levels of the whole skill
      const L = this.level(st.xp[s]), N = this.T.nm[s], U = this.unl[s][L]; t = N; const l = this.mOf[s]; for (let n = 0; n < l.length; n++) { const x = st.mxp[l[n]]; if (x > 0) t += this.level(x) - 1 }
      r.mxp = r.mk * (U * t / (99 * N) + ml * N / 10); r.pool = (L >= 99 ? 0.5 : 0.25) * r.mxp + r.aps * (U / 18500) * Math.floor(this.cap[s] * 0.001) * r.tok
    } else { r.mxp = 0; r.pool = 0 }
    if (r.dy) this.chance(r, st, s, t); if (r.hurt > 0) this.caught(st, r, a, z.gear); return r
  }
  /* dishes of other categories that cook on the side while a dish cooks (cooking.js: passiveCookingAction): five times as slow, never burnt, the plain dish in its basic amount, no experience; lower prices count, saving ingredients does not.
     Only what is there or can be paid for goes in: without it the side stops, and the block goes on */
  along(st, a, ci, gear, r, side) {
    const T = this.T, name = a.combos[ci].name; let all = null
    for (const n of side) {
      const b = T.acts[n]; if (b.cat === a.cat || !b.reqs.every(q => this.has(st, q))) continue; const z = this.beside(st, b, name, gear), f = z.aps / 5
      if (z.cin.some(([i, q]) => this.mat[i] && st.items[i] <= 1e-9 ? st.gp < 60 * f * q * this.mat[i] + 100 : !(st.items[i] > 3e-6 * f * q))) continue
      if (!all) { all = new Map(); for (let k = 0; k < r.n; k++) all.set(r.it[k], (all.get(r.it[k]) || 0) + r.iq[k]) } for (const [i, q] of z.cin) all.set(i, (all.get(i) || 0) - f * q); all.set(b.out[0][0], (all.get(b.out[0][0]) || 0) + f * b.out[0][1])
    } return all ? this.pack({ ...r }, all) : r
  }
  beside(st, b, name, gear) { return this.at(this.ctx(st, b, Math.max(0, b.combos.findIndex(c => c.name === name)), gear.map(x => b.gear.find(y => y[0] === x[0])).filter(y => y)), st) }
  get dishes() { return this.dishes_ ||= this.T.acts.map((_, n) => n).filter(n => this.T.acts[n].kind === 'cooking' && !this.T.acts[n].reqs.some(q => q[0] === 9)) }
  /* what helps a thief besides the clothes: prayers that only cost points when a monster attacks are free here, and one potion for fights works too (this.ward, chosen by the block): of damage reduction one bottle lasts for the whole block, because no monster attacks,
     the others are used up with every regeneration or meal */
  get shelter() { return this.shelter_ ||= this.T.prayers.filter(p => !p.pl && !p.re && p.mods.every(m => m[0] === 'flatResistance')).map(p => [p.level, p.mods.reduce((s, m) => s + m[1], 0), p.name]).sort((a, b) => b[1] - a[1]) }
  get wards() { return this.wards_ ||= new Map(this.T.cpots.filter(p => p.mods.some(m => m[0] === 'flatResistance' || m[0] === 'hitpointRegeneration' || m[0] === 'foodPreservationChance')).map(p => [p.i, p])) }
  /* a thief who is caught is hit, and what does not grow back is eaten: r.need = hitpoints per second, r.fi = the food (the meal of the block, else the largest supply; -1: none there), r.die = Hitpoints experience
     that is missing to survive a hit. The places that the gear for thieving leaves free take what protects best */
  caught(st, r, a, gear) {
    const T = this.T, lv = this.levels(st), eq = this.worn(st), om = this.ownMods(st), pot = this.ward >= 0 ? this.wards.get(this.ward) : null, Q = this.tl_; let z; if (Q && Q[0] === lv && Q[1] === om && Q[2] === eq && Q[3] === a.hit && Q[4] === gear && Q[5] === pot) z = Q[6]; else { const key = lv.k + '|' + om.id + '|' + eq.k + '|' + a.hit + '|' + gear.map(g => g[0]).join() + '|' + (pot ? pot.i : ''); z = (this.tc ||= new Map()).get(key)
    if (!z) {
      const m = Object.assign(Object.create(null), om.m), on = new Set(gear.map(g => g[1])), b = new Map(), M = k => m[k] || 0, by = e => (e.stats.damageReduction || 0) + e.mods.reduce((t, [k, x]) => t + (k === 'flatResistance' ? x : 0), 0); let dr = 0; const wear = e => { dr += e.stats.damageReduction || 0; addm(m, e.mods) }
      for (const n of eq) { const e = T.eq[n]; if (!e.reqs.every(([s, q]) => q <= (lv[this.cs.indexOf(s)] ?? 1))) continue; if (gear.some(g => g[0] === e.i)) { wear(e); continue } const v = by(e); if (v > 0 && /^(Helmet|Platebody|Platelegs|Shield|Boots|Gloves|Cape|Amulet|Ring)$/.test(e.slot) && !on.has(e.slot) && !(b.has(e.slot) && by(b.get(e.slot)) >= v)) b.set(e.slot, e) } for (const e of b.values()) wear(e); if (pot) addm(m, pot.mods); const pray = this.shelter.filter(q => q[0] <= lv[this.cs.indexOf(this.PRAY)]).slice(0, 2); for (const q of pray) dr += q[1]
      const H = lv[this.cs.indexOf(this.HP)], f = 1 + M('maxHitpoints') / 100, hp = Math.floor(H * NUM * f) + NUM * M('flatMaxHitpoints'), q = 1 - Math.max(0, Math.min(95, Math.floor(dr + M('flatResistance')))) / 100; let s1 = 0, s2 = 0; for (let d = 1; d <= a.hit; d++) { const x = Math.floor(d * q + 1e-9); s1 += x / a.hit; s2 += x * x / a.hit } const big = Math.floor(a.hit * q + 1e-9), fh = 1 + M('foodHealingValue') / 100
      const beat = Math.max(1000, 10000 + M('flatRegenerationInterval')) / 1000; z = { s1, s2, hp, beat, pray: pray.map(q => q[2]), sip: pot ? Math.max(1, Math.floor((pot.charges + M('flatPotionCharges')) * (1 + M('potionCharges') / 100))) / (1 - Math.min(80, M('potionChargePreservationChance')) / 100) : 0, regen: Math.max(0, Math.floor((hp / 100 + NUM * M('flatHPRegen')) * (1 + M('hitpointRegeneration') / 100))) / beat, fh, keep: 1 - Math.min(80, M('foodPreservationChance')) / 100, ch: Math.max(1, (hp - big / 2) / fh / NUM), die: big < hp ? 0 : this.X(Math.min(99, Math.ceil((big + 1 - NUM * M('flatMaxHitpoints')) / f / NUM))) }; if (this.tc.size > 20000) this.tc.clear(); this.tc.set(key, z)
    } this.tl_ = [lv, om, eq, a.hit, gear, pot, z] }
    const d = r.hurt * z.s1, mu = d - z.regen, v = r.hurt * z.s2, y = v > 0 ? 2 * mu * z.hp / v : 0, life = y < -500 ? Infinity : Math.abs(y) < 1e-4 ? z.hp * z.hp / v : z.hp / mu - v / (2 * mu * mu) * (1 - Math.exp(-y)), n = Math.min(d, z.hp / life); r.need = n < 1e-3 ? 0 : n / z.fh * z.keep / NUM; r.ch = z.ch; r.die = z.die; r.pray = z.pray; r.fi = -1; r.eats = r.e0; r.neg = r.uses; r.iq[r.fd] = r.iq[r.wd] = 0
    if (r.need > 0) { let f = -1, b = -1; for (const [i, h] of T.food) { const q = st.items[i]; if (q >= 0.5 && q * h >= b) { b = q * h; f = i } } if (this.meal >= 0 && st.items[this.meal] >= 0.5) f = this.meal; r.fi = f; if (f >= 0) { r.it[r.fd] = f; r.iq[r.fd] = -r.need / Math.min(this.foodHeal[f] * (this.tasty(st, f) ? (z.fh + 0.2) / z.fh : 1), z.ch); r.neg = r.eats } const sip = pot && r.need > 0 ? pot.on === 'PlayerHitpointRegeneration' ? 1 / z.beat : pot.on === 'FoodEaten' ? (f >= 0 ? -r.iq[r.fd] : r.need / z.ch) : 0 : 0; if (sip) { r.it[r.wd] = pot.i; r.iq[r.wd] = -sip / z.sip; r.eats = r.e1; if (f >= 0) r.neg = r.eats } }
  }
  /* chances that follow the state: pets by the level of the skill, circlet and jewel by all mastery levels, stones once the crown was found. t = mastery levels of skill s */
  chance(r, st, s, t) {
    for (const [n, z] of r.dy) {
      let q = 0; if (z.k === 'pet') { if (!(st.items[r.it[n]] >= 1 - 1e-9)) q = z.f * this.virtual(st.xp[z.s]) * (z.ty ? 1 + st.pool[z.s] / this.cap[z.s] : 1) } else if (z.k === 'once') { if (!(st.items[r.it[n]] >= 1 - 1e-9)) q = z.f } else if (z.k === 'found') { if (st.items[z.i] >= 1 - 1e-9) q = z.f }
      else { if (!st.mo || st.mo[0] !== s) { let o = 0; for (let k = 0; k < this.nS; k++) if (k !== s) o += this.total(st, k); st.mo = [s, o] } q = z.f * Math.min(z.m, z.b + z.x * (st.mo[1] + t)) } r.iq[n] = q
    }
  }
  /* rates of any action that is no fight, the agility course too */
  rec(st, a, ci, gear) { return a.kind === 'course' ? this.lap(st, ci, gear) : this.at(this.ctx(st, a, ci, gear), st) }
  fire(st) { const l = this.T.bonfire, x = st.xp[this.FM]; let n = l.length - 1; while (n > 0 && x < this.X(l[n][1])) n--; return n }      // the best bonfire of the level
  /* two trees at once: the longer interval counts. The faster tree gives that many times more experience and logs (whole logs only), everything else comes once per action, and both get the mastery experience of the whole time */
  both(z, st) {
    const [x, y] = z.a.two, c = z.two ||= [this.ctx(st, x, z.ci, z.gear), this.ctx(st, y, z.ci, z.gear)], r1 = this.at(c[0], st), r2 = this.at(c[1], st), one = r1.aps <= r2.aps, s = one ? r1 : r2, f = one ? r2 : r1; let m = z.tab.get(r1); if (!m) z.tab.set(r1, m = new Map()); let r = m.get(r2)
    if (!r) {
      const k = f.aps / s.aps, it = new Map(), dyn = new Map((s.dy || []).map(([n, z]) => [s.it[n], z])), add = (i, q) => it.set(i, (it.get(i) || 0) + q); for (let n = 0; n < s.n; n++) if (!dyn.has(s.it[n])) add(s.it[n], s.iq[n])
      const [i, q, l] = f.prod; let logs = 0; for (const [n, p] of q) logs += s.aps * p * Math.floor(n * k + 1e-9); add(i, logs); for (const [j, v] of l) add(j, logs * v)
      const xp2 = s.xp2.map(v => v.slice()); for (const [t, v] of f.xp2) if (t === this.FM) { const o = xp2.find(o => o[0] === t); if (o) o[1] += v; else xp2.push([t, v]) }
      m.set(r2, r = this.pack({ ...s, xp: s.xp + f.xp, xp2, per: [[x.m, 0], [y.m, 0]] }, it, dyn))
    }
    r.per[0][1] = r1.mxp; r.per[1][1] = r2.mxp; r.mxp = r1.mxp; r.pool = s.pool + (st.xp[z.a.skill] >= this.xpt[98] ? 0.5 : 0.25) * f.mxp; if (r.dy) this.chance(r, st, z.a.skill, this.total(st, z.a.skill)); return r
  }
  /* rocks in turn: the first one whenever it is there, while it comes back the second one, and the others (the one with the most experience first) when both are gone. As many of them as it takes to have no time to wait */
  rotate(z, st) {
    const a = z.a, m = z.many ||= new Map(), R = [], A = []; let k = '', s = null
    for (const b of a.turns) {
      if (!b.reqs.every(q => this.has(st, q))) continue; let c = m.get(b); if (!c) { const n = b.combos.findIndex(c => c.name === z.c.name), o = n < 0 && b.spare ? b.spare.find(c => c.name === z.c.name) : null, g = z.gear.map(x => b.gear.find(y => y[0] === x[0] && !y[4] === !x[4])).filter(x => x); c = n >= 0 ? this.ctx(st, b, n, g) : { a: b, ci: z.ci, c: o || z.c, gear: g, own: st.own, tab: new Map() }; m.set(b, c) }
      const r = this.at(c, st); R.push(r); A.push(b); k += r.rock.join() + (r.id ||= ++RID) + '|'; if (R.length > 1 || this.raw) { s = this.shares(k, R); if (s.wait < 0.002) break }
    }
    if (!s) s = this.shares(k, R); let r = z.tab.get(k)
    if (!r) {
      const f = R.map((r, n) => s[n] * 1000 / r.rock[0] / r.aps), it = new Map(), dyn = new Map(), xp2 = new Map(), mk = new Map(), add = (m, i, q) => m.set(i, (m.get(i) || 0) + q), sum = p => R.reduce((t, r, n) => t + p(r) * f[n], 0)
      R.forEach((r, n) => { const dy = new Map((r.dy || []).map(([j, y]) => [r.it[j], y])); for (let j = 0; j < r.n; j++) { const i = r.it[j], y = dy.get(i); if (!y) add(it, i, r.iq[j] * f[n]); else { const o = dyn.get(i); if (o) o.f += y.f * f[n]; else dyn.set(i, { ...y, f: y.f * f[n] }) } } for (const [i, q] of r.xp2) add(xp2, i, q * f[n]); for (const [i, q] of r.marks) add(mk, i, q * f[n]) })
      r = this.pack({ ...R[0], id: 0, rock: null, aps: sum(r => r.aps), xp: sum(r => r.xp), gp: sum(r => r.gp), xp2: [...xp2], marks: [...mk], per: A.map(b => [b.m, 0]), part: f }, it, dyn); z.tab.set(k, r)
    }
    let pool = 0; R.forEach((q, n) => { r.per[n][1] = q.mxp * r.part[n]; pool += q.pool * r.part[n] }); r.mxp = r.per[0][1]; r.pool = pool; if (r.dy) this.chance(r, st, a.skill, this.total(st, a.skill)); return r
  }
  /* what share of the time each rock is mined, always the first one of the list that is there. A rock is [interval in ms, hitpoints, how many an action takes, ms until it is back]; those that rest get a hitpoint every 10 s.
     An action is finished before the change, and the next rock starts with a new one. Every action counts, with whole hitpoints; which ones spare the rock is drawn from the same row of numbers every time, so the same rocks always give the same shares.
     raw (lower bounds): flowing hitpoints, every turn takes the next one of 64 values spread like a normal distribution */
  /* actions until a rock with H hitpoints is used up, on average: every action (I ms) takes one with chance p, one comes back every 10 s. From one of these beats to the next the hitpoints never rise by more than one, so the expected
     numbers follow from each other; where that would cost too many digits (rocks that are used up quickly), the chances are carried on beat by beat */
  wearout(I, H, p) {
    const M = this.T.wear_ ||= new Map(), key = I + '|' + H + '|' + p; let o = M.get(key); if (o !== undefined) return o; const q = 1e4 / I
    const beat = q => {      // n: actions until the next beat at most, B[b] = chance of b losses, c(h) = actions until then or until the last of h hitpoints is gone
      const k0 = Math.floor(q + 1e-9), f = q - k0 < 1e-9 ? 0 : q - k0, n = k0 + (f ? 1 : 0), B = new Float64Array(n + 1), C = new Float64Array(n + 2); let d = new Float64Array(n + 1); d[0] = 1
      for (let j = 0; j <= n; j++) {
        const w = j < k0 ? 0 : j === k0 ? 1 - f : f; if (w) for (let b = 0; b <= j; b++) B[b] += w * d[b]; if (j === n) break
        let c = 0; for (let h = 1; h <= n + 1; h++) { if (h - 1 <= j) c += d[h - 1]; C[h] += (j < k0 ? 1 : f) * Math.min(1, c) } const e = new Float64Array(n + 1); for (let b = 0; b <= j; b++) { e[b] += d[b] * (1 - p); e[b + 1] += d[b] * p } d = e
      } return { n, B, c: h => C[Math.min(h, n + 1)] }
    }
    const S = beat(q), first = Array.from({ length: 8 }, (_, i) => beat(q * (i + 0.5) / 8)), a = new Float64Array(H + 1), g = new Float64Array(H + 1); g[1] = 1; let big = 0
    if (S.B[0] > 1e-6) {
      for (let h = 1; h < H; h++) { let x = a[h] - S.c(h), y = g[h]; for (let b = 1; b <= S.n && b < h; b++) { x -= S.B[b] * a[h - b + 1]; y -= S.B[b] * g[h - b + 1] } a[h + 1] = x / S.B[0]; g[h + 1] = y / S.B[0] }
      let x = a[H] * (1 - S.B[0]) - S.c(H), y = g[H] * (1 - S.B[0]); for (let b = 1; b <= S.n && b < H; b++) { x -= S.B[b] * a[H - b + 1]; y -= S.B[b] * g[H - b + 1] } const u = -x / y; for (let h = 1; h <= H; h++) big = Math.max(big, Math.abs(a[h]))
      o = 0; for (const z of first) { o += z.c(H) / 8; for (let b = 0; b <= z.n && b < H; b++) { const h = Math.min(H, H - b + 1); o += z.B[b] / 8 * (a[h] + g[h] * u) } } if (!(o > 0) || big > 1e9 * o) o = undefined
    }
    if (o === undefined) {
      let v = new Float64Array(H + 1); o = 0; for (const z of first) { o += z.c(H) / 8; for (let b = 0; b <= z.n && b < H; b++) v[Math.min(H, H - b + 1)] += z.B[b] / 8 }
      for (let n = 0, m = 1; m > 1e-9 && n < 1e5; n++) { const w = new Float64Array(H + 1); m = 0; for (let h = 1; h <= H; h++) { const x = v[h]; if (!x) continue; m += x; o += x * S.c(h); for (let b = 0; b <= S.n && b < h; b++) w[Math.min(H, h - b + 1)] += x * S.B[b] } v = w }
    }
    if (M.size > 50000) M.clear(); M.set(key, o); return o
  }
  shares(k, R) {
    let o = (this.turn_ ||= new Map()).get(k); if (o) return o; if (this.turn_.size > 20000) this.turn_.clear(); const n = R.length, l = R.map(r => r.rock)
    if (!this.raw) {
      const H = l.map(r => r[4]), hp = H.slice(), back = new Float64Array(n), t = new Float64Array(n), sure = l.every(r => r[2] === 1), far = sure ? 0 : this.wearout(l[0][0], H[0], l[0][2]), rare = far > 200, from = rare ? 0 : 9e5, end = from + (sure ? 1.8e6 + 40 * Math.max(...l.map(r => r[3] + r[0] * r[4])) : 8000 * l[0][0]); let T = 0, wait = 0, beat = 1e4, x = 88172645, gone = 0
      const go = to => { for (; beat <= to; beat += 1e4) for (let j = 0; j < n; j++) { if (back[j] && back[j] <= beat) { back[j] = 0; hp[j] = H[j] } if (!back[j] && hp[j] < H[j]) hp[j]++ } for (let j = 0; j < n; j++) if (back[j] && back[j] <= to) { back[j] = 0; hp[j] = H[j] } }
      if (rare) {      // the first rock is hardly ever used up: 64 times what happens until it is back, all others are whole again by then
        while (gone < 64) { gone++; hp.fill(0); for (let j = 0; j < n; j++) { hp[j] = H[j]; back[j] = 0 } const until = T + Math.round(l[0][3] / 50) * 50; back[0] = until; while (back[0]) { let i = 0; while (i < n && back[i]) i++; const to = i < n ? T + l[i][0] : Math.min(...back), d = to - T; go(to); T = to; if (i === n) { wait += d; continue } t[i] += d; x ^= x << 13; x ^= x >>> 17; x ^= x << 5; if ((x >>> 0) / 4294967296 < l[i][2] && --hp[i] <= 0) back[i] = T + Math.round(l[i][3] / 50) * 50 } T += 1e4 * ((x >>> 0) / 4294967296); while (beat <= T) beat += 1e4 }
      } else while (T < end) { let i = 0; while (i < n && back[i]) i++; const to = i < n ? T + l[i][0] : Math.min(...back), d = T >= from ? to - T : 0; go(to); T = to; if (i === n) { wait += d; continue } t[i] += d; if (!sure) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; if ((x >>> 0) / 4294967296 >= l[i][2]) continue } if (--hp[i] <= 0) { back[i] = T + Math.round(l[i][3] / 50) * 50; if (!i && T > from) gone++ } }
      if (!sure && gone) t[0] = gone * far * l[0][0]; const all = t.reduce((x, y) => x + y, wait); o = [...t].map(x => x / all); o.wait = wait / all; this.turn_.set(k, o); return o
    }
    const away = new Float64Array(n), t = new Float64Array(n), turn = new Int32Array(n); let T = 0, wait = 0; const w = l.map(r => 1000 * r[2] / r[0] - 0.1), end = 60 * ((w[0] > 0 ? l[0][1] / w[0] : 0) + l[0][3] / 1000) + 3600
    const vary = l.map((r, j) => w[j] > 0 && r[2] < 1 ? Math.sqrt(r[2] * (1 - r[2]) / (r[1] * w[j] * r[0] / 1000)) : 0), full = j => l[j][1] * (vary[j] ? Math.max(0.1, 1 + vary[j] * SPREAD[(turn[j]++ * 27 + 11 * j) & 63]) : 1), hp = l.map((_, j) => full(j))
    while (T < end) {
      let i = 0; while (i < n && away[i] > 0) i++; let d = end - T + 1; const own = i < n ? l[i][0] / 1000 : 0; for (let j = 0; j < i && j < n; j++) d = Math.min(d, own ? Math.ceil(away[j] / own - 1e-6) * own : away[j]); if (i < n && w[i] > 0) d = Math.min(d, hp[i] / w[i]); T += d; if (i < n) t[i] += d; else wait += d
      for (let j = 0; j < n; j++) if (j === i) { hp[j] -= Math.max(0, w[j]) * d; if (hp[j] < 1e-9) { away[j] = l[j][3] / 1000; hp[j] = full(j); if (!(away[j] > 0)) away[j] = 0 } } else if (away[j] > 0) { away[j] = away[j] - d > 1e-6 ? away[j] - d : 0 } else hp[j] = Math.min(Math.max(hp[j], l[j][1]), hp[j] + 0.1 * d)
    } o = [...t].map(x => x / T); o.wait = wait / T; this.turn_.set(k, o); return o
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
  /* damage that is thrown back at the monster (it never kills): how much shorter the fight gets, and the share of the hitpoints that the player's own attacks take, which is all that brings experience.
     k = attacks of the monster for each one of the player, each hits with chance q and throws r0..r1 back. From the last hitpoint up: attacks still needed (U) and damage still thrown back (D) before an attack of the player; after it up to 4 attacks of the monster */
  mirror(hp, p, mn, mh, k, q, r0, r1) {
    mn = Math.max(1, Math.min(mn, mh)); const key = [hp, p, mn, mh, k, q, r0, r1].join(), C = this.mc ||= new Map(); let z = C.get(key); if (z) return z; if (C.size > 20000) C.clear()
    const top = Math.min(hp, Math.max(400, 12 * (mh + r1))), n = mh - mn + 1, m = r1 - r0 + 1, x0 = Math.max(r0, 1), J = Math.max(1, Math.min(4, Math.ceil(k - 1e-9))), cs = Array.from({ length: J }, (_, j) => q * (j < J - 1 ? 1 : Math.min(1, k - J + 1))).reverse(), N = () => new Float64Array(top + 1), PU = Array.from({ length: J + 1 }, N), PD = Array.from({ length: J + 1 }, N), U = N(), D = N(), b = new Float64Array(J), b2 = new Float64Array(J)
    for (let h = 1; h <= top; h++) {
      const lo = Math.max(1, h - mh), hi = h - mn, a = hi >= lo ? p / n * (PU[J][hi] - PU[J][lo - 1]) : 0, a2 = hi >= lo ? p / n * (PD[J][hi] - PD[J][lo - 1]) : 0, x1 = Math.min(r1, h - 1), in_ = h > 1 && x1 >= x0, same = h === 1 ? 1 : r0 === 0 ? 1 / m : 0, big = h > 1 ? Math.max(0, r1 - Math.max(h - 1, x0 - 1)) : 0, g = h > 1 ? ((in_ ? (x0 + x1) * (x1 - x0 + 1) / 2 : 0) + big * (h - 1)) / m : 0
      let A = 1, B = 0, B2 = 0; for (let j = 0; j < J; j++) { const c = cs[j], l = 1 - c + c * same, X = PU[j], Y = PD[j]; b[j] = c / m * ((in_ ? X[h - x0] - X[h - x1 - 1] : 0) + big * X[1]); b2[j] = c * (((in_ ? Y[h - x0] - Y[h - x1 - 1] : 0) + big * Y[1]) / m + g); A *= l; B = l * B + b[j]; B2 = l * B2 + b2[j] }
      let u = U[h] = (1 + a + (1 - p) * B) / (1 - (1 - p) * A), d = D[h] = (a2 + (1 - p) * B2) / (1 - (1 - p) * A); PU[0][h] = PU[0][h - 1] + u; PD[0][h] = PD[0][h - 1] + d
      for (let j = 0; j < J; j++) { const l = 1 - cs[j] + cs[j] * same; u = l * u + b[j]; d = l * d + b2[j]; PU[j + 1][h] = PU[j + 1][h - 1] + u; PD[j + 1][h] = PD[j + 1][h - 1] + d }
    }
    const r = q * (r0 + r1) / 2, own = p * (mn + mh) / 2 + k * r, at = (F, x, w) => { const y = Math.min(top, Math.max(1, x)), i = Math.max(1, Math.min(top - 1, Math.floor(y))), f = y - i; return F[i] + (f ? f * (F[i + 1] - F[i]) : 0) + Math.max(0, x - top) * w / own }
    const y = Math.max(0, Math.min(k - 0.5, k > 1 ? 9 : (at(U, hp, 1) - 1) * (1 - k) / 2)) * r      // what the monster throws back before the first attack of the player, and because its own attacks fall between the player's
    z = [Math.min(1, at(U, hp - y, 1) / this.attacks(hp, p, mn, mh)), Math.max(0.02, 1 - (at(D, hp - y, k * r) + Math.min(y, hp - 1)) / hp)]; C.set(key, z); return z
  }
  /* combat levels and the pieces that are there: as long as they are the same as in the last call, the same array comes back, with its text as k. So nobody may change these arrays */
  levels(st) { const C = this.cs, x = st.xp, o = this.lv_; if (o) { let n = 0; while (n < C.length && this.level(x[C[n]]) === o[n]) n++; if (n === C.length) return o } const l = C.map(s => this.level(x[s])); l.k = l.join(); return this.lv_ = l }
  worn(st) {
    const E = this.eqs_ ||= this.T.eq.map((e, n) => [n, e.i]).filter(([n]) => !this.T.eq[n].only), I = this.eqi_ ||= Int32Array.from(E, z => z[1]), it = st.items, o = this.wo_; let k = 0, n = 0; const N = I.length, L = o ? o.length : 0
    if (o) for (; n < N; n++) if (it[I[n]] >= 1 - 1e-9) { if (k < L && o[k] === E[n][0]) k++; else break } if (o && n === N && k === L) return o
    const l = o ? o.slice(0, k) : []; for (; n < N; n++) if (it[I[n]] >= 1 - 1e-9) l.push(E[n][0]); l.k = l.join(); return this.wo_ = l
  }
  /* modifiers of owned upgrades, obstacles and constellations that act in combat, as one interned record {id, m} per state */
  addm(m, l) { addm(m, l) }
  ownMods(st) {
    if (st.cm) return st.cm; let k = ''; for (const g of this.cboosts) if (st.own[g]) k += g + ','; let z = this.om.get(k); if (!z) { const m = Object.create(null); for (const g of this.cboosts) if (st.own[g]) addm(m, this.T.boosts[g].cm); z = { id: this.om.size, m }; this.om.set(k, z) } return st.cm = z
  }
  /* variant of a fight: active prayers, a potion, one or two familiars, for magic an aurora and a curse. Index 0 = none.
     spl: a certain spell instead of the strongest one, wear: pieces that have to be worn.
     Names: "Clarity of Thought+Superhuman Strength|melvorD:Melee_...#fam=Wolf+Minotaur#aura=SurgeI#curse=AnguishI#spell=melvorF:Ignite#wear=melvorD:Bone_Necklace#task" */
  variant(pr, pot, task = 0, fam = [], aur = -1, cur = -1, con = -1, spl = -1, wear = NONE, acc = 0, lam = 0) {      // lam: what the equipment is chosen for: 1 = most experience, food does not matter, 2 = little food, 0 = between. acc (Slayer tasks of a whole tier): 0 = the monsters with the most experience for which the coins last, -1 = most coins, k = the best k
    pr = pr.slice().sort((a, b) => a - b); fam = fam.slice().sort((a, b) => a - b); if (wear.length > 1) wear = wear.slice().sort((a, b) => a - b); const T = this.T, name = pr.map(p => T.prayers[p].id).join('+') + (pot >= 0 ? '|' + T.items[T.cpots[pot].i] : '') + (fam.length ? '#fam=' + fam.map(f => T.cfam[f].id).join('+') : '') + (aur >= 0 ? '#aura=' + T.auras[aur].id : '') + (cur >= 0 ? '#curse=' + T.curses[cur].id : '') + (con >= 0 ? '#use=' + T.ccons[con].id : '') + (spl >= 0 ? '#spell=' + T.spells[spl].id : '') + (wear.length ? '#wear=' + wear.map(i => T.items[i]).join('+') : '') + (task ? '#task' : '') + (acc < 0 ? '#coins' : acc ? '#best=' + acc : '') + (lam ? lam === 1 ? '#fast' : '#safe' : ''); let n = this.vn.get(name); if (n !== undefined) return n
    const m = Object.create(null), em = Object.create(null), sy = fam.length > 1 ? T.csyn.find(s => s.a === fam[0] && s.b === fam[1]) : null, rec = l => { const o = Object.create(null); addm(o, l); return o }; let ratio = 0; for (const p of pr) { addm(m, T.prayers[p].mods); addm(em, T.prayers[p].emods || []); ratio += T.prayers[p].pl / 3 } if (pot >= 0) addm(m, T.cpots[pot].mods)
    for (const f of fam) { addm(m, T.cfam[f].mods); addm(em, T.cfam[f].emods) } if (sy) { addm(m, sy.mods); addm(em, sy.emods || []) } if (aur >= 0) addm(m, T.auras[aur].mods); if (con >= 0) { addm(m, T.ccons[con].mods); addm(em, T.ccons[con].emods || []) } const au = aur >= 0 ? T.auras[aur] : null, cu = cur >= 0 ? T.curses[cur] : null, reqs = []; if (pr.length) reqs.push([0, this.PRAY, Math.max(...pr.map(p => this.X(T.prayers[p].level)))]); if (sy) reqs.push(...sy.reqs); if (au || cu) reqs.push([0, this.MAG, this.X(Math.max(au ? au.level : 1, cu ? cu.level : 1))]); if (au && au.item >= 0) reqs.push([2, au.item, 1]); if (spl >= 0) { const s = T.spells[spl]; reqs.push([0, this.MAG, this.X(s.level)], ...(s.reqs || [])); if (s.staff) reqs.push([2, s.staff, 1]) } for (const i of wear) { reqs.push([2, i, 1]); const e = T.eq.find(e => e.i === i); if (e) for (const [k, l] of e.reqs) reqs.push([0, k, this.X(l)]) }
    n = this.vars.length; this.vars.push({ name, pr, pot, task, fam, aur, cur, con, spl, wear, acc, lam, m, em, ratio, reqs, smax: fam.reduce((s, f) => s + T.cfam[f].max, 0), each: sy ? 2 : 1, tm: sy && sy.task.length ? rec(sy.task) : null, tem: sy && sy.etask.length ? rec(sy.etask) : null, vs: sy ? Object.fromEntries(Object.entries(sy.vs).map(([k, l]) => [k, rec(l)])) : null, hit: [...fam.flatMap(f => T.cfam[f].hit), ...(sy && sy.hit || []), ...(pot >= 0 && T.cpots[pot].hit || [])], curse: cu ? rec(cu.mods) : null, casts: [au, cu, wear.reduce((z, i) => z || T.eq.find(e => e.i === i && e.runes) || null, null)], items: [...wear.flatMap(i => (T.eq.find(e => e.i === i) || {}).runes || []).map(z => z[0]), ...fam.map(f => T.cfam[f].i), ...(au ? au.runes : []).map(z => z[0]), ...(cu ? cu.runes : []).map(z => z[0]), ...(con >= 0 ? [T.ccons[con].i] : [])] }); this.vn.set(name, n); return n
  }
  /* variant v with changes, like { pot: -1 } */
  vary(v, o) { const w = { ...v, ...o }; return this.variant(w.pr, w.pot, w.task, w.fam, w.aur, w.cur, w.con, w.spl, w.wear, w.acc, w.lam) }
  onTask(c) { const v = this.vars[c]; return v.t1 ??= this.vary(v, { task: 1 }) }
  variantOf(name) {
    if (!name || name === 'eat' || name === 'rest') return 0; const n = this.vn.get(name); if (n !== undefined) return n; const T = this.T, [main, ...ex] = name.split('#'), [a, b] = main.split('|'), pot = b ? T.cpots.findIndex(p => T.items[p.i] === b) : -1, get = k => { const z = ex.find(x => x.startsWith(k + '=')); return z ? z.slice(k.length + 1) : null }, f = get('fam')
    return this.variant(a ? a.split('+').map(x => T.prayers.findIndex(p => p.id === x)) : [], pot, ex.includes('task') ? 1 : 0, f ? f.split('+').map(x => T.cfam.findIndex(z => z.id === x)) : [], T.auras.findIndex(z => z.id === get('aura')), T.curses.findIndex(z => z.id === get('curse')), T.ccons.findIndex(z => z.id === get('use')), T.spells.findIndex(z => z.id === get('spell')), get('wear') ? get('wear').split('+').map(x => T.items.indexOf(x)).filter(i => i >= 0) : NONE, ex.includes('coins') ? -1 : +(get('best') || 0), ex.includes('fast') ? 1 : ex.includes('safe') ? 2 : 0)
  }
  worthHits(e, at, foe = 0) { let v = 0; if (e.spec && e.slot === 'Ring' && !(foe & 6)) { const l = this.specials([e], at); if (l) v = 220 * ((e.spx ??= this.specWorth(e.spec, 2600)) - 1) } for (const [st, w, x] of e.hit || []) if (st.includes(at)) v += w === 'big' ? 3 : x[1] * (w === 'in' ? 100 : x[0] === 'stun' ? 150 : 120); return v }
  worthMods(l, at, sk, foe = 0) {                 // rough worth of modifiers in points of attack bonus, only used to choose what to wear. foe: 1 = it has resistance, 2 = a spell whose damage no bonus changes
    let v = 0; for (const [k0, x] of l) {
      const c = k0.indexOf('@'); if (c > 0) { v += 0.33 * this.worthMods([[k0.slice(0, c), x]], at, sk, foe); continue } const [k, sc] = k0.split(':'); if (foe & 2 && /axHit|minHit|MinHit|magicDamageBonus|damageDealt|rampHit/.test(k)) continue; switch (k) {
        case 'E.flatResistance': if (foe & 1) v -= 2.4 * x; break; case 'E.evasion': v -= x; break; case 'E.maxHit': case 'E.accuracyRating': v -= 0.2 * x; break; case 'E.attackInterval': v += 0.2 * x; break; case 'reflect': case 'ignore': v += 0.05 * x; break; case 'reflectRoll': v += x; break; case 'burnSteal': case 'poisonSteal': case 'bleedSteal': v += 0.02 * x; break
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
  best(c, sid, at, tank = 0, two = false, foe = 0) {
    const ACC = { Stab: 'stabAttackBonus', Slash: 'slashAttackBonus', Block: 'blockAttackBonus' }, sk = this.T.styles[sid].gain[0][0], [k0, k1] = { melee: [ACC[sid] || 'stabAttackBonus', 'meleeStrengthBonus'], ranged: ['rangedAttackBonus', 'rangedStrengthBonus'], magic: ['magicAttackBonus', 'magicDamageBonus'] }[at], sl = new Map()
    for (const e of c) { if (two && e.slot === 'Shield') continue; const s = e.stats; e.wm ||= {}; const wm = e.mods.length || e.cond || e.hit || e.spec ? e.wm[sid + foe] ??= this.worthMods(this.em(e, at), at, sk, foe) + this.worthHits(e, at, foe) : 0, sc = (s[k0] || 0) + (foe & 2 ? 0 : 2) * (s[k1] || 0) + 0.3 * ((s.meleeDefenceBonus || 0) + (s.rangedDefenceBonus || 0) + (s.magicDefenceBonus || 0)) + TANK[tank] * (s.damageReduction || 0) + wm; if (sc > (sl.has(e.slot) ? sl.get(e.slot)[0] : 0)) sl.set(e.slot, [sc, e]) }
    const t = {}, ch = []; for (const [, e] of sl.values()) { ch.push(e); for (const k in e.stats) t[k] = (t[k] || 0) + e.stats[k] } return [t, ch]
  }
  /* the slayer item that has to be worn in the area of the monster */
  /* pieces that are never better than another one of the same place, for one kind of attack: for every piece those that make up for it (whatever the fight) */
  worse(at) {
    const T = this.T, C = T.reg.worse ||= {}; if (C[at]) return C[at]; const L = T.eq, must = new Set([...T.csets.flatMap(z => z[0]), ...T.spells.map(s => s.staff), ...T.auras.map(a => a.item), ...T.dung.flatMap(d => [...(d.wear || []), ...(d.use || [])])]); for (const a of T.acts) if (a.kind === 'combat' && a.tasks === undefined && !a.event) must.add(this.areaItem(a))
    const DOWN = /^(attackInterval|flatAttackInterval|flatMonsterRespawnInterval|prayerPointCost|flatPrayerPointCost|flatRegenerationInterval|E\.(evasion|flatResistance|maxHit|accuracyRating))$/, UP = /(Chance|MaxHit|MinHit|AccuracyRating|evasion|Evasion|Resistance|Resistance\w*|MaxHitpoints|maxHitpoints|HPRegen|Regeneration|XP|Gain|GainFrom\w+|GainOn\w+|HealingValue|SkillLevel|Lifesteal|lifesteal|Negation|Damage|damageDealt\w+|Steal|minHitBasedOnMaxHit|autoEatEfficiency)$|^(ignore|areaDamage|ramp\w+|reflect\w*)$/, dir = k => { const n = k.split('@')[0].split(':')[0]; return DOWN.test(n) ? -1 : n !== 'dragonBreathDamage' && UP.test(n) ? 1 : 0 }
    const other = { melee: /^(ranged|magic)(Attack|Strength|Damage)Bonus$/, ranged: /^((stab|slash|block)Attack|meleeStrength|magic(Attack|Damage))/, magic: /^((stab|slash|block)Attack|meleeStrength|ranged(Attack|Strength))/ }[at], mods = e => { const m = new Map(); for (const [k, x] of this.em(e, at)) m.set(k, (m.get(k) || 0) + x); return m }, M = L.map(mods), by = new Map(); L.forEach((e, n) => { if (!by.has(e.slot)) by.set(e.slot, []); by.get(e.slot).push(n) })
    const over = (y, x) => { const a = L[x], b = L[y]; if (b.spec || a.slot === 'Weapon' && ((a.atype || 'melee') !== (b.atype || 'melee') || !!a.two !== !!b.two || a.needs !== b.needs)) return false; let eq = y > x; for (const k of new Set([...Object.keys(a.stats), ...Object.keys(b.stats)])) { if (other.test(k)) continue; const q = (b.stats[k] || 0) - (a.stats[k] || 0), g = k === 'attackSpeed' ? -q : q; if (g < 0) return false; if (g > 0) eq = false } for (const k of new Set([...M[x].keys(), ...M[y].keys()])) { const p = M[x].get(k) || 0, q = M[y].get(k) || 0, s = dir(k); if (s ? s * (q - p) < 0 : M[x].has(k) && p !== q) return false; if (p !== q) eq = false } return !eq }
    if (!T.reg.same) { const first = new Map(); T.reg.same = L.map((e, n) => { if (must.has(e.i)) return n; const k = JSON.stringify([e.slot, e.stats, e.mods, e.cond, e.reqs, e.atype, e.two, e.ammo, e.needs, e.thrown, e.spec, e.prov, e.hit, e.runes, e.only, this.pas[e.i], e.thrown || e.slot === 'Quiver' ? n : 0]); if (!first.has(k)) first.set(k, n); return first.get(k) }) }
    return C[at] = L.map((e, x) => e.spec || e.hit || e.prov || e.runes || e.thrown || e.slot === 'Quiver' || e.slot === 'Key' || e.slot.startsWith('Enh') || must.has(e.i) ? NONE : by.get(e.slot).filter(y => y !== x && !L[y].thrown && over(y, x)))
  }
  /* what was worked out for fights, common to everything in this process that counts in the same way */
  shared() { const n = +process.env.FC || 30000, k = `${this.raw ? 'raw' : ''}${this.wide ? 'wide' : ''}`, R = this.T.reg.fights ||= {}; return R[k] ||= { one: new Store(n), set: new Store(n / 4), gear: new Store(n), lists: new Store(1500), near: new Map() } }
  /* levels and pieces as far as they matter for the fight a: without what cannot be worn, what is for another kind of attack and what is worse in everything than another piece at hand; levels that change nothing count as 99. So a fight is found again when something else has changed. [levels, pieces, key of the pieces] */
  narrow(a, at, lvA, eq, ek, wear, task) {
    const T = this.T, N = (this.fights ||= this.shared()).near; let C = N.get(ek); if (!C) { if (N.size > 3000) N.clear(); N.set(ek, C = new Map()) } const k = `${at}${lvA.join()}|${wear.join()}`; let z = C.get(k); if (!z) {
      const dom = this.worse(at), same = T.reg.same, use = [...new Set(eq.filter(n => { const e = T.eq[n]; return !((e.slot === 'Weapon' || e.thrown) && (e.atype || 'melee') !== at || e.slot === 'Quiver' && !e.thrown && at !== 'ranged') && e.reqs.every(([s, q]) => q <= (lvA[this.cs.indexOf(s)] ?? 1)) }).map(n => wear.includes(T.eq[n].i) ? n : same[n]))].sort((x, y) => x - y), own = new Set(use), open = use.some(n => T.eq[n].slot === 'Key')
      const l = use.filter(n => !dom[n].some(m => own.has(m)) || wear.includes(T.eq[n].i) || open && this.pas[T.eq[n].i]), any = m => l.some(n => T.eq[n].mods.some(z => z[0] === m)), name = l.join(), I = T.reg.sets ||= new Map(); let id = I.get(name); if (!id) I.set(name, id = '#' + I.size); C.set(k, z = [l, id, any('obsidian'), any('regenEvasion')])
    }
    const F = this.need_ ||= Object.fromEntries([['melee', [this.ATT, this.STR]], ['ranged', [this.RNG]], ['magic', [this.MAG]]].map(([k, l]) => [k, this.cs.map(s => l.includes(s) || s === this.DEF || s === this.HP)])), mag = a.foeM ??= (a.tasks !== undefined ? this.tierAct[a.tasks][a.style].map(b => b.mon) : a.dung !== undefined ? T.dung[a.dung].mons.map(m => m[0]) : [a.mon]).some(m => T.mon[m].off[3] === 'magic')
    return [lvA.map((l, n) => F[at][n] || (mag || z[3]) && this.cs[n] === this.MAG || z[2] && this.cs[n] === this.RNG || task && this.cs[n] === this.SLAY ? l : 99), z[0], z[1]]
  }
  areaItem(a) { if (a.wear === undefined) { const q = a.reqs.find(q => q[0] === 2 && this.eqItem[q[1]] && q[1] !== this.T.mist && !(a.dung !== undefined && (this.T.dung[a.dung].wear || []).includes(q[1]))); a.wear = q ? q[1] : -1 } return a.wear }
  /* pieces.pas = the one in the passive slot, which only gives its modifiers */
  /* the pieces for the three enhancement slots: a superior one fits in any of them, but not together with others of its stronghold. val = what a piece is worth */
  enhance(l, val) {
    const c = l.map(e => ({ e, s: e.slot, f: this.T.items[e.i].split('_Enh')[0], v: val(e) })).filter(z => z.v > 0).sort((x, y) => y.v - x.v), S = ['Enhancement1', 'Enhancement2', 'Enhancement3']; let best = [0, []]
    const go = (k, sum, got, out) => { if (sum > best[0]) best = [sum, out]; if (k > 2) return; go(k + 1, sum, got, out); const seen = new Set(); for (const z of c) { if (z.s !== S[k] && z.s !== 'EnhancementS' || seen.has(z.f + z.s) || got.some(g => g.f === z.f && (g.s === 'EnhancementS' || z.s === 'EnhancementS'))) continue; seen.add(z.f + z.s); go(k + 1, sum + z.v, [...got, z], [...out, z.e]) } }
    if (c.some(z => z.s === 'EnhancementS')) go(0, 0, [], []); else best[1] = S.flatMap(s => { const z = c.find(z => z.s === s); return z ? [z.e] : [] }); return best[1]
  }
  /* best equipment for a style: [stats, pieces, modifiers], null = the pieces that have to be worn do not fit. must: the piece the area asks for (may be in the passive slot), zone: 1 in a dungeon, or the enhancement pieces that a stronghold asks for,
     foe: 1 = the monster has resistance, 2 = a spell of the Ancient Magicks (or both), fix: pieces that have to be worn besides */
  dress(lvA, eq, ek, sid, must = -1, tank = 0, zone = 0, foe = 0, fix = NONE) {
    const T = this.T, lv = s => lvA[this.cs.indexOf(s)] ?? 1, use = eq.filter(n => T.eq[n].slot !== 'Summon1' && T.eq[n].reqs.every(([s, q]) => q <= lv(s))), k = sid + (tank || '') + '|' + must + '|' + zone + '|' + foe + '|' + fix.join() + '|' + use.join(','); let z = this.sc.get(k); if (z !== undefined) return z
    const at = T.styles[sid].at, enh = [], c = use.map(n => T.eq[n]).filter(e => !e.slot.startsWith('Enh') || !enh.push(e)), F = fix.map(i => c.find(e => e.i === i)), arm = F.find(e => e && (e.slot === 'Weapon' || e.thrown)) || null, on = F.filter(e => e !== arm), me = must < 0 ? null : c.find(e => e.i === must) || null, open = c.some(e => e.slot === 'Key'), hold = [], no = () => { this.sc.set(k, null); return null }
    if (F.some(e => !e || e.slot.startsWith('Enh')) || arm && (arm.atype || 'melee') !== at || new Set(on.map(e => e.slot)).size < on.length) return no(); const clash = me && on.some(e => e.slot === me.slot && e !== me); if (clash && !(open && this.pas[me.i])) return no()
    const held = new Set(on.map(e => e.slot)), wp = c.filter(e => (e.slot === 'Weapon' || e.thrown) && (e.atype || 'melee') === at && (!arm || e === arm)), rest = c.filter(e => e.slot !== 'Weapon' && e.slot !== 'Key' && e.slot !== 'Quiver' && !held.has(e.slot) && !(me && !clash && e.slot === me.slot)), loose = me ? c.filter(e => e.slot !== 'Weapon' && e.slot !== 'Quiver' && e.slot !== 'Key' && !held.has(e.slot) && e !== me) : rest
    for (const w of wp) {
      if (at !== 'ranged' || w.thrown || !w.needs) { hold.push([w, null]); continue }
      let b = null; for (const e of c) if (e.slot === 'Quiver' && !e.thrown && e.ammo === w.needs && (!b || (e.stats.rangedStrengthBonus || 0) > (b.stats.rangedStrengthBonus || 0))) b = e; if (b) hold.push([w, b])
    }
    if (at === 'melee' && !arm) hold.push([null, null])                     // fists are melee: spells need a staff or wand
    const ACC = { Stab: 'stabAttackBonus', Slash: 'slashAttackBonus', Block: 'blockAttackBonus' }, [ac, sb] = { melee: [ACC[sid] || 'stabAttackBonus', 'meleeStrengthBonus'], ranged: ['rangedAttackBonus', 'rangedStrengthBonus'], magic: ['magicAttackBonus', 'magicDamageBonus'] }[at]; let best = null
    const sk = T.styles[sid].gain[0][0], extra = e => e.wx ??= {}, bonus = e => extra(e)[sid + foe] ??= this.worthMods(this.em(e, at), at, sk, foe) + this.worthHits(e, at, foe), spare = clash ? [null] : me && open && this.pas[me.i] ? [me, null] : [me]      // the piece the area asks for may be in the passive slot
    const own_ = new Set(c.map(e => e.i)), sets = T.csets.filter(z => z[0].every(i => own_.has(i))), fits = (z, w) => !z[2] || !!w && (z[2] === 'thrown' ? w.thrown : w.two && at === 'melee'), full = (z, w, ch) => fits(z, w) && z[0].every(i => ch.some(e => e.i === i))
    for (const [w, am] of hold) for (const own of spare) { let usual = null; for (const set of [null, ...sets.filter(z => fits(z, w))]) {      // set: its pieces are worn instead of the best single ones
      if (w && w.two && (own && own.slot === 'Shield' || held.has('Shield'))) continue; const st = set ? c.filter(e => set[0].includes(e.i) && e !== w && e !== am && e !== own && !on.includes(e)) : null
      if (st && (st.some(e => e.slot === 'Weapon' || e.slot === 'Quiver' || own && e.slot === own.slot || held.has(e.slot) || w && w.two && e.slot === 'Shield') || !st.length)) continue
      let l = own ? rest : loose; if (st) l = l.filter(e => !st.some(f => f.slot === e.slot))
      const [s, ch] = this.best(l, sid, at, tank, w && w.two, foe)
      for (const e of [w, am, own, ...on, ...(st || [])]) if (e && !ch.includes(e)) { ch.push(e); for (const q in e.stats) s[q] = (s[q] || 0) + e.stats[q] }
      let more = 0; if (st) { for (const e of st) more += bonus(e); if (usual) for (const e of usual) if (st.some(f => f.slot === e.slot)) more -= bonus(e) } else usual = ch.slice()      // against the pieces that the set takes the place of
      let p = own === me || on.includes(me) ? null : me; if (open && !p) { let v = 0; for (const e of c) if (this.pas[e.i] && !ch.includes(e)) { const x = bonus(e) + (tank ? TANK[tank] / 100 * e.mods.reduce((y, [k, q]) => y + (k === 'flatResistance' ? q : 0), 0) : 0); if (x > v) { v = x; p = e } } }
      for (const z of sets) if (full(z, w, p ? [...ch, p] : ch)) { more += this.worthMods(z[1], at, sk, foe); for (const q in z[3]) s[q] = (s[q] || 0) + z[3][q] }
      const wm = (w ? (w.wm ||= {})[sid + foe] ??= this.worthMods(this.em(w, at), at, sk, foe) : 0) + (p ? bonus(p) : 0) + more, sc = (64 + (s[ac] || 0)) * (foe & 2 ? 64 : 64 + (s[sb] || 0)) / (s.attackSpeed || 4000) * (1 + wm / 220 + (w && w.prov ? 0.02 : 0)) * (w && w.spec && !(foe & 6) ? w.spx ??= this.specWorth(w.spec, w.stats.attackSpeed || 4000) : 1) * (tank ? Math.exp([0, 0.03, 0.06, 0.1][tank] * (s.damageReduction || 0)) : 1) + 1e-6 * (s.damageReduction || 0); if (!best || sc > best[0]) { if (p) { ch.push(p); ch.pas = p } best = [sc, s, ch, w] }
    } }
    if (best && enh.length) best[2].push(...zone.length ? enh.filter(e => zone.includes(e.i)) : this.enhance(enh, e => bonus(e) + (zone ? 2.2 * e.mods.reduce((x, [q, y]) => x + (q === 'dungeonDamage' ? y : 0), 0) : 0)))
    const m = Object.create(null); if (best) for (const e of best[2]) { addm(m, this.em(e, at)); if (e.hit) for (const h of e.hit) if (h[0].includes(at)) (m.fx ||= []).push(h) }
    if (best) for (const z of sets) if (full(z, best[3], best[2])) addm(m, z[1])
    z = best ? [best[1], best[2], m] : [{}, [], m]; if (this.sc.size > 50000) this.sc.clear(); this.sc.set(k, z); return z
  }
  /* fight of player (every iv s one of the hits L = [chance, least, most damage]) and familiars (1..top with chance hs every si s) against hp hitpoints, event after event:
     [mean seconds, own attacks, attacks of the familiars, share of the damage that is the player's] */
  pair(hp, iv, L, si, hs, top, low = 1) {
    let hc = 0, sum = 0, sq = 0, big = 0; for (const [p, a, b] of L) { hc += p; sum += p * (a + b); sq += p * (a * a + a * b + b * b); big += p * b }
    const units = Math.max(20, Math.min(120, Math.ceil(8 * hp / Math.max(big / hc, top)))), u = hp / units, B = units + 1
    // damage in whole units: w equally likely values from f on, with chance r one more, so that the mean stays the same
    const cells = l => l.map(([c, a, b]) => { const w = Math.max(1, Math.min(Math.floor((a + b) / u), Math.round((b - a) / u)) + 1), m = Math.max(0, (a + b) / 2 / u - (w - 1) / 2), f = Math.floor(m); return [c, w, f, m - f] }), mine = cells(L), theirs = cells([[hs, low, top]])
    // what the last hit wastes differs between whole units and hitpoints: the monster gets that much more or less
    const waste = (l, v) => l.reduce((t, [c, w, f, r]) => t + c / v * ((1 - r) * (f + (w - 1) / 2) ** 2 + r * (f + (w + 1) / 2) ** 2 + (w * w - 1) / 12), 0), mean = sum / 2 / u / iv + hs * (low + top) / 2 / u / si, start = Math.max(1, Math.min(B, units + 0.5 - 0.5 / u + (sq / 3 / u / u / iv + hs * (low * low + low * top + top * top) / 3 / u / u / si - waste(mine, iv) - waste(theirs, si)) / 2 / mean)), s0 = Math.min(units, Math.floor(start))
    let P = new Float64Array(B + 1), Q = new Float64Array(B + 1), alive = 1, tie = 0, t = 0, n1 = 0, n2 = 0, d1 = 0, k1 = 1, k2 = 1; P[s0] = 1 - start + s0; P[s0 + 1] = start - s0; const S = new Float64Array(B + 2)
    const from = (a, b) => S[Math.min(B, b) + 1] - S[Math.min(B + 1, Math.max(1, a))], hit = l => {
      S[0] = 0; let miss = 1, before = 0, after = 0, live = 0; for (let x = 0; x <= B; x++) S[x + 1] = S[x] + P[x]; for (const z of l) miss -= z[0]; for (let x = 1; x <= B; x++) { before += P[x] * x; Q[x] = miss * P[x] }
      for (const [c, w, f, r] of l) { const c0 = c * (1 - r) / w, c1 = c * r / w; for (let x = 1; x + f <= B; x++) Q[x] += c0 * Math.max(0, from(x + f, x + f + w - 1)) + c1 * Math.max(0, from(x + f + 1, x + f + w)) }
      for (let x = 1; x <= B; x++) { after += Q[x] * x; live += Q[x] } Q[0] = 0; const z = P; P = Q; Q = z; alive = live; return before - after
    }
    for (let e = 0; e < 40 && alive > 3e-3; e++) { const a = k1 * iv <= k2 * si, now = a ? k1++ * iv : k2++ * si; { const w = alive; if (a) { n1 += w; tie = Math.abs(k1 * iv - iv - k2 * si) < 0.024 ? w : 0 } else { n2 += tie || w; tie = 0 } const d = hit(a ? mine : theirs); if (a) d1 += d; t += now * (w - alive) } if (e === 39 || !(alive > 3e-3)) { if (alive > 0) { let R = 0; for (let x = 1; x <= B; x++) R += P[x] * x; const v1 = sum / 2 / u / iv, v2 = hs * (low + top) / 2 / u / si, x = (R + alive * (v1 * sq / sum + v2 * top) / (v1 + v2) / 3 / u) / (v1 + v2); t += alive * now + x; n1 += x / iv; n2 += x / si; d1 += v1 * x } } }
    return [t, n1, n2, d1 / start]
  }
  /* a monster that heals by the share p of its hitpoints after every n attacks: how much more damage than its hitpoints it takes in the mean. Luck counts, few can be beaten by the mean alone.
     Attacks hit with chance c for lo..hi (shares of the full hitpoints); expected number of rounds from every state after a heal */
  regrow(p, ns, l) {      // ns: [[weight, own attacks between two healings], ..]
    const near = x => x.map ? x.map(near) : +x.toPrecision(4); [p, ns, l] = near([p, ns, l]); const mean = l.reduce((s, [c, a, b]) => s + c * (a + b) / 2, 0), key = [p, ...ns.flat(), ...l.flat()].join(), R = this.regrow_ ||= new Map(); let f = R.get(key); if (f !== undefined) return f      // rounded first: the answer must not depend on who asked before
    const G = 50, N = G, one = new Float64Array(G + 1), put = (o, x, w) => { x = Math.max(0, Math.min(G, x)); const k = Math.min(G - 1, Math.floor(x)); o[k] += w * (k + 1 - x); o[k + 1] += w * (x - k) }, S = Math.max(25, Math.ceil(200 / l.length)); one[0] = 1; for (const [c, lo, hi] of l) { for (let k = 0; k < S; k++) put(one, (lo + (hi - lo) * (k + 0.5) / S) * G, c / S); one[0] -= c }
    // d = lost after so many attacks, D = lost when the healing comes, live[h] = attacks made within one period on a monster that starts it with h, all = attacks without any healing
    let d = new Float64Array(G + 1), all = 0, last = 1; d[0] = 1; const D = new Float64Array(G + 1), live = new Float64Array(N + 1), stay = k => ns.reduce((s, [w, n]) => s + w * Math.max(0, Math.min(1, n - k)), 0), more = d => { const o = new Float64Array(G + 1); for (let i = 0; i < G; i++) if (d[i] > 1e-12) for (let j = 0; j <= G; j++) if (one[j]) o[Math.min(G, i + j)] += d[i] * one[j]; o[G] += d[G]; return o }
    for (let k = 0; k < 400; k++) { const w = stay(k); if (last > 1e-9) { for (let i = 0; i <= G; i++) D[i] += (last - w) * d[i]; if (w > 0) { let q = 0; for (let h = 1; h <= N; h++) { q += d[h - 1]; live[h] += w * q } } last = w } all += 1 - d[G]; if (last <= 1e-9 && 1 - d[G] < 1e-4) break; d = more(d) } if (1 - d[G] > 1e-3) all = Math.max(all, 1 / mean)
    const A = []; for (let h = 1; h <= N; h++) { const r = new Float64Array(N + 2); r[h] += 1; for (let d = 0; d < h; d++) if (D[d]) { const q = new Float64Array(G + 1); put(q, (h - d) * (1 + p), D[d]); for (let j = 0; j <= G; j++) if (q[j]) r[Math.max(1, j)] -= q[j] } r[N + 1] = live[h]; A.push(r) }
    for (let k = 1; k <= N; k++) { const r = A[k - 1]; if (Math.abs(r[k]) < 1e-9) { f = Infinity; break } for (let i = k; i < N; i++) { const q = A[i][k] / r[k]; if (q) for (let j = k; j <= N + 1; j++) A[i][j] -= q * r[j] } }
    if (f === undefined) { const x = new Float64Array(N + 2); for (let k = N; k >= 1; k--) { let t = A[k - 1][N + 1]; for (let j = k + 1; j <= N; j++) t -= A[k - 1][j] * x[j]; x[k] = t / A[k - 1][k] } f = x[N] > 0 ? Math.max(1, x[N] / all) : Infinity }
    if (R.size > 2e4) R.clear(); R.set(key, f); return f
  }
  /* A fight blow by blow, always with the same random numbers. For monsters that get back a large part of what they have left every N of their turns, where all depends on the order of hits, stuns and healings, and for weapons that stun or hit by the own hitpoints.
     moves: own attacks [share, hits, ms between them, never misses, damage of a hit, half its range, sizes of the hits, [mean factor by the stacks of a combo or 0, starts it], stun [chance, more damage, turns], slows [chance, turns, by how much], goes with the own hitpoints (1 / the share of them that the damage is given for)], gain: what it gets back with every turn of its own, stacks: [damage more with each hit of a combo, most of them], a miss ends it.
     foes: attacks of the monster [share, hits, ms between them, chance that one lands, effects [kind, chance, turns, size, size 2], least and most damage of a hit as shares of the own hitpoints, share of what is left, more while the player bleeds, 1 = gives way to the usual attack (the last of the list) while its effect runs], kinds: 0 and 1 the player is slower, 2 the player is stunned (size = turns immune from the start), 3 the monster is faster, 4 it is hit less often and less hard, 5 poison, 6 burn, 7 bleed (turns = ms, size = damage in all), 8 bleed, but only a poisoned player. An effect that runs is not started again; it lasts for so many whole turns after the one it falls into.
     self: [own hitpoints won back with all hitpoints of the monster, and per ms, ms between two monsters, how much harder a stunned player is hit, share of what is left that frostburn takes with a turn, what comes back at the player for all hitpoints of the monster (only the first hit of an attack that lands counts, and it never kills)]
     -> [mean time in ms, how many times its hitpoints have to be taken, food (in shares of all own hitpoints), attacks of the monster, the ones that land, damage (in shares of all own hitpoints)], null = hopeless */
  brawl(p, N, own, miv, hc, size, moves, foes, gain = 0, stacks = null, self = null, most = 1.2e5) {
    const near = x => typeof x === 'number' ? +x.toPrecision(4) : x && x.map(near); [p, own, miv, hc, size, moves, foes, gain, stacks, self] = near([p, own, miv, hc, size, moves, foes, gain, stacks, self])      // rounded first: the answer must not depend on who asked before
    const key = JSON.stringify([p, N, own, miv, hc, size, moves, foes, gain, stacks, self, most]), B = this.brawls ||= new Map(); let z = B.get(key); if (z === undefined) { const K = bout(p, N, own, miv, hc, size, moves, foes, gain, stacks || [0, 0], self, most); z = K ? Array.from(SUM, (x, i) => i === 1 ? Math.max(1, x / K) : x / K) : null; if (B.size > 5000) B.clear(); B.set(key, z) } return z
  }
  /* mean share of the hitpoints that are left when food is only eaten with the hit that would kill, and then fills them up. l: hits [weight, least, most] as shares of all hitpoints */
  kept(l) {
    const G = 40, one = new Float64Array(G), W = l.reduce((s, z) => s + z[0], 0); if (!(W > 0)) return 0.98; for (const [w, a, b] of l) for (let i = 0; i < 8; i++) { const x = Math.min(0.98, a + (b - a) * (i + 0.5) / 8) * G, k = Math.min(G - 1, Math.floor(x)); one[k] += w / W / 8 * (k + 1 - x); if (k + 1 < G) one[k + 1] += w / W / 8 * (x - k) }
    let d = one, sum = 0, used = 0; for (let n = 0; n < 200; n++) { let m = 0; for (let i = 0; i < G; i++) { m += d[i]; used += d[i] * i / G } sum += m; if (m < 1e-3) break; const o = new Float64Array(G); for (let i = 0; i < G; i++) if (d[i] > 1e-9) for (let j = 0; i + j < G; j++) if (one[j]) o[i + j] += d[i] * one[j]; d = o }
    return Math.max(0.02, 1 - used / sum)
  }
  duel(a, lvA, stats, spell, ml = [], v = this.vars[0], ws = null, others = 20) {   // {kps, need, xp ...} or null; ml = modifier records that apply
    const w0 = ml[0]; if (w0 && a.ramp === undefined && (w0.rampAcc || w0.rampHit || w0.rampEva)) { const f = this.duel({ ...a, ramp: 0 }, lvA, stats, spell, ml, v, ws, others); if (!f) return null; const n = Math.max(1, f.att / f.kps); return this.duel({ ...a, ramp: n <= 6 ? (n - 1) / 2 : 5 - 15 / n }, lvA, stats, spell, ml, v, ws, others) }      // grows with the turns of a fight, five times at most
    const T = this.T, m = T.mon[a.mon], s = T.styles[a.style], at = s.at, area = m.area, worn0 = ml[0], book = spell && spell.book ? 1 : 0; if (v.vs && v.vs[m.off[3]]) ml = [...ml, v.vs[m.off[3]]]
    let cn = null; for (const o of ml) if (o.cnd) cn = cn ? cn.concat(o.cnd) : o.cnd; if (cn) {      // what counts only for a share of the fight: first without it, then with the shares that come out
      if (!a.up && cn.some(z => !z[0].startsWith('vs:'))) { const f = this.duel({ ...a, up: NOUP }, lvA, stats, spell, ml, v, ws, others); return f && this.duel({ ...a, up: f.up }, lvA, stats, spell, ml, v, ws, others) }
      const l = []; for (const [c, k, q] of cn) { const s = c.startsWith('vs:') ? +(c.slice(3) === m.off[3]) : 1 - c.split('+').reduce((p, u) => p * (1 - (a.up[u] || 0)), 1); if (s) l.push([k, q * s]) } if (l.length) { const o = Object.create(null); addm(o, l); ml = [...ml, o] }
    }
    const el = ml.filter(o => o.E), E0 = k => { let x = 0; for (const o of el) x += o['E.' + k] || 0; return x }, imm = m.imm, safe = ml.some(o => o.ign)
    let ms = m.special && !m.frost && !this.raw ? m.sp : null
    const M0 = k => { let x = 0; for (const o of ml) x += o[k] || 0; return x }
    if (worn0 && worn0.bigRon) { const n = Math.min(5, Math.floor(m.hp / NUM / 200)) * (m.boss ? 2 : 1); if (n) ml = [...ml, RON[n] ||= { meleeMaxHit: 9 * n, minHitBasedOnMaxHit: 3 * n, flatResistance: n }] }      // Big Ron grows with the hitpoints of the monster
    if (worn0 && worn0.slayerBow && (a.slayer || this.tierOf(m) === 0 || this.tierOf(m) > 0 && v.task)) ml = [...ml, SBOW]
    if (worn0 && worn0.stormsnap) ml = [...ml, { flatRangedStrengthBonus: Math.floor(130 + m.mlv * 6 / 33), flatRangedAttackBonus: Math.floor(124 * (1 + m.mlv * 6 / 5500)) }]      // grows with the magic level of the monster
    if (worn0 && worn0.obsidian) ml = [...ml, { flatMeleeDefenceBonus: lvA[this.cs.indexOf(this.DEF)], flatRangedDefenceBonus: lvA[this.cs.indexOf(this.RNG)] }]
    const am = Object.create(null); if (area && area.mods.length && !(area.id === 'Runic_Ruins' && at === 'magic')) { const g = Math.max(0, area.mag - M0('flatSlayerAreaEffectNegation')); for (const [k, x] of area.mods) am[k] = x * g }
    if (a.ramp) for (const [k, q] of [['rampAcc', 'accuracyRating'], ['rampHit', 'maxHit'], ['rampEva', 'evasion']]) if (worn0[k]) am[q] = (am[q] || 0) + worn0[k] * a.ramp
    const tier = this.tierOf(m), task = tier === 0 || tier > 0 && v.task, tm = task && v.tm, M = k => M0(k) + (am[k] || 0) + (tm && tm[k] || 0)
    const lv = k => (lvA[this.cs.indexOf(k)] ?? 1) + (s.hid[k] || 0) + M('flatHiddenSkillLevel:' + k), hp = Math.floor((lvA[this.cs.indexOf(this.HP)] * NUM) * (1 + M('maxHitpoints') / 100)) + NUM * M('flatMaxHitpoints'), slow0 = el.length ? E0('attackInterval') : 0, miv = slow0 ? r50(m.off[2] * (1 + slow0 / 100)) : m.off[2], mat = m.off[3], ig = k => IGN[k] ? 1 - Math.min(100, M('ignore:' + IGN[k])) / 100 : 1
    if (ms && safe) ms = ms.map(x => ({ ...x, fx: x.fx.map(f => { if (!IGN[f[0]]) return f; const c = ig(f[0]), n = PER[f[0]], g = n && c < 1 ? c * (1 - c ** n) / ((1 - c) * n) : 1; return [f[0], f[1] * c, f[2] * g, f[3] * g, ...f.slice(4)] }) }))      // some effects are ignored, and damage over time may also end with every one of its hits
    // enemy: what prayers, synergies and the curse do to it. A curse lasts 3 of its turns and is cast again with the next own attack
    const cu = v.curse && !(imm && imm.includes('curse')) ? v.curse : null, turn3 = 3 * miv + 1000, up = cu ? 3 * miv / turn3 : 0, EM = k => (v.em[k] || 0) + (task && v.tem && v.tem[k] || 0) + (cu && cu[k] || 0) * up + (el.length ? E0(k) : 0), less = x => Math.max(0, 1 + x / 100), macc = m.off[0] * less(EM('accuracyRating')), mmh = m.off[1] * less(EM('maxHit')), mlo = m.least ? m.least * mmh : 1, evam = EM('evasion') + EM(at + 'Evasion'), meva = evam ? Math.max(1, Math.floor(m.eva[at] * less(evam))) : m.eva[at]
    const red0 = Math.max(0, Math.min(95, ((stats.damageReduction || 0) + M('flatResistance') + (task ? M('flatResistanceAgainstSlayerTasks') : 0) + M(AGAINST[mat])) * T.red[at][mat])) / 100, resist = 100 * red0; let red = m.deal ? 1 - m.deal : red0; const db = { melee: (stats.meleeDefenceBonus || 0) + M('flatMeleeDefenceBonus') + M('flatMeleeDefenceBonusBasedOnResistance') * resist, ranged: (stats.rangedDefenceBonus || 0) + M('flatRangedDefenceBonus') + M('flatRangedDefenceBonusBasedOnResistance') * resist, magic: (stats.magicDefenceBonus || 0) + M('flatMagicDefenceBonus') }; const plain = !ms || ms.reduce((s, x) => s + x.p, 0) < 0.999; if (plain && mmh * (1 - red) >= hp) return null      // the combat triangle scales the damage of the player only
    const pace = stats.attackSpeed || 4000, iv0 = pace * (1 + M('attackInterval') / 100) + s.iv + M('flatAttackInterval'), iv = Math.max(250, r50(iv0)), ACC = { Stab: 'stabAttackBonus', Slash: 'slashAttackBonus', Block: 'blockAttackBonus' }; let acc, mh, accm = M('accuracyRating') + M(at + 'AccuracyRating'), mhm = M('maxHit') + M(at + 'MaxHit'), minh = 0, flat = 0, minp = 0
    if (spell) for (const c of spell.cat) { accm += M('magicAccuracyRating:' + c); mhm += M('magicMaxHit:' + c); minp += M('magicMinHitBasedOnMaxHit:' + c); minh += NUM * M('flatMagicMinHit:' + c); flat += NUM * M('flatMagicMaxHit:' + c) }
    if (at === 'magic') { minh += NUM * M('flatMagicMinHit'); flat += NUM * M('flatMagicMaxHit') }
    if (at === 'melee') { acc = this.stat(lv(this.ATT), (stats[ACC[a.style]] || 0) + M('flat' + a.style + 'AttackBonus')); mh = this.maxhit(lv(this.STR), Math.floor(((stats.meleeStrengthBonus || 0) + M('flatMeleeStrengthBonus')) * (1 + M('meleeStrengthBonus') / 100))) }
    else if (at === 'ranged') { acc = this.stat(lv(this.RNG), (stats.rangedAttackBonus || 0) + M('flatRangedAttackBonus')); mh = this.maxhit(lv(this.RNG), Math.floor(((stats.rangedStrengthBonus || 0) + M('flatRangedStrengthBonus')) * (1 + M('rangedStrengthBonus') / 100))) }
    else { const g = lv(this.MAG); acc = this.stat(g, stats.magicAttackBonus || 0); mh = spell ? Math.floor(NUM * spell.max * (1 + Math.floor((stats.magicDamageBonus || 0) * (1 + M('magicDamageBonus') / 100)) / 100) * (1 + (g + 1) / 200)) : 0 }
    if (book) { mh = minh = Math.round(NUM * spell.max); mhm = flat = minp = 0 }
    if (mh <= 0) return null
    if (accm) acc = Math.floor(acc * (1 + accm / 100)); if (mhm) mh = Math.max(1, Math.floor(mh * (1 + mhm / 100))); if (!book) { mh += flat + NUM * M('flatMaxHit'); minh = Math.max(1, Math.min(mh, 1 + minh + NUM * M('flatMinHit') + Math.floor(mh * (minp + M('minHitBasedOnMaxHit') + (task ? M(at + 'MinHitBasedOnMaxHitSlayerTask') : 0)) / 100))) }
    // how well the player evades
    const dl = lv(this.DEF), evm = M('evasion') + M(mat + 'Evasion'), evade = k => k === 'melee' ? this.stat(dl, db.melee) : k === 'ranged' ? this.stat(dl, db.ranged) : this.stat(Math.floor(dl * 0.3 + lv(this.MAG) * 0.7), db.magic), prot = M(mat + 'Protection'); let ev = evade(mat); if (evm) ev = Math.max(1, Math.floor(ev * (1 + evm / 100))); let h0 = this.hit(macc, ev); let mhc = prot ? Math.max(0, 1 - prot / 100) : h0; if (m.frost) mhc = 0.7 * mhc + 0.3
    if (ms) for (const x of ms) for (const f of x.fx) if (f[0] === 'stack' && f[2].accuracyRating < 0) {      // the longer the fight, the less the player hits
      const turn = miv + ms.reduce((s, y) => s + y.p * (y.n - 1) * y.d * 1000, 0), most = f[3], T1 = most * turn / (x.p * x.n * f[1]), a0 = acc; let g = 1; for (let k = 0; k < 6; k++) { const t = m.hp / (this.hit(a0 * g, meva) * (minh + mh) / 2 * T.tri[at][mat] * (1 - m.res / 100)) * iv; g = 1 + f[2].accuracyRating / 100 * (t < T1 ? most * t / T1 / 2 : most * (1 - T1 / t / 2)) } acc = Math.floor(a0 * g)
    }
    let hc = m.fleet ? 1 / (FLEET.reduce((t, x) => t + 1 / this.hit(acc, Math.max(1, meva * m.fleet * x)), 0) / FLEET.length) : this.hit(acc, meva), W = null; const hc1 = hc; const rolls = M('attackRolls'); if (rolls) hc = 1 - (1 - hc) ** (1 + rolls)
    const crit = Math.min(100, Math.max(0, M(at + 'CritChance'))) / 100, share0 = 1, dealt = book ? 1 : 1 + (M('damageDealtToAllMonsters') + (task ? share0 * M('damageDealtToSlayerTasks') : 0) + (a.dun === 1 ? M('dungeonDamage') : a.dun ? 0 : M(m.sa ? 'areaDamage:S' : 'areaDamage:C')) + (m.boss ? M('bossDamage') : 0)) / 100
    const res = Math.max(0, Math.min(95, m.res + EM('flatResistance'))), amp = book ? 1 : Math.max(0.01, dealt + EM('damageTaken') / 100), fac = T.tri[at][mat] * (1 - res / 100) * amp * (1 + crit / 2), dps = hc * (minh + mh) / 2 * fac / (iv / 1000); if (dps <= 0) return null
    if (ms) {      // what the monster does to evasion and damage reduction of the player; special attacks that wait until the poison of the area has ended
      const N = 1000 * m.hp / dps / miv, on = (q, tn) => tn ? tn * q / (1 + (tn + 0.5) * q) : 1 - (1 - (1 - q) ** N) / (N * q), c = x => x.cant ? 1 : h0; let e = 0, cut = 0, pct = 0, ma = 0, mark = null
      for (const x of ms) for (const f of x.fx) if (f[0] === 'weak') { const w = (f[2].evasion || 0) + (f[2][mat + 'Evasion'] || 0); if (w) e += w * on(Math.min(0.99, x.p * f[1] * c(x)), f[3]) } else if (f[0] === 'bare' && f[4]) {      // one stack more with every such attack, one less after each turn of the player; other attacks use them up for more hits
        const t = (miv + ms.reduce((s, y) => s + y.p * (y.n - 1) * y.d * 1000, 0)) / iv, k = Math.floor(t), p = x.p * f[1] * c(x), eat = ms.reduce((s, y) => s + (y.eat ? y.p : 0), 0); let d = [1, 0, 0, 0]; for (let i = 0; i < 40; i++) { const a = [0, 0, 0, 0], b = [0, 0, 0, 0]; d.forEach((w, n) => { a[n] += w * (1 - p - eat); a[Math.min(3, n + 1)] += w * p; a[0] += w * eat }); a.forEach((w, n) => { b[Math.max(0, n - k)] += w * (1 - t + k); b[Math.max(0, n - k - 1)] += w * (t - k) }); d = b }
        pct += (1 - d[0]) * f[4]; mark = d[1] + 2 * d[2] + 3 * d[3]
      } else if (f[0] === 'bare') { const u = on(Math.min(0.99, x.p * (1 - (1 - f[1] * c(x)) ** x.n)) * iv / miv, f[3]); cut += u * f[2] } else if (f[0] === 'haste' && f[4]) ma += f[4].accuracyRating * on(Math.min(0.99, x.p * c(x)), f[3])
      if (e || ma) { ev = Math.max(1, Math.floor(evade(mat) * Math.max(0.01, 1 + (evm + e) / 100))); h0 = this.hit(macc * (1 + ma / 100), ev); if (!prot) mhc = m.frost ? 0.7 * h0 + 0.3 : h0 } if (cut || pct) { const r0 = red; red = Math.max(0, red - cut / 100 * T.red[at][mat]) * (1 - Math.min(100, pct) / 100); if (mark !== null) ms = ms.map(x => x.eat ? { ...x, n: x.n + mark, dmg: x.dmg.map(([k, a, b]) => { const g = (1 - r0) / (1 - red); return [k, a * g, b * g] }) } : x) }
      if (area && area.poison && ms.some(x => x.normal && x.fx.some(f => f[0] === 'dotMaxHP'))) { const a = mhc * Math.max(0, area.mag - M0('flatSlayerAreaEffectNegation')) / 100 * (safe ? ig('dotMaxHP') : 1); ms = ms.map(x => { if (!x.normal || !x.fx.some(f => f[0] === 'dotMaxHP')) return x; const p0 = Math.min(1, 1 / Math.max(1, 1 / x.p - Math.max(...x.fx.map(f => f[0].startsWith('dot') ? f[3] * 1000 / m.off[2] : f[3])))), z = 1 - (1 - p0) * (1 - a); return { ...x, p: (1 - a) * p0 / z / (Math.ceil(10000 / miv) + (1 - a) / z) } }) }
    }
    const vfx = v.hit && v.hit.filter(h => h[0].includes(at)), fx = vfx && vfx.length ? [...(worn0 && worn0.fx || []), ...vfx] : worn0 && worn0.fx; let mean = 0, bigs = null; if (fx) {                // effects of worn pieces: part of every own attack
      for (const [, w, [k, ch, sz, tn, im]] of fx) if (w === 'big' && !(imm && imm.includes(k))) (bigs ||= []).push([h0 / miv * ch * Math.max(0, 1 - sz * hp / mmh), tn - 1, 30, im - 1, 0])      // big: only by a hit of more than this share of the hitpoints, in the turn of the monster
      let q = 1, sum = 0, back = 0, long = 1; if (ms) for (const x of ms) { q -= x.p; back += x.p * (1 - (1 - (x.cant ? 1 : h0)) ** x.n); long += x.p * (x.n - 1) * x.d * 1000 / miv; let h = 0; for (const [k, a] of x.dmg) h += k === 'Normal' ? a / 100 * mmh / 2 : k === 'AFixed' ? a * NUM : k === 'TCurrentHP' || k === 'TMaxHP' ? a / 200 * hp : 0; sum += x.p * h } mean = Math.max(0, q) * mmh / 2 + sum; back = (back + Math.max(0, q) * h0) / long * iv / miv      // attacks of the monster that hit, per own turn
      const E = x => fx.filter(z => z[1] !== 'big').map(([, w, [k, ch, sz, tn, im]]) => [k === 'dotDamageTaken' ? 'dotFixed' : k, w === 'out' ? ch : (w === 'post' ? ch : 1 - (1 - Math.min(0.999, back < 1 ? ch * back : 1 - (1 - ch) ** back)) ** (1 / x.n)) / (x.cant ? 1 : hc), k === 'dotDamageTaken' ? sz / 100 * mean / NUM : sz, tn, im]),
         p0 = Math.max(0, 1 - (ws || []).reduce((s, x) => s + x.p, 0))
      ws = (ws || []).map(x => ({ ...x, fx: [...x.fx, ...E(x)] })); if (p0 > 0) ws.push({ p: p0, n: 1, d: 0, cant: false, dmg: [['Normal', 100, 0]], fx: E({ n: 1 }), life: 0, normal: false })
    }
    if (ws && ws.some(x => x.acc > acc)) ws = ws.map(x => x.acc > acc ? { ...x, cant: false } : x)      // never misses only with enough accuracy
    if (ws && imm) ws = ws.map(x => ({ ...x, fx: x.fx.filter(f => !imm.includes(f[0])) }))      // immune to some effects
    // mean share of the hitpoints the player has: anything down to nothing, since the food comes with the hit that would kill, near full when the regeneration is enough
    let calm = 0.48; if (ws && ws.some(x => x.dmg.some(z => z[0] === 'AMaxHitScaledByHP' || z[0] === 'ACurrentHP'))) { let q = 1; const l = []; for (const x of ms || []) { q -= x.p; for (const [k, a, b] of x.dmg) { const y = k === 'Normal' ? 0 : k === 'AFixed' ? a * NUM / hp : k === 'TMaxHP' ? a / 100 : k === 'TCurrentHP' ? (a + b) / 400 : k === 'AMaxHit' ? a / 100 * mmh / hp : -1, w = x.p * x.n * (x.cant ? 1 : h0) / x.dmg.length; if (k === 'Normal') l.push([w, a / 100 * mlo * (1 - red) / hp, a / 100 * mmh * (1 - red) / hp]); else if (y > 0) l.push([w, y * (1 - red), y * (1 - red)]) } } if (q > 1e-6) l.push([q * h0, mlo * (1 - red) / hp, mmh * (1 - red) / hp]); calm = this.kept(l) }
    const hps = calm + (0.98 - calm) / (1 + (h0 * (mlo + mmh) / 2 * (1 - red) * 1000 / miv / ((hp / 100 + NUM * M('flatHPRegen')) * (1 + M('hitpointRegeneration') / 100) / 10 + (M('lifesteal') + M(at + 'Lifesteal')) / 100 * dps + 1e-9)) ** 3)
    const heals = area && area.heal ? Math.max(0, area.heal[1] - M0('flatSlayerAreaEffectNegation')) : 0; if (ws) { W = this.special(ws, { acc, mh, minh, hc, iv, miv, fac, hp, mhp: m.hp, eva: meva, at, mag: lv(this.MAG), hps, ma: Math.max(0.1, less(accm)), mm: book ? 1 : Math.max(0.1, less(mhm)), me: Math.max(0.1, less(evam)), mi: Math.max(0.1, less(M('attackInterval'))), longer: Math.min(100, M('stunDurationIncreaseChance')) / 100, big: bigs, amp: book ? 0 : 1 / amp, play: !this.raw && (heals || !this.rough && ws.some(x => x.fx.some(z => z[0] === 'stun'))) }, !this.raw && heals > 30 ? 40 : 0, !this.raw && heals > 30 ? 2 : 0); hc = W.hc }
    let lost = 1, heal = 0, lump = 0, nh = 1, shut = 0, veil = 0, worst = 1, slowed = 1, healed = 0, off = 0, quick = 1, worse = 1; const en = W ? W.enemy : 1, sts = [], held = (q, tn) => tn * q / (1 + (tn + 0.5) * q), hurt_ = { pSlow: 0, pFrost: 0, pBurn: 0, pPoison: 0, pBleed: 0 }, put = (k, u) => { hurt_[k] = 1 - (1 - hurt_[k]) * (1 - Math.min(1, u)) }; if (ms) { const h1 = W ? W.hc : hc; let turn = miv
      for (const x of ms) { turn += x.p * (x.n - 1) * x.d * 1000; const y = (x.life || 0) + (m.leech || 0); if (y) { let u = 0; for (const [k, a, b] of x.dmg) u += x.n * (x.cant ? 1 : h0) * (k === 'AFixed' ? a * NUM : k === 'Normal' ? a / 100 * mmh / 2 : k === 'TMaxHit' ? a / 100 * mh : k === 'TMaxHP' ? a / 100 * hp : k === 'TCurrentHP' ? (a + b) / 200 * hps * hp : k === 'AMaxHP' ? a / 100 * m.hp : k === 'ACurrentHP' ? (a + b) / 400 * m.hp : 0) * (1 - red) * y / 100; heal += x.p * u; lump += x.p * u * u } } if (m.leech) heal += m.leech / 100 * Math.max(0, 1 - ms.reduce((s, x) => s + x.p, 0)) * h0 * mmh / 2 * (1 - red)
      for (const x of ms) for (const [k, ch, sz, tn, im] of x.fx) { const q = x.p * (1 - (1 - (x.cant ? 1 : h0) * ch) ** x.n) * iv / miv * en; if (k === 'regen') { heal += x.p * m.hp * sz / 100; lump += x.p * (m.hp * sz / 100) ** 2 } if (k === 'stack' && sz.flatResistance) { const y = x.p * (x.n - 1) * x.d * 1000 * sz.flatResistance * Math.min(tn, (x.n - 1) * x.d * 500 / iv * h1) / Math.max(5, 100 - m.res); shut += y; veil += y }; if (k === 'guard') { const s = active(x, tn, en), w = 1 + (sz.attackInterval || 0) / 100, e = (sz.evasion || 0) + (sz[at + 'Evasion'] || 0), g = Math.min(95, m.res + (sz.flatResistance || 0)); shut += turn * s * w / (s * w + 1 - s) * (1 - this.hit(acc, meva * (1 + e / 100)) / this.hit(acc, meva) * (100 - g) / (100 - Math.min(95, m.res))) } if (k === 'stun') sts.push([x.p * (1 - (1 - (x.cant ? 1 : h0) * ch) ** x.n), tn, sz, im || 0, 1]); else if (k === 'haste') quick += active(x, tn, en) * sz / 100; else if (k === 'slow') { lost += held(q, tn) * sz / 100; put('pSlow', held(q, tn)) } else if (k === 'frost') { lost += held(q, tn) * 0.1; put('pFrost', held(q, tn)) } }
      if (sts.length) { const Te = turn * quick / en, z = this.stunned(sts.map(([q, ...r]) => [q / Te, ...r]), iv, 1000 * m.hp / dps); lost += 1 / z.act - 1; off = z.u; worse = z.b }
      if (heal || shut) { const mine = W ? m.hp / (W.turns * W.iv) : dps / 1000, net = mine * (1 - shut / turn) - heal / turn * en; veil /= turn; if (net < 0.05 * mine) return null; slowed = mine / net; if (lump) { const l = lump * en / (2 * net * turn * m.hp); slowed *= 1 - l * (1 - Math.exp(-1 / l)) } healed = Math.max(0, slowed * (1 - shut / turn) - 1) } }       // the monster heals itself or shields: nobody wins who hits too weakly. lump: large heals are partly wasted while it has lost little
    if (m.frost) { const u = 1 - 0.7 ** (2 * iv / miv); lost += 0.1 * u; put('pFrost', u) }
    let zz = null; const calmly = () => { const r = Math.max(1000, 10000 + M('flatRegenerationInterval')) / 1000; return [r, Math.max(0, Math.floor((hp / 100 + NUM * M('flatHPRegen') + M(REGEN[at]) * mh / 100) * (1 + (M('hitpointRegeneration') + (task ? M('hitpointRegenerationAgainstSlayerTasks') : 0) + (M('regenEvasion') && ['melee', 'ranged', 'magic'].reduce((t, k) => t + evade(k) * (1 + (M('evasion') + M(k + 'Evasion')) / 100) - m.eva[k], 0) < 0 ? M('regenEvasion') : 0)) / 100)) / r)] }
    if ((heals || m.regrow || W && W.fight) && !this.raw) { const p = (heals + (m.regrow ? m.regrow[1] : 0)) / 100; if (p || W && W.fight) {      // heals so much of what it has left every few of its turns
      const n = (heals ? area.heal : m.regrow || [2])[0] * (miv + (ms ? ms.reduce((s, y) => s + y.p * (y.n - 1) * y.d * 1000, 0) : 0) * (W ? W.act : 1)) * quick / (W ? W.beat : 1) / (iv * lost), k = 1 / slowed / m.hp      // a stunned turn counts too
      const w = W && W.fight, land = x => x.cant ? 1 : h0, less = z => { const e = (z.evasion || 0) + (z[at + 'Evasion'] || 0), g = Math.min(95, m.res + (z.flatResistance || 0)); return [this.hit(acc, meva * (1 + e / 100)) / this.hit(acc, meva), (100 - g) / (100 - Math.min(95, m.res))] }
      const own_ = Math.max(iv, iv0) + (w ? w.own - iv : 0), pay = (1 - red) / hp, bleeds = (h, l) => l.flatMap(([k, ch, sz, tn]) => !k.startsWith('dot') ? [] : k === 'dotMaxHP' ? [[5, ch, tn * 1000, Math.min(1e4 / hp, sz / 100) * (1 - red)]] : k === 'dotCurrentHP' ? [[6, ch, tn * 1000, sz / 100 * hps * (1 - red)]] : [[k === 'dotPoisoned' ? 8 : 7, ch, tn * 1000, (k === 'dotDamageDealt' ? sz / 100 * h : sz * NUM) * pay]])
      const blow = x => { const br = x.breath ? 1 + M('dragonBreathDamage') / 100 : 1; let lo = 0, hi = 0, cur = 0, more = 0; for (const [k, a, b] of x.dmg) if (k === 'Normal') { lo += a / 100 * mlo; hi += a / 100 * mmh } else if (k === 'TCurrentHP') cur += (a + b) / 200; else if (k === 'TBleeding') more += a * NUM; else { const u = k === 'AFixed' ? a * NUM : k === 'TMaxHit' ? a / 100 * mh : k === 'TMaxHP' ? a / 100 * hp : k === 'AMaxHP' ? a / 100 * m.hp : k === 'ACurrentHP' ? (a + b) / 400 * m.hp : 0; lo += u; hi += u } return [bleeds((lo + hi) / 2 * br, m.touch ? [...x.fx, ...m.touch] : x.fx), lo * br * pay, hi * br * pay, cur * br * (1 - red), more * br * pay] }      // damage of one hit as a share of the own hitpoints
      const self = [(M('lifesteal') + M(at + 'Lifesteal') + (W ? W.life : 0)) / 100 * m.hp / hp, (calmly()[1] + M('healingOnAttackBasedOnResistance') / 100 * resist * NUM * 1000 / own_) / hp / 1000, Math.max(250, 3000 + M('flatMonsterRespawnInterval')), worse, 0.03 * (1 - red), (m.thorns || 0) / 100 * m.hp / hp * (1 - m.res / 100)]
      const z = heals || !m.regrow ? this.brawl(p, heals ? area.heal[0] : 2, own_, miv, w ? w.hc : hc, (w ? w.size * fac : 1) * (1 - veil) / m.hp, w ? w.moves : [[1, 1, 0, 0, (minh + mh) / 2 * fac, (mh - minh) / 2 * fac, null, 0, null]], [...(ms || []).map(x => { const [bl, ...y] = blow(x); return [x.fx.length ? draws(x, Math.max(...x.fx.map(z => z[3] || 0))) : x.p, x.n, x.d * 1000, land(x), [...x.fx.flatMap(([k, ch, sz, tn, im]) => k === 'slow' ? [[0, ch, tn, sz / 100 * pace / own_]] : k === 'frost' ? [[1, ch, tn, 0.1 * pace / own_]] : k === 'stun' ? [[2, ch, tn, im || 0]] : k === 'haste' ? [[3, 1, tn, 1 + sz / 100]] : k === 'guard' ? [[4, 1, tn, ...less(sz)]] : []), ...bl], ...y, +!!x.normal] }), [2, 1, 0, prot ? Math.max(0, 1 - prot / 100) : h0, [], mlo * pay, mmh * pay, 0, 0, 0]], heal / m.hp, w && w.stacks, self, this.rough ? 3e4 : 1.2e5) : null
      const still = W ? W.turns * W.iv : Math.max(m.hp / dps * 1000, this.attacks(Math.trunc(m.hp), hc, Math.max(1, Math.floor(minh * fac)), Math.max(1, Math.floor(mh * fac))) * iv), f = z ? z[0] / still / lost / slowed : heals || !m.regrow ? Infinity : this.regrow(p, [[1, n]], W ? W.mix.map(([c, a, b]) => [c, a * k, b * k]) : [[hc, minh * fac * k, mh * fac * k]]); if (!(f < 100)) return null
      slowed *= f; healed = z ? z[1] - 1 : (1 + healed) * f - 1; zz = z; if (z && heals) worst = 7 } }      // worst: some of these fights last much longer than the mean, in one of 1'000 seven times as long
    const wait = this.raw && (m.heals ??= !!m.area?.heal || !!m.sp?.some(x => x.life || x.fx.some(z => z[0] === 'regen'))) ? 0.25 : Math.max(250, 3000 + M('flatMonsterRespawnInterval')) / 1000, tk0 = slowed * (W ? W.turns * W.iv / 1000 : Math.max(m.hp / dps, this.attacks(Math.trunc(m.hp), hc, Math.max(1, Math.floor(minh * fac)), Math.max(1, Math.floor(mh * fac))) * iv / 1000)), natt0 = W ? W.turns * slowed : tk0 / iv * 1000, back = m.again || 1
    // familiars attack every 3 s of the fight, the wait starts anew with every monster: mean number for a fight of length t. Their damage brings no experience
    let own = 1, fin = 1, sn = 0, sdmg = 0, si = 3, tk1 = tk0, na = natt0; const rf = M('reflect'), rr = M('reflectRoll'), back_ = rf || rr ? T.tri[at][mat] * dealt * (1 - red0) : 0, thrown = back_ ? (rf / 100 * (mlo + mmh) / 2 * (1 - red) + NUM * rr / 2) * back_ * h0 * 1000 / miv / m.hp : 0, extra = (cu && cu.currentHPDamageTakenOnAttack ? up * cu.currentHPDamageTakenOnAttack / 100 * 0.35 * (1 - res / 100) * 1000 / miv : 0) + thrown      // reflected damage is damage of the player without experience
    if (v.smax || extra) { si = Math.max(0.25, r50(3000 * (1 + M('summoningAttackInterval') / 100) + M('flatSummoningAttackInterval')) / 1000); const top = Math.floor(v.smax * (1 + M('summoningMaxHit') / 100)), t1 = tk0 * lost, hcs = W ? Math.min(1, hc1 * W.aid) : hc1; const k = T.tri[at][mat] * (1 - res / 100), cut = x => x === 1 ? 0 : 0.5; sdmg = v.smax ? hcs * ((1 + top) / 2 * k - cut(k)) : 0; if (v.smax) { const z = this.pair(m.hp, (W ? W.iv / 1000 : iv / 1000) * slowed * lost, W ? W.mix : [[hc, Math.max(1, minh * fac - cut(fac)), Math.max(1, mh * fac - cut(fac))]], si, hcs, top * k - cut(k), k - cut(k));      // every damage is rounded down
       own = z[3]; sn = z[2]; tk1 = z[0] / lost; na = z[1] * slowed } fin = own; if (extra) { let f = 1 / (1 + extra * (v.smax ? tk1 : t1)), g = f
        if (thrown && !this.raw) { const hp_ = Math.trunc(m.hp), s = W ? this.attacks(hp_, hc, Math.max(1, Math.floor(minh * fac)), Math.max(1, Math.floor(mh * fac))) / W.turns : 1, z = this.mirror(hp_, hc, Math.max(1, Math.floor(minh * fac * s)), Math.max(1, Math.floor(mh * fac * s)), (W ? W.iv : iv) / miv, h0, Math.floor(rf / 100 * mlo * (1 - red) * back_), Math.floor((rf / 100 * mmh * (1 - red) + NUM * rr) * back_)), o = 1 / (1 + thrown * tk0); f *= z[0] / o; g *= z[1] / o }      // against weak monsters every single hit counts
        own = Math.min(1, own * g); sn *= f; tk1 *= f; na *= f } }
    const tk = tk1 * back, natt = na * back, tkill = tk * lost + wait, kps = 1 / tkill, dmg = m.hp / NUM * back * (1 + healed) * (W ? W.direct : 1) * own, xp = new Map(), fs = 1 - wait / tkill; sn *= back
    const gxp = 1 + M('skillXP') / 100, xf = k => gxp + M('skillXP:' + k) / 100
    for (const [k, r] of s.gain) xp.set(k, r * dmg * kps); xp.set(this.HP, (xp.get(this.HP) || 0) + 1.33 * dmg * kps); if (v.ratio) xp.set(this.PRAY, v.ratio * dmg * kps * (W ? W.lead : 1))
    const foes = t => { const a = this.enemyAttacks(natt, (W ? W.iv : iv) / t); if (fin > 0.999) return a; return fin * this.enemyAttacks(tk * 1000 / (W ? W.iv : iv), (W ? W.iv : iv) / t) + (1 - fin) * this.enemyAttacks(tk / si, si * 1000 / t) }      // a fight ends with an own attack or one of the familiars; who dies still attacks in that moment
    let eatt, d, sick = 0, nhit = 1, big = plain ? mmh * (1 - red) : 0
    if (ms) {                                    // special attacks of the monster: damage of its mean turn
      let p0 = 1, D = 0, tt = 0, haste = 1; const dots = { pPoison: [0, 0, 0], pBurn: [0, 0, 0], pBleed: [0, 0, 0] }, open = [], hurt = (1 - off) * mhc + worse * off; for (const x of ms) p0 -= x.p; D += Math.max(0, p0) * hurt * (mlo + mmh) / 2; tt += miv
      for (const x of ms) {
        const c = x.cant ? 1 : (1 - off) * mhc + off, br = x.breath ? 1 + M('dragonBreathDamage') / 100 : 1; let h = 0, top = 0; tt += x.p * (x.n - 1) * x.d * 1000; nh += x.p * (x.n - 1)
        for (const [k, a, b] of x.dmg) { const u = k === 'Normal' ? a / 100 * mmh : k === 'AFixed' ? a * NUM : k === 'ACurrentHP' ? a / 100 * m.hp : k === 'TMaxHit' ? a / 100 * mh : k === 'TCurrentHP' || k === 'TMaxHP' ? a / 100 * hp : k === 'AMaxHP' ? a / 100 * m.hp : 0; if (k === 'TBleeding') open.push(x.p * x.n * a * NUM); top += u; h += k === 'Normal' ? a / 100 * (mlo + mmh) / 2 : k === 'ACurrentHP' || k === 'TCurrentHP' ? (1 + b / a) / 2 * u / 2 : u }
        D += x.p * x.n * (x.cant ? 1 + (worse - 1) * off : hurt) * h * br; big = Math.max(big, top * br * (1 - red)); if (x.life) heal += x.p * x.n * c * h * br * (1 - red) * x.life / 100
        for (const [k, ch, sz, tn] of m.touch ? [...x.fx, ...m.touch] : x.fx) { const q = x.p * (1 - (1 - c * ch) ** x.n); if (k.startsWith('dot')) { const z = dots[k === 'dotCurrentHP' ? 'pBurn' : k === 'dotMaxHP' ? 'pPoison' : 'pBleed']; z[0] += q; z[1] += q * tn; if (k === 'dotPoisoned') z[3] = q * sz * NUM; else z[2] += q * (k === 'dotDamageDealt' ? sz / 100 * h : k === 'dotFixed' ? sz * NUM : Math.min(1e4, sz / 100 * hp * (k === 'dotCurrentHP' ? hps : 1))) } else if (k === 'stack' && sz.maxHitpoints) sick += x.p * x.n * c * ch; else if (k === 'frost') D += q * 2 * 0.03 * hps * hp; else if (k === 'haste') haste += active(x, tn, en) * sz / 100 }
      }
      tt *= haste; for (const [k, z] of Object.entries(dots)) if (z[0]) { if (z[3]) z[2] += z[3] * Math.min(1, dots.pPoison[4] || 0); const l = 1000 / tt * z[0], s = z[1] / z[0]; z[4] = l * s / (1 + l * s); D += z[2] / (1 + l * s); put(k, z[4]) }   // an effect does not stack: it runs again only when it has ended
      for (const x of open) D += x * (dots.pBleed[4] || 0)
      if (off) big *= worse      // a stunned player takes 30 % more
      if (big >= hp) return null; eatt = foes(tt) * lost * kps; d = D * (1 - red) * eatt; eatt *= nh; nhit = m.afflict && !m.each ? nh : 1
    } else { eatt = foes(miv) * kps; d = mhc * (mlo + mmh) / 2 * (1 - red) * eatt }
    if ((m.afflict || sick) && big >= hp * (1 - Math.min(50, Math.ceil((m.afflict || sick) * eatt / kps / nhit * worst)) / 100)) return null      // every attack takes one more percent of the maximum hitpoints, in the event every hit
    if (area && area.poison) { const l = eatt * mhc * Math.max(0, area.mag - M0('flatSlayerAreaEffectNegation')) / 100 * (safe ? ig('dotMaxHP') : 1); put('pPoison', 10 * l / (1 + 10 * l)); d += Math.min(1000, 0.1 * hp) * l / (1 + 10 * l) * (1 - red) }      // poison: a tenth of the hitpoints in 10 s
    if (m.thorns) { let u = 0, w = 0, q = 1; const e = x => x.dmg.reduce((s, z) => s + (z[0] === 'Normal' ? z[1] / 100 : 1), 0); for (const x of ws || []) { const c = x.cant ? 1 : hc, h = x.p * e(x); q -= x.p; u += h * (1 - (1 - c) ** x.n); w += h * x.n * c } if (q > 0) { u += q * hc; w += q * hc } d += m.thorns / 100 * dmg * NUM * kps * (1 - m.res / 100) * u / w }      // only the first hit of an attack that lands. Played blow by blow: it is in there already
    if (W && W.enemy < 1) { eatt *= W.enemy; d *= W.enemy } if (W && (W.dull || W.eva) && !prot) { const z = this.hit(macc * (1 + W.dull / 100), ev * (1 + W.eva / 100)) / h0; d *= z; mhc *= z } if (m.frost) d += 0.3 * 0.03 * hps * hp * (1 - red) / (iv / 1000) * fs; if (area && area.poison) zz = null; if (zz) { zz = zz.map(x => x * tk * lost * 1000 / zz[0] * kps); d = zz[5] * hp; eatt = zz[3]; mhc = zz[3] > 0 ? zz[4] / zz[3] : 0 }
    let sl = 0; if (a.slayer) sl += dmg / 2; const slv = lvA[this.cs.indexOf(this.SLAY)] ?? 1, [paid, ext] = typeof others === 'number' ? [others, -1] : others, len0 = task ? (T.slay[tier].base + 2 * (slv + 1)) * (1 + M('taskLength') / 100) : 0, more = task ? T.slay[tier].more * (10 + Math.floor(slv / 5)) : 0, longer = task && (ext < 0 ? paid * T.slay[tier].roll / len0 > (paid * T.slay[tier].roll + T.slay[tier].ext) / (len0 + more) : ext > 0), len = len0 + (longer ? more : 0), share = task ? len * tkill / (len * tkill + paid + 1) : 0; if (task) sl += dmg * share; if (sl) xp.set(this.SLAY, (xp.get(this.SLAY) || 0) + sl * kps)
    if (sn) xp.set(this.SUM, sn * v.each * v.fam.reduce((x, f) => x + SUMXP(T.cfam[f].level), 0) * si * kps)
    for (const [k, x] of xp) { const f = xf(k); if (f !== 1) xp.set(k, x * f) }
    const items = new Map(), dbl = 1 + Math.min(100, Math.max(0, M('globalItemDoublingChance') + M('combatLootDoublingChance'))) / 100; for (const [i, q] of m.loot) items.set(i, (items.get(i) || 0) + kps * m.lc * q * dbl); if (m.bones) items.set(m.bones[0], (items.get(m.bones[0]) || 0) + kps * m.bones[1] * dbl); this.unpack(items); if (m.kill !== undefined) items.set(m.kill, kps); if (m.killw) for (const [k, i] of m.killw) if (v.wear.includes(i)) items.set(k, kps)
    if (task) { const cg = 1 + M('coinsGain') / 100; items.set(T.coins, kps * share * (m.hp / NUM * cg + M('coinsPerTaskDamage:' + at) / 100 * dmg * cg - (paid * T.slay[tier].roll + (longer ? T.slay[tier].ext : 0)) / len)); for (let q = 0; q <= tier; q++) items.set(T.slay[q].done, kps * share / len) }   // rolls until this monster comes up again
    const gm = 1 + (M('currencyGain') + M('currencyGainFromCombat')) / 100, gp = m.gp > 0 ? Math.max(0, (m.gp + M('flatCurrencyGainFromMonsterDrops')) * (gm + (task ? share * M('gpTaskDrops') / 100 : 0) + M('gpDrops') / 100) - this.floorLoss(m.gp, gm)) * kps : 0, hits = M('flatCurrencyGainOnEnemyHit')
    const [regs, regen] = calmly(), att = kps * natt, drain = (M('lifesteal') + M(at + 'Lifesteal') + (W ? W.life + W.dot.Burn * M('burnSteal') + W.dot.Poison * M('poisonSteal') + W.dot.Bleed * M('bleedSteal') : 0)) / 100 * m.hp * back * own * kps, steal = drain + M('summoningAttackLifesteal') / 100 * sn * sdmg * kps + M('healingOnAttackBasedOnResistance') / 100 * resist * NUM * att
    let need = zz ? zz[2] * hp : this.bites(hp, d, regen + steal, eatt, Math.min(1, mhc)); const raw = need = need < 1e-3 ? 0 : need, ticks = (regen > 0 ? Math.min(1, 1.1 * Math.max(0, d - steal - need) / regen) : 1) / regs
    need = need / (1 + M('foodHealingValue') / 100) * (1 - Math.min(80, M('foodPreservationChance')) / 100)
    // money that depends on what happens in the fight
    const hitgp = gm * (hits * hc * att + M('gpPerDamage:' + at) / 100 * dmg * kps + M('gpPerEvasion') / 100 * Math.max(...Object.values(m.eva)) * kps + M('gpPerHitTaken') * resist * mhc * eatt + M('gpPerRegen') / 100 / NUM * regen * (regen > 0 ? Math.min(1, 1.1 * Math.max(0, d - steal - raw) / regen) : 0)); if (task && M('coinsPerLifesteal')) items.set(T.coins, (items.get(T.coins) || 0) + drain / NUM * M('coinsPerLifesteal') / 100)
    // prayer points per second
    let pp = 0, ppn = 0; if (v.pr.length) { const c = n => n > 0 ? Math.max(1, Math.floor((n + M('flatPrayerPointCost')) * (1 + M('prayerPointCost') / 100))) : 0; for (const p of v.pr) { const q = T.prayers[p]; pp += c(q.pl) * att + c(q.en) * eatt + c(q.re) * ticks; ppn += (q.pl > 0 ? att : 0) + (q.en > 0 ? eatt : 0) + (q.re > 0 ? ticks : 0) } pp *= 1 - Math.min(80, Math.max(0, M('prayerPointPreservationChance'))) / 100 }
    let pot = 0, pon = 0; if (v.pot >= 0) { const c = T.cpots[v.pot], on = pon = { PlayerAttack: att, EnemyAttack: eatt, PlayerHitpointRegeneration: ticks, PrayerPointConsumption: ppn, FoodEaten: need / 500 }[c.on]; pot = on / (c.charges + M('flatPotionCharges')) * (1 - Math.min(80, M('potionChargePreservationChance')) / 100) }
    const marks = [], every = W ? W.rolls : hc, chant = v.ratio > 0 ? W ? W.once : hc : 0, luck = s => T.styles[a.style].gain.some(z => z[0] === s) || s === this.HP ? every : s === this.PRAY ? chant : s === this.SLAY ? share * every : 0      // rolled for every hit, for Prayer only for the first one of an attack and only with a prayer that costs points for the own attacks
    T.fam.forEach((f, n) => { let w = 0; for (const s of f.skills) w += luck(s); if (w) marks.push([n, w * (v.fam.length && v.fam.some(q => T.cfam[q].mark === n) ? 2 : 1) * att * Math.min(1, iv / f.d / 100)]) })
    const pets = []; for (const k of this.cs) if (T.petOf[k].length) { const w = luck(k); if (w) pets.push([k, w * att * iv / 1000 / 25e6]) }
    const up_ = cn ? { ...hurt_, eBurn: W ? W.up.Burn : 0, ePoison: W ? W.up.Poison : 0, eBleed: W ? W.up.Bleed : 0 } : null
    const x0 = xp.get(a.skill) || 0; xp.delete(a.skill); return { own, up: up_, pets, finds: m.pets ? m.pets.map(([i, q]) => [i, q * kps]) : null, rare: kps * m.clv / 500000, signet: worn0 && worn0.signet ? 1 : 0, rich: M('gpOwn') ? gm * dmg * kps / 100 : 0, fh: M('foodHealingValue'), marks, kps, need, att, calls: W ? W.calls : 1, casts: W ? W.casts : 1, more: W ? W.more : 0, ppn, pon, eatt, dmg, xp: x0, xp2: [...xp], gp: gp + hitgp, hitgp, items, sn: sn * kps, cast: cu ? Math.max(1, tk * lost * 1000 / turn3 + 0.5) * kps : 0, pres: 1 - Math.min(80, Math.max(0, M('summoningChargePreservationChance'))) / 100, pp, pot, ammo: 1 - Math.min(80, Math.max(0, M('ammoPreservationChance'))) / 100, rune: 1 - Math.min(80, Math.max(0, M('runePreservationChance'))) / 100, prov: M('doubleRuneProvision') ? 2 : 1, stats: { acc, mh, minh, iv, hc: hc, ev, hp, red, mhc, eatt, tk, raw, dmgin: d, regen, steal, regs, ch: Math.max(1, (hp - Math.min(hp, big) / 2) / (1 + M('foodHealingValue') / 100) / NUM) } }      // ch: more than this a piece of food cannot heal, it is eaten when the next hit could kill
  }
  /* mean number of turns to take hp away; mix = [chance, least, most damage] of a turn, the rest misses */
  attacksMix(hp, mix) {
    const N = 300, u = Math.max(1, hp / N), n = Math.ceil(hp / u - 1e-9), S = TURNS; let P = 0; for (const z of mix) P += z[0]; if (!(P > 0)) return Infinity; let g0 = 0, g1 = 0, m = 0, e = 0; for (const [p, a, b] of mix) { const lo = Math.max(1, Math.round(a / u)), hi = Math.max(lo, Math.round(b / u)); g0 += p * (a + b); g1 += p * u * (lo + hi); HITP[m] = p; HITL[m] = lo; HITH[m++] = hi }
    for (let h = 1; h <= n; h++) { let s = 1; for (let k = 0; k < m; k++) { const t = h - HITL[k]; if (t >= 1) { const y = h - HITH[k]; s += HITP[k] * (S[t + 1] - S[y > 1 ? y : 1]) / (HITH[k] - HITL[k] + 1) } } e = s / P; S[h + 1] = S[h] + e }
    return e * g1 / g0      // the grid makes hits a little larger or smaller than they are
  }
  /* Hitpoints healed by food per second: n attacks per second hit with chance p for 0 to M, d damage per second in all, r is healed in between and lost while the hitpoints are full.
     The mod eats up to full hitpoints when a hit would kill. Exact for a random walk with a floor, t = the exponent that keeps exp(-t * missing hitpoints) constant on average */
  bites(hp, d, r, n, p) {
    if (d <= 0) return 0; if (r <= 0 || n <= 0 || p <= 0) return d; const M = 2 * d / (n * p); if (Math.abs(d - r) < 1e-5 * d) r = d * (1 - 1e-5); const f0 = y => Math.abs(y) < 1e-4 ? 1 - y / 2 + y * y / 6 : (1 - Math.exp(-y)) / y
    const f1 = y => Math.abs(y) < 1e-3 ? 1 - 2 * y / 3 + y * y / 4 : 2 * (1 - (1 + y) * Math.exp(-y)) / (y * y), f2 = y => Math.abs(y) < 1e-3 ? 1 - y / 3 + y * y / 12 : 2 * (y - 1 + Math.exp(-y)) / (y * y), F = t => -Math.log(1 - p * (1 - f0(t * M))) * n / t - r
    let a, b; if (d > r) { a = 1e-9 / M; b = 1 / M; while (F(b) > 0 && b * M < 1e6) { a = b; b *= 2 } } else { b = -1e-9 / M; a = -1 / M; while (F(a) < 0) a *= 2 } for (let k = 0; k < 40; k++) { const t = (a + b) / 2; if (F(t) > 0) a = t; else b = t }
    const t = (a + b) / 2; if (-t * hp > 200) return 0; const z = (f1(t * M) - Math.exp(-t * hp) * f2(t * M)) / t; return Math.max(0, Math.min(d, (hp - M / 3) * (d - r) / (hp - M / 3 - z)))
  }
  /* turns until hp are gone, and the share taken by an effect over time that starts with chance q per turn, lasts L turns, takes y in all and cannot start again meanwhile.
     parts > 1: y goes with the size of the hit that starts it, told apart in so many classes */
  bleed(hp, mix, q, L, y, parts = 1) {
    const N = 300, u = hp / N, h = Math.max(1, Math.ceil(L - 1e-9)), w = []; for (let k = 0; k < h; k++) w.push(y / L * Math.min(1, L - k) / u); let P = 0, g0 = 0, g1 = 0; const hit = mix.filter(z => z[0] > 1e-9).map(([p, a, b]) => { const lo = Math.max(1, Math.round(a / u)), hi = Math.max(lo, Math.round(b / u)); P += p; g0 += p * (a + b); g1 += p * u * (lo + hi); return [p, lo, hi] }); if (!(P > 0)) return [Infinity, 0]
    const qh = Math.min(1, q / P), miss = Math.max(0, 1 - P), A = () => Array.from({ length: parts }, () => Array.from({ length: h + 1 }, () => new Float64Array(N + 2))), E = A(), G = A(), SE = A(), SG = A(), E0 = new Float64Array(N + 2), G0 = new Float64Array(N + 2), SF = new Float64Array(N + 2), SH = new Float64Array(N + 2); let ae = 0, ag = 0
    const after = (X, k, c) => { const d = w[k - 1] * (2 * c + 1) / parts; if (d >= X) { ae = d > 0 ? X / d : 0; ag = X; return } const e = k < h ? E[c][k] : E0, g = k < h ? G[c][k] : G0, v = X - d, i = Math.floor(v), f = v - i, a = Math.max(1, i), b = i + 1; ae = (1 - f) * e[a] + f * e[b]; ag = d + (1 - f) * g[a] + f * g[b] }      // the k-th turn of the effect with X left
    for (let H = 1; H <= N; H++) {
      let e = 1, g = 0; for (const [p, lo, hi] of hit) { const n = hi - lo + 1, a = Math.max(1, H - hi), b = H - lo; if (b < a) continue; e += p / n * (1 - qh) * (SF[b + 1] - SF[a]); g += p / n * (1 - qh) * (SH[b + 1] - SH[a])
        for (let c = 0; c < parts; c++) { const l1 = lo + Math.floor(n * c / parts), h1 = lo + Math.floor(n * (c + 1) / parts) - 1, a1 = Math.max(1, H - h1), b1 = H - l1; if (h1 >= l1 && b1 >= a1) { e += p / n * qh * (SE[c][1][b1 + 1] - SE[c][1][a1]); g += p / n * qh * (SG[c][1][b1 + 1] - SG[c][1][a1]) } } } E0[H] = e / P; G0[H] = g / P
      for (let c = 0; c < parts; c++) {
        for (let k = h - 1; k > 0; k--) { after(H, k + 1, c); let e = 1 + miss * ae, g = miss * ag; for (const [p, lo, hi] of hit) { const n = hi - lo + 1, a = Math.max(1, H - hi), b = H - lo; if (b >= a) { e += p / n * (SE[c][k + 1][b + 1] - SE[c][k + 1][a]); g += p / n * (SG[c][k + 1][b + 1] - SG[c][k + 1][a]) } } E[c][k][H] = e; G[c][k][H] = g }
        for (let k = 1; k <= h; k++) { after(H, k, c); SE[c][k][H + 1] = SE[c][k][H] + ae; SG[c][k][H + 1] = SG[c][k][H] + ag }
      } SF[H + 1] = SF[H] + E0[H]; SH[H + 1] = SH[H] + G0[H]
    }
    return [E0[N] * g1 / g0, G0[N] / N]
  }
  specWorth(ws, iv) { const M = this.spw ||= new WeakMap(); let q = M.get(ws); if (!q) M.set(ws, q = new Map()); let r = q.get(iv); if (r === undefined) q.set(iv, r = this.specWorth_(ws, iv)); return r }
  specWorth_(ws, iv) { const z = this.special(ws, { acc: 5000, mh: 300, minh: 1, hc: this.hit(5000, 5000), iv, miv: 3000, fac: 1, hp: 700, mhp: 1500, eva: 5000, at: 'melee', mag: 60 }); return 1500 / (this.hit(5000, 5000) * 150.5) / z.turns * iv / z.iv }
  /* own attacks that come within ms after a hit of an attack of n hits, d ms apart, every iv ms: in whole attacks. (The timer of a stunned monster runs from the same moment, so its turn ends 50 ms before) */
  within(n, d, iv, ms) { let c = 0; for (let j = 0; j < n; j++) { for (let i = 1; i <= j; i++) if (i * d <= ms) c++; for (let t = j * d + iv; t <= ms + 1e-6; t += iv + (n - 1) * d) for (let i = 0; i < n; i++) if (t + i * d <= ms + 1e-6) c++ } return c / n / n }
  /* special attacks of the weapon and of a ring */
  specials(worn, at) { let l = null, p = 0; for (const e of worn) if (e.spec) for (const x of e.spec) if (!x.at || x.at.includes(at)) { (l ||= []).push(x); p += x.p } return l && p > 1 + 1e-9 ? l.map(x => ({ ...x, p: x.p / p })) : l }
  /* special attacks of the weapon: {hc, iv = mean time of a turn, time = factor on the kill time, life = lifesteal in %, enemy = share of the turns the monster keeps} */
  special(ws, f, len = 0, pass = 0) {      // len: turns of a fight as the pass before found them
    const { ma = 1, mm = 1, me = 1, mi = 1 } = f, n = len || Math.max(1, f.mhp / (f.hc * (f.minh + f.mh) / 2 * f.fac)), fill = (q, mx) => { let s = 0; const k = Math.max(1, Math.min(200, Math.round(n))); for (let i = 0; i < k; i++) s += mx === 1 ? 1 - (1 - q) ** i : Math.min(mx, q * i); return s / k }; let acc = f.acc, iv = f.iv, mh = f.mh, eva = f.eva, life = 0
    // combo: the attack x starts it, then every hit of any attack is one more stack, the first miss ends it. most: factor on the maximum hit of an attack, by the stacks before each of its hits
    const cb = ws.find(x => x.fx.some(z => z[0] === 'combo')), pn = Math.max(0, 1 - ws.reduce((s, x) => s + x.p, 0)); let most = null, wide = null, stacks = null; if (cb) {      // wide: how much the damage varies with the stacks, squared
      const [, , sz, mx] = cb.fx.find(z => z[0] === 'combo'), k = Math.max(1, Math.min(90, Math.ceil(1.5 * n))), all = [[pn, 1, f.hc, null], ...ws.map(x => [x.p, x.n, x.cant ? 1 : f.hc, x])], sum = all.map(() => 0), sq = all.map(() => 0); let s = new Float64Array(mx + 1), start = 0, W = 0; s[0] = 1
      for (let i = 0; i < k; i++) { const w = Math.min(1, Math.max(0, 1.5 - i / n)), o = new Float64Array(mx + 1); W += w; for (let j = 1; j <= mx; j++) start += w * s[j] * j
        all.forEach(([p, m, c, x], a) => { if (!(p > 0)) return; let q = s; for (let h = 0; h < m; h++) { const d = new Float64Array(mx + 1); for (let j = 0; j <= mx; j++) { sum[a] += w * q[j] * j / m; sq[a] += w * q[j] * j * j / m; d[j || x === cb ? Math.min(mx, j + 1) : 0] += q[j] * c; d[0] += q[j] * (1 - c) } q = d } for (let j = 0; j <= mx; j++) o[j] += p * q[j] }); s = o }
      const y = (sz.maxHit || 0) / 100 / mm; stacks = [y, mx]; most = new Map(all.map(([, , , x], a) => [x, 1 + y * sum[a] / W])); wide = new Map(all.map(([, , , x], a) => [x, y * y * Math.max(0, sq[a] / W - (sum[a] / W) ** 2) / (1 + y * sum[a] / W) ** 2])); acc *= 1 + (sz.accuracyRating || 0) * start / W / 100 / ma; iv = Math.max(250, iv + (sz.flatAttackInterval || 0) * start / W)
    }
    let gain = 0, dull = 0; for (const x of ws) for (const [k, ch, sz, mx, own] of x.fx) { const q = x.p * ch * (x.cant ? 1 : f.hc); if (k === 'stack') { const s = fill(k === 'stack' ? x.p * ch : q, mx); iv += (sz.flatAttackInterval || 0) * s; acc *= 1 + (sz.accuracyRating || 0) * s / 100 / ma; mh *= 1 + (sz.maxHit || 0) * s / 100 / mm } else if (k === 'weak') eva *= Math.max(0, 1 + (sz[f.at + 'Evasion'] || sz.evasion || 0) / 100 * fill(q, 1) / me); else if (k === 'haste') { const u = q * mx / (1 + q * mx); iv *= 1 + u * sz / 100 / mi; if (own) { mh *= 1 + u * own.maxHit / 100 / mm; acc *= 1 + u * own.accuracyRating / 100 / ma } } else if (k === 'guard') gain += q * mx / (1 + q * mx) * (sz.evasion || 0); if (k === 'weak' && sz.accuracyRating) dull += sz.accuracyRating * fill(q, 1) }
    // fl: what is lost because damage is rounded down
    const hc = f.hc * this.hit(acc, eva) / this.hit(f.acc, f.eva), fl = Math.abs(f.fac - 1) < 1e-9 ? 0 : 0.5 / f.fac, m0 = mh, top0 = m0 * (most ? most.get(null) : 1), avg = hc * Math.max(1, (f.minh + top0) / 2 - fl); let p0 = 1, D = 0, tt = iv, sure = 0, ill = 0; const dots = [], sts = [], slows = []; let calls = 1, casts = 0, idle = 0
    for (const x of ws) p0 -= x.p; D = Math.max(0, p0) * avg; const list = [[Math.max(0, p0), 1, 0, Math.max(0, (f.minh + top0) / 2 - fl), (top0 - f.minh) / 2, null, wide ? wide.get(null) : 0]], moves = f.play ? [[Math.max(0, p0), 1, 0, 0, list[0][3], list[0][4], null, most ? [most.get(null), 0] : null, null]] : null      // [share, hits, never misses, mean damage of a hit, half its range, sizes of the hits]
    for (const x of ws) {
      const c = x.cant ? 1 : hc, mh = m0 * (most ? most.get(x) : 1), amps = x.dmg.filter(z => z[0] === 'Normal'); let h = 0; tt += x.p * (x.n - 1) * x.d * 1000
      if (amps.length > 1) h = amps.reduce((s, z) => s + z[1], 0) / 100 * (f.minh + mh) / 2 / x.n; else for (const [k, u, b] of x.dmg) h += k === 'Normal' ? (Math.floor(u / 100 * f.minh + 1e-9) + Math.floor(u / 100 * mh + 1e-9)) / 2 : k === 'AFixed' ? u * NUM : k === 'ACurrentHP' ? (u + b) / 200 * (f.hps ?? 0.5) * f.hp : k === 'AMaxHit' || k === 'AMaxHitScaledByHP' ? u / 100 * mh * (k === 'AMaxHit' ? 1 : f.hps ?? 0.5) : k === 'AMagicScaling' ? u / 100 * (f.mag + 1) * NUM : k === 'AFixedPlusMaxHit50' ? u * NUM + mh / 2 : k === 'APoisonMax35' ? u / 100 * (f.minh + mh) / 2 : 0
      if (h > 0) h = Math.max(1, h - fl); const fix = x.dmg.length && x.dmg[0][0] !== 'Normal' && x.dmg[0][0] !== 'APoisonMax35', r = fix ? 0 : h * (mh - f.minh) / (f.minh + mh); if (h > 0) list.push([x.p, x.n, x.cant ? 1 : 0, h, r, amps.length > 1 ? amps.map(z => z[1]) : null, wide && !fix ? wide.get(x) : 0])
      if (moves) { const z = x.fx.find(z => z[0] === 'stun'), y = x.fx.find(z => z[0] === 'slow' || z[0] === 'frost'); moves.push([x.p, x.n, x.d * 1000, x.cant ? 1 : 0, h, x.dmg.some(z => z[0] === 'AMaxHitScaledByHP' || z[0] === 'ACurrentHP') ? h * Math.min(1, 1 / (f.hps ?? 0.5) - 1) : r, amps.length > 1 ? amps.map(z => z[1]) : null, most ? [x.dmg.some(z => z[0] === 'Normal' || z[0].startsWith('AMaxHit')) ? most.get(x) : 0, x === cb ? 1 : 0] : null, z ? [z[1], z[2] * (f.amp ?? 1) / 100, z[3], Math.min(30, z[2]) * (f.amp ?? 1) / 100] : null, y ? [y[1], y[3], y[0] === 'slow' ? y[2] / 100 : 0.1] : null, x.dmg.some(z => z[0] === 'AMaxHitScaledByHP' || z[0] === 'ACurrentHP') ? 1 / (f.hps ?? 0.5) : 0]) }
      if (x.n > 1) { calls += x.p * (x.n - 1); idle += x.p * (x.n - 1) * x.d * 1000; if (x.rune) casts += x.p * (x.n - 1) }
      D += x.p * x.n * c * h; if (x.dmg.some(z => z[0] === 'APoisonMax35')) ill += x.p * x.n * c * 0.35 * (f.minh + mh) / 2; if (x.cant) sure += x.p * x.n * h; life += x.p * x.n * c * h * x.life / 100
      for (const [k, ch, sz, tn, im] of x.fx) { const q = x.p * (1 - (1 - c * ch) ** x.n); if (k.startsWith('dot')) dots.push([q, k === 'dotDamageDealt' || k === 'dotRend' ? sz / 100 * h : k === 'dotFixed' ? sz * NUM : Math.min(1e4, sz / 100 * f.mhp * (k === 'dotCurrentHP' ? 0.55 : 1)), tn, k === 'dotCurrentHP' ? 'Burn' : k === 'dotMaxHP' ? 'Poison' : 'Bleed', k === 'dotDamageDealt' || k === 'dotRend']); else if (k === 'frost') dots.push([q, tn * sz / 100 * 0.55 * f.mhp, tn * f.miv / 1000, 'Frost']) && slows.push([q, tn, 10]); else if (k === 'stun') sts.push([q, tn + (f.longer || 0), sz, im || 0, 1, (1 - (f.longer || 0)) * this.within(x.n, x.d * 1000, iv, tn * f.miv - 50) + (f.longer ? f.longer * this.within(x.n, x.d * 1000, iv, (tn + 1) * f.miv - 50) : 0)]); else if (k === 'slow' || k === 'open') slows.push([q, tn, sz, k === 'open']) }
    }
    // an effect that is running is not started again, and all of them end with the monster. up: share of the fight it runs, dot: its share of the damage, which brings no experience
    let hits = D; const base = D, up = { Burn: 0, Poison: 0, Bleed: 0, Frost: 0 }, dot = { Burn: 0, Poison: 0, Bleed: 0, Frost: 0 }, kinds = new Map(), dealt = new Set(), n1 = () => len || Math.max(1, f.mhp / (D * f.fac))
    for (const [q, y, t, k, by] of dots) { if (by) dealt.add(k); const z = kinds.get(k); if (z) { z[0] = 1 - (1 - z[0]) * (1 - q); z[1] += q * y; z[2] += q * t; z[3] += q } else kinds.set(k, [q, q * y, q * t, q]) }
    if (kinds.size) for (let r = 0; r < 3; r++) { const m = n1(); const lp = up.Poison && kinds.get('Poison')[2] / kinds.get('Poison')[3] / (tt / 1000); D = hits = base + (lp ? ill * up.Poison * (Math.ceil(lp - 1e-9) - 1) / lp : 0); for (const [k, [q, y, t, w]] of kinds) { const pr = PROCS[k], L = t / w / (tt / 1000), u = this.renew(q, L, L, m); up[k] = u; dot[k] = u / L * Math.max(pr, y / w - pr * (0.5 + fl)); D += dot[k] } } for (const k in dot) dot[k] /= D || 1
    let slow = 0, open = 0; for (const [q, tn, sz, o] of slows) if (o) { const L = (tn + 0.5) * f.miv / tt; open += this.renew(q, L, L, n1()) * sz / 100 } else { const y = 1 + sz / 100, w = tn * y * f.miv, all = w + 0.5 * f.miv, u = this.renew(q, all / tt, all / tt, n1()) * w / all; slow += 1 / (1 - u + u / y) - 1 }      // the turn that is running keeps its length, the next tn are longer; so many more turns are short than their share of the time says
    let act = 1, beat = 1, he = hc, aid = 1; D *= 1 + open; const calm = D; if (sts.length || f.big) {      // stunned monsters: no attack, no evasion, more damage
      // u: share of the time, v: share of the own attacks, counted one by one since the stun starts with an own attack
      let q = 1, w = 0, L = 0, sz = 0, lost = 0, hold = 0, N = 0; const g = f.miv / tt; for (const [a, tn, x, im, c, n] of [...sts, ...(f.big || []).map(([r, ...z]) => [Math.min(1, r * tt), ...z])]) { q *= 1 - a; w += a; L += a * tn; sz += a * tn * x; lost += a * (tn + 0.5 * c); hold += a * (Math.floor((Math.max(tn, im) * f.miv - 50) / tt + 1e-9) + 1); N += a * (n ?? tn * g) }
      if (w > 0) { sz *= (f.amp ?? 1) / 100 / L; lost /= L; L /= w; const D0 = D, h1 = (hits - sure) * (1 + open); let u = 0, v = 0; for (let r = 0; r < 3; r++) { u = this.renew(1 - q, L * g, hold / w, n1()); v = this.renew(1 - q, N / w, hold / w, n1()); D = (D0 - h1) * (1 + sz * v) + h1 * ((1 - v) * hc + v * (1 + sz)) / hc } he = hc * (1 - v) + v; aid = (hc * (1 - u) + u) / hc; act = Math.max(0.05, 1 - u * lost); beat = Math.max(0.1, 1 - u * (lost - 1)) } }
    // damage of a turn by the number of hits, damage of the single hits
    const mix = [], one = []; let first = 0, every = 0, rolls = 0, rest = 0; for (const [p, n, sure, h, r, amps, cv = 0] of list) { const c = sure ? 1 : he, x = p * c * h * n; every += x; first += amps ? x * amps[0] / amps.reduce((s, z) => s + z, 0) : x / n } for (const [p, c, n, d] of [[Math.max(0, p0), he, 1, 0], ...ws.map(x => [x.p, x.cant ? 1 : he, x.n, x.d])]) rolls += p * c, rest += p * c * (n - 1) * d * 1000 / iv      // first: damage of the first hits, only they bring prayer experience; rolls: for marks and pets, every hit counts with the time before it
    const once = rolls      // the first hit of every attack: only it can bring a mark or a pet for Prayer
    for (const [p, n, sure, h, r, amps, cv = 0] of list) { const c = sure ? 1 : he, put = (P, a, w) => { if (p * P > 1e-6) mix.push([p * P, Math.max(1, a - w), Math.max(1, a + w)]) }; one.push([p * n * c, Math.max(1, h - r), Math.max(1, h + r)])
      if (amps) { const t = n * h / amps.reduce((s, z) => s + z, 0); for (let b = 1; b < 1 << n; b++) { let P = 1, a = 0, q = 0; for (let k = 0; k < n; k++) if (b >> k & 1) { P *= c; a += amps[k]; q += amps[k] ** 2 } else P *= 1 - c; put(P, a * t, Math.sqrt(q * (r / h) ** 2 + 3 * cv * a * a) * t) } }
      else if (c > 1 - 1e-9) put(1, n * h, Math.sqrt(n * r * r + 3 * cv * (n * h) ** 2)); else { let P = (1 - c) ** n; for (let k = 1; k <= n; k++) { P *= (n - k + 1) / k * c / (1 - c); put(P, k * h, Math.sqrt(k * r * r + 3 * cv * (k * h) ** 2)) } } }
    const mean = mix.reduce((s, [p, a, b]) => s + p * (a + b) / 2, 0); let top = null; for (const k in dot) if (dot[k] > 0.04 && (!top || dot[k] > dot[top])) top = k
    let turns, all = D / mean * f.fac; if (top && n1() < 45) {      // strong damage over time ends the fight sooner just when it runs: exact
      const [q, , t, w] = kinds.get(top), L = t / w / (tt / 1000), sc = D * (1 - dot[top]) / mean * f.fac, [z, g] = this.bleed(f.mhp, mix.map(([p, a, b]) => [p, a * sc, b * sc]), q, L, dot[top] * D * f.fac / up[top] * L, dealt.has(top) ? 4 : 1), d = dot[top] || 1; turns = z; up[top] = Math.min(1, g / d * up[top] * f.mhp / (D * f.fac) / z); D = f.mhp / (z * f.fac); const r = (1 - g) / (1 - d); for (const k in dot) if (k !== top) dot[k] *= r; dot[top] = g; hits = D * Math.max(0, 1 - Object.values(dot).reduce((a, b) => a + b, 0)); for (let i = 0; i < 2; i++) all *= this.attacksMix(f.mhp, mix.map(([p, a, b]) => [p, Math.max(1, a * all), Math.max(1, b * all)])) / turns
    } else turns = Math.max(f.mhp / (D * f.fac), this.attacksMix(f.mhp, mix.map(([p, a, b]) => [p, Math.max(1, a * f.fac), Math.max(1, b * f.fac)])) * mean / D)
    if (pass < 2 && turns < 15 && Math.abs(turns / n1() - 1) > 0.02) return this.special(ws, f, turns, pass + 1)      // short fights: stacks and stuns depend on how many turns there are
    // the attack that kills ends early: hits of all attacks, and the time that is not needed
    if (calls > 1) { const K = Math.max(1, Math.min(turns * calls, this.attacksMix(f.mhp, one.map(([p, a, b]) => [p / calls, Math.max(1, a * all), Math.max(1, b * all)])))), t = Math.max(1 / calls, turns - (turns * calls - K) * idle / (calls - 1) / tt); const g = Math.max(0, Math.min(1, (K / t - 1) / (calls - 1))); every = first + (every - first) * g; rolls += rest * g; casts = 1 + casts * (K / t - 1) / (calls - 1); calls = K / t; turns = t } else casts = 1
    return { hc: he, lead: every > 0 ? first / every : 1, rolls, once, iv: tt, calls, casts, more: ws.reduce((s, x) => s + (x.more ? x.p : 0), 0), D, turns, mix: mix.map(([p, a, b]) => [p, Math.max(1, a * all), Math.max(1, b * all)]), direct: this.raw ? 1 : Math.max(0, 1 - Object.values(dot).reduce((a, b) => a + b, 0)), aid, life: 100 * life / D, up, dot, enemy: act / (1 + slow), act, beat: beat / (1 + slow), eva: gain, dull, fight: moves && { moves, own: iv, hc, size: calm / moves.reduce((s, [p, n, , c, h]) => s + p * n * (c ? 1 : hc) * h, 0), slow, stacks } }
  }
  /* share of n turns in which something runs that starts with chance q at the end of each of them, lasts L turns and cannot start again for the first `hold` of them */
  renew(q, L, hold, n) {
    if (!(q > 0) || n <= 1) return 0; const h = Math.max(1, Math.ceil(hold - 1e-9)), M = Math.min(60, Math.floor(n)), a = new Float64Array(M + 1); let run = 0, sum = 0
    for (let j = 1; j <= M; j++) { if (j > h) run -= a[j - h]; a[j] = q * Math.max(0, 1 - run); run += a[j]; sum += a[j] * Math.min(L, n - j) } return Math.min(1, (sum + (n > M + 1 ? (n - M) * L / (h - 1 + 1 / q) : 0)) / n)
  }
  /* A stun, freeze or sleep: no attack, nobody evades and takes more damage. l = [chance per ms while free, turns, more damage in %, turns immune from the start (only stuns), 1 = the turn it falls into is lost], turn = ms per turn of the victim, H = length of a fight.
     u: share of the time stunned, act: share of the attacks that are left, b: factor on damage meanwhile */
  stunned(l, turn, H) {
    let L = 0, s = 0, cut = 0; for (const [r, , , im, c] of l) { L += r; if (im) s += r; if (c) cut += r } if (!(L > 0)) return { u: 0, act: 1, b: 1 }; s /= L; cut /= L; let on = 0, free = 0, b = 0
    for (const [r, tn, sz, im] of l) { const w = r / L; on += w * tn; free += w * s * Math.max(0, im - tn); b += w * tn * sz }
    const x = L * turn, cyc = 1 / L + (on + free) * turn, z = H * (L + 1 / ((on + free) * turn)), f = 1 - (1 - Math.exp(-z)) / z; return { u: on * turn / cyc * f, act: 1 - (1 - (free + cut / (Math.exp(x) - 1) + (1 - cut) / x) * turn / cyc) * f, b: 1 + b / on / 100 }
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
  /* variants with a piece that is worn for what it brings, as far as it is owned. neck: bones become prayer points, half: the second half of the signet ring, w<item>: that piece, for kills that ask for it; otherwise money by what is owned, and rings with a special attack */
  extraVars(st, at, kind = '') {
    const T = this.T, own = i => i >= 0 && st.items[i] >= 1 - 1e-9, v = i => this.variant([], -1, 0, [], -1, -1, -1, -1, [i]); if (kind[0] === 'w') { const i = +kind.slice(1), e = T.eq.find(e => e.i === i); return e.atype && e.atype !== at ? [] : [v(i)] } if (kind) { const i = kind === 'neck' ? this.neck : T.signet[0]; return own(i) || i >= 0 && this.ci && this.ci[i] < 1e15 ? [v(i)] : [] }
    const W = this.extraW ||= ['melvorF:Confetti_Crossbow', 'melvorF:Ring_Of_Barrage', 'melvorF:Ring_Of_Spirit_Power'].map(n => T.items.indexOf(n)); return (at === 'ranged' ? W.slice(0, 2) : at === 'magic' ? W.slice(2) : []).filter(own).map(v)
  }
  tierOf(m) { return m.canSlayer ? this.T.slay.findIndex(e => m.clv >= e.lo && m.clv <= e.hi) : -1 }
  /* the monsters of a tier that can be assigned (areas that are open): [as a string of 0 and 1, how many, their places in tierAct] */
  assign(st, tier) { const l = this.tierMon[tier]; let k = tier + '|'; const L = st.xp[this.SLAY]; for (const rq of l) k += rq.every(q => q[0] === 0 ? (q[1] === this.SLAY ? L >= q[2] : st.xp[q[1]] >= q[2]) : this.has(st, q)) ? '1' : '0'; let z = this.avm.get(k); if (!z) { const o = l.map((_, n) => n).filter(n => k[n + 2] === '1'); this.avm.set(k, z = [k, o.length, o]) } return z }
  /* mean number of paid rolls until one monster of the tier comes up again: the finished task gives one of the others, free */
  rolls(st, tier) { return Math.max(1, this.assign(st, tier)[1] - 1) }
  /* Slayer tasks of a tier, whatever comes next: the best k of the N monsters that can be assigned are killed, each with its own gear, for every other one a new task is taken.
     A finished task gives the next one free, at random among the others, every further roll costs coins and a second in which the last fight goes on: (N - k) / k paid rolls for a task */
  tasks(st, a, lvA, eq, ek, free, c) {
    const T = this.T, q = a.tasks, v = this.vars[c], S = T.slay[q], slv = lvA[this.cs.indexOf(this.SLAY)]; if (v.task) return 'no'; if (slv < S.level) return 'slayer'; if (!this.wide) [lvA, eq, ek] = this.narrow(a, T.styles[a.style].at, lvA, eq, ek, v.wear, true)
    const one = q ? v.t2 ??= this.vary(v, { task: 1, acc: 0 }) : v.t3 ??= this.vary(v, { acc: 0 }), [mask, N, open] = this.assign(st, q), acts = this.tierAct[q][a.style], l = this.rank(st, a, lvA, eq, ek, one, mask, open), k0 = this.places(l, N, S, slv, v.acc); let best = null, why = ''
    for (let n = 0; n < k0.length && n < 5; n++) {      // the order is worked out with rounded levels: whether the coins last is seen in the real fights
      const [, , k, long] = k0[n], set = []; let ids = `${a.key}|${v.acc}`; for (let j = 0; j < k; j++) { const r = this.fight(st, acts[l[j].n], lvA, eq, ek, free, one, [(N - k) / k, long[j]]); if (typeof r === 'string') { why = r; break } set.push([acts[l[j].n], r, long[j]]); ids += '|' + (r.id ||= ++RID) }
      if (set.length < k) { if (why === 'no') { why = ''; continue } return why } let r = this.fights.set.get(ids); if (!r) { this.fights.set.set(ids, r = this.merge(set, set.map(([, r]) => 1 / this.item(r, S.done)))) }
      if (v.acc || r.coin >= 0) return this.current(st, a, r); if (!best || r.coin > best.coin) best = r
    }
    if (best) return this.current(st, a, best); for (const n of open) { const r = this.fight(st, acts[n], lvA, eq, ek, free, one, [0, 0]); if (typeof r === 'string' && r !== 'no') return r } return 'no'
  }
  /* an event of several parts: every monster with the gear, the kind of attack and the prayers that suit it, worked out for the last round and kept for the ones before where that goes. b.pick: only one of the monsters comes, at random; who does not like it flees and does the area before it again */
  round(st, a, lvA, eq, ek, free, c) {
    const T = this.T, E = T.event, set = [], w = [], lp = lvA[this.cs.indexOf(this.PRAY)], way = new Map(); if (c) return 'no'; let ids = a.key, why = 'no'; const pr = l => this.variant(l.map(n => T.prayers.findIndex(p => p.id.endsWith(':' + n))).filter(n => n >= 0 && T.prayers[n].level <= lp).sort((x, y) => x - y), -1, 0)
    const all = (b, m) => ['melee', 'ranged', 'magic'].filter(z => !b.pick || z === m.off[3]).flatMap(z => { const s = z === 'melee' ? a.style : z === 'ranged' ? 'Rapid' : 'Magic', top = { melee: 'Piety', ranged: 'Rigour', magic: 'Augury' }[z]; return [[top, 'Battleheart'], ['Protect_from_' + m.off[3][0].toUpperCase() + m.off[3].slice(1), 'Battleheart']].map(l => [s, pr(l)]) })
    const L = E.parts.map(() => []); for (let k = L.length - 1; k >= 0; k--) { const b = E.parts[k][1]; for (const [m, q] of T.dung[b.dung].mons) {
      const id = m.replace(/^dark:\d/, ''), sub = s => (b.by ||= {})[s + m] ||= { ...b, by: undefined, dung: undefined, mon: m, key: `${b.key}/${m}:${s}`, style: s, skill: T.styles[s].gain[0][0], slayer: true, dun: 0 }, look = (l, free) => l.map(([s, k]) => [sub(s), this.fight(st, sub(s), lvA, eq, ek, free, k), [s, k]]).filter(z => typeof z[1] !== 'string' || (why = z[1], false)).sort((x, y) => y[1].aps - x[1].aps),
        run = l => { if (free || l.length < 2) return look(l, free)[0]; for (const z of look(l, ALL)) { const o = look([z[2]], free)[0]; if (o) return o } return null }      // (the best one by an estimate, only that one is worked out)
      const o = way.has(id) && run([way.get(id)]) || run(all(b, T.mon[m])); if (o) { way.set(id, o[2]); L[k].push([o, q / o[1].aps]) } else if (!b.pick) return why
    } if (!L[k].length) return why }
    E.parts.forEach(([n, b], k) => { if (!b.pick) return; const l = L[k].sort((x, y) => x[1] - y[1]), N = T.dung[b.dung].mons.length, R = L[k - 1].reduce((t, z) => t + z[1], 0); let best = null, t = 0; for (let j = 1; j <= l.length; j++) { t += l[j - 1][1] * N; const x = (t + (N - j) * R) / j; if (!best || x < best[0]) best = [x, j] } const j = best[1]; L[k] = l.slice(0, j).map(([o, x]) => [o, x * N / j]); L[k - 1] = L[k - 1].map(([o, x]) => [o, x * N / j]) })
    L.forEach((l, k) => { for (const [o, x] of l) { set.push([o[0], o[1], 0, this.vars[o[2][1]].name]); w.push(E.parts[k][0] * x); ids += '|' + (o[1].id ||= ++RID) } })
    let r = this.fights.set.get(ids); if (!r) { this.fights.set.set(ids, r = this.merge(set, w, [...E.loot, [E.done, 1]], E.pet >= 0 ? [[E.pet, 1]] : [])); r.sets.forEach((z, n) => z.push(set[n][3])) } return this.current(st, a, r)
  }
  /* the monsters of a tier by experience (or coins) per second of a task, from levels rounded down: [{ n: place, x, c: experience and coins per second, t: seconds of a task }] */
  rank(st, a, lvA, eq, ek, one, mask, open) {
    const T = this.T, q = a.tasks, lv = lvA.map(l => l < 10 || l > 98 ? l : l - l % 4), acts = this.tierAct[q][a.style], key = `${a.key}|${lv.join()}|${ek}|${one}|${mask}|${this.ownMods(st).id}|${lvA[this.cs.indexOf(this.SLAY)] >= T.slay[q].level ? 1 : 0}`; const Q = this.fights ||= this.shared(); let l = Q.set.get(key); if (l) return l; l = []; const sl = this.cs.indexOf(this.SLAY); lv[sl] = Math.max(lv[sl], T.slay[q].level)
    for (const n of open) { const r = this.fight(st, acts[n], lv, eq, ek, ALL, one, [0, 0]); if (typeof r !== 'string') l.push({ n, x: this.xpr(acts[n], r, this.SLAY), c: this.item(r, T.coins), t: 1 / this.item(r, T.slay[q].done) }) } Q.set.set(key, l); return l
  }
  /* how many of them, and which tasks are made longer: [experience, coins per second, how many, [1 = longer, ..]], the best choice first */
  places(l, N, S, slv, acc) {
    const o = []; l.sort(acc < 0 ? (x, y) => y.c - x.c : (x, y) => y.x - x.x); let t = 0, x = 0, c = 0; const m = S.more * (10 + Math.floor(slv / 5)), len = S.base + 2 * (slv + 1); for (let k = 1; k <= l.length; k++) {
      const z = l[k - 1]; t += z.t; x += z.x * z.t; c += z.c * z.t; if (acc > 0 && k !== Math.min(acc, l.length)) continue; let T1 = t + N - k, X = x, C = c - (N - k) * S.roll; const R = X / T1, Q = C / T1, long = []
      for (let j = 0; j < k; j++) { const y = l[j], d = m / len * (y.t - 1), g = y.c * d - S.ext, on = g >= 0 && (acc < 0 ? g / d >= Q : y.x >= R) ? 1 : 0; long.push(on); if (on) { T1 += d; X += y.x * d; C += g } } o.push([X / T1, C / T1, k, long])
    }
    if (acc < 0) return o.sort((p, q) => q[1] - p[1]); return o.sort((p, q) => (q[1] >= 0) - (p[1] >= 0) || (p[1] >= 0 ? q[0] - p[0] : q[1] - p[1]))
  }
  /* one record from fights that follow each other: [[action, record, longer], ..], w = seconds of each. add: [[item, quantity], ..] and pets [[pet, chance], ..] for the whole round, then it counts as one */
  merge(set, w, more = null, pets = null) {
    const T = this.T, sk = set[0][0].skill, W = w.reduce((s, x) => s + x, 0), items = new Map(), dyn = new Map(), xp = new Map(), mk = new Map(), wear = new Set(), o = { aps: 0, xp: 0, gp0: 0, rich: 0, need: 0, pp: 0, mxp: 0, pool: 0, eat: false, task: true, worn: set[0][1].worn, pas: set[0][1].pas, stats: { ...set[0][1].stats }, sets: [] }, add = (m, k, x) => m.set(k, (m.get(k) || 0) + x)
    set.forEach(([a, r, long], n) => {
      const f = w[n] / W; for (const k of ['aps', 'gp0', 'rich', 'need', 'pp']) o[k] += f * r[k]; if (a.skill === sk) o.xp += f * r.xp; else add(xp, a.skill, f * r.xp); o.eat ||= r.eat; o.stats.ch = Math.min(o.stats.ch, r.stats.ch); o.sets.push([a.key, f, long]); for (const i of r.worn) wear.add(i); for (const [k, x] of r.xp2) if (k === sk) o.xp += f * x; else add(xp, k, f * x); for (const [k, x] of r.marks) add(mk, k, f * x)
      const d = new Set((r.dy || []).map(z => z[0])); for (let j = 0; j < r.n; j++) if (!d.has(j)) add(items, r.it[j], f * r.iq[j]); for (const [j, z] of r.dy || []) { const y = dyn.get(r.it[j]); if (y) y.f += f * z.f; else dyn.set(r.it[j], { ...z, f: f * z.f }) }
    })
    if (more) { o.aps = 1 / W; for (const [i, q] of more) add(items, i, q / W); for (const [i, q] of pets) dyn.set(i, { k: 'once', f: q / W }) } o.gp = o.gp0; o.wear = [...wear]; o.xp2 = [...xp]; o.marks = [...mk]; o.coin = items.get(T.coins) || 0; return this.pack(o, items, dyn)
  }
  /* the strongest spell of the level whose runes are at hand; those that need a staff or other things, and weaker ones, only when a variant asks for them (cast). ~ = with combination runes */
  spell(st, L, any) { let b = null; for (const s of this.T.spells) if (!s.staff && !s.book && s.level <= L && (!b || s.max > b.max) && this.stock(st, s, any)) b = s; return b }
  stock(st, s, any) { return s.runes.every(r => any ? any(r[0]) : st.items[r[0]] > 1e-9) }
  spellOf(st, n, any) { const T = this.T, s = T.spells[n], z = T.spells[n + 1]; return this.stock(st, s, any) ? s : z && z.id === s.id + '~' && this.stock(st, z, any) ? z : null }
  /* rate record of a fight at st, or a string saying what is missing. free: food, runes and ammunition are at hand (for estimates), free.open: also what the variant requires. c = variant */
  fight(st, a, lvA = this.levels(st), eq = this.worn(st), ek = eq.k ?? eq.join(), free = null, c = 0, force = null) {      // force: [paid rolls for a task, longer]
    if (a.tasks !== undefined) return this.tasks(st, a, lvA, eq, ek, free, c); if (a.event) return this.round(st, a, lvA, eq, ek, free, c)
    if (this.T.mon[a.mon].stray && !this.vars[c].task) c = this.vars[c].t2 ??= this.vary(this.vars[c], { task: 1, acc: 0 })      // only a slayer task brings it
    const T = this.T, at = T.styles[a.style].at, v = this.vars[c], eq0 = eq; let sp = null, food = -1, bone = -1
    if (v.spl >= 0 && at !== 'magic') return 'no'; if (at === 'magic') { const L = lvA[this.cs.indexOf(this.MAG)]; sp = v.spl >= 0 ? T.spells[v.spl].level <= L ? this.spellOf(st, v.spl, free) : null : this.spell(st, L, free); if (!sp) return 'runes'; if (sp.book && v.cur >= 0) return 'no' }
    if (!free?.open) for (const q of v.reqs) if (!this.has(st, q)) return 'req'; if (at !== 'magic' && (v.aur >= 0 || v.cur >= 0) && !(at === 'melee' && v.wear.some(i => this.aug.has(i))) || v.con >= 0 && (T.ccons[v.con].at && T.ccons[v.con].at !== at || T.ccons[v.con].task && !v.task)) return 'no'
    const tier = this.tierOf(T.mon[a.mon]), others = tier === 0 || tier > 0 && v.task ? force || this.rolls(st, tier) : 0; if (v.acc) return 'no'; if (v.task && (tier < 0 || lvA[this.cs.indexOf(this.SLAY)] < T.slay[tier].level)) return tier < 0 ? 'no' : 'slayer'; if (tier === 0 && v.task) return 'no'
    if (v.wear.length) { const l = v.wear.map(i => T.eq.findIndex(e => e.i === i)); if (l.some(n => n < 0)) return 'no'; const x = l.filter(n => !eq.includes(n)); if (x.length) { eq = [...eq, ...x]; ek = eq.join(',') } }
    if (!this.wide) [lvA, eq, ek] = this.narrow(a, at, lvA, eq, ek, v.wear, others !== 0 || v.task || a.dung !== undefined)
    if (!free) {
      let b = -1; for (const [i, h] of T.food) { const q = st.items[i]; if (q >= 0.5 && q * h >= b) { b = q * h; food = i } } if (this.meal >= 0 && st.items[this.meal] >= 0.5) food = this.meal
      if (v.pr.length) { b = 0; for (const [i, h] of T.bonepts) { const q = st.items[i]; if (q > 1e-9 && q * h > b) { b = q * h; bone = i } } if (bone < 0) return 'bones' }
      if (v.pot >= 0 && !(st.items[T.cpots[v.pot].i] > 1e-9)) return 'potion'; for (const i of v.items) if (!(st.items[i] > 1e-9)) return 'extra'
    }
    const om = this.ownMods(st), swap = a.dung !== undefined && (a.swap || this.swaps(st, a)) ? 1 : 0, rich = food >= 0 && this.tasty(st, food), k = `${a.key}|${swap}|${lvA.join()}|${ek}|${sp ? sp.id : ''}|${free ? 'F' : food}${rich ? 'm' : ''}|${om.id}|${c}|${bone}|${others}`; const Q = this.fights ||= this.shared(); let r = Q.one.get(k); if (r) return this.current(st, a, r, eq0)
    this.rough = !!free; try { r = this.fight_(a, lvA, eq, ek, sp, at, food, free, om, v, bone, others, rich, swap) } finally { this.rough = false } Q.one.set(k, r); return this.current(st, a, r, eq0)      // rough: only an estimate, fights blow by blow would take most of its time
  }
  /* what follows the state in the rates of a fight: pets by the level of the skill, and the money of a crossbow that pays by what the player owns */
  current(st, a, r, eq = null) { if (r.like && eq) { const T = this.T, S = T.reg.same, o = this.eqAt ||= new Map(T.eq.map((e, n) => [e.i, n])), own = i => { const n = o.get(i); return n === undefined || eq.includes(n) ? i : T.eq[eq.find(m => S[m] === n) ?? n].i }; r.worn = r.like[0].map(own); if (r.outs) r.outs = r.like[1].map(([m, l, p]) => [m, l.map(own), p]) } if (r.dy) this.chance(r, st, a.skill, 0); if (r.rich) r.gp = r.gp0 + r.rich * Math.max(this.T.rich.lo, Math.min(this.T.rich.hi, st.gp * this.T.rich.per)); return r }
  tasty(st, i) { const m = this.foodM[i]; return m >= 0 && st.mxp[m] >= this.xpt[98] }      // food of a recipe whose mastery is 99 heals a fifth more
  fight_(a, lvA, eq, ek, sp, at, food, free, om, v, bone, others, rich = false, swap = 0, tank = 0) {      // tank: lost with the strongest gear, so once more with more and more weight on damage reduction, 3 = as much as there is; swap: gear may change between the monsters of a dungeon
    const T = this.T, D = a.dung === undefined ? null : T.dung[a.dung], area = this.areaItem(a), fix = sp && sp.staff ? [...v.wear, sp.staff] : v.wear, ml = [null, om.m, v.m], tries = [[area, fix]], arms = worn => this.raw ? null : sp && sp.spec || this.specials(worn, at); let top = null, why = ''
    const judge = b => ([stats, worn, wm], lv, K) => { const l = [wm, om.m, v.m], f = b.dung !== undefined ? this.delve(b, lv, stats, sp, l, v, arms(worn)) : this.duel(b, lv, stats, sp, l, v, arms(worn), others); if (!f) return -1e9; let pay = 0; if (K.pay) { pay = f.pp * T.price.pp; if (at === 'ranged') { const w = worn.find(e => e.thrown) || worn.find(e => e.slot === 'Quiver'); if (w) pay += f.att * f.ammo * this.toll(w.i) } else if (sp) { let c = 0; for (const [i, q] of sp.runes) { let n = q; for (const e of worn) if (e.prov) for (const [j, x] of e.prov) if (i === j) n -= x * f.prov; c += Math.max(1, n) * this.toll(i) } pay += c * f.att * f.casts * f.rune } } return Math.log(f.xp + 1e-9) - Math.log(1 + K.lam * f.need / NUM + K.pay * pay) }, real = this.raw || free ? null : judge(a), shot = worn => { const w = worn.find(e => e.thrown) || worn.find(e => e.slot === 'Quiver'); return at === 'ranged' && w ? w.i : -1 }
    if (area >= 0) { const c = eq.map(n => T.eq[n]).find(e => e.mods.some(m => m[0] === 'bypass') && e.reqs.every(([s, q]) => q <= (lvA[this.cs.indexOf(s)] ?? 1))); if (c) tries.push([-1, [...fix, c.i]]) }      // this cape makes up for the piece of the area
    for (const [must, l] of tries) {
      if (swap) {      // every monster with the gear that suits it
        const o = new Map(); for (const [m] of D.mons) { const b = this.single(a, D, m); let z = null; for (let t = 0; t < 4 && !z; t++) { const d = this.gearUp(b, lvA, eq, ek, a.style, must, t, D.wear || 1, l, sp, om, v, false, this.raw ? null : judge(b)); if (!d) break; if (at !== 'melee' && !d[1].some(e => e.slot === 'Weapon' || e.thrown)) { why ||= 'bow'; break } const ws = arms(d[1]); if (this.duel(b, lvA, d[0], sp, [d[2], om.m, v.m], v, ws)) z = [d[0], d[1], d[2], ws] } if (!z) { o.clear(); break } o.set(m, z) }
        if (!o.size) { why ||= 'no'; continue } const f = this.delve(a, lvA, null, sp, [null, om.m, v.m], v, null, o); if (f && (!top || f.dmg * f.kps > top[0].dmg * top[0].kps)) { const w = [...new Set([...o.values()].flatMap(z => z[1]))]; w.pas = [...o.values()].pop()[1].pas; top = [f, w, -1, o] } continue
      }
      const d = this.gearUp(a, lvA, eq, ek, a.style, must, tank, D ? D.wear || 1 : 0, l, sp, om, v, others !== 0, real); if (!d) { why ||= 'no'; continue } const [stats, worn, wm] = d; let am = -1
      if (at !== 'melee') { const w = worn.find(e => e.slot === 'Weapon' || e.thrown); if (!w) { why ||= 'bow'; continue } if (at === 'ranged') am = w.thrown ? w.i : (worn.find(e => e.slot === 'Quiver') || { i: -1 }).i }
      if (v.casts[0] && v.casts[0].item >= 0 && !worn.some(e => e.i === v.casts[0].item)) { why ||= 'no'; continue }
      const ws = arms(worn); ml[0] = wm; const f = D ? this.delve(a, lvA, stats, sp, ml.slice(), v, ws) : this.duel(a, lvA, stats, sp, ml.slice(), v, ws, others); if (f && (!top || f.dmg * f.kps > top[0].dmg * top[0].kps)) top = [f, worn, am]
    }
    if (!top) { if (swap || why || tank > 2) return why || 'no'; if (tank) return this.fight_(a, lvA, eq, ek, sp, at, food, free, om, v, bone, others, rich, swap, tank + 1); const z = this.fight_(a, lvA, eq, ek, sp, at, food, free, om, v, bone, others, rich, swap, 3); return z === 'food' ? z : typeof z === 'string' ? 'no' : this.fight_(a, lvA, eq, ek, sp, at, food, free, om, v, bone, others, rich, swap, 1) } const [f, worn, am, outs] = top      // food: it can be won, only there is nothing to eat
    if (f.need > 1e-12 && food < 0 && !free) return 'food'
    const it = new Map(f.items), eat = f.need > 1e-12, use = (i, q) => it.set(i, (it.get(i) || 0) - q), add = (i, q) => { if (q > 0) it.set(i, (it.get(i) || 0) + q) }
    if (v.wear.includes(this.neck)) for (const [i, h] of T.bonepts) { const q = it.get(i); if (q > 0 && i !== T.pp) { it.delete(i); add(T.pp, 2 * q * h) } }      // bones are buried at once, for twice the points
    if (eat && !free) use(food, f.need / (Math.min(this.foodHeal[food] * (rich ? (1.2 + f.fh / 100) / (1 + f.fh / 100) : 1), f.stats.ch) * NUM))
    const spend = (f, worn, am, w) => { if (sp || v.aur >= 0 || v.cur >= 0) { const pv = new Map(); for (const e of worn) if (e.prov) for (const [i, q] of e.prov) pv.set(i, (pv.get(i) || 0) + q * f.prov); for (const [l, n] of [[sp ? sp.runes : [], f.att * f.casts], [v.casts[0] ? v.casts[0].runes : [], f.att * f.calls], [v.casts[1] ? v.casts[1].runes : [], f.cast], [v.casts[2] ? v.casts[2].runes : [], f.att * f.more]]) for (const [i, q] of l) use(i, Math.max(1, q - (pv.get(i) || 0)) * n * f.rune * w) } if (am >= 0) use(am, f.att * f.ammo * w) }
    if (outs) for (const [g, d, m] of f.parts) spend(g, outs.get(m)[1], shot(outs.get(m)[1]), d * f.kps); else spend(f, worn, am, 1); if (v.con >= 0) { const c = T.ccons[v.con]; use(c.i, c.on === 'att' ? f.att : c.on === 'pray' ? f.ppn : c.on === 'en' ? f.eatt : c.on === 'pot' ? f.pon : f.att * (v.casts[0] ? 2 : 1) + (v.casts[1] ? f.cast : 0)) } if (f.pot > 0) use(T.cpots[v.pot].i, f.pot); if (f.sn > 0) for (const n of v.fam) use(T.cfam[n].i, f.sn * v.each * f.pres); if (f.pp > 0 && !free) use(bone, f.pp / this.bonePt[bone])
    if (T.signet) add(f.signet ? T.signet[2] : T.signet[0], f.rare); const dyn = new Map(); for (const [s, q] of f.pets) for (const p of T.petOf[s]) dyn.set(p.i, { k: 'pet', f: q, s, ty: p.pool }); for (const [i, q] of f.finds || []) dyn.set(i, { k: 'once', f: q })
    const like = T.reg.like ||= new Set(T.reg.same ? T.reg.same.filter((m, n) => m !== n).map(m => T.eq[m].i) : []), ws = worn.map(e => e.i), os = outs ? [...outs].map(([m, z]) => [m, z[1].map(e => e.i), z[1].pas ? z[1].pas.i : -1]) : null
    return this.pack({ aps: f.kps, like: ws.some(i => like.has(i)) || os && os.some(z => z[1].some(i => like.has(i))) ? [ws, os] : null, xp: f.xp, gp: f.gp, gp0: f.gp, rich: f.rich, rare: f.rare, xp2: f.xp2, marks: f.marks, mxp: 0, pool: 0, need: f.need / NUM, pp: f.pp, eat, worn: ws, pas: worn.pas ? worn.pas.i : -1, outs: os, task: others !== 0, stats: f.stats }, it, dyn)
  }
  swapOf(a) { return /:StrongholdOf/.test(this.T.dung[a.dung].id) ? this.swpS : this.swp }      // what has to be bought to change the equipment inside
  swaps(st, a) { const i = this.swapOf(a); return i >= 0 && st.items[i] >= 1 - 1e-9 }
  /* a whole dungeon: its monsters one after another, no loot but the chest at the end; kps = dungeons per second */
  single(a, D, m) { return ((D.by ||= {})[a.style + m] ||= { key: `${a.key}/${m}`, mon: m, style: a.style, skill: a.skill, slayer: !!D.slayer, dun: D.slayer ? 0 : D.wear ? 2 : 1 }) }
  delve(a, lvA, stats, sp, ml, v, ws, outs = null) {
    const T = this.T, D = T.dung[a.dung], L = []; let t = 0; for (const [m, n] of D.mons) { const g = outs && outs.get(m), f = g ? this.duel(this.single(a, D, m), lvA, g[0], sp, [g[2], ml[1], ml[2]], v, g[3]) : this.duel(this.single(a, D, m), lvA, stats, sp, ml, v, ws); if (!f) return null; L.push([f, n / f.kps, m, n]); t += n / f.kps }
    if (outs) ml = [[...outs.values()].pop()[2], ml[1], ml[2]]; const o = { ...L[0][0], kps: 1 / t, items: new Map(), parts: L }, xp = new Map(); for (const k of ['need', 'att', 'eatt', 'xp', 'pp', 'ppn', 'pot', 'pon', 'sn', 'cast', 'rare', 'rich']) o[k] = L.reduce((s, [f, d]) => s + f[k] * d, 0) / t
    for (const [f, d] of L) for (const [k, x] of f.xp2) xp.set(k, (xp.get(k) || 0) + x * d / t); o.xp2 = [...xp]; const mk = new Map(); for (const [f, d] of L) for (const [k, x] of f.marks) mk.set(k, (mk.get(k) || 0) + x * d / t); o.marks = [...mk]; o.dmg = L.reduce((s, [f, , , n]) => s + f.dmg * n, 0); const pt = new Map(); for (const [f, d] of L) for (const [k, x] of f.pets) pt.set(k, (pt.get(k) || 0) + x * d / t); o.pets = [...pt]; const pd = T.petDung[D.id] || T.petDung[D.id.replace(/\/\w+$/, '')]; o.finds = pd ? [[pd[0], pd[1] / t]] : null; const boss = L[L.length - 1]; o.gp = (D.wear ? L.reduce((s, [f, d]) => s + (f.gp - f.hitgp) * d, 0) : (boss[0].gp - boss[0].hitgp) / boss[0].kps) / t + L.reduce((s, [f, d]) => s + f.hitgp * d, 0) / t
    let dbl = 1; { let x = 0; for (const m of ml) x += (m.globalItemDoublingChance || 0) + (m.combatLootDoublingChance || 0); dbl += Math.min(100, Math.max(0, x)) / 100 } for (const [i, q] of D.loot) o.items.set(i, q * dbl / t); if (D.bones) for (const [, , m, n] of L) { const b = T.mon[m].bones; if (b) o.items.set(b[0], (o.items.get(b[0]) || 0) + b[1] * n * dbl / t) } this.unpack(o.items); if (D.done >= 0) o.items.set(D.done, 1 / t); for (const [, , m, n] of L) { const i = T.mon[m].kill; if (i !== undefined) o.items.set(i, (o.items.get(i) || 0) + n / t); for (const [k, j] of T.mon[m].killw || []) if (v.wear.includes(j)) o.items.set(k, (o.items.get(k) || 0) + n / t) } o.stats = { ...o.stats, ch: Math.min(...L.map(z => z[0].stats.ch)) }; if (D.use) for (const [i, q] of D.use) o.items.set(i, -q / t); return o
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
const NONE = [], ALL = () => true, SBOW = { rangedStrengthBonus: 33 }, RON = [], NOUP = {}, FLEET = [0.05, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95]
const IGN = { stun: 'StunLike', slow: 'Slow', frost: 'Frostburn', dotCurrentHP: 'BurnDOT', dotMaxHP: 'PoisonDOT', dotDamageDealt: 'BleedDOT', dotRend: 'BleedDOT', dotDamageTaken: 'BleedDOT', dotFixed: 'BleedDOT' }      // groups of effects that can be ignored
require('./skills.js')(Core); require('./arms.js')(Core)
const MODEL = 18                                  // 18: monsters that heal in their area are fought blow by blow, with the chance that a fight lasts long; effects of a monster on itself hold for whole turns. 17: what else lies in the bank and has a use somewhere has a place there (goal.loot, limits.js). 16: blocks for money use up only what was gathered for them or made by them, never what was there before. 15: a cushion of ten slots in the bank. 14: an amulet for six things in the bank, a monster that only comes as a slayer task (one more in its tier), what Township sells, cheaper obstacles without a limit, auroras with a melee weapon. 13: every modifier of the game's data on every action (js/scopes.js), exact rates of all skills (js/skills.js), pets, rare finds, discounts and slayer coins for obstacles, what actions ask for besides levels; 12: upgrades for 50'000'000 GP behind the dungeons of the gods, better ammunition only in lots; 11: two trees at once, +150 % base experience for runes, bonfires, potions for agility, runes and bonfires, equipment for agility; 10: only what no goal can use is sold, money comes from blocks for money; 9.8: weapons with a combo get faster and less exact with every stack; 9.6: monsters that heal every few turns, shields, stuns start an attack over, items an area asks for take a slot; 9.4: food heals no more than what is missing; 9.2: strongholds, stacks of Ahrenia; 9: Slayer Crossbow, Stormsnap, familiar pairs with resistance; 8: familiars, auroras and curses in fights; 7: tablets are used up by their own and by their synergy's event; 6: Into the Mist, monsters that heal, combos; 4: slayer tasks, coins, upgrades, dungeons; 5: marks, armour for hard fights; rises when plans of an older model are no longer comparable (2: fights with all bonuses, prayers, potions; 3: special attacks of monsters and weapons)
const modelOf = g => g.mxp.length ? MODEL + 0.1 : MODEL      // of a goal; +0.1: the pool is spent on masteries in an order that no longer changes with the search
module.exports = { link, SUMXP, MODEL, modelOf, Core, Short, NUM, BIG, dbls, twin }
