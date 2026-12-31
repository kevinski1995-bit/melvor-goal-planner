'use strict'
/* node mod/test/slots.js (ZIP=other file): a step for bank slots names the number that the bank will show, not how many were bought (kko 31.12.), also when slots came from somewhere else, and it stays right after the purchase. Demo, fresh character */
const { open, start } = require('./game.js'), { loadMod, wait, ok, zip, result } = require('./live.js')
;(async () => {
  const { browser, page, errors } = await open(); await loadMod(page, process.env.ZIP || zip, 1); await start(page); await wait(page, 'S => S.state === "idle"')
  await page.evaluate(() => { window.S = mod.api.goalPlanner.state(); S.goals.push({ t: 'level', skill: 'melvorD:Woodcutting', level: 40 }); mod.api.goalPlanner.act.plan(); window.p = game.shop.purchases.getObjectByID('melvorD:Extra_Bank_Slot') })
  await wait(page, 'S => S.plan && !S.plan.rough', 120000); await page.evaluate(() => changePage(game.pages.getObjectByID('goalPlanner:Planner')))
  const list = (qtys, from = null) => page.evaluate(async ([qtys, from]) => {
    let n = from ?? game.shop.getPurchaseCount(p); const w = S.plan.blocks.find((b) => b.k === 'do'), l = qtys.map((q, i) => ({ k: 'buy', slots: n += q, qty: q, gp: 1e3, t: 60 + i, dt: 0, g0: 90 + i, g1: 91 + i, sells: [] })); const keep = { ...S.plan, mine: true, ptr: 0, base: null, blocks: [w, l[0], { ...w, g0: 95 }, l[1]] }
    clearInterval(window.iv); window.iv = setInterval(() => { if (S.plan && !S.plan.mine) S.plan = keep }, 5); S.plan = keep; mod.api.goalPlanner.act.auto(false); await new Promise((r) => setTimeout(r, 2500)); S.plan = keep; keep.ptr = 0; mod.api.goalPlanner.act.auto(false)
    return { max: game.bank.maximumSlots, bought: game.shop.getPurchaseCount(p), text: document.querySelector('#goal-planner-container').innerText.replace(/\s+/g, ' ') }
  }, [qtys, from])
  const is = (x, qtys, what) => { let n = x.max; const w = qtys.map((q) => `${q === 1 ? '1 bank slot' : q + ' bank slots'} until you have ${n += q} bank slots`); console.log(x.max, x.bought, (x.text.match(/Buy: .{0,50}/g) || []).join(' | ')); ok(w.every((s) => x.text.includes(s)) && !/are bought/.test(x.text), what + ': ' + w.join(', ')) }
  is(await list([1, 6]), [1, 6], 'fresh bank')
  await page.evaluate(() => { game.gp.add(1e7); game.shop.buyQuantity = 3; game.shop.buyItemOnClick(p, true); game.shop.buyQuantity = 1 }); is(await list([1, 6]), [1, 6], 'with bought slots')
  await page.evaluate(() => { game.bank.baseSlots += 5 }); is(await list([2, 1]), [2, 1], 'with slots from elsewhere')
  /* bought in the middle: the number of the later step stays */
  const f = (x) => (x.text.match(/until you have \d+/g) || []).join(), n0 = await page.evaluate(() => game.shop.getPurchaseCount(p)), a = f(await list([1, 4], n0)); await page.evaluate(() => game.shop.buyItemOnClick(p, true)); const b = f(await list([1, 4], n0)); console.log(a, '|', b, await page.evaluate(() => game.shop.getPurchaseCount(p)) - n0); ok(a && a.split(',').pop() === b.split(',').pop(), 'the same number after a purchase')
  ok(!errors.length, 'no errors ' + errors.join(' | ')); await browser.close(); process.exit(result() ? 1 : 0)
})().catch((e) => { console.log(e); process.exit(1) })
