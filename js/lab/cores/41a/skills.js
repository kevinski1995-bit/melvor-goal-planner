'use strict'
/* What an action outside of fights gives and costs per second (MODEL 13): the mean of what the game's own code rolls for (skill.js, artisanSkill.js and the file of each skill). skill_check.js compares every action with that code.
   A record: aps = actions per second, xp, gp, mk (mastery, times a factor of the state in core.at), tok (mastery tokens per action), xp2 [[skill, xp]], marks [[familiar, chance per second]], items in it/iq.
   dyn = items whose chance follows the state: pets (level of the skill), Circlet and Jewel (all mastery levels), Mysterious Stone (once the crown was found); core.at puts the numbers in */
const { READ } = require('./scopes.js')
const pc = x => x >= 100 ? 1 : x > 0 ? x / 100 : 0, FL = x => Math.floor(x + 1e-9), PRES = 80
/* times: x percent of a chance p in percent, never more than always */
module.exports = Core => {
  const P = Core.prototype
  /* quantity of a product for a base quantity q: additions before the percentage, rounded down, doubled, additions after it */
  P.product = (S, q, dbl) => {
    const m = 1 + S('basePrimaryProductQuantity') / 100, f = S('flatBasePrimaryProductQuantity'), c = pc(S('flatBasePrimaryProductQuantityChance')), b = c ? FL((q + f) * m) * (1 - c) + FL((q + f + 1) * m) * c : FL((q + f) * m)
    return Math.max(1, b * (1 + dbl) * 2 ** S('doubleItemsSkill') + Math.max(0, S('flatAdditionalPrimaryProductQuantity')) + pc(S('additionalPrimaryProductChance')))
  }
  /* the same as chances of every single amount: two trees at once give whole logs only */
  P.amounts = (S, q, dbl) => {
    const m = 1 + S('basePrimaryProductQuantity') / 100, f = q + S('flatBasePrimaryProductQuantity'), c = pc(S('flatBasePrimaryProductQuantityChance')), d = 2 ** S('doubleItemsSkill'), e = Math.max(0, S('flatAdditionalPrimaryProductQuantity')), g = pc(S('additionalPrimaryProductChance')), out = new Map()
    for (const [b, p] of [[FL(f * m), 1 - c], [FL((f + 1) * m), c]]) for (const [z, y] of [[1, 1 - dbl], [2, dbl]]) for (const [u, x] of [[0, 1 - g], [1, g]]) { const w = p * y * x, n = Math.max(1, b * z * d + e + u); if (w) out.set(n, (out.get(n) || 0) + w) }
    return [...out]
  }
  P.rates = function (a, c, gear, own, ml, ps, lvl) {
    const T = this.T, [M, sp] = this.sums(a, c, gear, own, ml, ps), S = k => M[k] || 0, n = this.names[a.skill], off = 1 + S('offItemChance') / 100, magic = a.kind === 'altmagic'
    const bound = k => { let m = null; for (const z of sp) if (z[0] === k) (m ||= new Map()).set(z[2], (m.get(z[2]) || 0) + z[1]); return m || NO }, at = (k, i) => { let v = 0; for (const z of sp) if (z[0] === k && z[2] === i) v += z[1]; return v }
    // ---- time
    const pct = Math.round(1e6 * (S('skillInterval') + (a.id === 'melvorF:FISHERMAN' ? S('summoningSynergy_Octopus_Leprechaun') : 0))) / 1e6, iv = x => x * (1 + pct / 100) + S('flatSkillInterval'), I = this.raw ? Math.max(250, iv(a.ms) - 50) : a.span ? (r50(iv(a.span[0])) + r50(iv(a.span[1]))) / 2 : r50(iv(a.ms)), mi = a.mint || I      // a fish takes a random time between two
    let succ = 1, cycle = I, rock = null, dbl = S('skillItemDoublingChance') + S('globalItemDoublingChance'), gemdbl = 0, st = 0
    if (n === 'Cooking') succ = Math.min(100 + S('cookingSuccessCap'), Math.max(0, 70 + S('successfulCookChance'))) / 100
    if (n === 'Thieving') { st = lvl + S('thievingStealth'); succ = Math.min(1, (100 + st) / (100 + a.perc)); cycle = I + (1 - succ) * r50(3000 * (1 + S('thievingStunInterval') / 100)); dbl += 25 * st / a.perc }
    if (n === 'Mining') {      // a rock wears down by one for every action that does not spare it, and gets one back every 10 s
      const hp = Math.max(1, Math.max(1, a.hp || 5 + S('flatMiningNodeHP')) - 0.5 * I / 10000), loss = 1 - pc(S('noMiningNodeDamageChance')), net = loss - I / 10000, res = this.raw ? 0 : Math.max(250, a.respawn * (1 + S('miningNodeRespawnInterval') / 100)); gemdbl = pc(dbl - S('ownDoubling')); if (this.raw || loss === 1) { if (net > 1e-6) cycle = I + res * net / hp } else if (loss > 0) cycle = I + res / this.wearout(I, Math.max(1, a.hp || 5 + S('flatMiningNodeHP')), loss); rock = [I, hp, loss, res, Math.max(1, a.hp || 5 + S('flatMiningNodeHP'))]; if (!this.raw && loss === 1) cycle = I / (1 - this.shares('1|' + rock.join(), [{ rock }]).wait)      // (nothing spares the rock: counted exactly)
    }
    dbl = pc(dbl); if (n === 'Woodcutting' && S('halveWoodcuttingDoubleChance') > 0) dbl /= 2
    const aps = 1000 / cycle, ok = aps * succ, items = new Map(), xp2 = [], marks = [], dyn = new Map(), add = (i, q) => { if (q) items.set(i, (items.get(i) || 0) + q) }, mult = (1 + dbl) * 2 ** S('doubleItemsSkill'); let prod = null, nest = 0, good = succ, hit = succ
    // ---- experience and money
    const xpm = 1 + (S('skillXP') + S('nonCombatSkillXP') + S('altMagicSkillXP')) / 100, to = k => 1 + (S(k) + S('nonCombatSkillXP')) / 100, cur = 1 + S('currencyGain') / 100, bf = c && c.bf ? T.bonfire[c.bf === 1 ? a.bf : lvl] : null, bi = bf ? r50(bf[2] * (1 + S('firemakingBonfireInterval') / 100)) : 0      // bonfire: of the logs that burn, or the best one of the level
    let xp = ok * a.xp * xpm, gp = 0; if (bf) xp *= 1 + bf[3] / 100; if (a.rune) xp *= 1 + S('runecraftingBaseXPForRunes') / 100
    if (n === 'Thieving') {
      const mn = Math.max(1, FL(a.gpmax * S('minThievingCurrencyGain') / 100)); gp = ok * (((mn + a.gpmax) / 2 + S('flatThievingCurrencyGain')) * cur - (cur % 1 ? 0.5 : 0))
    } else if (a.alch) gp = ok * Math.max(1, FL(a.alch * cur)); else if (a.gp) gp = ok * Math.floor(a.gp * cur); else if (a.log !== undefined) { const f = S('firemakingLogCurrencyGain'); if (f) gp = ok * FL(T.sell[a.log] * f / 100 * cur) }
    // ---- products
    if (a.fish) {
      let { fc, jc, sc } = a.fish; let bon = S('bonusFishingSpecialChance') / 100; const j2 = Math.min(jc, bon); jc -= j2; sc += j2; bon = Math.min(fc, bon - j2); fc -= bon; sc += bon; const sh = Math.min(fc, S('fishingSpecialChance') / 100); fc -= sh; sc += sh; if (S('cannotFishJunk') > 0) { fc += jc; jc = 0 } good = fc + sc; hit = fc
      const own2 = pc(S('fishingMasteryDoublingChance')), m2 = mult * (1 + own2); xp = aps * (a.fish.bxp * (fc + sc) + jc) * xpm; add(a.out[0][0], aps * fc * this.product(S, 1, dbl + own2 + dbl * own2)); for (const [i, q] of a.fish.junk) add(i, aps * jc * q * m2)
      const more = pc(S('fishingAdditionalSpecialItemChance')), y = pc(S('summoningSynergy_4_5')); for (const [i, q, gem] of a.fish.special) { add(i, aps * sc * q * (m2 + more)); if (gem && y) for (const [g, x] of T.gems) add(g, aps * sc * q * y * x) }
      const cook = pc(S('fishingCookedChance')); if (cook) for (const o of a.fish.cooked) add(o, aps * fc * cook); if (a.fish.str) xp2.push([this.STR, aps * (fc + sc) * a.fish.str * (1 + S('strXP') / 100)])
    } else if (n === 'Firemaking') {
      for (const [i, p, q, one] of a.burn) { const p2 = Math.min(1, pc(p + at('randomProductChance', i)) * off), q2 = Math.max(1, q + at('flatBaseRandomProductQuantity', i)); add(i, aps * p2 * (one ? q2 * mult : this.product(S, q2, dbl))) }
    } else if (magic) for (const [i, q] of a.out) add(i, aps * q * (1 + dbl))
    else for (const [i, q] of a.out) {
      let x = this.product(S, q, dbl); if (n === 'Cooking' && a.perfect >= 0) { const p = pc(S('perfectCookChance')); add(a.perfect, ok * x * p); x *= 1 - p }
      const l = [...bound('additionalItemBasedOnPrimaryQuantityChance')].map(z => [z[0], pc(z[1])]); if (n === 'Woodcutting') prod = [i, this.amounts(S, q, dbl), l]; add(i, ok * x); for (const [j, v] of l) add(j, ok * x * v)
      if (n === 'Herblore' && a.tiers) { const p = pc(S('randomHerblorePotionChance')); if (p) for (const j of a.tiers) add(j, ok * x * p / a.tiers.length) }
    }
    if (n === 'Woodcutting') {
      nest = Math.min(1, pc(0.5 + at('randomProductChance', T.nest)) * off); const q = Math.max(1, 1 + at('flatBaseRandomProductQuantity', T.nest)), j = pc(S('woodcuttingJewelryChance')); add(T.nest, aps * nest * q * (1 - j)); if (j) for (const i of T.jewels) add(i, aps * nest * q * j / T.jewels.length)
      const w = S('woodcuttingXPAddedAsFiremakingXP'); if (w) xp2.push([this.FM, aps * a.xp * w / 100 * to('fmXP')])
    }
    if (n === 'Astrology') for (const [i, p] of a.dust) add(i, aps * pc(p + at('randomProductChance', i)) * Math.max(1, 1 + at('flatBaseRandomProductQuantity', i)) * mult)
    if (n === 'Cooking') { const x = S('flatCoalGainedOnCookingFailure'); if (x > 0) add(T.coal, aps * (1 - succ) * x) }
    if (n === 'Mining') {
      const g = Math.min(1, (1 + (a.gems ? S('miningGemChance') : 0)) / 100 * off) * (1 + gemdbl) * (1 + pc(S('summoningSynergy_4_5'))); for (const [i, q] of T.gems) add(i, aps * g * q); if (S('bonusCoalMining') > 0 && !a.ess) add(T.coal, aps * S('bonusCoalMining')); const b = pc(S('miningBarChance')); if (b) for (const i of a.bar) add(i, aps * b)
    }
    if (a.bonus && S('elementalRuneChance') > 0) { const p = aps * pc(S('elementalRuneChance')) * Math.max(1, S('elementalRuneQuantity')); for (const i of T.elem) add(i, p / T.elem.length); if (S('giveRandomComboRunesRunecrafting') > 0) for (const i of T.combo) add(i, p / T.combo.length) }
    if (n === 'Thieving') {
      const dev = S('summoningSynergy_Leprechaun_Devil') > 0, im = dev ? 0.5 + 0.35 * 4 : 1, gi = dev ? 0.85 : 1, x = mult * im, more = S('summoningSynergy_Octopus_Leprechaun') > 0 && a.id === 'melvorF:FISHERMAN' ? 2 : 0; if (dev) gp *= 0.5 * 2 + 0.35; if (S('summoningSynergy_Ent_Leprechaun') > 0 && a.id === 'melvorF:LUMBERJACK') { add(T.nest, ok * S('summoningSynergy_Ent_Leprechaun')); gp = 0 }
      const sell = S('thievingAutoSellPrice'), plus = S('flatAdditionalThievingCommonDropQuantity'); for (const [i, p, q] of a.drops) if (sell > 0) gp += ok * gi * p * FL((T.sell[i] * sell + S('flatThievingCurrencyGain')) * cur); else add(i, ok * p * ((q + more) * x + plus * gi))
      const cd = a.drops.reduce((t, z) => t + z[1], 0) * gi; if (a.id === 'melvorF:MINER' && S('thievingMinerRandomBarChance') > 0) for (const b of T.bars) add(b, ok * cd * pc(S('thievingMinerRandomBarChance')) / T.bars.length); if (a.id === 'melvorF:BOB_THE_FARMER' && S('thievingFarmerHerbSackChance') > 0) add(T.sack, ok * cd * pc(S('thievingFarmerHerbSackChance')))
      const uniq = (i, p, q, hat) => { add(i, ok * p * (q + more) * x); if (hat && S('jesterHat') > 0) gp += ok * p * gi * FL((T.sell[i] * 1.75 + S('flatThievingCurrencyGain')) * cur) }; for (const [i, p] of a.gen) uniq(i, p, 1); const u = Math.min(1, (a.area + S('thievingAreaUniqueChance') / 100) * (1 + S('thievingAreaUniqueChancePercent') / 100)); for (const [i, q] of a.auniq) uniq(i, u, q, 1); if (a.nu) uniq(a.nu[0], (100 + st) / 10000 / a.perc, a.nu[1], 1)
    }
    // ---- what every action that works may bring besides (skill.js: addCommonRewards)
    for (const [j, v] of bound('additionalRandomSkillItemChance')) add(j, ok * pc(v)); for (const [j, v] of bound('flatAdditionalSkillItem')) add(j, ok * v); { const g = pc(S('additionalRandomGemChance')); if (g) for (const [i, q] of T.gems) add(i, ok * g * q) }
    for (const z of a.rare) if (z.p) { const i = z.alt >= 0 && S('allowSignetDrops') > 0 ? z.alt : z.i; if (z.need === undefined) add(i, ok * z.p * off); else dyn.set(this.open.has(i) ? this.open.get(i)[0][0] : i, { k: 'found', f: ok * z.p * off, i: z.need }) } else dyn.set(z.i, { k: 'mast', f: ok * off / 100, b: z.base, x: z.scale, m: z.max })
    const loc = ok * I / 1000 / 25e6 * (1 + S('skillPetLocationChance') / 100); for (const p of T.petOf[a.skill] || []) dyn.set(p.i, { k: 'pet', f: loc, s: a.skill, ty: p.pool })
    // ---- what it uses up
    const pres = 1 - Math.min(PRES + S('skillPreservationCap'), Math.max(0, S('skillPreservationChance'))) / 100, red = S('skillCostReduction'), rp = 1 - Math.min(PRES, Math.min(PRES, Math.max(0, S('runePreservationChance'))) + S('altMagicRunePreservationChance')) / 100, prov = magic ? bound('runeProvided') : NO, twice = 2 ** S('doubleRuneProvision'), cin = n === 'Cooking' ? [] : null
    for (const [it, q, shard, rune, hide] of a.inp) {
      let r = red, f = 0; if (n === 'Smithing' && it === T.coal) { r -= S('smithingCoalCost'); f = S('flatSmithingCoalCost') } else if (n === 'Runecrafting') r += S('runecraftingRuneCostReduction') * (a.equip || this.runeSet.has(it) ? 1 : 0); else if (n === 'Crafting' && hide) f = S('flatCraftingDragonhideCost'); else if (n === 'Summoning') if (shard) f = S('flatSummoningShardCost') + S(`flatTier${a.tier}SummoningShardCost`); else r += S('nonShardSummoningCostReduction')
      const x = magic ? Math.max(1, q - (prov.get(it) || 0) * twice) : Math.max(1, Math.ceil(q * (1 - Math.min(80, r) / 100) - 1e-9) + f); add(it, -aps * x * (magic ? rune ? rp : 1 : pres)); if (cin) cin.push([it, x])
    }
    if (a.pay) gp -= aps * pres * Math.max(1, Math.ceil(a.pay * (1 - Math.min(80, red + (n === 'Summoning' ? S('nonShardSummoningCostReduction') : 0)) / 100) - 1e-9))
    const times = l => (l[0] + (l[1] || 0) * hit + (l[2] || 0) * (1 - succ) + (l[3] || 0) * nest) * aps, on = new Set()
    if (c) {
      const keep = 1 - Math.min(80, Math.max(0, S('summoningChargePreservationChance'))) / 100, xs = to('sumXP'); for (const [it, n0, L, f, n1, n2, n3] of c.tabs) { on.add(f); const x = times([n0, n1, n2, n3]); if (x) { add(it, -x * keep); xp2.push([this.SUM, x * I / 1000 * L / ((L + 10) / 10) * xs]) } }      // tablets by their events: every time, when it works, when it fails, for a nest
      if (c.pot) { const ch = Math.max(1, FL((c.pot[1] + S('flatPotionCharges')) * (1 + S('potionCharges') / 100))) / (1 - Math.min(80, Math.max(0, S('potionChargePreservationChance'))) / 100), x = c.bf ? 1000 / bi : times(c.pn || ONE); add(c.pot[0], -x / ch) } if (bf && c.bf < 3) add(bf[0], -bf[4] * 1000 / bi)
      for (const i of c.use) add(i, -aps); for (const [i, w] of c.cons) add(i, w > 1 ? -(c.bf ? 1000 / bi : times(c.pn || ONE)) : -aps * (w ? succ : 1))
    }
    if (S('crownCharge') > 0) add(T.charge, -aps * S('crownCharge') / 100)
    for (const [f, d] of a.fams) marks.push([f, ok * Math.min(1, (on.has(f) ? a.m >= 0 ? 2.5 : 2 : 1) * (magic ? I : mi) / d / 100)])
    this.unpack(items); return this.pack({ aps, xp, gp, xp2, marks, mk: a.m >= 0 ? ok * mi / 2000 * (1 + S('masteryXP') / 100) : 0, pcap: 1 + S('masteryPoolCap') / 100, tok: succ * off * (1 + S('flatMasteryTokens')), rock, cin, prod, ok: succ, good, nest, hurt: a.hit && !(S('ignoreThievingDamage') > 0) ? aps * (1 - succ) * (1 - pc(S('ignoreThievingDamageChance'))) : 0 }, items, dyn)
  }
}
const NO = new Map(), ONE = [1], r50 = x => Math.max(250, Math.floor(x / 50) * 50)
