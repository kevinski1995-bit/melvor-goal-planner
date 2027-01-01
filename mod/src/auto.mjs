/* Works off the plan: starts what the current block asks for, buys, sells, changes equipment, and keeps the running activity supplied.
   Only functions that the buttons of the game use as well; nothing is created or shortened. Off by default, every step can be paused. */
const REALM = 'melvorD:Melvor'
export function createAuto({ S, G, ctx, recalc, changed, farm }) {
  const bank = () => game.bank, pl = () => game.combat.player, qty = (i) => (i ? bank().getQty(i) : 0), on = () => S.auto && !!S.plan
  /* a fight that the mod has started stays protected until it is over, also after a pause or when the plan is taken away in the middle of it */
  let ours = false, early = null; const safely = () => { if (on()) return true; if (ours && game.activeAction !== game.combat && game.activeAction !== game.thieving) ours = false; return ours }
  let key = '', refilled = null, fails = 0, ready = null, flee = false, fled = 0, mon = null, wait = 0, slow = 0, wentOut = 0, dry = 0, earn = 0, want = null, cause = null, cleared = -1, pile = 0, full = 0
  const purchase = (id) => game.shop.purchases.getObjectByID(id), realm = () => game.realms.getObjectByID(REALM)
  const pause = (why, x = {}) => { S.auto = false; S.why = { why, x }; settings(null); changed() }
  /* settings of the game that a block counts on: go on with a full bank (what the plan still needs has its slot, unless the plan was made as if there were enough), combination runes, perfect food, thieving that goes on after a stun. S.prefs keeps what the player had, for the end */
  function settings(b) {
    const g = game.settings, want = b ? { ...(S.plan && S.plan.roomy ? {} : { continueIfBankFull: true }), ...(b.k === 'do' && (b.kind === 'altmagic' || b.spell) ? { useCombinationRunes: !!b.combo } : {}), ...(b.kind === 'cooking' ? { enablePerfectCooking: !b.plain } : {}), ...(b.skill === 'melvorD:Thieving' ? { continueThievingOnStun: true } : {}) } : S.prefs || {}
    for (const k in want) if (typeof g[k] === 'boolean' && g[k] !== want[k]) { if (b && !(k in (S.prefs ||= {}))) S.prefs[k] = g[k]; g.toggleSetting(k) } if (!b) { S.prefs = null; collect() }
  }

  /* ---- money */
  const sellable = (i) => i && !G.seed(i.id) && !bank().lockedItems.has(i) && i.sellsFor && i.sellsFor.currency === game.gp && i.sellsFor.quantity > 0
  /* sells up to q pieces, but only what may be sold (game.mjs, free) */
  const sell = (i, q) => {
    q = Math.min(Math.floor(q), qty(i) - (G.keeps(i.id) && !worn(i) ? 1 : 0), Math.floor(G.free(i.id, G.stock().get(i.id) || 0) + 1e-6)); if (!(q > 0) || !sellable(i)) return 0
    bank().processItemSale(i, q); if (S.loot[i.id]) S.loot[i.id] = Math.max(0, S.loot[i.id] - q); if (S.mark && S.mark.st[i.id]) S.mark.st[i.id] -= q; return q
  }
  const worn = (i) => pl().equipmentSets.some((s) => s.equipment.checkForItem(i))
  /* what may be sold and is not needed by the rest of the plan */
  function spare() {
    if (S.plan && S.plan.part) return []; wanted(); const need = new Map(), add = (i, q) => need.set(i, (need.get(i) || 0) + q), st = G.stock()
    if (S.plan) for (const b of S.plan.blocks.slice(S.plan.ptr)) { for (const [i, q] of (b.needs || []).concat(b.cost || [], b.herbs || [])) add(i, q); if (b.cond && b.cond.t === 'item') need.set(b.cond.item, Math.max(need.get(b.cond.item) || 0, b.cond.qty)) }
    return [...bank().items.keys()].filter(sellable).map((i) => { const q = st.get(i.id) || 0; return [i, Math.floor(Math.min(G.free(i.id, q), q - (anew.has(i.id) ? 0 : need.get(i.id) || 0)) + 1e-6)] }).filter((z) => z[1] > 0).sort((a, b) => a[0].sellsFor.quantity - b[0].sellsFor.quantity)
  }
  /* brings the GP up to x with the sales of the block, then with other sales of the plan */
  function raise(x, b) {
    if (game.gp.amount >= x) return true
    for (const s of b.sells || []) { const i = G.item(s[0]); if (!i || !(s[1] > 0) || !sellable(i)) continue; s[1] -= sell(i, Math.min(s[1], qty(i))); if (game.gp.amount >= x) return true }
    for (const [i, q] of spare()) { sell(i, q); if (game.gp.amount >= x) return true }
    return false
  }
  /* a goal in GP counts what can be sold; at the end it is really sold */
  function cash(x) { for (const i of [...bank().items.keys()].filter(sellable).sort((a, b) => a.sellsFor.quantity - b.sellsFor.quantity)) { if (game.gp.amount >= x) return; sell(i, Math.ceil((x - game.gp.amount) / i.sellsFor.quantity)) } }

  /* ---- shop */
  function buy(p, n = 1) {
    const s = game.shop, old = s.buyQuantity, before = game.gp.amount, c0 = s.getPurchaseCount(p); let done = 0
    if (!s.getPurchaseCosts(p, 1).checkIfOwned() || !game.checkRequirements(p.purchaseRequirements)) return 0
    const goods = p.contains.items.map((z) => ({ item: z.item, quantity: z.quantity })), had = goods.map((z) => qty(z.item)); if (goods.length && !fit(goods)) { cause = { why: 'y_full' }; return 0 }
    if (p.allowQuantityPurchase) { let lo = 1, hi = Math.max(1, n); while (lo < hi) { const m = Math.ceil((lo + hi) / 2); if (s.getPurchaseCosts(p, m).checkIfOwned()) lo = m; else hi = m - 1 } s.buyQuantity = lo; try { s.buyItemOnClick(p, true) } finally { s.buyQuantity = old } done = lo } else for (; done < Math.min(n, 50) && s.getPurchaseCosts(p, 1).checkIfOwned() && !s.isPurchaseAtBuyLimit(p); done++) s.buyItemOnClick(p, true)
    return done && (game.gp.amount !== before || s.getPurchaseCount(p) !== c0 || goods.some((z, k) => qty(z.item) > had[k]) || !goods.length && p.contains.itemCharges) ? done : 0
  }
  const seller = (i) => game.shop.purchases.filter((p) => p.contains.items.length === 1 && p.contains.items[0].item === i && !p.contains.itemCharges && game.checkRequirements(p.purchaseRequirements))[0]
  const gpOf = (p, n) => { const c = game.shop.getPurchaseCosts(p, n); return c.getCurrencyQuantityArray().filter((z) => z.currency === game.gp).reduce((s, z) => s + z.quantity, 0) }
  /* a purchase together with the goods it costs that the shop sells as well (dragonhides cost leather): as many as the GP pay for with those goods, one at least. What lies in the bank of them goes first, the plan counts it like that */
  const whole = (p, n) => gpOf(p, n) + game.shop.getPurchaseCosts(p, n).getItemQuantityArray().reduce((s, z) => { const m = z.quantity - qty(z.item), q = m > 0 && seller(z.item); return s + (q ? gpOf(q, Math.ceil(m / q.contains.items[0].quantity)) : 0) }, 0)
  function order(p, n, b) {
    const l = (k) => game.shop.getPurchaseCosts(p, k).getItemQuantityArray(); if (!l(1).length) { raise(gpOf(p, n), b); return buy(p, n) }
    raise(whole(p, n), b); let lo = 1, hi = Math.max(1, n); while (lo < hi) { const m = Math.ceil((lo + hi) / 2); if (whole(p, m) <= game.gp.amount) lo = m; else hi = m - 1 }
    fetch(l(lo), b); raise(gpOf(p, lo), b); return buy(p, lo)
  }
  /* what a purchase costs in goods has to lie in the bank: food and ammunition that are carried are put down, and what the shop sells is bought (the planner counts it with its price) */
  function fetch(l, b) {
    for (const { item: i, quantity: q } of l) {
      if (qty(i) < q && game.activeAction !== game.combat) {
        const p = pl(), f = p.food, n = f.slots.findIndex((z) => z.item === i && z.quantity > 0), at = p.equipment.getSlotOfItem(i); if (n >= 0) { const o = f.selectedSlot; p.selectFood(n); p.unequipFood(); if (o !== n) p.selectFood(o) } if (at) p.unequipItem(p.selectedEquipmentSet, at)
      }
      const m = q - qty(i), p = m > 0 && seller(i); if (!p) continue; order(p, Math.ceil(m / p.contains.items[0].quantity), b)
    }
  }
  /* the planner counts on the piece of equipment that makes obstacles cheaper, so it is worn for the moment of building. Returns a function that puts back what was worn */
  function thrifty() {
    const p = pl(), off = (i) => (i.modifiers || []).reduce((t, m) => t + (m.modifier && m.modifier.id === 'melvorD:agilityObstacleCost' ? m.value : 0), 0), nothing = () => {}; if (game.activeAction === game.combat || fixed()) return nothing
    let best = null, x = Math.min(0, ...p.equipment.equippedArray.filter((e) => e.quantity > 0).map((e) => off(e.item))); for (const i of bank().items.keys()) if (i instanceof EquipmentItem && i.validSlots && i.validSlots.length && off(i) < x && game.checkRequirements(i.equipRequirements || [])) { best = i; x = off(i) }
    if (!best) return nothing; const set = p.selectedEquipmentSet, slot = best.validSlots[0], old = p.equipment.equippedItems[slot.id], was = old && old.quantity > 0 && !old.isEmpty ? old.item : null; if (!p.equipItem(best, set, slot, 1)) return nothing
    return () => { if (was && qty(was) > 0) p.equipItem(was, set, slot, 1); else p.unequipItem(set, slot) }
  }
  function upgradeOf(i) { for (const l of bank().itemUpgrades.values()) for (const u of l) if (u.upgradedItem === i) return u; return null }
  /* hands in a task of the town with the method of the game: what is worn comes to the bank first, and what it brings needs its place there. What comes in is stock, also in the middle of a step for GP */
  function hand(key) {
    const j = G.jobOf(key), t = game.township; if (!j) return true; const l = j.task.goals.allGoals.filter((o) => o.item && !o.monster && !o.skill), st = G.stock(); if (l.some((o) => G.dear(o.item) && (st.get(o.item.id) || 0) < o.quantity + 1 && !j.task.rewards.items.some((z) => z.item === o.item))) return false      // of equipment with a use one piece stays
    fetch(l, {}); for (const o of l) for (let n = 0; n < 8 && qty(o.item) < o.quantity; n++) { const q = qty(o.item); bring_(o.item); if (qty(o.item) <= q) break } if (!j.task.goals.checkIfMet()) return false
    if (!fit(j.task.rewards.items)) { cause = { why: 'y_full' }; return false } const ids = [...l.map((o) => o.item), ...j.task.rewards.items.map((z) => z.item)], was = ids.map(qty), done = t.casualTasks.casualTasksCompleted
    j.casual ? t.casualTasks.completeTask(j.task) : t.tasks.completeTask(j.task); if (G.jobOf(key) && !(j.casual && t.casualTasks.casualTasksCompleted > done)) return false
    ids.forEach((i, n) => { const d = qty(i) - was[n]; if (ids.indexOf(i) !== n || !d) return; if (S.mark) S.mark.st[i.id] = (S.mark.st[i.id] || 0) + d; if (S.old) S.old[i.id] = Math.max(0, (S.old[i.id] || 0) + d) }); S.handed = [key, ...(S.handed || [])].slice(0, 20); return true
  }
  /* chosen tasks are handed in as soon as they are met, whatever is running */
  function claim() {
    if (game.isGolbinRaid) return; for (const g of S.goals) { if (g.t !== 'task' || g.done) continue; const k = G.openTask(g); if (!k || late.get(k.id) > Date.now() || !k.task.goals.checkIfMet() || !G.parts(k.task).every((p) => p.have >= p.need)) continue
      const c = cause; let r = false; try { r = hand(G.jobKey(k)) } catch (e) { console.warn('[Goal Planner]', e) } cause = c; if (r) g.done = true; else late.set(k.id, Date.now() + 20000) }
    /* tasks of the plan that come before its next action: one that does not work yet does not keep the others waiting */
    for (const b of S.plan && S.plan.blocks.slice(S.plan.ptr) || []) {
      if (b.k !== 'buy') break; for (const k of b.own || []) { if (!k.startsWith('task:') || late.get(k) > Date.now()) continue; const j = G.jobOf(k); if (!j || !j.task.goals.checkIfMet()) continue; const c = cause; let r = false; try { r = hand(k) } catch (e) { console.warn('[Goal Planner]', e) } cause = c; if (!r) late.set(k, Date.now() + 20000) }
    }
  }
  /* for the lane of Township: hands in one casual task that is met and that neither a goal nor the plan has. Tasks for kills cost nothing. Items go only if they may be sold too (no use, or loot of now); if the player allows it, all of which there is more than the plan and the goals need, never seeds or locked ones, and not where the items are worth more than what it brings. Of equipment with a use one piece stays, as always */
  function chores(items, want) {
    const t = game.township; if (game.isGolbinRaid || !t.casualTasks) return false; const mine = new Set(S.goals.filter((g) => g.t === 'task' && g.casual).map((g) => g.task)); for (const b of S.plan && S.plan.blocks || []) for (const k of b.own || []) if (k.startsWith('task:c:')) mine.add(k.slice(7))
    for (const k of [...t.casualTasks.currentCasualTasks]) {
      if (mine.has(k.id) || late.get(k.id) > Date.now() || !k.goals.checkIfMet()) continue; const l = k.goals.allGoals.filter((o) => o.item && !o.monster && !o.skill), gp = G.gives(k, true).gp; if (!items && l.some((o) => G.free(o.item.id, qty(o.item)) < o.quantity)) continue
      if (l.some((o) => G.seed(o.item.id) || o.item.id === G.TOKEN || bank().lockedItems.has(o.item) || qty(o.item) - want(o.item.id) < o.quantity) || l.reduce((s, o) => s + (o.item.sellsFor && o.item.sellsFor.currency === game.gp ? o.item.sellsFor.quantity * o.quantity : 0), 0) > gp) continue
      const c = cause; let r = false; try { r = hand(`task:c:${k.id}`) } catch (e) { console.warn('[Goal Planner]', e) } cause = c; if (r) return true; late.set(k.id, Date.now() + 600000)
    } return false
  }
  /* bank slot tokens that a task of the plan or a chosen one asks for: they are not used up for slots */
  const owed = () => { const l = new Set(); for (const g of S.goals) { const k = g.t === 'task' && !g.done && G.openTask(g); if (k) l.add(k.task) } for (const b of S.plan && S.plan.blocks || []) for (const k of b.own || []) { const j = k.startsWith('task:') && G.jobOf(k); if (j) l.add(j.task) } let n = 0; for (const t of l) for (const o of t.goals.allGoals) if (o.item && !o.monster && o.item.id === G.TOKEN) n += o.quantity; return n }
  const late = new Map()
  function own(k, b) {
    if (k.startsWith('task:')) { const r = hand(k); if (r) for (const g of S.goals) if (g.t === 'task' && !g.done && !G.openTask(g)) g.done = true; return r }
    const u = G.upgrade(k), o = u.obj; if (!o) return false
    if (u.kind === 'shop') { fetch(game.shop.getPurchaseCosts(o, 1).getItemQuantityArray(), b); raise(gpOf(o, 1), b); return buy(o) > 0 }
    if (u.kind === 'agi' || u.kind === 'pillar') {
      const a = game.agility, back = u.kind === 'agi' ? thrifty() : () => {}; try {
        const c = u.kind === 'agi' ? a.getObstacleBuildCosts(o) : a.getPillarBuildCosts(o); fetch(c.getItemQuantityArray(), b); raise(c.getCurrencyQuantityArray().filter((z) => z.currency === game.gp).reduce((s, z) => s + z.quantity, 0), b)
        if (!c.checkIfOwned() || !a.isSlotUnlocked(o.slot) || u.kind === 'agi' && !game.checkRequirements(o.skillRequirements)) return false
        if (a.isActive && !a.stop()) return false; u.kind === 'agi' ? a.buildObstacle(o) : a.buildPillar(o); return true
      } finally { back() }
    }
    const s = game.astrology, l = u.star === 's' ? o.standardModifiers : o.uniqueModifiers, n0 = u.mod.timesBought; for (let k = 0; k < 10 && u.mod.timesBought < u.rank; k++) u.star === 's' ? s.upgradeStandardModifier(o, l.indexOf(u.mod)) : s.upgradeUniqueModifier(o, l.indexOf(u.mod)); return u.mod.timesBought > n0
  }
  /* Clue Chasers Insignia: it appears when six certain items are the first of bank tab 1, in this order. Afterwards all of them go back to where they were */
  const CLUE = 'melvorD:Clue_Chasers_Insignia', CLUES = ['Maple_Logs', 'Redwood_Logs', 'Raw_Swordfish', 'Raw_Crab', 'Herring', 'Burnt_Cave_Fish'].map((x) => 'melvorD:' + x)
  function clue() {
    const k = bank(), l = CLUES.map(G.item), f = pl().food, back = [], put = (z, tab, n) => { if (z.tab !== tab) k.moveItemToNewTab(z.tab, tab, z.tabPosition); k.moveItemInTab(tab, z.tabPosition, n) }
    for (const i of l) { const n = f.slots.findIndex((s) => s.item === i && s.quantity > 0); if (i && qty(i) < 1 && n >= 0) { const o = f.selectedSlot; pl().selectFood(n); pl().unequipFood(); if (o !== n) pl().selectFood(o) } }
    if (l.some((i) => !i || qty(i) < 1) || k.occupiedSlots >= k.maximumSlots) return false
    l.forEach((i, n) => { const z = k.items.get(i); back.unshift([z, z.tab, z.tabPosition]); put(z, 0, n) }); for (const z of back) put(...z); return qty(G.item(CLUE)) > 0
  }
  function shop(b) {
    collect(); if (b.slots) { const p = purchase(G.SLOT), n = b.slots - G.slots(); if (!p) return false; raise(gpOf(p, n), b); return buy(p, n) > 0 }
    if (b.raze !== undefined) { const a = game.agility; if (a.isActive && !a.stop()) return false; a.destroyObstacle(b.raze); return true }
    if (b.own) return b.own.filter((k) => !G.owned(k)).every((k) => own(k, b))
    if (b.item === CLUE) return clue(); const up = G.bought(b.item), i = G.item(b.item) || !up && G.chest(b.item); if (up) { const n = b.item.startsWith('pack:') ? Math.ceil(b.until - (G.stock().get(b.item) || 0) - 1e-6) : 1; raise(gpOf(up, n), b); const got = buy(up, n); if (got && b.item.startsWith('pack:')) (S.packs ||= {})[b.item] = (S.packs[b.item] || 0) + got; if (got && b.sale) for (const z of up.contains.items) S.loot[z.item.id] = (S.loot[z.item.id] || 0) + got * z.quantity; return got > 0 } if (!i) return false
    if (b.charges) { const p = game.shop.purchases.find((p) => p.contains.itemCharges && p.contains.itemCharges.item === i); if (!p) return false; const n = Math.max(1, Math.round(b.qty / p.contains.itemCharges.quantity)); raise(gpOf(p, n), b); const got = buy(p, n); if (got && got < n) b.qty = got * p.contains.itemCharges.quantity; return got > 0 }      // too few GP: as many packs as they buy, and the plan goes on
    const miss = Math.ceil(b.until - (G.stock().get(b.item) || 0) - 1e-6), p = seller(i); if (miss <= 0) return true
    if (p) { const n = Math.ceil(miss / p.contains.items[0].quantity); const got = order(p, n, b); if (got && b.stock) S.gath[i.id] = (S.gath[i.id] || 0) + got * p.contains.items[0].quantity; if (got && got < n && n - got <= n / 10) b.until = G.stock().get(b.item) || 0; return got > 0 }      // bought for a step for GP
    const u = upgradeOf(i); if (!u) return false; const n = Math.ceil(miss / u.upgradedQuantity); fetch(u.itemCosts.map((z) => ({ item: z.item, quantity: z.quantity * n })), b); raise(n * u.currencyCosts.filter((z) => z.currency === game.gp).reduce((s, z) => s + z.quantity, 0), b)
    if (bank().getMaxUpgradeQuantity(u) < 1) return false; const q0 = qty(i); bank().upgradeItemOnClick(u, n); if (b.item.startsWith('pack:')) { if (qty(i) > q0) (S.packs ||= {})[b.item] = (S.packs[b.item] || 0) + qty(i) - q0 } else if (b.stock && qty(i) > q0) S.gath[i.id] = (S.gath[i.id] || 0) + qty(i) - q0; return true      // chests that the plan counts as opened
  }
  /* materials that come from the shop, for the rest of the block */
  function supply(b, part) {
    if (!(b.n > 0)) return; for (const [id, all] of b.needs || []) {
      if (!(b.mats || []).some((m) => m[0] === id)) continue; const i = G.item(id), per = all / b.n, have = qty(i); if (!i || have >= per * 3 && have >= 1) continue; const p = seller(i); if (!p) continue
      const want = Math.max(Math.ceil(per * 5), Math.ceil(all * (1 - part)) - have), n = Math.ceil(want / p.contains.items[0].quantity); order(p, n, b)
    }
  }
  /* every item that the plan still speaks of, in whatever role; what a step makes or sells does not count by itself */
  /* anew: what a later step collects again, and no step until then uses: the plan counts no slot for it any more */
  let named = new Set(), anew = new Set(), of = null, at = -1
  function wanted() {
    const p = S.plan; if (!p) return new Set(); if (of === p && at === p.ptr) return named; of = p; at = p.ptr; named = new Set(); anew = new Set()
    const walk = (x) => { if (typeof x === 'string') { if (!anew.has(x)) named.add(x) } else if (x && typeof x === 'object') for (const k in x) if (k !== 'sells' && k !== 'product' && k !== 'anew' && k !== 'whyby') walk(x[k]) }; p.blocks.slice(p.ptr).forEach((b, n) => { if (n) for (const i of b.anew || []) if (!named.has(i)) anew.add(i); walk(b) }); return named
  }
  /* new loot that no later step needs and that is quick to get again, the quickest first: only whole stacks, because only those free a slot. Of the stock from before the plan (S.old) only small amounts go that are quick to get again as well (kko 24.12. 9:50 CET), never dust, Raw Poison Fish and bonus pieces, see small in planner.js. What also stays: the last piece of anything with a bonus, the goals and what the running step makes */
  /* equipment without any bonus (what has one is never in G.quick): ammunition, and pieces of which a better one of the same kind stays (the best that can be worn now, and the best of all). They go after everything else, ammunition first */
  const ammo = (i) => !!(i.validSlots && i.validSlots.length && i.validSlots[0].localID === 'Quiver'), tier = (i) => (!(i instanceof EquipmentItem) ? 0 : ammo(i) ? 1 : 2)
  const needs = (i) => (i.equipRequirements || []).filter((r) => r.type === 'SkillLevel'), family = (i) => [i.validSlots && i.validSlots[0] && i.validSlots[0].id, i.attackType, needs(i)[0] && needs(i)[0].skill.id].join('|')
  const fitting = (i) => game.checkRequirements(i.equipRequirements || []), rank = (i) => [Math.max(0, ...needs(i).map((r) => r.level)), (i.equipmentStats || []).reduce((s, z) => s + (z.key === 'attackSpeed' ? 0 : z.value), 0)], above = (a, b) => { const x = rank(a), y = rank(b), k = x.findIndex((v, n) => v !== y[n]); return k >= 0 ? x[k] > y[k] : a.id > b.id }
  function plain(i) { if (!(i instanceof EquipmentItem)) return false; if (ammo(i)) return true; const f = family(i); return [...bank().items.keys(), ...pl().equipmentSets.flatMap((s) => s.equipment.equippedArray.filter((e) => e.quantity > 0).map((e) => e.item))].some((j) => j !== i && j instanceof EquipmentItem && family(j) === f && (fitting(j) || !fitting(i)) && above(j, i)) }
  /* bare: not a single slot is left. Then what a later step collects again (anew) goes too, however long that takes, but not from the stock before the plan */
  function loot(bare = false) {
    if (!S.plan || !S.old || S.plan.part) return []; const now = S.plan.blocks[S.plan.ptr], need = wanted(), st = G.stock(), goals = new Set(G.plain(S.goals).map((g) => g.item))
    return [...bank().items.keys()].filter((i) => { const q = G.quick.get(i.id); return (q && qty(i) <= q[0] && !(S.old[i.id] > q[2]) || bare && anew.has(i.id) && !(S.old[i.id] > 0)) && (!G.keeps(i.id) || plain(i)) && !G.charged(i.id) && !G.grown(i.id) && sellable(i) && !worn(i) && (st.get(i.id) || 0) >= qty(i) && !need.has(i.id) && !goals.has(i.id) && !(now && now.product === i.id) }).sort((a, b) => tier(a) - tier(b) || cost(a) - cost(b))
  }
  const cost = (i) => qty(i) * (G.quick.get(i.id) || [0, 1e6])[1]
  function away(i) {
    const q = qty(i), had = (S.sold ||= []).find((z) => z[0] === i.id); S.sold = [[i.id, q + (had ? had[1] : 0)], ...S.sold.filter((z) => z !== had)].slice(0, 40); S.sale = true; bank().processItemSale(i, q); if (S.loot[i.id]) S.loot[i.id] = Math.max(0, S.loot[i.id] - q); if (S.gath[i.id]) S.gath[i.id] = Math.max(0, S.gath[i.id] - q); if (S.mark && S.mark.st[i.id]) S.mark.st[i.id] -= q
  }
  /* the game sells nothing whose goods find no place in the bank */
  function fit(goods) {
    const b = bank(), lack = () => goods.filter((z) => !b.hasItem(z.item)).length - (b.maximumSlots - b.occupiedSlots); if (lack() <= 0) return true
    for (const [i, q] of spare()) { if (q >= qty(i)) sell(i, q); if (lack() <= 0) return true } for (const i of loot(true)) if (!goods.some((z) => z.item === i)) { away(i); if (lack() <= 0) return true }
    stow(); if (lack() > 0) slots(lack()); return lack() <= 0
  }
  const LOW = 10      // so many slots are to be free (kko 29.12.): with fewer, slots are bought as soon as there are the GP for one, before anything else, and things go that are without any use or quick to get again
  function room() {
    const b = bank(), free = () => b.maximumSlots - b.occupiedSlots, now = S.plan && S.plan.blocks[S.plan.ptr]; if (free() >= LOW) { if (S.firm) S.wide = true; return true } for (const [i, q] of spare()) { if (q >= qty(i)) sell(i, q); if (free() >= LOW) return true }
    const l = loot(); l.sort((a, b) => anew.has(b.id) - anew.has(a.id)); while (l.length && free() < (S.firm ? LOW : 2)) away(l.shift()); if (free() >= LOW) return true
    if (urgent()) slots(0, true); else if (free() < (S.firm ? 5 : 2) && !(now && (now.money || now.cond && now.cond.t === 'gp'))) slots(0)
    if (free() < 1) for (const i of loot(true)) { away(i); if (free() > 0) break } if (free() < 1) outdone(free); if (free() < 1) stow(); if (free() < 1) slots(1); return free() > 0
  }
  /* until 10 slots were free once (S.wide), they come before everything else that costs GP, except when only GP are wanted and in the last hours of a plan, which they would only make longer. Later the plan buys them: it lies below 10 at times on purpose */
  const urgent = () => !!S.plan && !S.wide && S.goals.some((g) => g.t !== 'gp') && S.plan.seconds - ((S.plan.blocks[S.plan.ptr] || {}).t || 0) > 7200
  /* plain weapons and armour without any bonus go once a piece is there and can be worn that beats them in everything: the planner does not count them in the bank any more */
  function outdone(free) {
    if (S.plan && S.plan.part) return; const l = S.plan ? S.plan.blocks.slice(S.plan.ptr) : [], st = G.stock(); for (const [id, better] of G.better) {
      if (free() > 0) return; const i = G.item(id); if (!i || !(qty(i) > 0) || worn(i) || !sellable(i) || S.goals.some((g) => g.item === id) || l.some((b) => (b.gear || []).includes(id) || (b.parts || []).some((x) => (x.gear || []).includes(id)) || (b.sets || []).some((x) => (x.gear || []).includes(id)) || (b.needs || []).concat(b.cost || []).some((z) => z[0] === id))) continue
      if (!better.some(([j, reqs]) => st.get(j) >= 1 && reqs.every(([s, q]) => G.skill(s) && G.skill(s).level >= q))) continue; away(i)
    }
  }
  /* slots that the plan has not counted: n of them and SPARE more, those only with GP that the plan does not spend before its next step for GP (it has its own spare slots in the steps for slots) */
  const SPARE = 10, surplus = () => { let left = game.gp.amount; for (const b of S.plan ? S.plan.blocks.slice(S.plan.ptr) : []) { if (b.money || b.cond && b.cond.t === 'gp') break; if (b.k === 'buy') left -= b.gp || 0 } for (const g of S.goals) if (g.t === 'gp') left -= g.qty; return left }
  /* late in the game a slot costs millions, and the planner leaves fewer than 10 free there on purpose (0.5.43). So spare ones cost at most 2 % of what the plan still buys. Without purchases to come GP are of no use otherwise */
  const cushion = () => { const gp = (S.plan ? S.plan.blocks.slice(S.plan.ptr) : []).reduce((s, b) => s + (b.k === 'buy' ? b.gp || 0 : 0), 0); return gp > 0 ? gp * 0.02 : Infinity }
  function slots(n, first) {
    const p = purchase(G.SLOT), b = bank(); if (!p) return; if (first) { let q = LOW - (b.maximumSlots - b.occupiedSlots); while (q > 0 && gpOf(p, q) > game.gp.amount) q--; if (q > 0) buy(p, q); return } const left = surplus()
    const least = n > 0 ? gpOf(p, n) : 0; let q = n + SPARE; while (q > n && (gpOf(p, q) > left || gpOf(p, q) - least > cushion())) q--; if (q > 0) buy(p, q)
  }
  /* the plan counts single pieces of equipment as worn and up to three kinds of food as carried: with a full bank they go to places that are empty */
  function stow() {
    if (game.activeAction === game.combat || fixed()) return; const b = bank(), p = pl(), set = p.selectedEquipmentSet, used = new Set(), l = S.plan ? S.plan.blocks.slice(S.plan.ptr) : [], held = l[0] && frugal(l[0]); for (const x of l) for (const i of [...(x.inp || []), ...(x.cost || []).map((z) => z[0]), ...(x.mats || []).map((z) => z[0])]) used.add(i)
    for (const i of [...b.items.keys()]) {
      if (b.occupiedSlots < b.maximumSlots) return; if (used.has(i.id) || b.lockedItems.has(i)) continue
      if (i instanceof FoodItem) { const f = p.food, o = f.selectedSlot; if (held || !f.slots.some((z) => !(z.quantity > 0))) continue; p.equipFood(i, qty(i)); if (f.selectedSlot !== o && f.slots[o].quantity > 0) p.selectFood(o); continue }
      if (!(i instanceof EquipmentItem) || qty(i) > 1 || !i.validSlots) continue; for (const s of [set, ...p.equipmentSets.keys()]) {      // the other sets as well: the plan counts a piece for each place in them
      const e = p.equipmentSets[s].equipment, open = (z) => { const x = e.equippedItems[z.id]; return x && x.isEmpty && !x.occupiedBy }
      const z = i.validSlots.find((z) => !z.allowQuantity && z.id !== PASSIVE && open(z)); if (z && (i.occupiesSlots || []).every(open) && !e.equippedArray.some((x) => x.quantity > 0 && ((i.cantEquipWith || []).includes(x.item) || (x.item.cantEquipWith || []).includes(i)))) p.equipItem(i, s, z, 1); if (qty(i) < 1) break }
    }
  }
  /* what the block makes has no place in the bank: the game would use up the materials all the same */
  function lost(b) {
    const k = bank(); if (b.k !== 'do' || k.occupiedSlots < k.maximumSlots) return false; const l = [b.product, b.cond && b.cond.t === 'item' && b.cond.item]; if (b.act && b.act.includes('&')) for (const x of b.act.split('&')) { const a = G.action(b.skill, x); if (a && a.product) l.push(a.product.id) }
    return l.some((i) => i && G.item(i) && !k.items.has(G.item(i)) && !pl().food.slots.some((z) => z.quantity > 0 && z.item.id === i && b.meal === i))
  }

  /* ---- equipment */
  /* a piece that is worn in another set comes back to the bank: the game takes a piece off in the chosen set only */
  function bring_(i) {
    const p = pl(), old = p.selectedEquipmentSet, s = p.equipmentSets.findIndex((x, n) => n !== old && x.equipment.checkForItem(i)); if (s < 0 || fixed()) return
    try { p.changeEquipmentSet(s); const at = p.equipment.getSlotOfItem(i); if (at) p.unequipItem(s, at) } finally { if (p.selectedEquipmentSet !== old) p.changeEquipmentSet(old) }
  }
  const PASSIVE = 'melvorD:Passive', stacks = (x) => [...(x.tabs || []), ...(x.cons || [])], there = (i) => i && (qty(i) > 0 || worn(i))      // familiars and consumables are worn in stacks
  /* what later steps need of an item that the running step uses up (`leave`): that much stays in the bank */
  const stay = (i) => { const b = S.plan && S.plan.blocks[S.plan.ptr], z = b && b.leave && i && b.leave.find((y) => y[0] === i.id); return z ? Math.ceil(z[1] - 1e-6) : 0 }, more = (i) => Math.max(0, qty(i) - stay(i))
  const piles = (x) => stacks(x).filter((id) => { const i = G.item(id), n = i ? stay(i) : 0; return n > 0 ? more(i) > 0 || worn(i) : !x.easy || there(i) })      // an easy block uses them only as long as there are some
  /* the familiars and consumables of a block are there. Without them it is not begun: they are made first, in a new plan if need be */
  const stocked = (b) => !!b.easy || stacks(b).every((id) => there(G.item(id)))
  const can1 = (id) => { const i = G.item(id); return there(i) && game.checkRequirements(i.equipRequirements || []) }      // gear for later in a step (`late`): there by now, and the level is reached
  function equip(ids, max, passive) {
    const off = G.spare(ids, passive), left = ids.some((id) => G.charged(id) && game.itemCharges.getCharges(G.item(id)) > 0); if (off.length) ids = ids.filter((id) => (left ? !off.includes(id) : !G.charged(id)))      // one slot, two pieces: the one with charges as long as it has some
    const p = pl(), set = p.selectedEquipmentSet, l = ids.filter((id) => id !== passive).map(G.item).filter((i) => i && i.validSlots).sort((a, b) => b.occupiesSlots.length - a.occupiesSlots.length || a.validSlots.length - b.validSlots.length); let ok = true; const used = new Set([PASSIVE])
    const slot = passive && game.equipmentSlots.getObjectByID(PASSIVE), own = passive && G.item(passive)      // the piece for the passive slot first: it can come from the slot of another piece
    if (own && slot && p.equipment.getSlotOfItem(own) !== slot) {
      const at = p.equipment.getSlotOfItem(own); if (at) p.unequipItem(set, at); if (qty(own) < 1) bring_(own); if (qty(own) < 1 || !game.checkRequirements(slot.requirements) || !p.equipItem(own, set, slot, 1)) ok = false
    }
    for (const e of p.equipment.equippedArray) if (e.quantity > 0 && !l.includes(e.item) && e.item !== own && l.some((i) => (i.cantEquipWith || []).includes(e.item) || (e.item.cantEquipWith || []).includes(i))) p.unequipItem(set, e.slot)      // pieces that exclude each other
    for (const e of p.equipment.equippedArray) if (e.quantity > 0 && e.slot.id !== PASSIVE && G.charged(e.item.id) && !ids.includes(e.item.id) && e.item !== own) { if (bank().occupiedSlots >= bank().maximumSlots && !room()) { const z = [...bank().items.keys()].find((i) => i instanceof EquipmentItem && qty(i) === 1 && !G.charged(i.id) && i.validSlots.includes(e.slot) && game.checkRequirements(i.equipRequirements || [])); if (z) p.equipItem(z, set, e.slot, 1) } else p.unequipItem(set, e.slot) }      // charges would be used up for nothing (kko 27.12.)
    for (const i of l) {
      let at = p.equipment.getSlotOfItem(i); if (at && at.id === PASSIVE) at = p.unequipItem(set, at) ? undefined : at
      if (at && at.allowQuantity && stay(i) > qty(i)) { p.unequipItem(set, at); at = undefined } if (at) { used.add(at.id); if (max && at.allowQuantity && more(i) > 0) p.equipItem(i, set, at, more(i)); continue }
      if (qty(i) < 1) bring_(i); if (more(i) < 1) { ok = false; cause = { why: 'y_gear', i: i.id }; continue } const slot = i.validSlots.find((s) => !used.has(s.id)) || i.validSlots[0]; if (p.equipItem(i, set, slot, slot.allowQuantity ? more(i) : 1)) used.add(slot.id); else { ok = false; cause = { why: 'y_gear', i: i.id } }
    } return ok
  }
  /* familiars and consumables that the block does not count on go back to the bank, they would be used up */
  function dismiss(ids) { const p = pl(), want = ids || []; for (const e of p.equipment.equippedArray) if ((e.slot.id.startsWith('melvorD:Summon') || e.slot.id === 'melvorD:Consumable') && e.quantity > 0 && !want.includes(e.item.id)) p.unequipItem(p.selectedEquipmentSet, e.slot) }
  /* a step for GP eats only what was made for it, except a thief: the plan lets one eat from the stock (mayeat, cellar in planner.js) */
  const frugal = (b) => !!(b.money || b.stock) && b.skill !== 'melvorD:Thieving'
  function food(b) {
    const p = pl(), f = p.food, held = frugal(b), worn = (i) => f.slots.reduce((n, z) => n + (z.item === i ? z.quantity : 0), 0), may = (i) => Math.min(more(i), held ? Math.floor(G.own(i.id) + 1e-6) - worn(i) : Infinity)      // what later steps cook or trade (`leave`) is not eaten either
    if (!fixed()) f.slots.forEach((z, k) => { if (z.quantity > 0 && (held && may(z.item) < 0 || stay(z.item) > qty(z.item))) { p.selectFood(k); p.unequipFood() } }); const cur = f.currentSlot, other = cur.quantity > 0 && !b.meal && (b.food || []).length > 0 && !b.food.includes(cur.item.id); if (cur.quantity > 0 && cur.item !== game.emptyFoodItem && qty(cur.item) < 1 && !other) return      // other: left from the step before, the plan wants another kind now
    if (b.meal) { const i = G.item(b.meal), k = f.slots.findIndex((s) => s.item === i && s.quantity > 0); if (k >= 0 && cur.item !== i) p.selectFood(k); if (i && Math.min(qty(i), may(i)) >= 1) { if (cur.item !== i && k < 0 && !f.slots.some((s) => s.quantity === 0)) p.unequipFood(); if (p.equipFood(i, Math.min(qty(i), may(i)))) { const n = f.slots.findIndex((s) => s.item === i); if (n >= 0) p.selectFood(n) } return } if (k >= 0) return }
    const goals = new Set(S.goals.map((g) => g.item)), first = (l) => l.map(G.item).filter((i) => i && Math.min(qty(i), may(i)) >= 1).sort((a, c) => p.getFoodHealing(c) - p.getFoodHealing(a))[0], all = (i) => qty(i) + worn(i), few = (l) => { const o = l.map(G.item).filter((i) => i && Math.min(qty(i), may(i)) >= 1 && !(b.dungeon && healing(i, b) < perRun(b) * 0.95)); return o.sort((a, c) => all(a) - all(c))[0] },      // the smallest stock first: that frees a slot of the bank. In a dungeon it has to last for a run
      best = b.food && b.food.length ? few(b.food) || first(b.food) || (b.skill === 'melvorD:Thieving' && !f.slots.some((s) => s.quantity > 0) ? first(G.foods().filter((i) => !goals.has(i))) : undefined) : first(G.foods()); if (!best) { const k = f.slots.findIndex((s) => s.quantity > 0); if (!(cur.quantity > 0) && k >= 0) p.selectFood(k); return }
    if (other && !f.slots.some((s) => s.item === best || s.quantity === 0)) p.unequipFood()
    if (cur.quantity > 0 && cur.item !== best && !f.slots.some((s) => s.item === best || s.quantity === 0)) return; if (p.equipFood(best, Math.min(qty(best), may(best)))) { const k = f.slots.findIndex((s) => s.item === best); if (k >= 0 && (other || !(f.currentSlot.quantity > 0))) p.selectFood(k) }
  }
  /* in a dungeon or stronghold the game allows no other equipment and food until the upgrade for it is bought */
  const fixed = () => { const c = game.combat, m = pl().modifiers; return c.selectedArea !== undefined && (c.areaType === CombatAreaType.Dungeon && !(m.dungeonEquipmentSwapping > 0) || c.areaType === CombatAreaType.Stronghold && !(m.strongholdEquipmentSwapping > 0)) }
  const free1 = (b) => (G.stronghold(b.dungeon) ? pl().modifiers.strongholdEquipmentSwapping : pl().modifiers.dungeonEquipmentSwapping) > 0
  const healing = (i, b) => (qty(i) + pl().food.slots.reduce((s, z) => s + (z.item === i ? z.quantity : 0), 0)) * G.heal(i, b.ch)      // all there is of one kind
  /* hitpoints of food that one run takes in the plan */
  const perRun = (b) => { const f = new Set(G.foods()); return (b.needs || []).filter((z) => f.has(z[0])).reduce((s, [i, q]) => s + q * G.heal(G.item(i), b.ch), 0) / Math.max(1, b.n) }
  /* so a run starts with one kind of food that lasts for all of it. False: no kind does */
  function provisions(b) {
    const p = pl(), f = p.food, best = G.foods().map(G.item).filter(Boolean).sort((a, c) => healing(c, b) - healing(a, b))[0], need = perRun(b) * 0.95; if (!(need > 0)) { food(b); return true } if (!best || healing(best, b) < need) return false
    if (f.currentSlot.item !== best) { let k = f.slots.findIndex((s) => s.item === best); if (k < 0) k = f.slots.findIndex((s) => !(s.quantity > 0)); if (k >= 0) p.selectFood(k); else p.unequipFood() }
    if (qty(best) > 0) p.equipFood(best, qty(best)); return f.currentSlot.item === best
  }
  const reuse = new Set()
  function potion(id, action) {
    const m = game.potions, i = id && G.item(id); if (!i) { for (const a of reuse) if (a === action && m.autoReuseActions.has(a)) { m.toggleAutoReusePotion(a); reuse.delete(a) } return }
    if (stay(i) && !more(i)) { if (m.autoReusePotionsForAction(i.action)) { m.toggleAutoReusePotion(i.action); reuse.delete(i.action) } return }
    if (!m.isPotionActive(i) && qty(i) > 0) m.usePotion(i); if (!m.autoReusePotionsForAction(i.action)) { m.toggleAutoReusePotion(i.action); reuse.add(i.action) }
  }
  /* a higher tier of a potion that only a Herblore Potion can bring by chance: no luck without one. With bad luck the ones of the plan run out: then any other tier that is there, and without one a new plan makes or buys more */
  const chance = (b) => b.kind === 'artisan' && b.skill === 'melvorD:Herblore' && !!b.pot && !!b.cond && b.cond.t === 'item' && !!b.product && b.cond.item !== b.product
  /* what goals and later steps want of a potion stays there */
  const booked = (id) => S.goals.reduce((n, g) => n + (g.t === 'item' && g.item === id ? g.qty : 0), 0) + (S.plan ? S.plan.blocks.slice(S.plan.ptr + 1).reduce((n, b) => n + ((b.needs || []).find((z) => z[0] === id) || [0, 0])[1], 0) : 0)
  /* the potion of a block. Its tier is used up: one that is active goes on, then any other tier that nobody else needs, the best first */
  function dose(b) {
    if (!b.pot) return b.pot; const m = game.potions, luck = chance(b), left = (i) => i && (more(i) > 0 || m.isPotionActive(i)), own = G.item(b.pot); if (left(own)) return b.pot; const l = ['IV', 'III', 'II', 'I'].map((n) => b.pot.replace(/_[IV]+$/, '_' + n)).filter((id) => id !== b.pot && G.item(id))
    return l.find((id) => m.isPotionActive(G.item(id))) || l.find((id) => more(G.item(id)) - (luck ? 0 : Math.ceil(booked(id) - 1e-6)) > 0) || (luck ? null : b.pot)
  }
  function prayers(ids) {
    const p = pl(), want = new Set((ids || []).map((i) => game.prayers.getObjectByID(i)).filter(Boolean)); for (const x of [...p.activePrayers]) if (!want.has(x)) p.togglePrayer(x)
    if (!want.size) return; if (p.prayerPoints < 200) for (const i of G.bones().map(G.item).filter((i) => i && more(i) > 0 && !bank().lockedItems.has(i)).sort((x, y) => bank().getPrayerPointsPerBone(y) - bank().getPrayerPointsPerBone(x))) { const per = bank().getPrayerPointsPerBone(i); bank().buryItemOnClick(i, Math.min(more(i), Math.ceil((1000 - p.prayerPoints) / per))); if (p.prayerPoints >= 1000) break }
    if (p.prayerPoints > 0) for (const x of want) if (!p.activePrayers.has(x)) p.togglePrayer(x)
  }
  /* aurora and curse; one that the plan does not want would only use up runes */
  function casts(x) {
    const p = pl(), s = p.spellSelection, a = G.aurora(x.aurora) || undefined, c = G.curse(x.curse) || undefined
    if (s.aurora !== a) p.toggleAurora(a || s.aurora); if (s.curse !== c) p.toggleCurse(c || s.curse)
  }
  /* tablets or consumables that are used up: the block is over, like without food. An easy block goes on without them */
  /* a step for GP has used up what was made for it and would go on with the stock of the bank */
  const dips = (b) => (b.money || b.stock) && (b.needs || []).some(([id, q]) => q >= 1 && !(b.easy && [b.pot, ...stacks(b)].includes(id)) && !(b.mats || []).some((m) => m[0] === id) && G.item(id) && G.own(id) < Math.min(1, q))
  const out = (b) => b.kind === 'combat' && !b.dungeon && !b.easy && stacks(b).some((id) => { const i = G.item(id); return i && more(i) < 1 && !pl().equipment.checkForItem(i) })
  /* attack style and spells: two blocks in a row can fight the same monster in different ways */
  function stance(x) {
    const s = game.attackStyles.getObjectByID(x.style), p = pl(); if (s && p.attackStyles[s.attackType.id || s.attackType] !== s) p.setAttackStyle(s.attackType, s)
    if (x.spell) { const q = game.attackSpells.getObjectByID(x.spell); if (q && p.spellSelection.attack !== q) p.selectAttackSpell(q) } casts(x)      // with a Miolite Sceptre they go with a blade, too
  }
  /* monsters of a dungeon with their own gear, as soon as the game allows to change it there. The gear of such a block as a whole is what all of them need together, so it cannot be put on at once */
  const suit = (x) => { const m = game.combat.enemy.monster || game.combat.selectedMonster; return m && x.outs && x.outs.find((z) => z[0] === m.id) }
  function outfit(b, x = b) {
    if (!x || !x.outs || !free1(b)) return false; const z = suit(x); if (!z) return false; equip(z[1].concat(piles(x)), true, z[2]); return true
  }
  /* the part of Into the Mist that is on: random monsters, two bosses, Ahrenia */
  function phase(b) { const c = game.combat, a = c.selectedArea; if (!b.parts) return b; const n = a && a.monsters ? c.areaProgress - (a.monsters.length - 3) : -1; return b.parts.find((y) => y.phase === (n < 0 ? 'mob' : n === 0 ? '1' : n === 1 ? '2' : 'end')) }
  /* x: block or phase of a dungeon */
  function dress(x) {
    dismiss(stacks(x)); const z = x.outs && x.outs.length ? suit(x) || x.outs[0] : null, here = (id) => !(x.late || []).includes(id) || can1(id), ok = equip((z ? z[1] : (x.gear || []).filter(here)).concat(piles(x)), true, z ? z[2] : x.passive); stance(x); prayers(x.prayers); potion(x.pot, game.combat); if (!x.dungeon || free1(x)) food(x); return ok
  }

  /* the planner counts in fractions, so a purchase can be a few GP short although the plan is right. Returns the GP that are needed, 0 if money is not the problem */
  function short(b) {
    const gp = game.gp.amount, few = (x) => (x > gp && x - gp <= 100 ? x : 0)
    if (b.k === 'buy') { const l = b.own ? b.own.filter((k) => !G.owned(k)).map(G.upgrade).filter((u) => u.kind === 'shop' && u.obj).map((u) => gpOf(u.obj, 1)) : []; if (l.length) return few(l[0]); const i = G.item(b.item), p = i && !b.charges && seller(i); return p ? few(gpOf(p, 1)) : 0 }
    if (b.kind === 'combat' || !(b.n > 0)) return 0
    for (const [id, all] of b.needs || []) { const i = G.item(id), p = i && (b.mats || []).some((m) => m[0] === id) && qty(i) < Math.max(1, Math.round(all / b.n)) && seller(i); if (p) { const x = few(gpOf(p, 1)); if (x) return x } } return 0
  }
  /* sells what the plan does not need; without that it cuts normal trees until the few GP are there. True as long as it is busy with it */
  function bridge() {
    if (game.gp.amount >= earn) return false; for (const [i, q] of spare()) { sell(i, Math.min(q, Math.ceil((earn - game.gp.amount) / i.sellsFor.quantity))); if (game.gp.amount >= earn) return false }
    if (earn - game.gp.amount > 100 && steal()) return true
    const w = game.woodcutting, a = w.actions.getObjectByID('melvorD:Normal'); if (!a) return false; if (!(game.activeAction === w && w.activeTrees.has(a))) { if (!free()) return false; for (const t of [...w.activeTrees]) w.selectTree(t); w.selectTree(a) } S.note = 'a_earn'; return true
  }

  /* The planner counts in mean values: what is kept by chance can leave less than one action takes, although the plan is right. Then that little is gathered first. Returns the item that is missing, and how many of it one action takes */
  function lacking(b) {
    if (b.kind === 'combat' || b.k !== 'do' || !b.act) return null; const s = b.kind === 'altmagic' ? game.altMagic : G.skill(b.skill), a = G.action(b.skill, b.act, b.kind); if (!s || !a || !s.getRecipeCosts) return null
    try { const l = (s.getCurrentRecipeCosts && s.selectedRecipe === a ? s.getCurrentRecipeCosts() : s.getRecipeCosts(a)).getItemQuantityArray().find((z) => qty(z.item) < z.quantity); return l ? { item: l.item, n: l.quantity } : null } catch { return null }
  }
  function bring() {
    const i = want.item; if (qty(i) >= want.n || !room() && !bank().hasItem(i)) return false; const of = (s) => s && s.isUnlocked !== false && s.actions.find((a) => a.product === i && a.level <= s.level && (!a.requirements || game.checkRequirements(a.requirements)))
    const w = game.woodcutting, m = game.mining, f = game.fishing, t = of(w), r = of(m), q = of(f); S.note = 'a_bring'
    if (t) { if (game.activeAction !== w || !w.activeTrees.has(t)) { if (!free()) return false; for (const x of [...w.activeTrees]) w.selectTree(x); w.selectTree(t) } return true }
    if (r && m.canMineOre(r)) { if (game.activeAction !== m || m.selectedRock !== r) { if (r.isRespawning) return true; if (!free()) return false; m.onRockClick(r) } return true }
    if (q) { const x = f.areas.find((y) => y.fish.includes(q)); if (!x || x.requiredItem && !pl().equipment.checkForItem(x.requiredItem)) return false; if (game.activeAction !== f || f.activeFish !== q) { if (!free()) return false; f.onAreaFishSelection(x, q); f.onAreaStartButtonClick(x) } return true }
    S.note = ''; return false
  }

  /* GP that need no place in the bank: the victim of Thieving with the most GP that cannot kill within the next two hits, or cost the hitpoints a fight needs next. With too few hitpoints for all of them there is wood to cut meanwhile */
  function steal() {
    const t = game.thieving, p = pl(), hit = (n) => Math.floor(n.maxHit * numberMultiplier); if (!t) return false
    const gp = (n) => { const c = Math.min(100, t.getNPCSuccessRate(n)) / 100, d = n.currencyDrops.find((z) => z.currency === game.gp); return d ? c * (d.quantity / 2) / (t.getNPCInterval(n) + (1 - c) * t.getStunInterval(n)) : 0 }
    const next = S.plan && S.plan.blocks[S.plan.ptr], least = next && next.kind === 'combat' ? p.stats.maxHitpoints * 0.5 : 0, safe = (x) => p.hitpoints - hit(x) * 2 > least; S.note = 'a_slot'; if (game.activeAction === t && t.currentNPC && safe(t.currentNPC)) return true; let n = null, r = null, most = 0
    for (const a of t.areas.allObjects) if (!a.requiredItem && game.checkRequirements(a.entryRequirements || [])) for (const x of a.npcs) if (x.level <= t.level && safe(x) && gp(x) > most) { n = x; r = a; most = gp(x) }
    if (!n) return false; if (free()) { settings({ skill: t.id }); t.startThieving(r, n) } return true
  }

  /* ---- starting a block */
  const free = () => { const a = game.activeAction; return !a || !a.isActive || a.stop() !== false }
  function start(b) {
    if (b.kind === 'combat') return fight(b); const s = b.kind === 'altmagic' ? game.altMagic : G.skill(b.skill), a = b.act && G.action(b.skill, b.act, b.kind); if (!free()) return false
    collect(); dismiss(stacks(b)); equip((b.gear || []).filter((id) => !(b.late || []).includes(id) || can1(id)).concat(piles(b)), true, b.passive); if (!stocked(b) && fails < 6) { cause = { why: 'y_gear', i: stacks(b).find((i) => !there(G.item(i))) }; return false } potion(dose(b), s); supply(b, 0)
    if (b.kind === 'course') { s.startAgilityOnClick(); return true } if (!a) return false; if (a.level > s.level) return false
    switch (b.skill) {
      case 'melvorD:Woodcutting': for (const t of [...s.activeTrees]) s.selectTree(t); for (const t of G.trees(b)) s.selectTree(t); break
      case 'melvorD:Mining': { const r = rock(b) || a; if (!r.isRespawning) s.onRockClick(r); break }
      case 'melvorD:Fishing': { const r = s.areas.find((x) => x.fish.includes(a)); if (!r) return false; s.onAreaFishSelection(r, a); s.onAreaStartButtonClick(r); break }
      case 'melvorD:Firemaking': s.selectLog(a); s.burnLog(); fire(b); break
      case 'melvorD:Cooking': s.onRecipeSelectionClick(a); s.onActiveCookButtonClick(a.category); beside(b); break
      case 'melvorD:Thieving': { food(b); thief(b); if (!steady(b, a)) return null; const r = s.areas.find((x) => x.npcs.includes(a)); if (!r) return false; s.startThieving(r, a); break }
      case 'melvorD:Astrology': s.studyConstellationOnClick(a); break
      default: if (b.kind === 'altmagic') { s.selectSpellOnClick(a); const t = game.smithing.actions.find((r) => r.product.id === b.product && r.category.id === 'melvorD:Bars'), i = G.target(b); if (t) s.selectBarOnClick(t); else if (i) s.selectItemOnClick(i); s.castButtonOnClick(); break }
        if (!s.selectRecipeOnClick) return false; s.selectRecipeOnClick(a)
        if (a.alternativeCosts && s.selectAltRecipeOnClick) { const k = a.alternativeCosts.findIndex((c) => c.itemCosts.every((z) => (b.inp || []).includes(z.item.id))); if (k >= 0) s.selectAltRecipeOnClick(k) }
        if (a.nonShardItemCosts && a.nonShardItemCosts.length > 1) { const k = a.nonShardItemCosts.findIndex((i) => (b.inp || []).includes(i.id)); if (k >= 0) s.selectNonShardCostOnClick(k) }
        s.createButtonOnClick()
    } return true
  }
  /* the bonfire that the block counts on; one that it does not count on would only use up logs. The game lights the same one again by itself */
  function fire(b) {
    const f = game.firemaking, a = G.bonfire(b), now = f.isBonfireActive ? f.activeBonfire : undefined; if (now === a) return
    if (!a) return f.stopBonfire(); if (b.bf === 3 ? !game.modifiers.freeBonfires : qty(a.log) < a.bonfireCost) return; if (now) f.stopBonfire(); f.lightBonfire(a)
  }
  /* dishes that cook on the side in the other places, and what they have made */
  function collect() { pile = Date.now(); for (const c of [...game.cooking.stockpileItems.keys()]) game.cooking.onCollectStockpileClick(c) }
  function beside(b) {
    const s = game.cooking, l = (b.side || []).map((id) => G.action(b.skill, id)).filter(Boolean), main = G.action(b.skill, b.act); for (const c of [...s.passiveCookTimers.keys()]) if (!l.some((a) => a.category === c)) s.stopPassiveCooking(c)
    if (Date.now() - pile > 60000) collect(); for (const a of l) {
      if (a.category === main.category || !s.isActive || a.level > s.level) continue; if (s.selectedRecipes.get(a.category) !== a) { s.onCollectStockpileClick(a.category); s.onRecipeSelectionClick(a) }
      if (!s.passiveCookTimers.has(a.category) && s.getRecipeCosts(a).checkIfOwned()) s.onPassiveCookButtonClick(a.category)
    }
  }
  /* a thief is protected by prayers that cost nothing there and by a potion for fights, besides the one for thieving */
  function thief(b) { const l = (b.prayers || []).map((i) => game.prayers.getObjectByID(i)).filter(Boolean), p = pl(); if (p.prayerPoints > 0) prayers(b.prayers); else if (!l.length) prayers([]); potion(b.ward, game.combat) }
  /* two rocks in turn: the first one whenever it is there, else the second one, else the best of the others. Without turns: nothing to choose */
  function rock(b) { if (!b.turns) return undefined; const s = game.mining; return [...b.act.split('&'), ...b.turns].map((id) => G.action(b.skill, id)).find((r) => r && !r.isRespawning && s.canMineOre(r)) }
  function turn() { const b = on() && S.plan.blocks[S.plan.ptr], s = game.mining; if (!b || !b.turns || b.skill !== s.id || !s.isActive || G.activity(b).state !== 'match') return; const r = rock(b); if (r && r !== s.selectedRock) s.onRockClick(r) }
  ctx.patch(Mining, 'postAction').after(() => { try { turn() } catch (e) { console.warn('[Goal Planner]', e) } })      // an action is always finished first
  /* Slayer tasks of a tier: monsters of the plan are killed, for any other one a new task is taken while the last fight goes on. True when the right fight runs or could be started */
  const same = (b, m) => b.sets.find((x) => x.mon === m.id)
  function hunt(b) {
    const c = game.combat, t = c.slayerTask, k = G.category(b.tasks); if (!k) return false; if (t.taskTimer.isActive) return true; const mine = t.active && t.category === k && t.monster, x = mine && same(b, t.monster), pay = () => t.getRollCosts(k).checkIfOwned()
    if (!x && (!mine || pay())) { if (!pay()) return false; t.selectTask(k, true, false, true); return true }
    if (x && x.long && !t.extended && t.getExtensionCosts(k).checkIfOwned()) t.extendTask(); if (game.activeAction === c && c.isActive && c.selectedMonster === t.monster) return true
    if (!free() || !dress({ ...b, ...(x || b.sets[0]) })) return false; mon = null; c.selectMonster(t.monster, game.getMonsterArea(t.monster)); return true
  }
  function roll(b) {      // slayer task for the monster of the block
    const t = game.combat.slayerTask; if (!b.task || t.active && t.monster && t.monster.id === b.mon) return true; if (t.taskTimer.isActive) return false
    const c = t.categories.find((c) => c.id.split(':').pop() === b.task); if (c) t.selectTask(c, true, false, true); return false
  }
  /* a task with another monster is given back at once, as the planner counts it (a second for each), also while the game catches up on offline time */
  ctx.patch(SlayerTask, 'setTask').after(() => { try { const b = on() && S.plan && S.plan.blocks[S.plan.ptr]; if (b && (b.task || b.tasks && !loadingOfflineProgress) && game.activeAction === game.combat && G.activity(b).state === 'match') b.task ? roll(b) : hunt(b) } catch (e) { console.warn('[Goal Planner]', e) } })
  /* a monster without an area comes only as a Slayer task: new tasks until it is the one */
  function rare(b) { const t = game.combat.slayerTask; if (!b.mon || game.monsterAreas.has(game.monsters.getObjectByID(b.mon)) || t.active && t.monster && t.monster.id === b.mon) return false; return { task: G.category('Normal') } }
  const fits = (x) => { const s = game.attackStyles.getObjectByID(x.style); return !s || pl().attackType === (s.attackType.id || s.attackType) }
  function fight(b) {
    { const z = rare(b), t = game.combat.slayerTask; if (z) { if (t.taskTimer.isActive) return null; if (!z.task || !t.getRollCosts(z.task).checkIfOwned()) { cause = { why: 'y_coins' }; return false } t.selectTask(z.task, true, false, true); return null } }
    if (b.tasks) { S.minFood = 0; const ok = hunt(b); if (ok && G.activity(b).state !== 'match') { wait = Date.now() + 1200; return null } return ok }
    if (b.dungeon && !b.parts && !free1(b) && free() && !provisions(b)) { S.minFood = perRun(b) * 0.95; S.minCh = b.ch; wait = Date.now() + 3000; if (Date.now() - dry > 20000) { dry = Date.now(); recalc() } return null }      // the new plan does not count kinds of which there is too little
    const c = game.combat, x = b.parts ? b.parts[0] : b, p = pl(); if (b.task) roll(b)
    if (!free()) { cause = { why: 'y_full' }; return false } if (!dress(x) && (fails < 5 || !fits(x))) return false      // a piece that is missing holds the fight up only for a moment: it goes on without, and is left before a hit that could kill
    if (!strong(b)) return null
    mon = null; S.minFood = 0; if (b.dungeon && G.stronghold(b.dungeon)) c.selectStronghold(G.stronghold(b.dungeon), G.tier(b.dungeon)); else if (b.dungeon) c.selectDungeon(G.dungeon(b.dungeon)); else { const m = game.monsters.getObjectByID(b.mon); if (!m) return false; c.selectMonster(m, game.getMonsterArea(m)) } return true
  }

  /* ---- the event Impending Darkness: five rounds through four slayer areas, the last area of a round ends with Bane. Between the areas the game stops, and it waits before Bane */
  const HARMLESS = [6, 3, 9, 2, 10, 8, 11, 5, 12, 1, 7, 4], WAY = ['UnhallowedWasteland', 'Dark_Waters', 'Shrouded_Badlands', 'Perilous_Peaks']      // the offered passives from harmless to bad, as the planner takes them; the last area is done again when Bane has a kind of attack that the plan does not fight
  const place = (l, x) => { const n = l.indexOf(x); return n < 0 ? 99 : n }
  let step = '', dressed = ''
  /* the hardest hit of the foe, whatever attack comes next */
  function worst(e) { let m = 0, all = 0; for (const a of e.availableAttacks) { all += a.chance; try { m = Math.max(m, e.getAttackMaxDamage(a.attack)) } catch { /* no such attack now */ } } return all >= 100 ? m : Math.max(m, e.stats.maxHit * (1 - Math.min(95, pl().stats.getResistance(e.damageType)) / 100)) }
  /* Affliction takes up to half of the maximum hitpoints in the course of a fight. A foe that can then kill from full hitpoints has to be left before that, and the area starts anew: so pieces with more damage reduction are put on until its hardest hit is below that half. Pieces against the effect of the slayer area stay on: without them the foes heal faster than they can be hit */
  function harden(e) {
    const p = pl(), set = p.selectedEquipmentSet, red = (i) => (i.equipmentStats || []).reduce((s, z) => s + (z.key === 'resistance' && z.damageType === e.damageType ? z.value : 0), 0)
    for (const s of ['Boots', 'Platelegs', 'Ring', 'Helmet', 'Gloves', 'Cape', 'Platebody', 'Amulet']) {
      if (worst(e) < p.stats.maxHitpoints * 0.5) return; const slot = game.equipmentSlots.getObjectByID('melvorD:' + s), old = p.equipment.equippedItems[slot.id], now = old && old.quantity > 0 ? red(old.item) : 0; if (old && old.quantity > 0 && (old.item.modifiers || []).some((m) => /AreaEffectNegation/.test(m.modifier.localID))) continue; let best = null, x = now
      for (const i of bank().items.keys()) if (i instanceof EquipmentItem && i.validSlots.includes(slot) && red(i) > x && game.checkRequirements(i.equipRequirements || [])) { best = i; x = red(i) }
      if (best) p.equipItem(best, set, slot, 1)
    }
    if (!(worst(e) < p.stats.maxHitpoints * 0.5)) for (const n of ['IV', 'III', 'II', 'I']) { const id = 'melvorF:Damage_Reduction_Potion_' + n; if (qty(G.item(id)) > 0) { potion(id, game.combat); break } }
  }
  /* Auto Eat of the shop: food eaten by hand starts the own attack anew, against foes that hit faster than that no attack would ever come. All three tiers cost 26'000'000 GP */
  function eater(b) { for (const n of ['I', 'II', 'III']) { const p = purchase('melvorD:Auto_Eat_Tier_' + n); if (!p || game.shop.getPurchaseCount(p) > 0) continue; raise(gpOf(p, 1), b); if (!(buy(p) > 0)) return false } return true }
  function event(b) {
    const c = game.combat, p = pl(), d = G.dungeon(b.dungeon), E = d && d.event; if (!E) return false
    const wear = (x) => dress({ ...x, tabs: b.tabs, cons: b.cons, pot: b.pot, meal: b.meal, food: b.food, needs: b.needs }), of = (m, boss) => { const l = b.sets.filter((x) => x.mon === m.id && (!x.at || x.at === c.enemy.attackType)), r = Math.max(0, c.eventProgress); return l.sort((x, y) => Math.abs(x.round - r) - Math.abs(y.round - r) || (y.boss === boss) - (x.boss === boss))[0] }
    if (!c.isEventActive) { if (over(b)) return true; if (!game.checkRequirements(d.entryRequirements) || !free()) return false; if (!eater(b)) return pause('a_eat'), null; if (!strong(b)) return null; c.startEvent(E) }
    if (c.eventPassivesBeingSelected.size) {
      const l = [...c.eventPassivesBeingSelected].sort((x, y) => place(HARMLESS, +/\d+$/.exec(x.id)) - place(HARMLESS, +/\d+$/.exec(y.id))), title = getLangString('BANE_EVENT_3'); for (let n = modalQueue.length - 1; n >= 0; n--) if (modalQueue[n].title === title) modalQueue.splice(n, 1); c.onPassiveSelection(l[0])
    }
    const s = `${c.eventProgress}|${c.activeEventAreas.size}`; if (s !== step) { step = s; fled = 0 }
    if (game.activeAction === c && c.isActive) {
      const m = c.enemy.monster; if (!m) return true; const x = of(m, c.areaProgress === c.eventDungeonLength - (c.atLastEventDungeon ? 2 : 1)), k = `${m.id}|${c.enemy.attackType}|${s}|${c.areaProgress}`; if (c.paused && !x) { c.stop(); return null }
      if (x && dressed !== k) { dressed = k; wear(x); harden(c.enemy) } else if (!(p.food.currentSlot.quantity > 0) || Date.now() - slow > 5000) food(b); if (c.loot && c.loot.drops && c.loot.drops.length) c.loot.lootAll(); if (c.paused) { c.resumeDungeon(); guard() } return true
    }
    if (!free()) return false; if (!eater(b)) return pause('a_eat'), null; if (!strong(b)) return null; const a = [...c.activeEventAreas.keys()].sort((x, y) => place(WAY, x.id.split(':').pop()) - place(WAY, y.id.split(':').pop()))[0]; if (!a) return false
    const x = b.sets.find((z) => a.monsters.some((m) => m.id === z.mon)); if (!x) return false; dressed = ''; mon = null; S.minFood = 0; wear(x); if (!c.selectedMonster) c.selectedMonster = a.monsters[0]; c.selectEventArea(a);      // (the game wants one to be set, although it picks another at random)
    return c.isActive ? true : false
  }
  const over = (b) => G.progress(b, S.plan.base || (S.plan.base = G.baseline(b))).done      // not a second time while the plan moves on
  /* enough hitpoints or food to go into a fight */
  function strong(b) {
    const p = pl(); if (!fixed()) food(b); if (p.food.currentSlot.quantity > 0 || p.hitpoints >= p.stats.maxHitpoints * 0.5) return true
    const h = hits.get(b.mon); if (!b.dungeon && !b.tasks && !fled && (h ? p.hitpoints > h * 2.5 : !(b.food || []).length && p.hitpoints > p.stats.maxHitpoints * 0.2)) return true      // a weak foe, or one that the plan fights without food: hitpoints come back during the fight as well, and it is left before a hit that could kill
    if (cook(b) || aside(b)) return false; wait = Date.now() + 5000; S.note = 'a_heal'; if (Date.now() - dry > 60000) { dry = Date.now(); recalc() } return false
  }
  /* a thief without food starts only with hitpoints for several hits: it is stopped before one that could kill, and to start at once again would be the death of it (kko 29.12.) */
  function steady(b, npc) {
    const p = pl(), full = p.stats.maxHitpoints, m = blow(npc); if (p.food.currentSlot.quantity > 0 && m < full || p.hitpoints > Math.min(Math.max(m * 2.5, full * 0.5), full - 1) && p.hitpoints > m) return true
    if (cook(b) || aside(b, Math.min(1, m * 3 / full))) return false; wait = Date.now() + 5000; S.note = 'a_heal'; if (Date.now() - dry > 60000) { dry = Date.now(); recalc() } return false
  }
  /* too few hitpoints and no food: what there is of raw food is cooked, until it heals all hitpoints twice */
  const hits = new Map(); let brew = null
  function cook(b) {
    const s = game.cooking, p = pl(); if (!s || b.money || b.stock) return false
    if (!brew) {
      const goals = new Set(S.goals.map((g) => g.item)), heals = (a) => p.getFoodHealing(a.product) * (a.baseQuantity || 1) / a.baseInterval, l = s.actions.filter((a) => a.product instanceof FoodItem && a.level <= s.level && heals(a) > 0 && !goals.has(a.product.id) && (!a.requirements || game.checkRequirements(a.requirements)) && a.itemCosts.length && a.itemCosts.every((z) => !goals.has(z.item.id) && qty(z.item) >= z.quantity * 5)).sort((x, y) => heals(y) - heals(x))
      for (const a of l) { if (!room() && !bank().hasItem(a.product)) continue; if (!free()) return false; s.onRecipeSelectionClick(a); s.onActiveCookButtonClick(a.category); if (game.activeAction === s && s.isActive) { brew = a; break } } if (!brew) return false
    }
    S.note = 'a_cook'; const full = qty(brew.product) * p.getFoodHealing(brew.product) >= p.stats.maxHitpoints * 2; if (full || game.activeAction !== s) { brew = null; free(); return false } return true
  }
  /* or else a later step that takes no hitpoints goes ahead, for as long as they need to come back (1 % in 10 seconds) */
  function aside(b, to = 0.6) {
    const p = pl(), i = around({ ...S.plan, ptr: S.plan.blocks.indexOf(b) }, true); if (i < 0) return false
    detour(b, { why: 'y_heal' }, Math.max(60, 1000 * (Math.max(0.6, to) - p.hitpoints / p.stats.maxHitpoints))); return true
  }

  /* the charges of the gloves can be used up a little before the step ends, since the plan counts in means: one more pack then, once in a step. With another pair for the end of the step they are meant to run out */
  function refill(b, part) {
    if (part > 0.98 || refilled === key) return; const l = b.gear || [], off = G.spare(l, b.passive), id = l.find((x) => G.charged(x) && !(game.itemCharges.getCharges(G.item(x)) > 0)); if (!id || off.length) return
    const i = G.item(id), p = game.shop.purchases.find((x) => x.contains.itemCharges && x.contains.itemCharges.item === i), z = (b.needs || []).find((x) => x[0] === id); if (z && p && z[1] * (1 - part) < p.contains.itemCharges.quantity / 4) return      // a pack for a few last actions (Gem Gloves: 500'000 GP) is not worth it, the next search sees what is missing
    if (p && game.gp.amount >= gpOf(p, 1) && buy(p, 1)) refilled = key
  }

  /* ---- while it runs */
  function keep(b, part) {
    const k = G.skill(b.skill); if (b.kind === 'combat') {
      const c = game.combat, p0 = pl(); if (c.loot && c.loot.drops && c.loot.drops.length) c.loot.lootAll(); if (b.task) roll(b); if (b.tasks) { hunt(b); const z = c.selectedMonster && same(b, c.selectedMonster); if (z) b = { ...b, ...z } }
      if (c.paused) { const x = b.parts && phase(b); if (!x || dress(x)) { c.resumeDungeon(); guard() } }
      else if (!b.dungeon) { dismiss(stacks(b)); equip((b.gear || []).concat(piles(b)), true, b.passive); prayers(b.prayers) } else if (!b.parts) { outfit(b); prayers(b.prayers) } else outfit(b, phase(b)); if (!b.parts) stance(b)
      if (!fixed()) food(b); else if (b.dungeon && !b.parts && c.areaProgress === 0 && healing(p0.food.currentSlot.item, b) < perRun(b) * 0.95) c.stop()      // before the next run: another kind of food
    } else { supply(b, part); refill(b, part); dismiss(stacks(b)); equip((b.gear || []).concat(piles(b)), true, b.passive); if (b.skill === 'melvorD:Thieving') { food(b); thief(b) } if (b.skill === 'melvorD:Cooking') beside(b); if (b.turns && game.mining.isActive && game.mining.selectedRock && game.mining.selectedRock.isRespawning) turn() } potion(dose(b), b.kind === 'combat' ? game.combat : k); if (b.skill === 'melvorD:Firemaking' && b.kind !== 'combat') fire(b); pool(b)
  }
  /* chests and tokens count at once in the plan. Of a chest that is a goal as many stay as the goals ask for, all others are opened */
  function open() {
    const kept = new Map(); for (const g of G.plain(S.goals)) if (g.t === 'item') kept.set(g.item, (kept.get(g.item) || 0) + g.qty)
    for (const i of new Set([...G.chests().map(G.item), ...[...bank().items.keys()].filter((i) => i instanceof OpenableItem && /_Enhancement_Scroll/.test(i.id))])) if (i && qty(i) > (kept.get(i.id) || 0) && !bank().lockedItems.has(i) && bank().maximumSlots > bank().occupiedSlots) try { bank().processItemOpen(i, Math.floor(qty(i) - (kept.get(i.id) || 0))) } catch { /* the first find has no place in the bank: next time */ }
    for (const i of G.readings().map(G.item)) if (i && qty(i) > 0 && !G.isRead(i.id)) bank().readItemOnClick(i); const tok = G.item(G.TOKEN); if (tok && qty(tok) > 0 && !S.goals.some((g) => g.t === 'item' && g.item === tok.id)) { const n = qty(tok) - owed(); if (n > 0) bank().claimItemOnClick(tok, n) }
    const [cr, ...two] = G.crown().map(G.item), up = cr && upgradeOf(cr); if (up && G.stock().get(cr.id) === undefined && two.every((i) => i && qty(i) > 0 && !S.goals.some((g) => g.t === 'item' && g.item === i.id)) && bank().getMaxUpgradeQuantity(up) >= 1) bank().upgradeItemOnClick(up, 1)      // the crown of its two parts
    for (const i of [...bank().items.keys()]) if (i instanceof MasteryTokenItem && !bank().lockedItems.has(i) && i.skill.hasMastery && i.skill.isUnlocked !== false && i.skill.getMasteryPoolXP(i.realm) < 0.98 * i.skill.getMasteryPoolCap(i.realm)) bank().claimMasteryTokenOnClick(i, qty(i))
  }
  /* mastery pool, the same rules as in the planner. Only what is above the last checkpoint (95 % of the pool as it is without bonuses) is spent, so that no bonus is lost, and only for whole levels, as with the button of the game.
     The masteries of the goal in their order: one that the pool can pay for later on is waited for, one that costs more than can ever be free is left out. Without such goals the running action up to its next useful level.
     Everything is read from the game each time: other mods may spend the pool or let it grow beyond 100 % */
  /* spending goes down to 95 %. A goal for the pool itself keeps more, once no mastery is waiting for it any more */
  function lowest(b, k, r) {
    const base = k.getBaseMasteryPoolCap(r), g = S.goals.filter((x) => x.t === 'pool' && x.skill === b.skill).map((x) => x.pct), l = S.plan.masteries && S.plan.masteries[b.skill] || []; if (!g.length) return 0.95 * base
    return b.cond && b.cond.t === 'fill' || !l.some(([id, x]) => { const a = k.actions.getObjectByID(id); return a && k.getMasteryXP(a) < x }) ? Math.max(0.95, ...g.map((x) => x / 100)) * base : 0.95 * base
  }
  function pool(b) {
    const k = G.skill(b.skill), c = b.cond || {}; if (!k || !k.hasMastery || b.kind === 'altmagic' || c.t === 'fill') return; const r = realm(), low = lowest(b, k, r), get = () => k.getMasteryPoolXP(r) - low, top = Math.max(k.getMasteryPoolCap(r) - low, get()), l = S.plan.masteries && S.plan.masteries[b.skill]
    const cost = (a) => { const n = k.getMasteryLevel(a); return n >= 99 ? Infinity : Math.ceil(G.xpFor(n + 1) + 1 - k.getMasteryXP(a)) }, pay = (a) => { const q = cost(a); if (!(q > 0 && q <= get())) return false; k.exchangePoolXPForActionXP(a, q); return true }
    if (G.feeds(b)) { const a = k.actions.getObjectByID(c.action); if (a) while (k.getMasteryXP(a) < c.xp - 0.01 && pay(a)); return }      // this action only fills the pool, for the mastery of another one
    const run = b.act ? b.act.split('&').map((id) => G.action(b.skill, id)) : [], o = (b.ord || []).map(([id, x, need, h]) => [k.actions.getObjectByID(id), x, need, h]).filter((v) => v[0])
    for (;;) {      // the pool waits for this mastery: nothing else gets any of it, only when it is quite full while another action runs the next one gets a single level
      const w = o.find(([a, x, need]) => k.xp >= need && k.getMasteryXP(a) < x); if (!w || !w[3]) break; if (pay(w[0])) continue; if (get() < top - 2 || run.includes(w[0])) return
      for (const [id, x, need] of [...b.ord, ...(l || [])]) { const a = k.actions.getObjectByID(id); if (a && a !== w[0] && k.xp >= need && k.getMasteryXP(a) < x && pay(a)) return } return
    }
    if (l && l.length && top < G.xpFor(99) - G.xpFor(98)) {      // skills with few masteries (`scarce` in planner.js): the high levels cost more than can ever be free, only the running action can be paid there shortly before each level. The cheap levels of the others wait for a full pool
      let L = 1; while (L < 99 && G.xpFor(L + 1) - G.xpFor(L) <= top) L++; const xl = G.xpFor(L), z = l.map(([id, x, need]) => [k.actions.getObjectByID(id), x, need]).filter((v) => v[0]); let cheap = 0, open = 0; for (const [a, x, need] of z) { const y = k.getMasteryXP(a); if (y < x) { open += x - y; if (y < xl && k.xp >= need) cheap += Math.min(xl, x) - y } }
      if (cheap < open / 6) {
        for (const a of b.act ? b.act.split('&').map((id) => G.action(b.skill, id)) : []) { const v = a && z.find((y) => y[0] === a); if (v) while (k.getMasteryXP(a) < v[1] && pay(a)); } if (get() < top - 2) return
        for (const [id, x, need] of [...(b.ord || []), ...l]) { const a = k.actions.getObjectByID(id); if (a && k.xp >= need && k.getMasteryXP(a) < x && pay(a)) return } return
      }
    }
    if (l && l.length) { for (const [id, x, need] of [...(b.ord || []), ...l]) { const a = k.actions.getObjectByID(id); if (!a || k.xp < need) continue; while (k.getMasteryXP(a) < x && pay(a)); if (k.getMasteryXP(a) < x && cost(a) <= top) return } return }
    if (!b.pool) return; const mm = S.meta.mm[b.skill]; if (!b.act || !mm) return; for (;;) { const a = b.act.split('&').map((id) => G.action(b.skill, id)).filter((x) => x && mm[k.getMasteryLevel(x)]).sort((x, y) => cost(x) - cost(y))[0]; if (!a || !pay(a)) return }
  }

  /* ---- staying alive */
  /* the hardest hit of a victim, with the resistance as in the game */
  const blow = (n) => Math.floor(Math.floor(n.maxHit * numberMultiplier) * (1 - pl().stats.getResistance(game.normalDamage) / 100))
  function threat() {
    if (game.activeAction === game.combat) {      // the attack that comes next is known from the moment its timer starts (guard is asked again then). A tenth of the hitpoints is for damage over time
      const e = game.combat.enemy, p = pl(); if (e.hitpoints <= 0) return 0; const least = p.stats.maxHitpoints * 0.1; if (e.nextAction === 'Nothing') return least
      const plain = e.stats.maxHit * (1 - Math.min(95, p.stats.getResistance(e.damageType)) / 100); try { const m = e.getAttackMaxDamage(e.nextAttack || game.normalAttack); return Math.max(least, e.nextAttack && e.nextAttack !== game.normalAttack ? m : Math.max(m, plain)) } catch { return Math.max(least, plain) }
    }
    const t = game.thieving; return t && game.activeAction === t && t.currentNPC ? blow(t.currentNPC) : 0
  }
  /* Eating starts the own attack anew, as with the button of the game. Right after the own attack nothing is lost by it, so there it eats ahead (`snack`). In between it eats only when a hit really is deadly, right before it (`save`, as the
     auto eat mods do). Without food, or where not even all hitpoints are enough, the fight is left as soon as a hit could kill (`guard`) */
  let meal = false
  const bite = (p) => { const h = p.hitpoints; meal = true; try { p.eatFood(1, true) } finally { meal = false } return p.hitpoints > h }
  /* food in the hand: another kind that is carried, else (between fights) one from the bank */
  function armed(p) {
    if (p.food.currentSlot.quantity > 0) return true; if (fixed()) return p.modifiers.autoSwapFoodUnlocked > 0 && game.settings.enableAutoSwapFood && p.food.slots.some((s) => s.quantity > 0)
    const k = p.food.slots.findIndex((s) => s.quantity > 0); if (k >= 0) p.selectFood(k); else food(S.plan && S.plan.blocks[S.plan.ptr] || early || {}); return p.food.currentSlot.quantity > 0
  }
  function save(amount) {
    if (meal || !safely()) return; const p = pl(), full = p.stats.maxHitpoints, m = p.hitpoints <= amount ? threat() : 0      // what comes in is never more than the hitpoints that are left. The own attack starts anew anyway, so it eats up: else the next hit is deadly again and the own attack never comes
    for (let n = 0; n < 60 && p.hitpoints > 0 && p.hitpoints < full && (p.hitpoints <= amount || n > 0 && (p.hitpoints <= amount + 2 * m || p.hitpoints + p.getFoodHealing(p.food.currentSlot.item) <= full)) && armed(p); n++) if (!bite(p)) break
  }
  function snack() {
    const p = pl(), c = game.combat; if (meal || !safely() || game.activeAction !== c || c.paused || !c.fightInProgress || p.isAttacking) return; const m = threat(); if (!(m > 0) || p.hitpoints <= 0) return
    for (let n = 0; n < 60 && p.hitpoints < p.stats.maxHitpoints && (p.hitpoints <= m || p.hitpoints <= 2 * m && p.food.currentSlot.quantity > 0 && p.hitpoints + p.getFoodHealing(p.food.currentSlot.item) <= p.stats.maxHitpoints) && armed(p); n++) if (!bite(p)) break
  }
  function guard() {
    if (meal || !safely() || game.activeAction === game.combat && (game.combat.paused || !game.combat.fightInProgress)) return      // (no enemy yet: the last one is still known then. In a dungeon that waits, what is put on for the next enemy counts, not what was worn for the last one)
    const p = pl(), m = threat(); if (m > 0 && game.activeAction === game.combat && game.combat.enemy.monster) { const i = game.combat.enemy.monster.id; hits.set(i, Math.max(hits.get(i) || 0, m)) } if (!(m > 0) || p.hitpoints <= 0 || p.hitpoints > m) return; if (m >= p.stats.maxHitpoints || !armed(p)) flee = true
  }
  /* A foe that takes hitpoints away for good in the course of a fight (Affliction): the plan counts on leaving it once so many percent are gone (b.flee) and on starting anew, long before a hit could kill. That is part of the step and no danger */
  let most = 0, planned = false, clad = ''
  function wane() {
    const b = S.plan && S.plan.blocks[S.plan.ptr]; if (!b || b.kind !== 'combat') return; const x = phase(b), h = pl().stats.maxHitpoints; if (!x || !(x.flee > 0)) return
    const k = pl().equipment.equippedArray.map((e) => (e.quantity > 0 ? e.item.id : '')).join(); if (k !== clad) { clad = k; most = 0 }      // other gear can bring other hitpoints
    most = Math.max(most, h); if (h < most * (1 - (x.flee + 0.5) / 100)) flee = planned = true
  }
  ctx.patch(CombatManager, 'onEnemyDeath').after((r) => { const b = S.plan && S.plan.blocks[S.plan.ptr]; if (b && !b.dungeon && pl().food.currentSlot.quantity > 0) fled = wentOut = 0; return r })      // a long step leaves a fight now and then: only several times in a row, without a kill, is a danger
  ctx.patch(Player, 'damage').before((amount) => { try { save(amount) } catch (e) { console.warn('[Goal Planner]', e) } })
  ctx.patch(Player, 'damage').after(() => { try { guard() } catch (e) { console.warn('[Goal Planner]', e) } })
  ctx.patch(Player, 'queueNextAction').before(() => { try { snack() } catch (e) { console.warn('[Goal Planner]', e) } })
  ctx.patch(Character, 'queueNextAction').after(function () { if (this === game.combat.enemy) try { guard() } catch (e) { console.warn('[Goal Planner]', e) } })
  const safe = (C, who) => ctx.patch(C, 'activeTick').replace(function (o, ...a) {
    if (on()) ours = true; if (safely()) { if (who === 'combat' && game.combat.fightInProgress && !game.combat.paused && game.combat.enemy.monster !== mon) { mon = game.combat.enemy.monster; try { guard() } catch { /* no enemy yet */ } } else if (who === 'combat' && game.combat.fightInProgress && !game.combat.paused && !flee) try { wane(); if (!flee) guard() } catch { /* no enemy now */ }      // at every tick: a stun, a slow or lost hitpoints can make the hit deadly that is already on its way
      else if (who === 'thieving' && !flee) guard()      // hitpoints can shrink with other gear as well
      if (flee && !(who === 'thieving' && this.isStunned)) { flee = false; if (this.stop() !== false) { if (planned) { planned = false; most = 0 } else fled++; return } flee = true } } return o(...a)
  })
  safe(CombatManager, 'combat'); safe(Thieving, 'thieving')

  /* ---- a change of the step. A step that a new plan has put into the list or moved has to stay where it is for S.settle seconds before it is started or bought, counted from the new plan on; while plans keep changing it is no longer than four times that. A step that was already the next one follows at once (kko 26.12.). What cannot be taken back also waits until the plan is no first draft any more. Purchases in a row and the step after them count as one change */
  let took = '', known = null, ages = [], began = 0, sure = '', ran = null, okay = new Set(), work = ''
  const mark = (b) => `${b.k}|${b.kind === 'combat' ? b.mon || b.dungeon || (b.tasks ? 'tasks' : '') : b.act || b.item || (b.own || []).join() || (b.slots ? 'slots' : b.raze)}`, final = (b) => b.k === 'buy' || (b.mats || []).length > 0 || (b.sells || []).length > 0
  /* since when each step of the list is at its place. A new plan is compared with what was left of the one before, from the running step on: up to the first difference nothing has changed. Several purchases in a row can change places */
  function listed(p) {
    const now = Date.now(); if (known && known.p === p) { known.ptr = p.ptr; return }
    const names = (l) => { const o = l.map(mark); for (let i = 0; i < l.length; i++) if (l[i].k === 'buy') { let j = i; while (j < l.length && l[j].k === 'buy') j++; o.splice(i, j - i, ...o.slice(i, j).sort()); i = j } return o }
    const l = names(p.blocks.slice(p.ptr)), old = known ? names(known.p.blocks.slice(known.ptr)) : []; const was = known ? ages.slice(known.ptr) : [], near = (o) => { const n = o.findIndex((x) => !x.startsWith('buy|')); return o.slice(0, n < 0 ? o.length : n + 1).indexOf(took) }, k = near(old); if (k >= 0 && near(l) < 0) { old.splice(k, 1); was.splice(k, 1) }      // the running step was finished just before
    const next = new Array(p.blocks.length).fill(now); for (let i = 0; i < l.length && l[i] === old[i]; i++) next[p.ptr + i] = was[i]; ages = next; known = { p, ptr: p.ptr }
  }
  function settled(b, p) {
    listed(p); const was = sure, s = mark(b), now = Date.now(), l = p.blocks.slice(p.ptr), n = l.findIndex((x) => x.k !== 'buy'), since = Math.max(...ages.slice(p.ptr, p.ptr + (n < 0 ? l.length : n) + 1)); if (s !== sure) sure = ''
    if (b.k === 'buy' && S.firm && n > 0 && mark(l[n]) === work && l.slice(0, n).every((x) => x.item && !x.slots && (l[n].needs || []).some((z) => z[0] === x.item))) { took = s; began = 0; okay = new Set(l.slice(0, n + 1).map(mark)); return true }      // new material for the action that goes on afterwards: no change of the activity, so no pause
    if (s === took) { began = 0; ran = b; return true } if (okay.delete(s)) { took = s; ran = b; if (was) sure = s; return true }
    if (b.k !== 'buy' && G.activity(b).state === 'match' && (S.firm || !final(b))) { took = s; began = 0; ran = b; return true }      // it runs already, for example after loading the game
    if (!began) { began = Math.max(since, now - 1000); okay.clear() } const span = 1000 * S.settle, left = Math.min(since + span, began + (game.activeAction ? 4 : 1) * span) - now, draft = !S.firm && final(b); if (left <= 0 && !draft && now - since >= span) sure = s      // sure: it was the next one long enough, no new search has to be waited for. A list that changes again and again: at most four times the span, and only once as long as nothing runs
    if (left > 0 || draft) { S.note = left > 0 ? 'a_wait' : 'a_firm'; S.hold = Math.ceil(left / 1000); rest(p); return false }
    took = s; began = 0; ran = b; okay = new Set(); if (b.k === 'buy') for (const x of p.blocks.slice(p.ptr + 1)) { okay.add(mark(x)); if (x.k !== 'buy') break } return true
  }
  /* until then the activity of the step before goes on, unless it uses up what the plan still needs or is a fight that only its own step makes safe */
  function rest(p) {
    const a = game.activeAction; if (!a || !ran || G.activity(ran).state !== 'match') return; const need = new Set(p.blocks.slice(p.ptr).flatMap((x) => (x.needs || []).map((z) => z[0])))
    if (ran.kind === 'combat' && (ran.flee || ran.dungeon) || (ran.needs || []).some((z) => need.has(z[0])) || stacks(ran).some((i) => need.has(i))) a.stop()
  }

  /* ---- once a second */
  function tick() {
    if (!on() || loadingOfflineProgress || game.isGolbinRaid || Date.now() < wait) return; const p = S.plan, b = p.blocks[p.ptr]; if (!b) { if (p.masteries) for (const s in p.masteries) pool({ skill: s }); if (Date.now() - dry > 60000) { dry = Date.now(); recalc() } return }      // all that is left is paid from the mastery pool
    if (barred(b)) { const i = around(p); if (i < 0) { S.note = 'a_retry'; if (Date.now() - dry > 120000) { dry = Date.now(); recalc() } return } p.ptr = i; p.base = null; changed(); return } if (S.skip && !barred(S.skip.b)) S.skip = null
    if (!settled(b, p)) return; if (b.k === 'do') work = mark(b)
    if (S.state === 'work' && !sure && !(p.id === S.id && (S.done > 0 || S.info.elapsed > Math.min(20, S.budget / 4)))) return      // a plan for the present state has to be there; the very first one gets a moment to improve
    if (p.rough && !sure && S.state === 'work' && Date.now() - S.began < 300000) { S.note = 'a_sort'; return }      // what the plan starts with is about to change
    const k = `${b.k}|${b.act || b.item || b.own}|${b.cond ? JSON.stringify(b.cond) : ''}`; if (k !== key) { key = k; fails = 0; fled = 0; ready = null; wentOut = 0; earn = 0; want = null; brew = null; settings(b) } S.note = ''
    if (Date.now() - slow > 10000) { slow = Date.now(); if (b.money) for (const [i, q] of spare()) sell(i, q); if (!room()) { S.note = 'a_full'; if (Date.now() - full > 600000) { full = Date.now(); recalc(); return } } open(); if (S.firm && farm.expand(surplus())) recalc() }      // a full bank: the plan gets the chance to buy slots for what it needs
    if (b.dungeon) { const n = G.clears(b.dungeon); if (n !== cleared) { cleared = n; fled = 0; wentOut = 0 } }
    if (fled > 2) { fled = 0; if (wentOut++) { wentOut = 0; return detour(b, { why: 'y_danger' }) } recalc(); return }
    if (earn) { if (bridge()) return; earn = 0 }
    if (want) { if (bring()) return; want = null }
    if (brew) { if (cook(b)) return; brew = null }
    if (lost(b) && !room()) { const p = purchase(G.SLOT); earn = p ? gpOf(p, 1) : 0; if (earn && bridge()) { S.note = 'a_slot'; return } earn = 0; if (free()) S.note = 'a_full'; return }      // a slot is earned first
    if (b.k === 'buy') { const z = (b.herbs || []).find(([i, q]) => G.item(i) && qty(G.item(i)) < q); if (z) return detour(b, { why: 'y_herb', i: z[0], n: Math.ceil(z[1] - qty(G.item(z[0]))) }); if (!shop(b)) { earn = short(b); return failed(b) } fails = 0; return }
    if (b.dungeon === G.EVENT) { const r = event(b); if (r === false) failed(b); else if (r) fails = 0; return } if (b.kind === 'combat' && game.combat.isEventActive) return pause('a_event')      // the game allows no other fight as long as the event is on
    const part = G.progress(b, p.base || (p.base = G.baseline(b))).part
    if ((out(b) || part < 0.98 && dips(b) || chance(b) && !dose(b)) && Date.now() - dry > 60000) { dry = Date.now(); recalc(); return }
    if (G.activity(b).state === 'match') { if (ready !== b) { ready = b; keep(b, part); slow = slow || Date.now() } else if (Date.now() - (b._t || 0) > 3000 || game.combat.paused) { if (unlucky(b)) return; Object.defineProperty(b, '_t', { value: Date.now(), writable: true, configurable: true, enumerable: false }); keep(b, part) } fails = 0; return }
    const r = start(b); if (r === null) return; ready = null; if (G.activity(b).state === 'match') { fails = 0; ready = b } else { earn = short(b); want = earn ? null : lacking(b); if (want && bring()) return; failed(b) }
  }
  function failed(b) { fails++; if (fails === 4 || fails === 12) recalc(); if (fails > 20) { const m = b.k === 'do' && lacking(b); detour(b, m ? { why: 'y_lack', i: m.item.id, n: m.n } : cause || { why: 'y_other' }) } }
  /* a step that cannot be done is put off for ten minutes, and the first later one that can be done goes ahead: it never stands still for want of the player. S.skip: which one, and why */
  /* bad luck: three times as many tries as planned, ten minutes more, and still nothing. Another step goes ahead for an hour, if there is one, then it is tried again */
  function unlucky(b) {
    const n = b.n > 0 ? G.dry(b) : 0; if (n < Math.max(30, 3 * b.n) || (n - b.n) * b.dt / b.n < 600 || around({ ...S.plan, ptr: S.plan.blocks.indexOf(b) }, false) < 0) return false
    G.finished(b); detour(b, { why: 'y_luck', i: b.cond.item, n }, 3600); return true
  }
  const off = new Map(), barred = (b) => (off.get(mark(b)) || 0) > Date.now()
  function detour(b, x, sec = 600) { off.set(mark(b), Date.now() + sec * 1000); S.skip = { ...x, b }; fails = 0; fled = 0; earn = 0; want = null; cause = null; dry = 0; changed() }
  function can(b) {
    if (b.k !== 'do' || barred(b) || b.dungeon === G.EVENT) return false; if (G.activity(b).state === 'match') return true; if (!stocked(b)) return false
    if ((b.needs || []).some(([id, q]) => q >= 1 && !(b.easy && [b.pot, ...stacks(b)].includes(id)) && !(b.mats || []).some((m) => m[0] === id) && G.item(id) && qty(G.item(id)) < Math.max(1, Math.min(q, q / Math.max(1, b.n))))) return false
    if (b.kind === 'combat') return !b.dungeon && !b.tasks && (b.gear || []).every((id) => { const i = G.item(id); return i && (qty(i) > 0 || worn(i)) }) && game.checkRequirements(game.getMonsterArea(game.monsters.getObjectByID(b.mon))?.entryRequirements || [])
    if (b.kind === 'course') return true; const a = G.action(b.skill, b.act.split('&')[0], b.kind), s = b.kind === 'altmagic' ? game.altMagic : G.skill(b.skill); return !!a && a.level <= s.level && !lacking(b)
  }
  function around(p, calm = S.skip && S.skip.why === 'y_heal') { const l = p.blocks.map((b, i) => [b, i]).slice(p.ptr + 1).filter((z) => can(z[0]) && !(calm && (z[0].kind === 'combat' || z[0].skill === 'melvorD:Thieving'))), z = l.find((z) => G.activity(z[0]).state === 'match') || l.find((z) => z[0].kind !== 'combat') || l[0]; return z ? z[1] : -1 }
  return {
    LOW, claim, chores, surplus, tick() { try { if (S.plan) listed(S.plan); tick() } catch (e) { console.error('[Goal Planner] auto', e); if (++fails > 20) { const b = on() && S.plan.blocks[S.plan.ptr]; if (b) detour(b, { why: 'y_error', e: String(e.message || e) }) } } },
    /* the hours offline are played before the plan is loaded: what the automatic left running is protected there as well. b: its step */
    watch(b) { ours = true; early = b },
    /* the goals are reached and the last action goes on: gloves with charges and, outside of fights, tablets would be used up for nothing */
    over() { try { equip([]); if (game.activeAction !== game.combat) dismiss([]) } catch (e) { console.error('[Goal Planner] over', e) } },
    set(v) { off.clear(); S.skip = null; took = ''; sure = ''; began = 0; ran = null; work = ''; okay.clear(); if (!v) settings(null); S.auto = v; S.why = null; fails = 0; fled = 0; wait = 0; key = ''; changed() }, cash,
  }
}
