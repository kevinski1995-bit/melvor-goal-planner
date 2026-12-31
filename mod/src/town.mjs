/* Township beside the plan, a lane of its own: heals, repairs, builds and sells what is left over, once per hour of the town. It never becomes a step.
   The goals come first: it spends what the plan does not need, what the town has earned itself, and a small share of what comes in, so that a small town can begin.
   All numbers come from the game (buildings, costs, bonuses), so expansions count as well. The weights in W were found by simulating towns from level 1 to 99 */
const W = { k: 1.29, cut: 0.000945, res: 0.293, H: 41, V: 0.523, G: 0.0925, edu: 0.419, look: 5 }, DAYS = 3
/* what brings GP but nothing for the growth, in this order: cheaper repairs, better prices of the trader, worship, taxes. Anything the list does not name comes last */
const RANK = (b, p) => (b.id === 'melvorF:Farmers_Market' ? 0 : b.id === POST ? 1 : p.worship > 0 ? 2 : b.id === 'melvorF:Cemetery' ? 3 : b.id === HALL ? 4 : 5), POST = 'melvorF:Trading_Post', HALL = 'melvorF:Town_Hall', GP = 'melvorF:GP', CASH = 0
export function createTown({ S, G, budget, share, keep, changed, now = () => Date.now() }) {
  const T = () => game.township, own = () => (S.town ||= { on: false, pot: 0, spent: 0, earned: 0, at: null }), on = () => !!(S.town && S.town.on)
  const there = () => { const t = T(); return !!(t && t.isUnlocked && t.townData && t.townData.townCreated && t.biomes.size > 0) }
  const raw = (r) => r.type !== CASH && r.storageType === 'Normal', ground = (b) => !(b.abyssalTier > 0)

  /* ---- money. budget() of the plan: {free: GP that no step and no goal needs, aim: next target for GP}; null: the plan is still a draft. share(): part of all GP that come in which the town gets in any case, lent beforehand up to the next target: no goal takes longer by more than that */
  const purse = () => { const b = budget(), o = own(); if (!b) return { free: 0, all: 0 }; const free = Math.max(0, b.free - keep()); return { free, all: Math.max(0, Math.min(game.gp.amount - keep(), Math.max(free, o.pot + share() * b.aim))) } }
  /* f spends GP or brings some: what the goals did not need is a gift, the rest goes on the account of the town */
  function book(f) { const o = own(), free = purse().free, a = game.gp.amount, r = f(), d = game.gp.amount - a; if (d < 0) { o.spent -= d; o.pot -= Math.max(0, -d - free) } else { o.earned += d; o.pot += d } seen = game.gp.amount; return r }
  let seen = null; const tithe = () => { const a = game.gp.amount; if (seen !== null && a > seen) own().pot += share() * (a - seen); seen = a }

  /* ---- the town as it is */
  const costs = (b, x) => { const m = new Map(); let gp = 0, odd = false; for (const { resource: r, quantity: q } of T().getBuildingCostsForBiome(b, x)) if (r.id === GP) gp += q; else if (raw(r)) m.set(r, T().modifyBuildingResourceCost(q)); else odd = true; return { m, gp, odd } }
  function read() {
    const t = T(), res = t.resources.allObjects.filter(raw), l = [], at = new Map(), gain = new Map(res.map((r) => [r, Math.max(0.01, 1 + t.getResourceGainModifier(r) / 100)]))
    for (const b of t.buildings.allObjects) if (ground(b)) for (const x of b.biomes) {
      const p = b.provides.get(x); if (!p || !ground(x)) continue; const c = costs(b, x); if (c.odd) continue; const n = x.getBuildingCount(b), bonus = Math.max(0, 1 + t.getBuildingProductionModifier(x, b) / 100), makes = []
      for (const r of res) { const q = p.resourceCount(r); if (q) makes.push([r, q * (q > 0 ? bonus * gain.get(r) : 1)]) }
      const e = { b, x, p, c, n, max: b.maxUpgrades, makes, lv: Math.max(t.populationForTier[b.tier].level, t.populationForTier[x.tier].level) }; e.grows = makes.some((z) => z[1] > 0) || p.population > 0 || p.happiness > 0 || p.education > 0 || p.storage > 0; l.push(e); at.set(b.id + x.id, e)
    }
    for (const e of l) { e.from = e.b.upgradesFrom && at.get(e.b.upgradesFrom.id + e.x.id); if (e.from) e.from.to = e }
    return { t, res, l, gain, level: t.level, pop: t.currentPopulation, happy: Math.max(0.1, 1 + t.currentHappiness / 100), used: t.getUsedStorage(), room: t.getMaxStorage() }
  }
  const ready = (m, e) => e.n < e.max && (!e.from || e.from.n >= e.from.max) && m.t.isBiomeUnlocked(e.x) && m.t.canBuildTierOfBuilding(e.b)
  /* resources for everything of a kind that is still to be built up to a level */
  function demand(m, level, which) { const d = new Map(m.res.map((r) => [r, 0])); for (const e of m.l) if (e.n < e.max && e.lv <= level && which(e)) for (const [r, q] of e.c.m) d.set(r, d.get(r) + (e.max - e.n) * q); return d }

  /* ---- what to build next: the building whose use for population and scarce resources is highest for its price. A better one that lacks something keeps part of the resources for itself */
  function choose(m, gp) {
    const d = new Map(m.res.map((r) => [r, 0])), pr = new Map(), stock = (r) => r.amount; let top = 0, unit = 0
    for (const e of m.l) if (e.grows && e.n < e.max && e.lv <= m.level + W.look) { const w = e.p.population || e.p.happiness ? 1 : e.p.education ? 0.6 : e.p.storage ? 0.02 : 0.3; for (const [r, q] of e.c.m) d.set(r, d.get(r) + (e.max - e.n) * w * q) }
    for (const r of m.res) { const x = Math.max(0, d.get(r) - stock(r)) / (Math.max(0, r.generation) + 3); pr.set(r, x); top = Math.max(top, x) }
    for (const r of m.res) { pr.set(r, 0.02 + Math.pow(pr.get(r) / (top || 1), W.k)); unit += Math.max(0, r.generation) / m.gain.get(r) * pr.get(r) / 100 }
    const val = (e) => e.makes.reduce((v, [r, q]) => v + q * pr.get(r) * W.H, 0) + (e.p.population * m.happy + e.p.happiness / 100 * m.pop / m.happy) * W.V * W.H / 50 + e.p.education * unit * W.H * W.edu, cost = (e) => { let v = e.c.gp * W.G; for (const [r, q] of e.c.m) v += q * pr.get(r); return Math.max(v, 1e-9) }
    const l = [], held = new Map(m.res.map((r) => [r, 0])); let first = null, poor = false
    for (const e of m.l) if (e.grows && ready(m, e)) {
      let v = val(e), c = cost(e); if (e.to && e.to.lv <= m.level + 3) { const v2 = v * e.max + val(e.to) * e.to.max, c2 = c * e.max + cost(e.to) * e.to.max; if (v2 / c2 > v / c) { v = v2; c = c2 } }
      if (e.p.storage && m.room < 1e11 && m.used > 0.6 * m.room) v += e.p.storage * W.H / 2000; if (v > 0) l.push([v / c, e])
    }
    l.sort((a, b) => b[0] - a[0]); const cap = m.room < 1e11 ? m.room : Infinity
    for (const [s, e] of l) {
      if (s < l[0][0] * W.cut) break; if ([...e.c.m.values()].some((q) => q > cap)) continue
      const fits = (n) => e.c.gp * n <= gp && [...e.c.m].every(([r, q]) => q * n <= stock(r) - held.get(r)); if (fits(1)) { let n = 1; while (n < Math.min(5, e.max - e.n) && fits(n + 1)) n++; return { e, n, first: first || e, poor } }
      if (e.c.gp > gp && [...e.c.m].every(([r, q]) => q <= stock(r) - held.get(r))) poor = true; first ||= e; for (const [r, q] of e.c.m) held.set(r, held.get(r) + q * W.res)
    }
    /* what only brings GP waits until the growth does not need its resources any more */
    const need = demand(m, m.level + W.look, (e) => e.grows), more = m.l.filter((e) => !e.grows && ready(m, e) && !(e.p.worship > 0 && !m.t.townData.worship.checkpoints.some((c) => Object.keys(c).length))).map((e) => [RANK(e.b, e.p), e]).sort((a, b) => a[0] - b[0] || a[1].c.gp - b[1].c.gp)
    for (const [, e] of more) {
      const fits = (n) => e.c.gp * n <= gp && [...e.c.m].every(([r, q]) => q * n <= stock(r) - need.get(r)); if (fits(1)) { let n = 1; while (n < Math.min(10, e.max - e.n) && fits(n + 1)) n++; return { e, n, first: first || e, poor } }
      if ([...e.c.m].every(([r, q]) => q <= stock(r) - need.get(r))) { poor = true; first ||= e; break }      // only GP are missing: nothing further down the list may take them away
      first ||= e
    }
    return { e: null, n: 0, first, poor }
  }

  /* ---- doing it, with the methods of the game. The biome and the quantity that the player has chosen stay */
  const nets = (t, f) => { const x = t.currentTownBiome, q = t.upgradeQty; try { return f() } finally { t.currentTownBiome = x; t.upgradeQty = q; if (x) t.setTownBiome(x, false) } }
  const build = (e, n) => nets(T(), () => { const t = T(), a = e.x.getBuildingCount(e.b); t.currentTownBiome = e.x; t.upgradeQty = n; book(() => t.buildBuilding(e.b)); return e.x.getBuildingCount(e.b) - a })
  function heal() { const t = T(), miss = t.maxHealth - t.townData.health; if (!(miss > 0)) return; const r = ['melvorF:Herbs', 'melvorF:Potions'].map((i) => t.resources.getObjectByID(i)).filter((r) => r && r.amount >= t.getIncreaseHealthCost(r)).sort((a, b) => b.amount / t.getIncreaseHealthCost(b) - a.amount / t.getIncreaseHealthCost(a))[0]; if (r) t.increaseHealth(r, miss) }
  /* taxes that a point of efficiency of the halls brings until the season ends, against what the repair costs less in the next one: in winter they are left as they are */
  function later(b, x, gp) {
    if (b.id !== HALL) return false; const t = T(), s = t.townData.season, of = (z) => (z && z.stats && z.stats.modifiers || []).reduce((n, m) => n + (m.modifier && /:townshipRepairCost$/.test(m.modifier.id) ? m.value : 0), 0), next = t.seasons.find((z) => z.order === ((s ? s.order : 0) + 1) % 4), d = of(s) - of(next); if (!(d > 0)) return false
    const f = 1 - x.getBuildingEfficiency(b) / 100, now_ = Math.max(1, 100 + game.modifiers.townshipRepairCost); return gp * Math.min(1, d / now_) > t.currentPopulation * t.GP_PER_CITIZEN * 0.1 * x.getBuildingCount(b) * f * Math.max(0, 1 + game.modifiers.townshipGPProduction / 100) * t.townData.seasonTicksRemaining
  }
  const broken = () => { const t = T(), l = []; for (const x of t.biomes.allObjects) for (const b of x.buildingsBuilt.keys()) { const c = t.getRepairCostInBiomeForBuilding(x, b, new Map()); if (!c.size) continue; let gp = 0, ok = true; for (const [r, q] of c) if (r.id === GP) gp += q; else if (r.type === CASH || r.amount < q) ok = false; if (ok && !later(b, x, gp)) l.push([b, x, gp]) } return l.sort((a, b) => a[2] - b[2]) }
  /* a few at a time: the game counts the whole town anew after each */
  function repair(n) { const l = broken(), gp = purse().all; if (!l.length || l[0][2] > gp) return false; let left = gp; nets(T(), () => { for (const [b, x, q] of l.slice(0, n)) { if (q > left) break; left -= q; T().currentTownBiome = x; book(() => T().repairBuilding(b, false)) } T().computeTownStats(); T().onBuildingChange() }); return l.length > n && l[n][2] <= left }

  /* ---- the trader: resources that nothing will need any more become items, and those are sold at once. What was in the bank before is not touched */
  const trades = () => { const t = T(), p = t.buildings.getObjectByID(POST); return !!p && t.countNumberOfBuildings(p) > 0 }
  const offer = (r) => { const t = T(), b = game.bank; return t.getResourceItemConversionsFromTownship(r).filter((c) => game.checkRequirements(c.unlockRequirements, false) && c.item.sellsFor && c.item.sellsFor.currency === game.gp && c.item.sellsFor.quantity > 0 && !G.seed(c.item.id) && !b.lockedItems.has(c.item) && (b.getQty(c.item) > 0 || b.occupiedSlots < b.maximumSlots)).map((c) => [c, t.getBaseConvertFromTownshipRatio(c)]).map(([c, k]) => ({ c, k, v: c.item.sellsFor.quantity / k })).sort((a, b) => b.v - a.v)[0] }
  const spare = (m, poor) => {
    const d = demand(m, poor ? m.level : m.level + W.look, (e) => e.grows || !poor), full = m.used > 0.9 * m.room, hold = new Map(d), built = new Map(m.res.map((r) => [r, 0])); for (const e of m.l) if (e.n && !(e.to && e.n >= e.max)) for (const [r, q] of e.c.m) built.set(r, built.get(r) + e.n * q)
    for (const r of m.res) hold.set(r, d.get(r) + built.get(r) * 0.0025 / 3 * 24 * DAYS); const l = m.res.map((r) => [r, Math.floor(r.amount - hold.get(r))]).filter((z) => z[1] > 0)
    if (!l.length && full) { const r = [...m.res].sort((a, b) => b.amount / (hold.get(b) + 1) - a.amount / (hold.get(a) + 1))[0]; l.push([r, Math.floor(Math.min(r.amount, m.used - 0.8 * m.room))]) } return l
  }
  function trade(m, poor) {
    if (!trades()) return; const t = T(), b = game.bank, keeps = t.convertQty; try {
      for (const [r, q] of spare(m, poor)) { const o = offer(r), n = o ? Math.floor(Math.min(q, r.amount) / o.k) : 0; if (n < 1) continue; const i = o.c.item, a = b.getQty(i); t.convertQty = n; t.processConversionFromTownship(o.c, r); const got = b.getQty(i) - a; if (got > 0) book(() => b.processItemSale(i, got)) }
    } finally { t.convertQty = keeps }
  }

  /* ---- once per hour of the town, and every ten minutes for GP that came in meanwhile: one piece of work per call, so that the game never stands still */
  const EVERY = 600000; let at = -1, since = 0, stage = 0, next = null, rate = 0
  function tick() {
    if (!on() || !there()) return; const t = T(), o = own(), n = o.at === null ? 0 : t.totalTicks - o.at
    if (n) { const g = Math.max(0, n) * t.getGPGainRate(); o.pot += g; o.earned += g; seen = seen === null ? null : seen + g } o.at = t.totalTicks; tithe()
    if (at !== t.totalTicks || now() - since > EVERY) { at = t.totalTicks; since = now(); stage = 1; heal() } if (!stage) return
    if (stage === 1) { if (!repair(3)) stage = 2; return }
    const m = read(), c = choose(m, purse().all); next = c; if (c.e && build(c.e, c.n) > 0) return
    trade(m, c.poor); stage = 0; rate = income(); changed()
  }
  /* GP per hour as the town stands now: taxes less the repairs, without what the trader brings now and then */
  function income() { const t = T(); let r = 0; for (const x of t.biomes.allObjects) for (const [b, n] of x.buildingsBuilt) if (n > 0 && b.canDegrade && !t.hasBuildingBeenUpgraded(b, x)) for (const { resource: z, quantity: q } of t.getBuildingCostsForBiome(b, x)) if (z.id === GP) r += q * n * 0.0025 / 3 * Math.max(0, 1 + game.modifiers.townshipRepairCost / 100); return t.getGPGainRate() - r }
  /* for the planner: [[second from now, GP per hour], ..], taxes less repairs as the mean of the four seasons. Empty as long as the town builds with what it earns */
  function flow() {
    if (!there() || on() && (!next || next.first)) return []; const t = T(), of = (z) => (z && z.stats && z.stats.modifiers || []).reduce((n, m) => n + (m.modifier && /:townshipGPProduction$/.test(m.modifier.id) ? m.value : 0), 0), tax = t.getGPGainRate(), m = 100 + game.modifiers.townshipGPProduction, l = t.seasons.filter((z) => z.order < 4)
    const mean = m > 0 && l.length ? tax * (m - of(t.townData.season) + l.reduce((n, z) => n + of(z), 0) / l.length) / m : tax, g = Math.round(mean - (tax - income())); return g > 0 ? [[0, g]] : []
  }
  /* for the screen. wait: what the next building lacks, [resource, how much, seconds] */
  function look() {
    if (!there()) return null; const t = T(), o = own(), e = next && next.first && next.first.n < next.first.max ? next.first : null, wait = []; let gp = 0
    if (e) { for (const [r, q] of e.c.m) if (r.amount < q) wait.push([r, q - r.amount, r.generation > 0 ? (q - r.amount) / r.generation * 3600 : Infinity]); gp = Math.max(0, e.c.gp - purse().all) }
    return { on: on(), level: t.level, pop: t.currentPopulation, health: t.townData.health, tax: t.getGPGainRate(), net: on() ? rate : income(), spent: o.spent, earned: o.earned, next: e, wait, gp, busy: stage > 0 }
  }
  return { there, on, tick, look, income, flow, set(v) { const o = own(); o.on = v; o.at = v ? T().totalTicks : null; at = -1; stage = 0; next = null; seen = null; changed() } }
}
