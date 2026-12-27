'use strict'
/* node mod/test/live.js [folder for pictures]: loads the ZIP with the real mod loader into the real game and plays through the screen */
const fs = require('fs'), path = require('path'), { open, start } = require('./game.js'), OUT = process.argv[2] || '/tmp/gp', ver = fs.readFileSync(path.join(__dirname, '../VERSION'), 'utf8').trim(); fs.mkdirSync(OUT, { recursive: true })
let bad = 0; const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) bad++ }
const loadMod = (page, zip, hold = 1) => page.evaluate(async ([b64, hold]) => { const f = new File([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], 'gp.zip'); const m = await __gp.parser.parseLocal('Goal Planner', f); m.id ??= 1; __gp.modStore.cacheLoadedMods([m]); __gp.modStore.loaded.push(m.id); await __gp.loader.load(m); if (hold) mod.api.goalPlanner.state().settle = hold }, [fs.readFileSync(zip).toString('base64'), hold])
const S = (page, f) => page.evaluate(`(() => { const S = mod.api.goalPlanner.state(); return (${f})(S) })()`)
const wait = (page, f, ms = 60000) => page.waitForFunction(`(() => { const S = mod.api.goalPlanner.state(); return (${f})(S) })()`, null, { timeout: ms })
module.exports = { loadMod, S, wait, ok, OUT, zip: path.join(__dirname, `../goal-planner-v${ver}.zip`), result: () => bad }
if (require.main === module) (async () => {
  const { browser, page, errors } = await open({ scale: 1 }), log = []; page.on('console', (m) => { if (/Goal Planner/.test(m.text()) || m.type() === 'error' && !/Failed to load/.test(m.text())) log.push(m.text().slice(0, 400)) })
  await loadMod(page, module.exports.zip); await start(page); await wait(page, 'S => S.state === "idle"'); ok(true, 'mod loaded in the game')
  console.log('  taken over', await S(page, 'S => [S.changed, S.live.missing, S.live.extra, S.notes]'))
  await page.evaluate(() => changePage(game.pages.getObjectByID('goalPlanner:Planner'))); await page.waitForTimeout(500); await page.screenshot({ path: OUT + '/1-empty.png' })
  ok(await page.locator('.gp-form').count() === 1, 'without goals the form is open'); await page.screenshot({ path: OUT + '/2-form.png' })
  /* every kind of goal shows its fields, one after the other */
  for (const k of ['Item quantity', 'GP', 'Mastery', 'Mastery Pool', 'Dungeon', 'Upgrade', 'All skills', 'Skill level']) { await page.click(`.gp-tabs >> text=/^${k}$/`); const n = await page.locator('.gp-fields label, .gp-fields .gp-opt').count(), on = await page.locator('.gp-tabs .btn-info').textContent(); if (!n || on !== k) log.push(`form ${k}: ${n} fields, ${on}`) }
  await page.fill('.gp-form input[type=number]', '40'); await page.click('.gp-res >> text=/^Woodcutting$/'); await page.click('.gp-h .btn-success'); await wait(page, 'S => S.plan'); console.log('  first plan', await S(page, 'S => [S.plan.seconds / 3600, S.plan.blocks.length, S.info.elapsed]'))
  await page.waitForTimeout(800); await page.screenshot({ path: OUT + '/3-plan.png', fullPage: false })
  await page.evaluate(() => { changePage(game.pages.getObjectByID('melvorD:Woodcutting')) }); await page.waitForTimeout(1200); await page.screenshot({ path: OUT + '/4-bar.png' })
  console.log('errors', errors, log); await browser.close(); process.exit(bad ? 1 : 0)
})().catch((e) => { console.log(e); process.exit(1) })
