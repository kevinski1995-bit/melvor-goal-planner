'use strict'
/* node mod/test/tasks.js [folder for pictures]: the goals for township tasks and mastery pools on the screen. The demo has no tasks, so some are put in place, made like those of the game */
const { open, start } = require('./game.js'), { loadMod, S, wait, ok, zip, result } = require('./live.js'), OUT = process.argv[2] || '/tmp/gp'
;(async () => {
  const { browser, page, errors } = await open({ scale: 1 }); page.on('console', (m) => { if (/Goal Planner/.test(m.text())) console.log(m.text().slice(0, 600)) }); page.on('pageerror', (e) => console.log(e.message, e.stack.slice(0, 600)))
  await loadMod(page, zip); await start(page)
  await page.evaluate(() => {
    const item = (id, quantity) => ({ item: game.items.getObjectByID(id), quantity, progress: 0, checkIfMet() { return game.bank.getQty(this.item) >= quantity } }), kill = (id, quantity, progress = 0, items) => ({ monster: game.monsters.getObjectByID(id), quantity, progress, items }), xp = (id, quantity) => ({ skill: game.skills.getObjectByID(id), quantity, progress: 0 })
    const task = (id, category, ...allGoals) => ({ id, category, goals: { allGoals } }), easy = { id: 'melvorF:Easy', name: 'Easy' }, hard = { id: 'melvorF:Hard', name: 'Hard' }, all = [task('t:1', easy, item('melvorD:Normal_Logs', 20)), task('t:2', easy, item('melvorD:Oak_Logs', 30), kill('melvorD:Chicken', 5)), task('t:3', easy, item('melvorD:Normal_Logs', 15)), task('t:4', hard, xp('melvorD:Township', 5000))]
    const casual = [task('c:1', undefined, item('melvorD:Shrimp', 10)), task('c:2', undefined, kill('melvorD:Golbin', 5, 2, [game.items.getObjectByID('melvorD:Bronze_Scimitar')])), task('c:3', undefined, xp('melvorD:Fishing', 300)), task('c:4', undefined, kill('melvorD:Cow', 6, 2))]
    const t = game.township; Object.defineProperty(t.tasks, 'tasks', { configurable: true, value: { allObjects: all, getObjectByID: (i) => all.find((k) => k.id === i) } }); t.casualTasks.currentCasualTasks = casual
  })
  await wait(page, 'S => S.state === "idle"'); await page.evaluate(() => changePage(game.pages.getObjectByID('goalPlanner:Planner'))); await page.click('text=/^Add goal$/')
  await page.click('.gp-tabs >> text=/^Mastery Pool$/'); await page.fill('.gp-form input[type=number]', '12'); await page.screenshot({ path: OUT + '/t1-pool.png' }); if (!process.env.TASKS) { await page.click('.gp-form .btn-success'); await page.click('text=/^Add goal$/') }
  await page.click('.gp-tabs >> text=/^Township Tasks$/'); await page.waitForTimeout(2500); ok(await page.locator('.gp-task').count() === 4, 'casual tasks'); ok(await page.locator('.gp-task .btn').count() === 3, 'one of them only counts with gear, no button'); await page.screenshot({ path: OUT + '/t2-casual.png' })
  await page.click('.gp-task .btn'); await page.selectOption('.gp-fields select', 'melvorF:Easy'); await page.waitForTimeout(2500); await page.click('text=/^Add all 3$/'); await page.screenshot({ path: OUT + '/t3-easy.png' }); await page.click('text=/^Close$/')
  console.log('  goals', JSON.stringify(await S(page, 'S => S.goals'))); await page.click('.gp-h .btn-success'); await wait(page, 'S => S.plan || S.state === "fail"')
  console.log('  plan', JSON.stringify(await S(page, 'S => S.plan ? [S.plan.seconds / 3600, S.plan.blocks.map((b) => [b.act || b.mon || b.own || b.k, b.cond])] : S.info'))); await page.waitForTimeout(500); await page.screenshot({ path: OUT + '/t4-plan.png', fullPage: true })
  console.log('errors', errors); await browser.close(); process.exit(result() ? 1 : 0)
})().catch((e) => { console.log(e); process.exit(1) })
