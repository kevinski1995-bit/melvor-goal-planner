'use strict'
/* node mod/test/update.js: after an update of the mod the plan goes on from where it is, and one that can no longer be played is made anew. Demo, fresh character: the stored plan gets the number of another version */
const { open, start } = require('./game.js'), { loadMod, wait, ok, zip, result } = require('./live.js')
;(async () => {
  const { browser, page, errors } = await open(); await loadMod(page, process.env.ZIP || zip, 1); await start(page); await wait(page, 'S => S.state === "idle"')
  await page.evaluate(() => { const G = mod.api.goalPlanner; G.state().goals.push({ t: 'level', skill: 'melvorD:Smithing', level: 60 }); G.act.plan() }); await wait(page, 'S => S.plan && (S.state === "ready" || S.info.elapsed > 40)', 200000)
  const old = await page.evaluate(() => { const S = mod.api.goalPlanner.state(), G = mod.api.goalPlanner; G.act.auto(true); G.act.auto(false); const k = Object.keys(localStorage).find((k) => k.startsWith('goalPlanner:plan:')); return { k, d: localStorage.getItem(k), s: S.plan.seconds } }); console.log((old.s / 3600).toFixed(2), JSON.parse(old.d).v)
  await page.evaluate(() => saveData && saveData()); await page.waitForTimeout(1500)
  for (const [name, change] of [['0.5.19', (d) => { d.v = '0.5.19' }], ['broken', (d) => { d.v = '0.5.19'; d.plan.genes = [['do', 'melvorD:No_Such_Thing', 0, ['have', 'melvorD:Nothing', 5]]]; d.plan.blocks = d.plan.blocks.slice(0, 1); d.plan.blocks[0].g0 = 0; d.plan.ptr = 0 }], ['0.5.12', (d) => { d.v = '0.5.12' }]]) {
    const d = JSON.parse(old.d); change(d); console.log('--', name, d.plan.genes.length); const r = await page.evaluate(async ([k, v]) => { window.onbeforeunload = null; localStorage.setItem(k, v); return Object.keys(localStorage).length }, [old.k, JSON.stringify(d)])
    await page.reload(); await page.waitForFunction(() => typeof mod !== 'undefined' && typeof game !== 'undefined', null, { timeout: 60000 }); await page.evaluate(([k, v]) => localStorage.setItem(k, v), [old.k, JSON.stringify(d)]); await loadMod(page, process.env.ZIP || zip, 1); await start(page, true)
    await wait(page, 'S => S.plan && S.info.stage', 200000); const b = await page.evaluate(() => { const S = mod.api.goalPlanner.state(); return { s: S.plan.seconds, stage: S.info.stage, state: S.state, aged: S.aged, n: S.plan.blocks.length } }); console.log(JSON.stringify(b)); ok(b.n > 1 && (name !== '0.5.19' || b.s < old.s * 1.02), name + ': ' + (b.s / 3600).toFixed(2) + ' h')
  }
  ok(!errors.length, 'no errors ' + errors.join(' | ')); await browser.close(); process.exit(result() ? 1 : 0)
})().catch((e) => { console.log(e); process.exit(1) })
