'use strict'
/* node mod/test/gloves.js (ZIP=other file): gloves with charges come off as soon as a new plan does the running step without them, also with a full bank, and other gear stays. The action is not interrupted. Demo, fresh character */
const { open, start } = require('./game.js'), { loadMod, wait, ok, zip, result } = require('./live.js')
;(async () => {
  const { browser, page, errors } = await open(); await loadMod(page, process.env.ZIP || zip, 1); await start(page); await wait(page, 'S => S.state === "idle"')
  const id = await page.evaluate(() => {
    const G = mod.api.goalPlanner, S = window.S = G.state(), it = (i) => game.items.getObjectByID('melvorD:' + i), p = game.shop.purchases.allObjects.find((p) => p.contains.itemCharges), i = window.glove = p.contains.itemCharges.item
    game.bank.addItem(i, 1, true, true, true); game.itemCharges.addCharges(i, 500); game.bank.addItem(it('Bronze_Helmet'), 1, true, true, true); window.on = () => game.combat.player.equipment.checkForItem(i); window.boots = () => game.combat.player.equipment.checkForItem(it('Bronze_Helmet'))
    window.gear = [i.id, 'melvorD:Bronze_Helmet']; let w; setInterval(() => { const p = S.plan; if (!p) return; w = w || p.blocks.find((b) => b.skill === 'melvorD:Woodcutting'); if (w && p.mine !== window.gear) S.plan = { ...p, mine: window.gear, ptr: 0, blocks: [{ ...w, gear: window.gear, late: [], needs: [], tabs: [], cond: { t: 'xp', skill: 'melvorD:Woodcutting', xp: 1e6, level: 80 } }] } }, 5)
    S.goals.push({ t: 'level', skill: 'melvorD:Woodcutting', level: 40 }); G.act.auto(true); return i.id
  }); console.log(id)
  await wait(page, 'S => on() && boots() && game.activeAction === game.woodcutting', 120000); ok(true, 'worn while the plan names them')
  await page.evaluate(() => { for (const i of game.items.allObjects) { if (game.bank.maximumSlots <= game.bank.occupiedSlots) break; if (i instanceof EquipmentItem || i instanceof FoodItem || game.bank.items.has(i) || !i.name || i === game.woodcutting.actions.firstObject.product) continue; game.bank.addItem(i, 5e5, true, true, true) } game.gp.add(1e6); window.stops = 0; const s = game.woodcutting.stop; game.woodcutting.stop = function (...a) { stops++; return s.apply(this, a) }; window.gear = ['melvorD:Bronze_Helmet'] })
  await wait(page, 'S => !on()', 20000).then(() => ok(true, 'off once the plan leaves them out'), () => ok(false, 'off once the plan leaves them out')); await page.waitForTimeout(4000)
  const a = await page.evaluate(() => ({ boots: boots(), on: on(), have: game.bank.getQty(glove), run: game.activeAction === game.woodcutting, stops, charges: game.itemCharges.getCharges(glove) })); console.log(JSON.stringify(a)); ok(a.boots && !a.on && a.have === 1 && a.run && !a.stops && a.charges === 500, 'in the bank with all charges, the rest stays, the action goes on')
  await page.evaluate(() => { window.gear = [glove.id, 'melvorD:Bronze_Helmet'] }); await wait(page, 'S => on()', 20000); ok(true, 'on again for a step that names them')
  ok(!errors.length, 'no errors ' + errors.join(' | ')); await browser.close(); process.exit(result() ? 1 : 0)
})().catch((e) => { console.log(e); process.exit(1) })
