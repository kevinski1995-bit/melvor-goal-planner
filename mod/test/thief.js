'use strict'
/* node mod/test/thief.js (ZIP=other file): a thief for GP eats from the stock of the bank, a full bank included, and without any food it is not sent off with hitpoints that one hit can take (kko 29.12.). Demo, fresh character. Thieving is not part of the demo and stays locked: victim and startThieving are stand-ins that only note with what the mod would have started */
const { open, start } = require('./game.js'), { loadMod, S, wait, ok, zip, result } = require('./live.js')
;(async () => {
  const { browser, page, errors } = await open(); await loadMod(page, process.env.ZIP || zip); await start(page); await wait(page, 'S => S.state === "idle"')
  await page.evaluate(() => {
    const G = mod.api.goalPlanner, item = (n) => game.items.getObjectByID('melvorD:' + n), bank = game.bank, p = game.combat.player; game.skills.getObjectByID('melvorD:Hitpoints').addXP(60000)
    for (const [n, q] of [['Chicken', 1327]]) bank.addItem(item(n), q, true, true, true)
    for (const i of game.items.allObjects) { if (bank.occupiedSlots >= bank.maximumSlots) break; if (i.namespace === 'melvorD' && !(i instanceof FoodItem) && !(i instanceof EquipmentItem) && !bank.hasItem(i) && i.type === 'Seeds') bank.addItem(i, 1, true, true, true) }
    window.log = []; const t = game.thieving, man = { id: 'test:Bob', name: 'Bob', media: '', level: 1, maxHit: 14, currencyDrops: [] }; window.who = man.id; t.actions.getObjectByID = (id) => (id === man.id ? man : undefined); t.areas.find = () => ({ npcs: [man] }); t.startThieving = (a, n) => log.push({ npc: n.id, food: p.food.currentSlot.quantity > 0 ? p.food.currentSlot.item.id : '', kinds: p.food.slots.filter((s) => s.quantity > 0).length, hp: p.hitpoints, hit: n.maxHit * numberMultiplier, free: bank.maximumSlots - bank.occupiedSlots })
    G.state().goals.push({ t: 'level', skill: 'melvorD:Woodcutting', level: 40 })
    window.low = () => { p.food.slots.forEach((z, k) => { if (z.quantity > 0) { p.selectFood(k); p.unequipFood() } }); for (const i of [...bank.items.keys()]) if (i instanceof FoodItem) bank.removeItemQuantity(i, 1e9, true); p.setHitpoints(116) }
    p.setHitpoints(116); window.full = bank.maximumSlots - bank.occupiedSlots; G.act.auto(true)
  })
  await wait(page, 'S => S.plan && S.plan.blocks.some((b) => b.skill === "melvorD:Woodcutting")', 120000)
  await page.evaluate(() => { let w; setInterval(() => { const S = mod.api.goalPlanner.state(), p = S.plan; if (!p) return; w = w || p.blocks.find((b) => b.skill === 'melvorD:Woodcutting'); if (!p.mine) S.plan = { ...p, mine: true, ptr: 0, blocks: [{ k: 'do', kind: 'skill', skill: 'melvorD:Thieving', act: who, n: 1000, dt: 4000, xp: 1, gear: [], prayers: [], money: true, food: ['melvorD:Beef_Pie', 'melvorD:Chicken'], needs: [['melvorD:Chicken', 224], ['melvorD:Beef_Pie', 34]], mats: [], sells: [], cond: { t: 'gp', qty: 500196 } }, { ...w, gear: [], needs: [], tabs: [], cond: { t: 'xp', skill: 'melvorD:Woodcutting', xp: 1e6, level: 80 } }] } }, 5) })
  await page.waitForFunction('log.length > 0', null, { timeout: 60000 }).catch(() => {}); const a = await page.evaluate(() => ({ full, first: log[0], hp: game.combat.player.stats.maxHitpoints })); console.log(JSON.stringify(a))
  ok(a.full <= 0, 'the bank is full'); ok(a.first && a.first.food, 'eats from the stock'); ok(a.first && a.first.free > 0, 'food that is carried frees slots of the bank')
  await page.evaluate(() => { low(); log.length = 0; window.iv = setInterval(low, 50) }); await wait(page, 'S => S.skip && S.skip.why === "y_heal" && game.activeAction === game.woodcutting', 60000).catch(() => {}); const b = await page.evaluate(() => ({ n: log.length, worst: log[0], why: mod.api.goalPlanner.state().skip && mod.api.goalPlanner.state().skip.why })); console.log(JSON.stringify(b))
  ok(b.n === 0, 'not sent off without food and with 116 hitpoints'); ok(b.why === 'y_heal', 'another step goes ahead meanwhile')
  ok(!errors.length, 'no errors ' + errors.join(' | ')); await browser.close(); process.exit(result() ? 1 : 0)
})().catch((e) => { console.log(e); process.exit(1) })
