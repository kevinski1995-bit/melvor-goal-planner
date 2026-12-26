'use strict'
/* node mod/test/chests.js: of a chest that is a goal as many stay as the goal asks for, the others are opened. Demo, fresh character */
const { open, start } = require('./game.js'), { loadMod, S, wait, ok, zip, result } = require('./live.js')
;(async () => {
  const { browser, page, errors } = await open(); await loadMod(page, process.env.ZIP || zip); await start(page); await wait(page, 'S => S.state === "idle"')
  await page.evaluate(() => {
    const g = mod.api.goalPlanner, S = g.state(); window.chest = game.items.allObjects.find((i) => i instanceof OpenableItem && !i.keyItem && S.meta.chests.includes(i.id))
    S.goals.push({ t: 'item', item: chest.id, qty: 5 }, { t: 'level', skill: 'melvorD:Woodcutting', level: 30 }); game.bank.addItem(chest, 12, true, true, true); g.act.plan(); g.act.auto(true)
  })
  await wait(page, 'S => game.bank.getQty(window.chest) < 12', 150000).catch(() => {}); await page.waitForTimeout(12000)
  ok(await S(page, 'S => game.bank.getQty(window.chest) === 5'), 'five chests stay, the others are opened'); ok(!errors.length, 'no errors ' + errors.join(' | ')); await browser.close(); process.exit(result() ? 1 : 0)
})().catch((e) => { console.log(e); process.exit(1) })
