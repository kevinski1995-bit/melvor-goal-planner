'use strict'
/* node mod/test/hides.js (ZIP=other file): goods of the shop that cost other goods of the shop (dragonhides cost leather): the leather is bought first, what lies in the bank goes before that, and with few GP as many as they pay for together. Demo, fresh character, two purchases of its shop take the place of leather and hides; the hides are given to a step of Woodcutting, because Crafting is locked there */
const { open, start } = require('./game.js'), { loadMod, wait, ok, zip, result } = require('./live.js')
;(async () => {
  const { browser, page, errors } = await open(); await loadMod(page, process.env.ZIP || zip, 1); await start(page); await wait(page, 'S => S.state === "idle"')
  const info = await page.evaluate(() => {
    window.G = mod.api.goalPlanner; const l = game.shop.purchases.allObjects.filter((p) => p.contains.items.length === 1 && p.allowQuantityPurchase && !p.contains.itemCharges), it = (n) => game.items.getObjectByID('melvorD:' + n), o = game.shop.getPurchaseCosts; window.lea = l[0]; window.hide = l[1]; if (!hide) return [l.length]
    /* the demo sells neither: two others take their place, with the costs of the full game (a hide: GP and leather) */
    lea.contains.items = [{ item: it('Leather') || it('Feathers'), quantity: 1 }]; hide.contains.items = [{ item: it('Green_Dragonhide') || it('Topaz_Bolts'), quantity: 1 }]
    game.shop.getPurchaseCosts = function (x, n) { if (x !== lea && x !== hide) return o.call(this, x, n); const c = new Costs(game); c.addGP((x === lea ? 30 : 500) * n); if (x === hide) c.addItem(lea.contains.items[0].item, 2 * n); return c }; for (const p of [hide, lea]) if (p) p.purchaseRequirements = []
    window.q = (p) => game.bank.getQty(p.contains.items[0].item); window.cost = (p, n) => { const c = game.shop.getPurchaseCosts(p, n); return [c.getCurrencyQuantityArray().map((z) => z.quantity).join(), c.getItemQuantityArray().map((z) => z.item.id + z.quantity).join()] }
    G.state().goals.push({ t: 'level', skill: 'melvorD:Woodcutting', level: 40 }); G.act.auto(true); return hide && lea ? [hide.id, cost(hide, 10), lea.id, cost(lea, 10)] : ['missing', !!hide, !!lea]
  }); console.log(JSON.stringify(info))
  await wait(page, 'S => S.plan && S.plan.blocks.some((b) => b.skill === "melvorD:Woodcutting") && game.activeAction', 120000)
  /* the step wants 200 hides in 40 actions, so 25 at least each time */
  const run = async (gp, leather) => { await page.evaluate(([gp, leather]) => {
    G.act.auto(false); game.stopActiveAction && game.activeAction && game.activeAction.stop(); for (const p of [hide, lea]) if (q(p)) game.bank.removeItemQuantity(p.contains.items[0].item, q(p), true); if (leather) game.bank.addItem(lea.contains.items[0].item, leather, true, true, true); game.gp.set(gp)
    const S = G.state(), w = S.plan.blocks.find((b) => b.skill === 'melvorD:Woodcutting'), id = hide.contains.items[0].item.id; S.plan = { ...S.plan, mine: true, rough: false, ptr: 0, blocks: [{ ...w, gear: [], tabs: [], sells: [], n: 40, needs: [[id, 200]], mats: [[id, 200]], cond: { t: 'xp', skill: 'melvorD:Woodcutting', xp: 1e6, level: 80 } }] }; window.keep = S.plan; clearInterval(window.iv); window.iv = setInterval(() => { S.firm = true; if (S.plan && !S.plan.mine) S.plan = keep }, 5); G.act.auto(true)
  }, [gp, leather]); await wait(page, 'S => game.activeAction === game.woodcutting', 60000).catch(async (e) => { console.log(await page.evaluate(() => { const S = G.state(); return JSON.stringify([S.auto, S.note, S.skip, S.why, S.state, S.firm, S.hold, S.plan.ptr, S.plan.mine, q(hide), q(lea), game.gp.amount, game.activeAction && game.activeAction.id]) })); throw e }); await page.waitForTimeout(1500); const r = await page.evaluate(() => ({ hides: q(hide), leather: q(lea), gp: game.gp.amount })); console.log(gp, leather, JSON.stringify(r)); return r }
  const a = await run(1e7, 0); ok(a.hides >= 200 && a.leather === 0, 'leather is bought for the hides, as much as they cost')
  const b = await run(1e7, 60); ok(b.hides >= 200 && b.leather === 0 && b.gp > a.gp, 'leather in the bank goes first')
  const [h, l] = await page.evaluate(() => [+cost(hide, 1)[0], +cost(lea, 1)[0] * +cost(hide, 1)[1].match(/\d+$/)[0]]), c = await run((h + l) * 30 + 5, 0); ok(c.hides >= 29 && c.hides <= 32 && c.leather === 0, 'few GP: as many as they pay for with the leather')
  ok(!errors.length, 'no errors ' + errors.join(' | ')); await browser.close(); process.exit(result() ? 1 : 0)
})().catch((e) => { console.log(e); process.exit(1) })
