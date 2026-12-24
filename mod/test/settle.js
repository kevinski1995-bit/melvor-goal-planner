'use strict'
/* node mod/test/settle.js: a step is taken up only once it has been the next one for 30 s, nothing is bought from a first draft, the activity before goes on until then, and the progress of a step survives a new plan. Demo, fresh character */
const { open, start } = require('./game.js'), { loadMod, S, wait, ok, zip, result } = require('./live.js')
;(async () => {
  const { browser, page, errors } = await open(); await loadMod(page, process.env.ZIP || zip, 0); await start(page); await wait(page, 'S => S.state === "idle"')
  await page.evaluate(() => {
    game.gp.add(5000); window.log = []; const t0 = Date.now(), put = (x) => log.push([(Date.now() - t0) / 1000, x]); const b = ShopPurchase && game.shop, o = Shop.prototype.buyItemOnClick; Shop.prototype.buyItemOnClick = function (p, ...a) { put('buy ' + p.id); return o.call(this, p, ...a) }
    const s = mod.api.goalPlanner, S = s.state(); let last = ''; setInterval(() => { const b = S.plan && S.plan.blocks[S.plan.ptr], x = [b && (b.act || (b.own || []).join() || b.item || 'slots'), S.note, game.activeAction && game.activeAction.localID, S.firm].join(' | '); if (x !== last) { last = x; put(x) } }, 200)
    S.goals.push({ t: 'item', item: 'melvorD:Normal_Logs', qty: 60 }, { t: 'level', skill: 'melvorD:Woodcutting', level: 12 }, { t: 'item', item: 'melvorD:Copper_Ore', qty: 60 }); s.act.auto(true)
  })
  await wait(page, 'S => game.activeAction', 100000); const a = await page.evaluate(() => log), first = a.find((z) => /^buy /.test(z[1]) || / \| (Woodcutting|Mining) /.test(z[1])); console.log(a.map((z) => z[0].toFixed(0) + ' ' + z[1]).join('\n')); ok(first && first[0] > 28, 'nothing before 30 s: ' + (first && first[0]))
  const txt = () => page.evaluate(() => { changePage(game.pages.getObjectByID('goalPlanner:Planner')); return new Promise((r) => setTimeout(() => r([...document.querySelectorAll('.gp-left')].map((x) => x.textContent).join() + ' || ' + (document.querySelector('.gp-status') || document.querySelector('#goal-planner-container')).textContent.slice(0, 400)), 1500)) })
  await page.waitForTimeout(15000); const x = await txt(), n = await page.evaluate(() => JSON.stringify(mod.api.goalPlanner.state().steps)); console.log(x, n); await page.evaluate(() => mod.api.goalPlanner.act.replan()); await page.waitForTimeout(8000); const y = await txt(), m = await page.evaluate(() => JSON.stringify(mod.api.goalPlanner.state().steps)); console.log(y, m)
  const num = (z) => +(/^([\d']+)/.exec(z) || [0, 0])[1].toString().replace(/'/g, ''); ok(num(y) >= num(x) && num(x) > 0, 'the progress goes on through a new plan')
  await page.waitForTimeout(90000); const all = await page.evaluate(() => log); console.log(all.slice(a.length).map((z) => z[0].toFixed(0) + ' ' + z[1]).join('\n')); ok(!errors.length, 'no errors ' + errors.join(' | ')); await browser.close(); process.exit(result() ? 1 : 0)
})().catch((e) => { console.log(e); process.exit(1) })
