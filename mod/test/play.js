'use strict'
/* node mod/test/play.js '<goals as JSON>' [max. blocks]: plays the plan in the real game (demo, fresh character) with the game's own time jump
   and checks that the mod sees what is running, recognizes finished blocks and goes on. Compares the played time with the planned one. */
const { open, start } = require('./game.js'), { loadMod, S, wait, ok, zip, result } = require('./live.js'), goals = JSON.parse(process.argv[2] || '[{"t":"level","skill":"melvorD:Woodcutting","level":30}]'), MAX = +process.argv[3] || 30
/* runs in the page: does what the block asks for */
const doBlock = (b) => {
  const s = b.skill && game.skills.getObjectByID(b.skill), a = s && s.actions && b.act && s.actions.getObjectByID(b.act)
  for (const [id, q] of b.sells || []) { const i = game.items.getObjectByID(id), n = Math.min(q, game.bank.getQty(i)); if (n > 0) game.bank.processItemSale(i, n) }
  if (b.k === 'buy' && game.gp.amount < b.gp || game.gp.amount < b.price) for (const x of [...game.bank.items.values()]) if (x.item.sellsFor.quantity > 0 && !x.item.validSlots) game.bank.processItemSale(x.item, x.quantity)
  for (const [id, q] of b.mats || []) { const i = game.items.getObjectByID(id), p = game.shop.purchases.find((p) => p.contains.items.length === 1 && p.contains.items[0].item === i), n = p ? Math.ceil((q + 1) / p.contains.items[0].quantity) : 0; if (n > 0) { game.shop.buyQuantity = n; game.shop.buyItemOnClick(p, true); game.shop.buyQuantity = 1 } }
  if (b.k === 'buy') { if (b.own) { for (const k of b.own) game.shop.buyItemOnClick(game.shop.purchases.getObjectByID(k.slice(5)), true); return 'bought' } const p = game.shop.purchases.find((p) => p.contains.items.some((i) => i.item.id === b.item)); if (!p) return 'no purchase'; game.shop.buyQuantity = Math.max(1, Math.ceil(b.qty)); game.shop.buyItemOnClick(p, true); game.shop.buyQuantity = 1; return 'bought' }
  if (game.activeAction && game.activeAction.isActive) game.activeAction.stop()
  switch (b.skill) {
    case 'melvorD:Woodcutting': for (const t of [...s.activeTrees]) s.selectTree(t); s.selectTree(a); break
    case 'melvorD:Mining': s.onRockClick(a); break
    case 'melvorD:Fishing': { const area = s.areas.find((x) => x.fish.includes(a)); s.onAreaFishSelection(area, a); s.onAreaStartButtonClick(area); break }
    case 'melvorD:Firemaking': s.selectLog(a); s.burnLog(); break
    case 'melvorD:Cooking': s.onRecipeSelectionClick(a); s.onActiveCookButtonClick(a.category); break
    case 'melvorD:Smithing': s.selectRecipeOnClick(a); s.createButtonOnClick(); break
    default: return 'not playable by this test'
  }
  return game.activeAction ? 'running' : 'did not start'
}
;(async () => {
  const { browser, page, errors } = await open(), log = []; page.on('console', (m) => { if (/Goal Planner/.test(m.text())) log.push(m.text().slice(0, 500)) })
  await loadMod(page, zip); await start(page); await wait(page, 'S => S.state === "idle"')
  await page.evaluate((g) => { const a = mod.api.goalPlanner.act; mod.api.goalPlanner.state().goals.push(...g); a.plan() }, goals); await wait(page, 'S => S.plan || S.state === "fail"', 40000).catch(async (e) => { console.log(await S(page, 'S => [S.state, S.info]'), log); throw e }); if (await S(page, 'S => !S.plan')) throw new Error('no plan: ' + JSON.stringify(await S(page, 'S => S.info')) + log); const total = await S(page, 'S => S.plan.seconds'); let used = 0, n = 0; console.log('plan', (total / 60).toFixed(1), 'min')
  for (; n < MAX; n++) {
    if (await S(page, 'S => S.state === "reached" || !S.plan || S.plan.ptr >= S.plan.blocks.length')) break
    const b = await S(page, 'S => S.plan.blocks[S.plan.ptr]'), done0 = await S(page, 'S => S.done'), retry = await S(page, 'S => S.retry || 0'), r = await page.evaluate(doBlock, b); let spent = 0
    if (r === 'did not start' && (b.mats || []).length) { await page.waitForTimeout(1500); if (await S(page, `S => (S.retry || 0) > ${retry}`)) { console.log(`     no GP for the materials of ${b.act}, planned again`); await wait(page, 'S => S.info.stage', 40000); continue } }
    if (r === 'not playable by this test' || r === 'no purchase' || r === 'did not start') { ok(false, `${b.skill || b.item} ${b.act || ''}: ${r}`); console.log(JSON.stringify(b)); break }
    if (b.k === 'do') {
      await page.waitForTimeout(1200); const dot = await page.evaluate(() => { const e = document.querySelector('.gp-bar .gp-dot'); return e && e.className }); if (!/match/.test(dot || '')) ok(false, `block not recognized as running: ${b.act} (${dot})`)
      for (let k = 0; k < 40 && await S(page, `S => S.done === ${done0} && (S.retry || 0) === ${retry} && S.plan && S.plan.blocks[S.plan.ptr] && S.plan.blocks[S.plan.ptr].act === ${JSON.stringify(b.act)} && S.state !== "reached"`); k++) { const h = Math.max(20, k ? b.dt * 0.05 : b.dt * 0.9) / 3600; spent += h * 3600; await page.evaluate((h) => game.testForOffline(h), h); await page.waitForFunction(() => !loadingOfflineProgress && !document.hidden, null, { timeout: 20000 }).catch(() => {}); await page.evaluate(() => { if (window.Swal) Swal.close() }); await page.waitForTimeout(1500) }
      const c = await S(page, 'S => S.plan && S.plan.blocks[S.plan.ptr]'); if (await S(page, `S => S.done === ${done0} && (S.retry || 0) === ${retry} && S.state !== 'reached'`) && c && c.act !== b.act) { console.log(`     better plan changed the step from ${b.act} to ${c.act || c.item || c.own} during the block`); used += spent; continue }
    } else await page.waitForTimeout(1500)
    used += spent; if (await S(page, `S => (S.retry || 0) > ${retry}`)) { console.log(`     ${b.act} cannot be finished after ${spent.toFixed(0)} s (planned ${b.dt.toFixed(0)} s), planned again`); await wait(page, 'S => S.info.stage', 40000); continue } const adv = await S(page, `S => S.done > ${done0} || S.state === "reached" || ${b.k === 'buy'} && S.plan.blocks[S.plan.ptr].k !== 'buy'`); ok(adv, `${b.k === 'buy' ? 'buy ' + (b.own || b.item) : b.act + ' until ' + JSON.stringify(b.cond)}: planned ${b.dt.toFixed(0)} s, played ${spent.toFixed(0)} s`); if (!adv) { console.log(JSON.stringify(await page.evaluate(() => { const S = mod.api.goalPlanner.state(), b = S.plan && S.plan.blocks[S.plan.ptr]; return { now: b, gp: game.gp.amount, bank: [...game.bank.items.values()].map((x) => [x.item.id, x.quantity, x.item.sellsFor.quantity]) } })), JSON.stringify(b)); break }
  }
  console.log('state', await S(page, 'S => [S.state, S.done]'), `planned ${(total / 60).toFixed(1)} min, played ${(used / 60).toFixed(1)} min`); console.log('errors', errors, log); await page.screenshot({ path: '/tmp/gp/play.png' }); await browser.close(); process.exit(result() ? 1 : 0)
})().catch((e) => { console.log(e); process.exit(1) })
