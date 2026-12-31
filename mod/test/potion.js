'use strict'
/* node mod/test/potion.js (ZIP=other file): the potion of a step is drunk in every kind of step, goes on by itself when its charges are used up, another tier takes over when its own is gone (but not what a goal wants), and an easy step goes on without any: no stop, no new plan. The list shows it. The demo has no potions: made-up ones, four tiers for each skill, take their place. Demo, fresh character */
const { open, start } = require('./game.js'), { loadMod, wait, ok, zip, result } = require('./live.js')
;(async () => {
  const { browser, page, errors } = await open(); await loadMod(page, process.env.ZIP || zip, 1); await start(page); await wait(page, 'S => S.state === "idle"')
  await page.evaluate(() => {
    window.G = mod.api.goalPlanner; window.S = G.state(); window.m = game.potions; window.it = (i) => game.items.getObjectByID(i); window.has = (i) => game.bank.getQty(it(i)); window.give = (i, n) => { const d = n - has(i); if (d > 0) game.bank.addItem(it(i), d, true, true, true); if (d < 0) game.bank.removeItemQuantity(it(i), -d, true) }
    const ns = game.registeredNamespaces.getNamespace('melvorD'), on = { Woodcutting: 'WoodcuttingAction', Fishing: 'FishingAction', Firemaking: 'FiremakingAction', Cooking: 'CookingAction', Mining: 'MiningAction', Smithing: 'SmithingAction' }
    for (const [k, type] of Object.entries(on)) ['I', 'II', 'III', 'IV'].forEach((t, n) => { const x = new PotionItem(ns, { id: `Try_${k}_Potion_${t}`, name: `Try ${k} Potion ${t}`, category: 'Herblore', type: 'Potion', media: 'assets/media/bank/coal_ore.png', ignoreCompletion: true, obtainFromItemLog: false, golbinRaidExclusive: false, sellsFor: 1, charges: 3 + n, tier: n, action: 'melvorD:' + k, consumesOn: [{ type }], modifiers: {} }, game); game.items.registerObject(x) })
    window.tiers = (a) => game.items.potions.allObjects.filter((p) => p.action === a && /_I$/.test(p.id)).map((p) => p.id).filter((id) => it(id + 'V') )
    window.T = {}; const o = S.goals; G.state().goals.push({ t: 'level', skill: 'melvorD:Woodcutting', level: 40 }); G.act.auto(true)
  })
  await wait(page, 'S => S.plan && S.plan.blocks.some((b) => b.skill === "melvorD:Woodcutting") && game.activeAction', 120000)
  /* steps of other skills, made from the one of Woodcutting */
  await page.evaluate(() => {
    window.wood = { ...S.plan.blocks.find((b) => b.skill === 'melvorD:Woodcutting') }; window.asks = 0; window.stops = 0
    window.put = (over, act) => { G.act.auto(false); if (game.activeAction) game.activeAction.stop(); const p = S.plan; window.keep = { ...p, mine: true, rough: false, base: null, ptr: 0, blocks: [{ ...wood, gear: [], tabs: [], cons: [], sells: [], needs: [], mats: [], leave: null, ...over }, ...(window.later || [])] }; S.plan = keep; clearInterval(window.iv); window.iv = setInterval(() => { S.firm = true; if (S.plan && !S.plan.mine) { asks++; S.plan = keep } }, 5); G.act.auto(true) }
    window.clean = () => { for (const p of game.items.potions.allObjects) { give(p.id, 0); if (m.isPotionActive(p)) m.removePotion(p.action, true) } }
    window.active = (a) => { const p = m.getActivePotionForAction(a); return p ? p.id : null }
  })
  const kinds = await page.evaluate(() => { const l = []; for (const s of [game.woodcutting, game.fishing, game.firemaking, game.cooking, game.mining, game.smithing, game.thieving]) { const p = tiers(s)[0]; l.push([s.id, s.level, s.isUnlocked, p || null]) } return l }); console.log(JSON.stringify(kinds))
  for (const [id, , open, pot] of kinds) { if (!open || !pot) continue
    const r = await page.evaluate(async ([id, pot]) => { clean(); const s = game.skills.getObjectByID(id), a = s.actions.allObjects.filter((x) => x.level <= s.level)[0]; give(pot, 3); for (const c of (a.itemCosts || (a.log ? [{ item: a.log }] : []))) give(c.item.id, 500); if (id === 'melvorD:Firemaking') give(a.log ? a.log.id : a.id, 500)
      put({ skill: id, kind: id === wood.skill ? wood.kind : { 'melvorD:Fishing': 'gathering', 'melvorD:Mining': 'gathering' }[id] || wood.kind, act: a.id, product: a.product ? a.product.id : undefined, pot, easy: true, n: 1000, dt: 5000, cond: { t: 'xp', skill: id, xp: 1e6, level: 80 } }); const t = Date.now(); while (Date.now() - t < 9000 && !(active(s) === pot && game.activeAction === s)) await new Promise((r) => setTimeout(r, 100)); return [game.activeAction && game.activeAction.id, active(s), m.autoReusePotionsForAction(s), S.note, a.id] }, [id, pot])
    if (id !== 'melvorD:Woodcutting' && r[0] !== id) { console.log('not started here, injected step does not fit:', id, JSON.stringify(r)); continue } ok(r[0] === id && r[1] === pot && r[2], `${id}: drunk and set to go on ${r[1]}`)
  }
  const P = kinds[0][3]; console.log(P)
  const step = (over, stock, goals) => page.evaluate(([P, over, stock, goals]) => { clean(); for (const [i, n] of stock) give(i, n); S.goals.splice(1); S.goals.push(...goals); put({ pot: P, n: 1e4, dt: 5e4, cond: { t: 'xp', skill: wood.skill, xp: 1e6, level: 80 }, ...over }) }, [P, over, stock, goals || []])
  const drain = () => page.evaluate((P) => { const p = m.getActivePotionForAction(game.woodcutting); if (p) m.consumeCharges ? m.consumeCharges(game.woodcutting, 1e4) : m.removePotion(game.woodcutting, true) }, P), at = () => page.evaluate(() => active(game.woodcutting)), is = (w, ms = 12000) => wait(page, `S => active(game.woodcutting) === ${JSON.stringify(w)} && game.activeAction === game.woodcutting`, ms).then(() => true, () => false)
  await step({ easy: true, needs: [[P, 2]] }, [[P, 2]]); ok(await is(P), 'first potion'); await page.evaluate(() => { asks = 0; const s = game.woodcutting.stop; game.woodcutting.stop = function (...a) { stops++; return s.apply(this, a) }; stops = 0 })
  await drain(); ok(await is(P) && await page.evaluate((P) => has(P) === 0, P), 'the next one of the stock follows'); await drain(); await page.waitForTimeout(9000)
  const g = await page.evaluate(() => [active(game.woodcutting), game.activeAction === game.woodcutting, stops, asks, S.note || '', S.skip]); console.log(JSON.stringify(g)); ok(!g[0] && g[1] && !g[2] && !g[3] && !g[4] && !g[5], 'used up in an easy step: it goes on without, no stop, no new plan')
  await page.evaluate((P) => give(P, 1), P); ok(await is(P), 'one that turns up later is drunk')
  await step({ easy: true }, [[P + 'I', 2]]); ok(await is(P + 'I'), 'another tier takes over')
  await step({ easy: true }, [[P + 'I', 2]], [{ t: 'item', item: P + 'I', qty: 2 }]); await page.waitForTimeout(7000); ok(await at() === null, 'but not the ones that a goal wants')
  await page.evaluate(() => S.goals.splice(1))
  await page.evaluate((P) => { window.later = [{ ...wood, pot: P, g0: 77, t: 6e4 }] }, P); await step({ easy: true }, [[P, 1]]); await page.evaluate(() => G.act.open ? G.act.open() : changePage(game.pages.getObjectByID('goalPlanner:Goal_Planner') || game.pages.allObjects.find((p) => /goal/i.test(p.id)))); await page.waitForTimeout(1500)
  const pic = await page.evaluate(() => [...document.querySelectorAll('.gp-aids img')].map((e) => e.title)); console.log(JSON.stringify(pic)); ok(pic.length === 1 && pic[0] !== undefined, 'the list shows the potion of a step')
  /* two steps in a row with the same goods are one line, with both inside */
  const row = await page.evaluate(async () => { window.later = [100, 250].map((q, i) => ({ ...wood, pot: null, kind: 'artisan', product: 'melvorD:Normal_Logs', g0: 80 + i, t: 6e4 + i * 600, dt: 600, cond: { t: 'item', item: 'melvorD:Normal_Logs', qty: q } })); window.keep = { ...keep, blocks: [keep.blocks[0], ...later] }; S.plan = keep; G.act.auto(false); G.act.auto(true); await new Promise((r) => setTimeout(r, 2500)); const l = [...document.querySelectorAll('.gp-list .gp-step')], h = l[0] && l[0].querySelector('.gp-step-h'); if (h) h.click(); return [l.length, h && h.innerText.replace(/\s+/g, ' '), l[0] ? l[0].querySelectorAll('.gp-part').length : 0] }); console.log(JSON.stringify(row)); ok(row[0] === 1 && /250/.test(row[1]) && /20 min/.test(row[1]) && row[2] === 2, 'steps for the same goods are one line')
  ok(!errors.length, 'no errors ' + errors.join(' | ')); await browser.close(); process.exit(result() ? 1 : 0)
})().catch((e) => { console.log(e); process.exit(1) })
