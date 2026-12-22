'use strict'
/* node mod/test/auto.js '<goals as JSON>' [seconds]: lets the mod work through a goal on its own in the real game (demo, fresh character).
   Time runs with the game's own time jump; the test itself never starts, buys or sells anything. */
const { open, start } = require('./game.js'), { loadMod, S, wait, zip } = require('./live.js'), goals = JSON.parse(process.argv[2] || '[{"t":"level","skill":"melvorD:Woodcutting","level":25}]'), LIMIT = +process.argv[3] || 90
;(async () => {
  const { browser, page, errors } = await open(), log = []; page.on('console', (m) => { if (/Goal Planner/.test(m.text())) log.push(m.text().slice(0, 700)) })
  await loadMod(page, zip); await start(page); await wait(page, 'S => S.state === "idle"'); await page.evaluate(() => { game.settings.boolData.enableOfflineCombat.currentValue = true }); if (process.env.PREP) await page.evaluate(process.env.PREP)
  await page.evaluate((g) => { mod.api.goalPlanner.state().goals.push(...g); mod.api.goalPlanner.act.auto(true) }, goals); const t0 = Date.now(); let used = 0, last = '', r = null
  while (Date.now() - t0 < LIMIT * 1000) {
    r = await S(page, 'S => { const p = S.plan, b = p && p.blocks[p.ptr]; return { state: S.state, auto: S.auto, why: S.why, note: S.note, done: S.done, b: b && [b.act || b.item || b.own, JSON.stringify(b.cond || ""), Math.round(b.dt)].join(" "), dt: b ? b.dt : 0, k: b && b.k, combat: b && b.kind === "combat", gp: game.gp.amount, act: game.activeAction ? game.activeAction.localID || "combat" : null, dot: (document.querySelector(".gp-bar .gp-dot") || {}).className } }')
    if (r.b !== last) { console.log(((Date.now() - t0) / 1000).toFixed(0).padStart(4), 's', r.done, r.b, '| GP', r.gp, r.note || ''); last = r.b } if (!r.auto) break
    if (r.k === 'do' && /match/.test(r.dot || '')) { const h = Math.max(20, Math.min(3600, r.dt * 0.5)); used += h; await page.evaluate((h) => game.testForOffline(h), h / 3600); await page.waitForFunction(() => !loadingOfflineProgress, null, { timeout: 20000 }).catch(() => {}); await page.evaluate(() => { if (window.Swal) Swal.close() }) }
    await page.waitForTimeout(1100)
  }
  const e = await page.evaluate(() => ({ levels: Object.fromEntries(game.skills.filter((s) => s.level > 1).map((s) => [s.localID, s.level])), gp: game.gp.amount, bank: [...game.bank.items.values()].map((x) => `${x.item.localID} ${x.quantity}`).join(', '), hp: game.combat.player.hitpoints }))
  console.log(r.state === 'reached' ? 'ok   goal reached' : `FAIL ${JSON.stringify(r)}`, `jumped ${(used / 60).toFixed(1)} min`, JSON.stringify(e)); console.log('errors', errors, log); await page.screenshot({ path: `/tmp/gp/auto${process.pid}.png` }); await browser.close(); process.exit(r.state === 'reached' ? 0 : 1)
})().catch((e) => { console.log(e); process.exit(1) })
