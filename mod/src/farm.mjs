/* Works together with the mod SEMI Auto Farming, which harvests and plants on its own: seeds that a goal or a step needs stay in the bank, and the herb plots get the herbs that the plan needs first.
   Only what it plants is chosen here. Without that mod nothing of this happens, and what the player plants by hand is never touched */
const HERB = 'melvorD:Herb', COMPOST = 'melvorD:Compost', EMPTY = 1, GROWING = 2, GROWN = 3
export function createFarm({ S, G, ctx, steers, gpOf }) {
  const f = () => game.farming, bank = () => game.bank, tag = (c) => `auto-farm-${c.replace(/[:_]/g, '-').toLowerCase()}`, el = (id) => document.getElementById(id)
  /* SEMI Auto Farming has no interface for other mods: whether it is there and what is switched on shows its form on the Farming page */
  const there = () => !!el('auto-farm'), enabled = (c = HERB) => { const e = el(`${tag(c)}-enabled`); return !!e && e.checked }, fixed = (c) => { const e = el(`${tag(c)}-prioritytype-replant`); return !!e && e.checked }
  const plots = (c = HERB) => f().plots.allObjects.filter((p) => p.category.id === c), recipes = (c = HERB) => f().actions.allObjects.filter((a) => a.category.id === c)
  /* what one harvest brings on average, without the extra gear that SEMI Auto Farming puts on for it */
  function harvest(a) {
    const k = f(), q = k.getActionModifierQuery(a), n = Math.floor((a.baseQuantity + k.getFlatBasePrimaryProductQuantityModifier(a.product, q)) * (1 + k.getBasePrimaryProductQuantityModifier(a.product, q) / 100)), m = game.modifiers
    return Math.max(1, n * (1 + Math.min(100, k.getDoublingChance(a)) / 100) * a.category.harvestMultiplier * 2 ** (m.getValue('melvorD:doubleItemsSkill', q) + m.getValue('melvorD:bypassDoubleItemsSkill', q)) + k.getFlatAdditionalPrimaryProductQuantity(a.product, q))
  }
  const growing = (c = HERB) => plots(c).filter((p) => (p.state === GROWING || p.state === GROWN) && p.plantedRecipe).map((p) => [p.plantedRecipe.product.id, p.state === GROWN ? 0 : f().getPlotGrowthTime(p) / 1000, harvest(p.plantedRecipe)])

  /* seeds that must not be planted: a goal asks for them, or a step uses them up (a task that is handed in, an obstacle). `spare` of the plan: seeds of goals that it brings in plenty later on, they may be planted now */
  function kept() {
    const m = new Map(), add = (i, q) => G.seed(i) && q > 0 && m.set(i, (m.get(i) || 0) + q), p = S.plan
    for (const g of S.goals) if (g.t === 'item' && !(p && p.spare || []).includes(g.item)) add(g.item, g.qty)
    if (p) for (const b of p.blocks.slice(p.ptr)) for (const [i, q] of (b.needs || []).concat(b.cost || [])) add(i, q)
    return m
  }
  /* herbs that the steps from here on use, in the order of the steps: [herb, all of it, how much is still missing with what is in the bank and on the plots] */
  const sown = new WeakMap(), list = () => (S.plan && S.plan.farm) || null      // the list of the planner and what was planted of it since it is there
  const rest = () => { const l = list(), m = new Map(sown.get(l) || []); return l.map(([i, q, k]) => { const d = Math.min(k, m.get(i) || 0); if (d) m.set(i, m.get(i) - d); return [i, q, k - d] }) }
  function wants() {
    if (list()) return rest().map(([i, q, k]) => [i, q, k])
    const p = S.plan, have = new Map(), l = new Map(), left = (i) => { if (!have.has(i)) have.set(i, bank().getQty(G.item(i)) + growing().reduce((n, z) => n + (z[0] === i ? z[2] : 0), 0)); return have.get(i) }
    const need = (i, q) => { if (!G.item(i) || !(q > 0)) return; const o = left(i), e = l.get(i) || [i, 0, 0]; e[1] += q; e[2] += Math.max(0, q - o); have.set(i, Math.max(0, o - q)); l.set(i, e) }
    if (p) p.blocks.slice(p.ptr).forEach((b, n) => { const part = n || !p.base ? 0 : G.progress(b, p.base).part || 0; for (const [i, q] of G.herbs(b).concat(b.herbs || [])) need(i, q * (1 - part)) })
    for (const g of S.goals) if (g.t === 'item' && /_Herb$/.test(g.item)) need(g.item, g.qty)
    return [...l.values()]
  }
  /* the seed for a plot instead of the one that SEMI Auto Farming has picked; null: leave it empty for now */
  function choose(a, plot) {
    const c = plot.category.id, k = f(), keep = kept(), ok = (r) => k.level >= r.level && k.abyssalLevel >= r.abyssalLevel && r.realm.isUnlocked && bank().getQty(r.seedCost.item) - (keep.get(r.seedCost.item.id) || 0) >= k.getRecipeSeedCost(r)
    if (c === HERB && steers() && !fixed(c)) for (const [i, , miss] of wants()) if (miss > 0) { const r = recipes(c).find((x) => x.product.id === i); if (r && ok(r)) return r }
    if (ok(a)) return a; return fixed(c) ? null : recipes(c).filter(ok).sort((x, y) => y.level - x.level)[0] || null
  }
  /* it has put compost on the plot for the seed it had picked: another one can need it more */
  function compost(r, plot) {
    const k = f(), i = game.items.getObjectByID(COMPOST), s = game.shop.purchases.getObjectByID(COMPOST); if (!i || plot.compostLevel >= 100 || k.getMasteryLevel(r) >= 50 || game.modifiers.getValue('melvorD:farmingCropsCannotDie', k.getActionModifierQuery(r)) > 0) return
    const n = 5 - bank().getQty(i), o = game.shop.buyQuantity; if (s && n > 0 && (n < 5 || bank().occupiedSlots < bank().maximumSlots) && game.shop.getPurchaseCosts(s, 50 * n).checkIfOwned()) { game.shop.buyQuantity = n; try { game.shop.buyItemOnClick(s, true) } finally { game.shop.buyQuantity = o } } if (bank().getQty(i) > 0) k.compostPlot(plot, i, 5)
  }
  let last = null
  function put(plant, r, plot) { const i = r.seedCost.item, n = bank().getQty(i), x = plant(r, plot); G.sow(i.id, Math.max(0, n - bank().getQty(i))); return x }
  ctx.patch(Farming, 'plantRecipe').replace(function (plant, a, plot) {
    const e = window.event; if (e && /click|key|pointer|touch/.test(e.type) || !S.goals.length || !S.meta) return put(plant, a, plot)      // the player plants it
    let r = a; try { r = choose(a, plot); if (r && r !== a) compost(r, plot); last = { from: a.id, to: r && r.id }; const l = list(); if (l && r && plot.category.id === HERB) { const m = sown.get(l) || new Map(); m.set(r.product.id, (m.get(r.product.id) || 0) + 1); sown.set(l, m) } } catch (x) { console.warn('[Goal Planner] farming', x); r = a } if (r) return put(plant, r, plot)
  })

  const price = (p) => p.currencyCosts.reduce((n, c) => n + (c.currency === game.gp ? c.quantity : Infinity), 0) + (p.itemCosts.length ? Infinity : 0)
  /* plots that the level allows, the cheapest first: SEMI Auto Farming does not buy them */
  const locked = () => plots().filter((p) => !p.state && !(p.abyssalLevel > f().abyssalLevel) && p.level <= f().level && price(p) < Infinity).sort((a, b) => price(a) - price(b))
  /* those that are paid with GP that the plan does not need otherwise. gp: what is left of them */
  const payable = (gp) => locked().filter((p) => { if (price(p) > gp) return false; gp -= price(p); return true })
  /* buys the plots as long as the plan still waits for herbs */
  function expand(gp) { if (!there() || !enabled() || !steers() || fixed(HERB) || !list() || !rest().some((z) => z[2] > 0)) return 0; const l = payable(gp); for (const p of l) f().unlockPlotOnClick(p); return l.length }
  /* experience per second of what grows besides the herbs */
  const pace = () => f().plots.allObjects.filter((p) => p.category.id !== HERB && p.state === GROWING && p.plantedRecipe && p.growthTime > 0 && enabled(p.category.id)).reduce((n, p) => n + p.plantedRecipe.baseExperience * (p.plantedRecipe.category.scaleXPWithQuantity ? harvest(p.plantedRecipe) : 1) / p.growthTime, 0)

  /* for the planner: what the plots can bring. null: nothing plants on its own, or not what the plan asks for */
  function state() {
    if (!there() || !enabled() || !steers() || fixed(HERB)) return null; const k = f(), l = plots(), open = l.filter((p) => p.state > 0), soon = S.auto ? payable(gpOf()) : [], realm = (x) => x.realm.isUnlocked; if (!open.length && !soon.length) return null
    /* free: seconds until each plot can be planted. yield: of one harvest now; it grows with the mastery (mxp). back: seeds that come back */
    const back = (a) => { const n = game.modifiers.getValue('melvorD:farmingSeedReturn', k.getActionModifierQuery(a)); return a.category.returnSeeds && n > 1 ? n / 2 : 0 }
    return { on: true, level: k.level, xp: k.xp, rate: pace(), free: open.concat(soon).map((p) => (p.state === GROWING ? f().getPlotGrowthTime(p) / 1000 : 0)).sort((a, b) => a - b), more: l.filter((p) => !p.state && !p.abyssalLevel && !soon.includes(p)).map((p) => [p.level, price(p)]).sort((a, b) => a[0] - b[0]), grow: recipes().filter(realm).map((a) => ({ item: a.product.id, seed: a.seedCost.item.id, per: k.getRecipeSeedCost(a), yield: harvest(a), back: back(a), ms: k.getRecipeInterval(a), level: a.level, mxp: k.getMasteryXP(a) })), ready: growing() }
  }
  /* herbs of a step: what is there, what grows, and how long the plots need for the rest when they grow nothing else. null: the seeds for it are missing */
  function outlook(i, q) {
    const a = recipes().find((r) => r.product.id === i), n = plots().filter((p) => p.state > 0).length, g = growing().filter((z) => z[0] === i).reduce((s, z) => s + z[2], 0), have = bank().getQty(G.item(i)), miss = Math.max(0, q - have - g); if (!a) return { have, grows: g, miss }
    const per = f().getRecipeSeedCost(a), rounds = Math.ceil(miss / harvest(a)), seeds = bank().getQty(a.seedCost.item) - (kept().get(a.seedCost.item.id) || 0); return { have, grows: g, miss, seed: a.seedCost.item.id, more: Math.max(0, rounds * per - Math.max(0, seeds)), level: a.level > f().level ? a.level : 0, s: n ? Math.ceil(rounds / n) * f().getRecipeInterval(a) / 1000 : Infinity }
  }
  /* herbs that the plots bring for the whole plan */
  const share = (i) => (list() || []).reduce((n, z) => n + (z[0] === i ? z[1] : 0), 0)
  return { list, expand, share, there, enabled, kept, wants, choose, state, outlook, last: () => last }
}
