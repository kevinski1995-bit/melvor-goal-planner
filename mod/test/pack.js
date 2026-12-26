'use strict'
/* node mod/test/pack.js (ZIP=other file): the game sells no bundle whose goods find no place. Then places are made first, and without GP for them the step is put off, it does not count as done. Demo, fresh character; the bundle is a real one of the shop, its price is changed to GP */
const { open, start } = require('./game.js'), { loadMod, S, wait, ok, zip, result } = require('./live.js')
;(async () => {
  const { browser, page, errors } = await open(); await loadMod(page, process.env.ZIP || zip, 1); await start(page); await wait(page, 'S => S.state === "idle"')
  const info = await page.evaluate(() => {
    const G = mod.api.goalPlanner, p = game.shop.purchases.allObjects.find((p) => p.contains.items.length >= 4 && !p.contains.itemCharges) || game.shop.purchases.allObjects.find((p) => p.contains.items.length === 1 && p.allowQuantityPurchase); window.pk = p
    if (p.contains.items.length < 4) p.contains.items = ['Bronze_Arrows', 'Topaz_Bolts', 'Light_Rune', 'Lobster', 'Magic_Bones'].map((n) => ({ item: game.items.getObjectByID('melvorD:' + n), quantity: 100 })).filter((z) => z.item)
    p.purchaseRequirements = []; const o = game.shop.getPurchaseCosts; game.shop.getPurchaseCosts = function (x, n) { if (x !== p) return o.call(this, x, n); const c = new Costs(game); c.addGP(10 * n); return c }
    window.full = (n) => { for (const i of game.items.allObjects) { if (game.bank.maximumSlots - game.bank.occupiedSlots <= n) break; if (i instanceof EquipmentItem || i instanceof FoodItem || game.bank.items.has(i) || !i.name || p.contains.items.some((z) => z.item === i)) continue; game.bank.addItem(i, 500000, true, true, true); game.bank.lockedItems.add(i) } }
    G.state().goals.push({ t: 'level', skill: 'melvorD:Woodcutting', level: 40 }); G.act.auto(true); return [p.id, p.contains.items.length]
  }); console.log(info.join())
  await wait(page, 'S => S.plan && S.plan.blocks.some((b) => b.skill === "melvorD:Woodcutting") && game.activeAction', 120000)
  await page.evaluate(() => { full(2); game.gp.set(50); const S = mod.api.goalPlanner.state(); let w; setInterval(() => { const p = S.plan; if (!p) return; w = w || p.blocks.find((b) => b.skill === 'melvorD:Woodcutting'); if (!p.mine) S.plan = { ...p, mine: true, ptr: 0, blocks: [{ k: 'buy', item: 'pack:' + pk.id, qty: 1, until: 1, gp: 0, sells: [], cost: [] }, { ...w, gear: [], needs: [], tabs: [], cond: { t: 'xp', skill: 'melvorD:Woodcutting', xp: 1e6, level: 80 } }] } }, 5) })
  await page.waitForTimeout(12000); const a = await page.evaluate(() => { const S = mod.api.goalPlanner.state(); return { packs: S.packs, got: pk.contains.items.filter((z) => game.bank.getQty(z.item) > 0).length, gp: game.gp.amount } }); console.log(JSON.stringify(a)); ok(!(a.packs && a.packs['pack:' + info[0]]) && !a.got, 'not counted as bought when nothing came')
  await wait(page, 'S => S.skip && S.skip.why === "y_full" && game.activeAction === game.woodcutting', 60000); ok(true, 'the next step goes ahead'); await page.evaluate(() => { game.gp.set(1e6); const G = mod.api.goalPlanner; G.act.auto(false); const S = G.state(); S.plan = { ...S.plan, mine: false }; G.act.auto(true) })
  await wait(page, 'S => S.packs && S.packs["pack:" + pk.id] >= 1', 60000); const b = await page.evaluate(() => pk.contains.items.map((z) => game.bank.getQty(z.item))); console.log(b.join()); ok(b.every((q) => q > 0), 'with GP it makes places and all goods arrive')
  ok(!errors.length, 'no errors ' + errors.join(' | ')); await browser.close(); process.exit(result() ? 1 : 0)
})().catch((e) => { console.log(e); process.exit(1) })
