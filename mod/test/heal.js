'use strict'
/* node mod/test/heal.js (ZIP=other file): too few hitpoints for the next fight and no food: raw food in the bank is cooked, without any a later step without a fight goes ahead, and the fight follows. Demo, fresh character */
const { open, start } = require('./game.js'), { loadMod, S, wait, ok, zip, result } = require('./live.js')
;(async () => {
  const { browser, page, errors } = await open(); await loadMod(page, process.env.ZIP || zip, 1); await start(page); await wait(page, 'S => S.state === "idle"')
  await page.evaluate(() => {
    const up = (n, x) => game.skills.getObjectByID('melvorD:' + n).addXP(x), G = mod.api.goalPlanner; for (const n of ['Hitpoints', 'Attack', 'Strength']) up(n, 20000)
    window.low = () => { const p = game.combat.player; for (const z of p.food.slots) if (z.quantity > 0) { p.selectFood(p.food.slots.indexOf(z)); p.unequipFood() } for (const i of [...game.bank.items.keys()]) if (i instanceof FoodItem) game.bank.removeItemQuantity(i, 1e9, true); game.combat.stop(); p.setHitpoints(Math.floor(p.stats.maxHitpoints * 0.1)) }
    game.bank.addItem(game.items.getObjectByID('melvorD:Raw_Beef'), 60, true, true, true); G.state().goals.push({ t: 'item', item: 'melvorD:Leather', qty: 5000 }, { t: 'level', skill: 'melvorD:Woodcutting', level: 20 }); low(); G.act.auto(true)
  })
  /* a plan of two steps: the fight, then wood */
  await wait(page, 'S => S.plan && S.plan.blocks.some((b) => b.kind === "combat" && !b.dungeon) && S.plan.blocks.some((b) => b.skill === "melvorD:Woodcutting")', 120000)
  await page.evaluate(() => { const S = mod.api.goalPlanner.state(); let f, w; setInterval(() => { const p = S.plan; if (!p) return; f = f || p.blocks.find((b) => b.kind === 'combat' && !b.dungeon); w = w || p.blocks.find((b) => b.skill === 'melvorD:Woodcutting'); if (!p.mine) S.plan = { ...p, mine: true, ptr: 0, blocks: [{ ...f, mon: 'melvorD:Cow', gear: [], needs: [], food: [], mats: [], money: false, stock: false, cond: { t: 'item', item: 'melvorD:Leather', qty: 5000 } }, { ...w, gear: [], needs: [], tabs: [], cond: { t: 'xp', skill: 'melvorD:Woodcutting', xp: 1e6, level: 80 } }] } }, 5); low() })
  await wait(page, 'S => S.note === "a_cook" && game.activeAction === game.cooking', 60000); ok(true, 'cooks its raw food'); await wait(page, 'S => game.activeAction === game.combat && game.combat.player.food.currentSlot.quantity > 0', 200000); ok(true, 'then fights with it')
  await page.evaluate(() => { game.bank.removeItemQuantity(game.items.getObjectByID('melvorD:Raw_Beef'), 1e9, true); game.combat.player.addXP; window.iv = setInterval(() => { const p = game.combat.player; if (p.food.currentSlot.quantity > 0 || game.activeAction === game.combat) low() }, 200) }); await page.waitForTimeout(3000)
  await wait(page, 'S => S.skip && S.skip.why === "y_heal" && game.activeAction === game.woodcutting', 60000); ok(true, 'without raw food it cuts wood meanwhile')
  await page.evaluate(() => { clearInterval(iv); game.combat.player.setHitpoints(game.combat.player.stats.maxHitpoints) }); ok(!errors.length, 'no errors ' + errors.join(' | ')); await browser.close(); process.exit(result() ? 1 : 0)
})().catch((e) => { console.log(e); process.exit(1) })
