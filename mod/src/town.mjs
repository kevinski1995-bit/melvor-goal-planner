/* Township beside the plan, a lane of its own: heals, repairs, builds and sells what is left over, once per hour of the town. It never becomes a step.
   The goals come first: it spends what the plan does not need, what the town has earned itself, and a small share of what comes in, so that a small town can begin.
   All numbers come from the game (buildings, costs, bonuses), so expansions count as well. The weights in W were found by simulating towns from level 1 to 99 */
const W = { k: 1.29, cut: 0.000945, res: 0.293, H: 41, V: 0.523, G: 0.0925, edu: 0.419, look: 5 }, DAYS = 3, HOLD = 720, FEW = 0.1, GIFT = 1e6, SLOW = 0.02, WEALTH = 0.1      // with about a million GP a town of level 15 or more gets its first trading post and pays for all the rest itself
/* what brings GP but nothing for the growth, in this order: cheaper repairs, better prices of the trader, worship, taxes. Anything the list does not name comes last */
const RANK = (b, p) => (b.id === 'melvorF:Farmers_Market' ? 0 : b.id === POST ? 1 : p.worship > 0 ? 2 : b.id === 'melvorF:Cemetery' ? 3 : b.id === HALL ? 4 : 5), POST = 'melvorF:Trading_Post', HALL = 'melvorF:Town_Hall', GP = 'melvorF:GP', CASH = 0
export function createTown({ S, G, budget, strain = () => null, share, keep, want = () => 0, chores = () => false, changed, now = () => Date.now() }) {
  const T = () => game.township, own = () => (S.town ||= { on: false, pot: 0, spent: 0, earned: 0, at: null }), on = () => !!(S.town && S.town.on)
  const there = () => { const t = T(); return !!(t && t.isUnlocked && t.townData && t.townData.townCreated && t.biomes.size > 0) }
  const raw = (r) => r.type !== CASH && r.storageType === 'Normal', ground = (b) => !(b.abyssalTier > 0)

  /* ---- money. budget() of the plan: {free: GP that no step and no goal needs, aim: next target for GP, need: GP that the steps before it pay, lack: what is missing for that target}; null: the plan is still a draft. share(): part of all GP that come in which the town gets in any case, lent beforehand up to the next target: no goal takes longer by more than that. A step for GP counts on the account of the town too: of that at most a tenth of what the step still lacks is spent, so close to the target the town waits. A gift of the player is always free */
  const purse = () => { const b = budget(), o = own(); if (!b) return { free: 0, all: 0 }; const free = Math.max(0, b.free - keep()); return { free, credit: share() * b.aim, all: Math.max(0, Math.min(game.gp.amount - keep() - (b.need || 0), Math.max(free, (b.lack >= 0 && b.lack !== null ? Math.min(o.pot, Math.max(o.gift || 0, b.lack / 10)) : o.pot) + share() * b.aim))) } }
  /* f spends GP or brings some: what the goals did not need is a gift, the rest goes on the account of the town. least: what stays on it in any case */
  function book(f, least = 0) { const o = own(), pot = least > 0 ? Math.min(o.pot, least) : -Infinity, gift = Math.min(o.gift || 0, least), { free, credit = 0 } = purse(), a = game.gp.amount, r = f(), d = game.gp.amount - a; if (d < 0) { o.spent -= d; o.gift = Math.max(gift, (o.gift || 0) - Math.max(0, -d - free)); o.pot = Math.max(Math.min(o.pot, -credit), pot, o.pot - Math.max(0, -d - free)) } else { o.earned += d; o.pot += d } seen = game.gp.amount; return r }
  let seen = null; const tithe = () => { const a = game.gp.amount; if (seen !== null && a > seen) own().pot += share() * (a - seen); seen = a; const o = own(), g = o.gift || 0; if (o.pot > a) o.pot = a; if (g > 0 && o.pot < g) o.pot = g }      // where the plan has spent some of the account, what the goals earn next is not the town's. But what the player gave it (or what it took to start with) stays its own: when a step has bought something with it in the meantime, the town gets it back from the next GP

  /* GP per hour: what the repairs of everything built cost on average, and what is left with the taxes and what the trader has brought lately */
  /* the trader works however worn the posts are; a post only makes it cheaper, and with a small town that is less than what its repair costs */
  const idle = (b) => { if (b.id !== POST) return false; const n = T().countNumberOfBuildings(b), gp = T().getBuildingCostsForBiome(b, b.biomes[0]).reduce((s, z) => s + (z.resource.id === GP ? z.quantity : 0), 0); return (own().sold || 0) * 0.0033 / Math.max(0.3, 1 - 0.0033 * n) < gp * 0.0025 / 3 * Math.max(0, 1 + game.modifiers.townshipRepairCost / 100) }
  const upkeep = () => { const t = T(); let r = 0; for (const x of t.biomes.allObjects) for (const [b, n] of x.buildingsBuilt) if (n > 0 && b.canDegrade && !idle(b) && !t.hasBuildingBeenUpgraded(b, x)) for (const { resource: z, quantity: q } of t.getBuildingCostsForBiome(b, x)) if (z.id === GP) r += q * n * 0.0025 / 3 * Math.max(0, 1 + game.modifiers.townshipRepairCost / 100); return r }
  const income = () => T().getGPGainRate() - upkeep(), balance = () => income() + (own().sold || 0)
  /* GP that stay for the repairs: of three days, and of a month for the part that the town cannot pay itself. Without that it grows until it can no longer be kept up, and then falls apart */
  const reserve = () => upkeep() * 24 * DAYS + Math.max(0, -balance()) * HOLD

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
    /* what the repairs of the next days take and what is broken now: never used for new buildings, never sold */
    const keep_ = new Map(res.map((r) => [r, 0])); for (const e of l) if (e.n && e.b.canDegrade && !(e.to && e.n >= e.max)) for (const [r, q] of e.c.m) keep_.set(r, keep_.get(r) + e.n * q * 0.0025 / 3 * 24 * DAYS); for (const [r, q] of t.getTotalRepairCosts()) if (keep_.has(r)) keep_.set(r, keep_.get(r) + q)
    return { t, res, l, gain, keep: keep_, level: t.level, pop: t.currentPopulation, happy: Math.max(0.1, 1 + t.currentHappiness / 100), used: t.getUsedStorage(), room: t.getMaxStorage() }
  }
  const ready = (m, e) => e.n < e.max && (!e.from || e.from.n >= e.from.max) && m.t.isBiomeUnlocked(e.x) && m.t.canBuildTierOfBuilding(e.b)
  /* resources for everything of a kind that is still to be built up to a level */
  function demand(m, level, which) { const d = new Map(m.res.map((r) => [r, 0])); for (const e of m.l) if (e.n < e.max && e.lv <= level && which(e)) for (const [r, q] of e.c.m) d.set(r, d.get(r) + (e.max - e.n) * q); return d }

  /* ---- how long material takes. The seasons change what comes in a lot: in winter herbs and potions come at a fraction of what spring brings, so the rate of this hour says little about the next days */
  const months = new Map(); let month = ''      // of each resource: what it gets in this season and in the following ones, [hours, factor on what the buildings bring], and what they bring and use up at a factor of 1
  function course(r) {
    const t = T(), s = t.townData.season, n = t.seasons.filter((z) => z.order < 4).length, key = `${t.totalTicks} ${t.townData.seasonTicksRemaining} ${s && s.id}`; if (month !== key) { months.clear(); month = key } const gen = r.generation, gain = t.getResourceGainModifier(r), old = months.get(r); if (old && old.gen === gen && old.g === gain) return old
    const of = (z) => (z && z.stats && z.stats.modifiers || []).reduce((v, m) => v + (m.modifier && (/:flatTownshipEducation$/.test(m.modifier.id) || /:townshipResourceProduction$/.test(m.modifier.id) && (!m.action || m.action === r)) ? m.value : 0), 0)
    const f = (z) => 1 + (gain - of(s) + of(z)) / 100, l = [[Math.max(1, t.townData.seasonTicksRemaining || 1), f(s)]]; let o = s ? s.order : 0; if (o > 3) o = t.townData.previousSeason ? t.townData.previousSeason.order : 0
    for (let i = 1; i <= n; i++) { const z = t.seasons.find((y) => y.order === (o + i) % 4); if (z) l.push([z.seasonLength, f(z)]) }
    let plus = 0, minus = 0; for (const x of t.biomes.allObjects) for (const [b, k] of x.buildingsBuilt) { const p = k > 0 && b.provides.get(x), q = p ? p.resourceCount(r) : 0; if (q > 0) plus += k * q * Math.max(0, 1 + t.getBuildingProductionModifier(x, b) / 100) * x.getBuildingEfficiency(x.getCurrentBuildingInUpgradeChain(b)) / 100; else if (q < 0) minus -= k * q }
    const c = { gen, g: gain, l, plus, minus }; months.set(r, c); return c
  }
  /* hours until so much more of it is there. plus, minus: what another building would bring (at a factor of 1) and use up, edu: points of education more */
  function hours(r, q, plus = 0, minus = 0, edu = 0) {
    if (!(q > 0)) return 0; const c = course(r), rate = (f) => (c.plus + plus) * Math.max(0, f + edu / 100) - c.minus - minus; let h = 0
    for (let i = 0; i < c.l.length + 40; i++) { const [n, f] = c.l[i < c.l.length ? i : c.l.length - 4 + (i - c.l.length) % 4] || c.l[0], v = rate(f); if (v > 0 && v * n >= q) return h + q / v; q -= v * n; h += n } return Infinity
  }

  /* ---- what to build next: the building whose use for population and scarce resources is highest for its price. A better one that lacks something keeps part of the resources for itself */
  const first = (m) => (trades() ? null : m.l.filter((e) => e.b.id === POST && e.lv <= m.level + 5).sort((a, b) => a.c.gp - b.c.gp || a.c.m.size - b.c.m.size)[0])
  function choose(m, all) {
    /* the first trading post comes before everything else: with it the town can pay for itself */
    const post = first(m), whole = Math.max(all, own().gift || 0), some = post ? Math.max(0, Math.min(all, whole - post.c.gp)) : 0; let gp = Math.max(0, all - reserve())      // whole: with the part of the gift that has to come back first. some: what it may spend on the way to the post: what is left beyond its price
    if (post && post.c.gp > all && m.level >= 25) gp = 0      // it saves for that
    if (post && post.c.gp <= all) {
      if (ready(m, post) && [...post.c.m].every(([r, q]) => q <= r.amount)) return { e: post, n: 1, first: post, poor: false }; gp = Math.max(0, gp - post.c.gp)
    }
    /* what it is made of has to come soon: built is what shortens the time until all of it is there the most. What a building costs of the same material counts against it, and so does what it uses up every hour. Where the best one lacks something itself, that is kept for it, and what brings it is built first */
    const wish = new Map(), soon = (h) => h / (1 + h / 200)      // 200: whether it takes weeks or for ever makes little difference
    if (post) {
      const can = (e) => e.c.gp <= some && ready(m, e), pays = (e) => [...e.c.m].every(([x, k]) => k <= x.amount), makes = (e, r) => { const q = (e.makes.find((z) => z[0] === r) || [0, 0])[1]; return q > 0 ? [q / m.gain.get(r), 0] : [0, -q] }
      const eta = (want, e) => { let most = 0, sum = 0; for (const [r, q] of want) { const h = soon(Math.min(1e5, hours(r, q + (e && e.c.m.get(r) || 0) - r.amount, ...(e ? makes(e, r) : [0, 0]), e ? e.p.education : 0))); most = Math.max(most, h); sum += h } return most + sum }
      const pick = (want, ok) => { const t0 = eta(want, null); let best = null, top = 0.1; if (t0 > 2) for (const e of m.l) if ((e.p.education > 0 || e.makes.some((z) => z[1] > 0 && want.has(z[0]))) && can(e) && ok(e)) { const d = t0 - eta(want, e); if (d > top) { top = d; best = e } } return best }
      let best = pick(post.c.m, () => true); if (best && !pays(best)) { for (const [r, q] of best.c.m) wish.set(r, q); const lacks = (e) => [...e.c.m].some(([r, k]) => wish.has(r) && r.amount - k < wish.get(r)); best = pick(best.c.m, (e) => pays(e)) || pick(post.c.m, (e) => pays(e) && !lacks(e)) }
      if (best) return { e: best, n: 1, first: post, poor: false }
    }
    if (post && m.level >= 25) gp = Math.max(gp, Math.min(some, whole - 1.1 * post.c.gp - upkeep() * 24 * DAYS) * FEW)      // what is cheap does not stand still meanwhile, as long as enough is left for the repairs until then
    const d = new Map(m.res.map((r) => [r, 0])), pr = new Map(), stock = (r) => Math.max(0, r.amount - m.keep.get(r)); let top = 0, unit = 0
    for (const e of m.l) if (e.grows && e.n < e.max && e.lv <= m.level + W.look) { const w = e.p.population || e.p.happiness ? 1 : e.p.education ? 0.6 : e.p.storage ? 0.02 : 0.3; for (const [r, q] of e.c.m) d.set(r, d.get(r) + (e.max - e.n) * w * q) }
    for (const r of m.res) { const x = Math.max(0, d.get(r) - stock(r)) / (Math.max(0, r.generation) + 3); pr.set(r, x); top = Math.max(top, x) }
    for (const r of m.res) { pr.set(r, 0.02 + Math.pow(pr.get(r) / (top || 1), W.k)); unit += Math.max(0, r.generation) / m.gain.get(r) * pr.get(r) / 100 }
    const val = (e) => e.makes.reduce((v, [r, q]) => v + q * pr.get(r) * W.H, 0) + (e.p.population * m.happy + e.p.happiness / 100 * m.pop / m.happy) * W.V * W.H / 50 + e.p.education * unit * W.H * W.edu, cost = (e) => { let v = e.c.gp * W.G; for (const [r, q] of e.c.m) v += q * pr.get(r); return Math.max(v, 1e-9) }
    const l = [], held = new Map(m.res.map((r) => [r, (post && post.c.gp <= whole ? post.c.m.get(r) || 0 : 0) + (wish.get(r) || 0)])); let best = post || null, poor = false      // the post is what it waits for, whatever else would be useful
    for (const e of m.l) if (e.grows && ready(m, e)) {
      let v = val(e), c = cost(e); if (e.to && e.to.lv <= m.level + 3) { const v2 = v * e.max + val(e.to) * e.to.max, c2 = c * e.max + cost(e.to) * e.to.max; if (v2 / c2 > v / c) { v = v2; c = c2 } }
      if (e.p.storage && m.room < 1e11 && m.used > 0.6 * m.room) v += e.p.storage * W.H / 2000; if (v > 0) l.push([v / c, e])
    }
    l.sort((a, b) => b[0] - a[0]); const cap = m.room < 1e11 ? m.room : Infinity
    for (const [s, e] of l) {
      if (s < l[0][0] * W.cut) break; if ([...e.c.m.values()].some((q) => q > cap)) continue
      const fits = (n) => e.c.gp * n <= gp && [...e.c.m].every(([r, q]) => q * n <= stock(r) - held.get(r)); if (fits(1)) { let n = 1; while (n < Math.min(5, e.max - e.n) && fits(n + 1)) n++; return { e, n, first: best || e, poor } }
      if (e.c.gp > gp && [...e.c.m].every(([r, q]) => q <= stock(r) - held.get(r))) poor = true; best ||= e; for (const [r, q] of e.c.m) held.set(r, held.get(r) + q * W.res)
    }
    /* what only brings GP waits until the growth does not need its resources any more */
    const need = demand(m, m.level + W.look, (e) => e.grows), more = m.l.filter((e) => !e.grows && !(e.n && idle(e.b)) && ready(m, e) && !(e.p.worship > 0 && !m.t.townData.worship.checkpoints.some((c) => Object.keys(c).length))).map((e) => [RANK(e.b, e.p), e]).sort((a, b) => a[0] - b[0] || a[1].c.gp - b[1].c.gp)
    for (const [, e] of more) {
      const fits = (n) => e.c.gp * n <= gp && [...e.c.m].every(([r, q]) => q * n <= stock(r) - need.get(r)); if (fits(1)) { let n = 1; while (n < Math.min(10, e.max - e.n) && fits(n + 1)) n++; return { e, n, first: best || e, poor } }
      if ([...e.c.m].every(([r, q]) => q <= stock(r) - need.get(r))) { poor = true; best ||= e; break }      // only GP are missing: nothing further down the list may take them away
      best ||= e
    }
    return { e: null, n: 0, first: best, poor }
  }

  /* what it did last, newest first, for the screen: {at, h: hour of the town, k: kind, a: what, x: where, n: how many, gp}. The same thing within an hour of the town is one line, so is everything that is sold in it (a: all of it, with commas), and so are repairs and healing (also by someone else) as long as nothing else happens in between, otherwise they would push out what is built */
  const LOG = 24, note = (k, a, x, n, gp) => { const o = own(), l = o.log ||= [], h = T().totalTicks, calm = (e) => ['repair', 'heal', 'other'].includes(e.k), busy = l.findIndex((e) => !calm(e)), z = l.find((e, i) => e.k === k && (k === 'sell' ? e.h === h : e.a === a && e.x === x && (e.h === h || calm(e) && (busy < 0 || i < busy)))); if (z) { if (k === 'sell' && !z.a.split(',').includes(a)) z.a += `,${a}`; z.n += n; z.gp += gp; z.at = Date.now(); if (l[0] !== z) { l.splice(l.indexOf(z), 1); l.unshift(z) } } else { l.unshift({ at: Date.now(), h, k, a, x, n, gp }); if (l.length > LOG) l.length = LOG } }
  /* ---- doing it, with the methods of the game. The biome and the quantity that the player has chosen stay */
  const nets = (t, f) => { const x = t.currentTownBiome, q = t.upgradeQty; try { return f() } finally { t.currentTownBiome = x; t.upgradeQty = q; if (x) t.setTownBiome(x, false) } }
  const build = (e, n) => nets(T(), () => { const t = T(), a = e.x.getBuildingCount(e.b); t.currentTownBiome = e.x; t.upgradeQty = n; const g = game.gp.amount; book(() => t.buildBuilding(e.b)); const d = e.x.getBuildingCount(e.b) - a; if (d > 0) note('build', e.b.id, e.x.id, d, g - game.gp.amount); return d })
  function heal() { const t = T(), miss = t.maxHealth - t.townData.health; if (!(miss > 0)) return; const r = ['melvorF:Herbs', 'melvorF:Potions'].map((i) => t.resources.getObjectByID(i)).filter((r) => r && r.amount >= t.getIncreaseHealthCost(r)).sort((a, b) => b.amount / t.getIncreaseHealthCost(b) - a.amount / t.getIncreaseHealthCost(a))[0]; if (r) { const a = t.townData.health; t.increaseHealth(r, miss); const d = t.townData.health - a; if (d > 0) note('heal', r.id, null, d, 0) } }
  /* taxes that a point of efficiency of the halls brings until the season ends, against what the repair costs less in the next one: in winter they are left as they are */
  function later(b, x, gp) {
    if (idle(b)) return true; if (b.id !== HALL) return false; const t = T(), s = t.townData.season, of = (z) => (z && z.stats && z.stats.modifiers || []).reduce((n, m) => n + (m.modifier && /:townshipRepairCost$/.test(m.modifier.id) ? m.value : 0), 0), next = t.seasons.find((z) => z.order === ((s ? s.order : 0) + 1) % 4), d = of(s) - of(next); if (!(d > 0)) return false
    const f = 1 - x.getBuildingEfficiency(b) / 100, now_ = Math.max(1, 100 + game.modifiers.townshipRepairCost); return gp * Math.min(1, d / now_) > t.currentPopulation * t.GP_PER_CITIZEN * 0.1 * x.getBuildingCount(b) * f * Math.max(0, 1 + game.modifiers.townshipGPProduction / 100) * t.townData.seasonTicksRemaining
  }
  const broken = () => { const t = T(), l = []; for (const x of t.biomes.allObjects) for (const b of x.buildingsBuilt.keys()) { const c = t.getRepairCostInBiomeForBuilding(x, b, new Map()); if (!c.size) continue; let gp = 0, ok = true; for (const [r, q] of c) if (r.id === GP) gp += q; else if (r.type === CASH || r.amount < q) ok = false; if (ok && !later(b, x, gp)) l.push([b, x, gp]) } return l.sort((a, b) => a[2] - b[2]) }
  /* a few at a time: the game counts the whole town anew after each */
  let mend = 0      // GP for repairs in this hour that the goals give in any case: a thousandth of what there is, so that a small town never falls apart
  let wants = 0      // the price of the first trading post while it waits for material: once the town has that, repairs leave it alone and only take what the goals give for them
  function repair(n) { const o = own(), safe = wants && Math.max(o.pot, o.gift || 0) >= wants ? wants : 0, l = broken(), gp = Math.max(purse().all - safe, Math.min(mend, game.gp.amount)); if (!l.length || l[0][2] > gp) return false; let left = gp; nets(T(), () => { for (const [b, x, q] of l.slice(0, n)) { if (q > left) break; left -= q; mend = Math.max(0, mend - q); T().currentTownBiome = x; const g = game.gp.amount; book(() => T().repairBuilding(b, false), safe); note('repair', null, null, 1, g - game.gp.amount) } T().computeTownStats(); T().onBuildingChange() }); return l.length > n && l[n][2] <= left }

  /* ---- the trader: resources that nothing will need any more become items, and those are sold at once. What was in the bank before is not touched */
  const trades = () => { const t = T(), p = t.buildings.getObjectByID(POST); return !!p && t.countNumberOfBuildings(p) > 0 }
  /* boxes hold things that sell for more than the box: they are opened when all kinds in it find a place in the bank. Seeds and locked items count nothing, they stay */
  const inside = (i) => (i.dropTable && i.dropTable.sortedDropsArray && !i.keyItem ? i.dropTable.sortedDropsArray : []), fair = (i) => i.sellsFor && i.sellsFor.currency === game.gp && i.sellsFor.quantity > 0 && !G.seed(i.id) && !game.bank.lockedItems.has(i)
  function worth(i) { const l = inside(i), b = game.bank, v = i.sellsFor.quantity; if (!l.length) return v; if (want(l[0].item.id) === Infinity) return v; const w = l.reduce((s, d) => s + d.weight, 0), x = l.reduce((s, d) => s + (fair(d.item) ? d.weight * d.item.sellsFor.quantity * (d.minQuantity + d.maxQuantity) / 2 : 0), 0) / w; return x > v && b.maximumSlots - b.occupiedSlots > new Set(l.map((d) => d.item).filter((o) => !b.getQty(o))).size ? x : v }
  /* n boxes that have just come in: what is in them is sold, except for what the plan and the goals still lack. Boxes that were there before stay closed */
  function unpack(i, n) { const b = game.bank, l = [...new Set(inside(i).map((d) => d.item))], was = l.map((o) => b.getQty(o)); b.processItemOpen(i, n); l.forEach((o, k) => { const q = b.getQty(o) - was[k] - Math.max(0, Math.min(b.getQty(o) - was[k], Math.ceil(want(o.id) - was[k]))); if (q > 0 && fair(o)) b.processItemSale(o, q) }) }
  const offer = (r) => { const t = T(), b = game.bank; return t.getResourceItemConversionsFromTownship(r).filter((c) => game.checkRequirements(c.unlockRequirements, false) && c.item.sellsFor && c.item.sellsFor.currency === game.gp && c.item.sellsFor.quantity > 0 && !G.seed(c.item.id) && !b.lockedItems.has(c.item) && (b.getQty(c.item) > 0 || b.occupiedSlots < b.maximumSlots)).map((c) => [c, t.getBaseConvertFromTownshipRatio(c)]).map(([c, k]) => ({ c, k, v: worth(c.item) / k })).sort((a, b) => b.v - a.v)[0] }
  const spare = (m, poor) => {
    /* GP are what is missing: as much is sold as leaves GP and resources for the same part f of all that can be built at this level */
    if (poor) {
      const d = demand(m, m.level, (e) => e.grows), cash = m.l.reduce((s, e) => s + (e.grows && e.n < e.max && e.lv <= m.level ? (e.max - e.n) * e.c.gp : 0), 0), have = Math.max(0, purse().all - reserve()), v = new Map(m.res.map((r) => { const o = offer(r); return [r, o ? o.v : 0] })), over = (r, f) => Math.max(0, r.amount - m.keep.get(r) - f * d.get(r))
      if (cash > 0) { let a = 0, b = 1; for (let i = 0; i < 20; i++) { const f = (a + b) / 2; if (have + m.res.reduce((s, r) => s + over(r, f) * v.get(r), 0) > f * cash) a = f; else b = f } let need = a * cash - have; const l = []; for (const r of [...m.res].sort((x, y) => over(y, a) - over(x, a))) { if (need <= 0) break; if (!(v.get(r) > 0)) continue; const q = Math.floor(Math.min(over(r, a), need / v.get(r) + 1)); if (q > 0) { l.push([r, q]); need -= q * v.get(r) } } return l }
    }
    const d = demand(m, poor ? m.level : m.level + W.look, (e) => e.grows || !poor)
    return m.res.map((r) => [r, Math.floor(r.amount - d.get(r) - m.keep.get(r))]).filter((z) => z[1] > 0)
  }
  /* a full store takes in nothing any more, not even what the repairs need: above four fifths it is cleared to three fifths, so that of everything the same part f of what is still to be built stays. What the trader does not take yet is thrown away */
  function clear(m, swap) {
    const t = T(), post = first(m); if (t.getUsedStorage() < 0.8 * m.room) return; const near = demand(m, m.level + W.look, (e) => e.grows), far = demand(m, 999, () => true), stay = (r, f, k = 1) => Math.min(r.amount, k * m.keep.get(r) + (post ? post.c.m.get(r) || 0 : 0) + f * (near.get(r) + 0.02 * far.get(r) + 1)); let a = 0, b = 1e6
    for (let i = 0; i < 60; i++) { const f = (a + b) / 2; if (m.res.reduce((s, r) => s + stay(r, f), 0) > 0.6 * m.room) b = f; else a = f }
    /* a badly worn town wants more for its repairs than the store holds: then that is cut, or the store would stay full and nothing would come in for the trading post */
    let k = 1; if (m.res.reduce((s, r) => s + stay(r, a), 0) > 0.65 * m.room) { let lo = 0, hi = 1; for (let i = 0; i < 20; i++) { const x = (lo + hi) / 2; if (m.res.reduce((s, r) => s + stay(r, 0, x), 0) > 0.6 * m.room) hi = x; else lo = x } k = lo; a = 0 }
    for (const r of m.res) { const q = Math.floor(r.amount - stay(r, a, k)); if (q > 0) { const n = r.amount; swap(r, q); if (n - r.amount < q - 1000) { const k = r.amount; t.processYeet(r, q - (n - r.amount)); if (r.amount < k) note('drop', r.id, null, k - r.amount, 0) } } }
  }
  let made = 0
  function trade(m, poor) {
    const t = T(), b = game.bank, keeps = t.convertQty, l = spare(m, poor); let lack = Math.min(Math.max(0, reserve() - purse().all), upkeep() * 4)
    const swap = (r, q) => { const o = trades() && offer(r), n = o ? Math.floor(Math.min(q, r.amount) / o.k) : 0; if (n < 1) return; const i = o.c.item, a = b.getQty(i); t.convertQty = n; const had = r.amount; t.processConversionFromTownship(o.c, r); const got = b.getQty(i) - a; if (got > 0) { const g = game.gp.amount, used = had - r.amount; book(() => { if (worth(i) > i.sellsFor.quantity) unpack(i, got); const left = b.getQty(i) - a; if (left > 0) b.processItemSale(i, left) }); note('sell', r.id, null, used, game.gp.amount - g); made += game.gp.amount - g; lack -= game.gp.amount - g } }
    try {
      for (const [r, q] of l) swap(r, q)
      /* the repairs have to be paid: then something goes that the growth would have used, first what there is most of */
      if (lack > 0) for (const r of [...m.res].sort((a, b) => b.amount - a.amount)) { const o = lack > 0 && offer(r); if (o) swap(r, Math.min(r.amount * 0.3, lack / o.v + o.k)) }
      clear(m, swap)
    } finally { t.convertQty = keeps }
  }

  /* ---- once per hour of the town, and every ten minutes for GP that came in meanwhile: one piece of work per call, so that the game never stands still */
  const EVERY = 600000; let at = -1, since = 0, stage = 0, next = null, rate = 0, had = 0
  /* the taxes since the last look, also those of the hours while the game was closed */
  function taxes() { const t = T(), o = own(), n = o.at === null ? 0 : t.totalTicks - o.at; if (n) { const g = Math.max(0, n) * t.getGPGainRate(); o.pot += g; o.earned += g; seen = seen === null ? null : seen + g } o.at = t.totalTicks; tithe() }
  const pays = (f) => { if (!on() || !there()) return f(); taxes(); const g = game.gp.amount, r = book(f); if (game.gp.amount < g) note('other', null, null, 1, g - game.gp.amount); return r }      // someone else pays for the town
  function tick() {
    if (!on() || !there()) return; const t = T(), o = own(); taxes()
    if (at !== t.totalTicks) { if (at >= 0 && t.totalTicks > at) o.sold = (o.sold || 0) * 0.95 + made * 0.05; made = 0; mend = Math.max(1000, game.gp.amount / 1000) }
    if (at !== t.totalTicks || now() - since > EVERY) { at = t.totalTicks; since = now(); stage = 1; heal(); const z = start(); if (z && z.ok) { give(GIFT, true); at = t.totalTicks; o.took = Date.now() } } else if (!stage && next && next.poor && purse().all > 1.05 * had) stage = 2; if (!stage) return
    if (stage === 1) { if (!repair(3)) stage = 2; return } const g0 = game.gp.amount; if (book(chores)) { note('task', null, null, 1, game.gp.amount - g0); return }     // casual tasks that are met: what they bring belongs to the town
    const m = read(), c = choose(m, purse().all); next = c; mile = goal(m); const p = first(m); wants = p ? p.c.gp : 0; if (c.e && build(c.e, c.n) > 0) return
    had = purse().all; trade(m, c.poor); stage = 0; rate = income(); const z = t.townData.season; if (z && z.order < 4) (o.year ||= {})[z.id] = Math.round(rate); changed()
  }
  /* the money to start with, once for each town and only as long as it has no trading post: taken without being asked as soon as the goals take at most SLOW longer for it (kko 31.12.), and only from what the next steps do not pay. Not where the player gave it by hand (`given`; before 0.5.40 seen from what the town spent beyond its own) */
  const asks = () => on() && !trades() && Math.max(purse().all, own().gift || 0) < GIFT * 0.7, had_ = (o) => !!(o.given || o.pot + o.spent - o.earned > GIFT / 2)
  function start() {
    const o = own(); if (!asks() || had_(o)) return null; const b = budget(), s = b ? strain(GIFT) : null, idle = !S.goals.some((g) => !g.done), short = b ? Math.max(0, GIFT + keep() + (b.need || 0) - game.gp.amount) : null
    return { slow: s, idle, short, ok: s !== null && s <= (idle ? WEALTH : SLOW) && short === 0 }
  }
  const give = (n = GIFT, self = false) => { const o = own(); note(self ? 'took' : 'gift', null, null, 1, n); o.pot = Math.max(0, o.pot) + n; o.gift = (o.gift || 0) + n; o.given = true; at = -1; changed() }
  /* for the planner: [[second from now, GP per hour], ..], taxes less repairs as the mean of the four seasons. Empty as long as the town builds with what it earns or will do so at a later level, and when it is switched off: nobody knows then what the player spends on it. What the trader brings is left out, rather too little than too much */
  function flow() {
    if (!there() || !on() || !next || next.first || !mile || mile.lv) return []; const t = T(), of = (z) => (z && z.stats && z.stats.modifiers || []).reduce((n, m) => n + (m.modifier && /:townshipGPProduction$/.test(m.modifier.id) ? m.value : 0), 0), tax = t.getGPGainRate(), m = 100 + game.modifiers.townshipGPProduction, l = t.seasons.filter((z) => z.order < 4), y = own().year || {}
    if (l.length && l.every((z) => z.id in y)) { const g = Math.round(l.reduce((n, z) => n + y[z.id], 0) / l.length); return g > 0 ? [[0, g]] : [] }      // the population changes with the season too: once all four were seen, what they brought
    const mean = m > 0 && l.length ? tax * (m - of(t.townData.season) + l.reduce((n, z) => n + of(z), 0) / l.length) / m : tax, g = Math.round(mean - (tax - income())); return g > 0 ? [[0, g]] : []
  }
  /* the next level that allows new buildings, and how long the town needs to it at its present size; without one how much is built of what there is */
  let mile = null
  function goal(m) {
    const l = m.l.filter((e) => e.lv > m.level && e.n < e.max), lv = l.length ? Math.min(...l.map((e) => e.lv)) : 0; if (lv) return { lv, n: new Set(l.filter((e) => e.lv === lv).map((e) => e.b.id)).size }
    return { lv: 0, done: m.l.reduce((s, e) => s + Math.min(e.n, e.max), 0), all: m.l.reduce((s, e) => s + e.max, 0) }
  }
  const until = (lv) => { const t = T(), x = typeof exp === 'undefined' ? 0 : exp.levelToXP(lv) - t.xp; return x > 0 && t.baseXPRate > 0 ? Math.ceil(x / t.baseXPRate) * 3600 : null }
  /* what a building is for, the most telling thing first */
  const aim = (e) => (e.b.id === POST ? ['post'] : !e.grows ? [e.b.id === 'melvorF:Farmers_Market' ? 'repair' : e.p.worship > 0 ? 'worship' : 'tax'] : e.p.population > 0 ? ['pop'] : e.p.happiness > 0 ? ['happy'] : e.p.education > 0 ? ['edu'] : e.makes.some((z) => z[1] > 0) ? ['res', e.makes.filter((z) => z[1] > 0).map((z) => z[0].name).join(', ')] : ['store'])
  /* for the screen. wait: what the next building lacks, [resource, how much, seconds] */
  function look() {
    if (!there()) return null; const t = T(), o = own(), e = next && next.first && next.first.n < next.first.max ? next.first : null, wait = []; let gp = 0, safe = 0
    if (e) { for (const [r, q] of e.c.m) if (r.amount < q) wait.push([r, q - r.amount, hours(r, q - r.amount) * 3600]); safe = e.b.id === POST && !trades() ? 0 : reserve(); gp = Math.max(0, e.c.gp + safe - purse().all) }
    return { on: on(), level: t.level, pop: t.currentPopulation, health: t.townData.health, tax: t.getGPGainRate(), net: (on() ? rate : income()) + (on() ? o.sold || 0 : 0), spent: o.spent, earned: o.earned, pot: Math.max(0, Math.min(o.pot, game.gp.amount)), ask: asks(), start: start(), took: o.took || null, due: on() ? Math.max(0, Math.round((o.gift || 0) - game.gp.amount)) : 0, next: e, aim: e ? aim(e) : null, sold: on() ? Math.round(o.sold || 0) : 0, keep: Math.round(upkeep()), log: o.log || [], mile: on() && mile ? { ...mile, s: mile.lv ? until(mile.lv) : null } : null, wait, gp, safe: Math.round(safe), busy: stage > 0 }
  }
  return { GIFT, SLOW, WEALTH, give, there, on, tick, look, income, flow, pays, set(v) { const o = own(); o.on = v; o.at = v ? T().totalTicks : null; at = -1; stage = 0; next = null; mile = null; seen = null; changed() } }
}
