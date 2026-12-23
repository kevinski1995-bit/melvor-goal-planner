'use strict'
/* node mod/test/loot.js (ZIP=other file): with a full bank new loot that is quick to get again is sold, the quickest first, and only then slots are bought.
   The stock from before the plan, big amounts, pieces with a bonus, locked items and what comes in beside the plan stay. Demo, fresh character; the loot is put into the bank by the test */
const { open, start } = require('./game.js'), { loadMod, S, wait, ok, zip, result } = require('./live.js')
;(async () => {
  const { browser, page, errors } = await open(); await loadMod(page, process.env.ZIP || zip); await start(page); await wait(page, 'S => S.state === "idle"')
  const add = (l) => page.evaluate((l) => { for (const [i, q] of l) game.bank.addItem(game.items.getObjectByID('melvorD:' + i), q, true, true, true) }, l), bank = () => page.evaluate(() => ({ free: game.bank.maximumSlots - game.bank.occupiedSlots, max: game.bank.maximumSlots, gp: game.gp.amount, q: Object.fromEntries([...game.bank.items.values()].map((x) => [x.item.localID, x.quantity])) }))
  const old = [['Raw_Sardine', 5], ['Copper_Ore', 5], ['Tin_Ore', 5], ['Oak_Logs', 5], ['Bronze_Bar', 5], ['Potato_Seed', 5]]; await add(old)
  await page.evaluate(() => { mod.api.goalPlanner.state().goals.push({ t: 'level', skill: 'melvorD:Woodcutting', level: 30 }); mod.api.goalPlanner.act.auto(true) })
  await wait(page, 'S => S.plan && S.old && S.mark && S.mark.on', 60000); await page.waitForTimeout(3000)
  const loot = [['Raw_Shrimp', 9], ['Raw_Trout', 3], ['Raw_Salmon', 6], ['Iron_Ore', 90000], ['Amulet_of_Fishing', 1], ['Coal_Ore', 4], ['Bones', 2], ['Shrimp', 4], ['Silver_Ore', 5], ['Willow_Logs', 7], ['Raw_Beef', 8], ['Rune_Essence', 12]]; await page.evaluate(() => { const i = game.items.getObjectByID('melvorD:Coal_Ore'); game.bank.lockedItems.add(i) }); await add(loot)
  let b = await bank(); const extra = ['Raw_Herring', 'Raw_Crab', 'Raw_Lobster', 'Raw_Swordfish', 'Maple_Logs', 'Teak_Logs']; await add(extra.slice(0, Math.max(0, b.free)).map((i) => [i, 11])); const full = await bank(); console.log('full', JSON.stringify(full)); ok(full.free === 0, 'bank full')
  await page.waitForTimeout(14000); const now = await bank(), gone = Object.keys(full.q).filter((i) => !now.q[i]); console.log('sold', gone, JSON.stringify(now), JSON.stringify(await S(page, 'S => [S.note, S.auto, S.why, Object.keys(S.old).length]')))
  ok(now.free >= 2, 'room again'); ok(now.max === full.max, 'no slot bought as long as there is quick loot'); ok(old.every(([i]) => now.q[i] >= 1), 'stock from before stays'); ok(now.q.Iron_Ore === 90000, 'a big amount stays'); ok(now.q.Coal_Ore === 4, 'locked item stays'); ok(!full.q.Amulet_of_Fishing || now.q.Amulet_of_Fishing === 1, 'bonus piece stays'); ok(gone.length && gone.every((i) => loot.concat(extra.map((x) => [x])).some((z) => z[0] === i)), 'only new loot went')
  ok(gone.includes('Bones') || gone.includes('Raw_Trout'), 'the quickest first')
  ok(!errors.length, 'no errors ' + errors.join(' | ')); await browser.close(); process.exit(result() ? 1 : 0)
})().catch((e) => { console.log(e); process.exit(1) })
