'use strict'
/* Opens the real Melvor Idle (web version, files from melvoridle.com, cached on disk) in a headless browser with a fresh local character.
   Only for tests: no account, no cloud, nothing is sent. It is the demo that every visitor gets: login and the check for the full version stay untouched. const { open } = require('./game.js') */
const fs = require('fs'), path = require('path'), { execFile } = require('child_process'), { chromium } = require('playwright')
const CACHE = process.env.MELVOR_CACHE || '/tmp/melvor-cache', HOST = 'https://melvoridle.com/'
const TYPE = { js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', svg: 'image/svg+xml', php: 'text/html', html: 'text/html', woff2: 'font/woff2', jpg: 'image/jpeg', ico: 'image/x-icon' }
const busy = new Map()
const fetchFile = (url, file) => { if (!busy.has(file)) busy.set(file, new Promise(ok => { fs.mkdirSync(path.dirname(file), { recursive: true }); execFile('curl', ['-sSfL', '--max-time', '60', '-o', file + '.tmp', url], e => { busy.delete(file); if (e) return ok(false); fs.renameSync(file + '.tmp', file); ok(true) }) })); return busy.get(file) }
async function open({ width = 1400, height = 900, scale = 1, log = false, locale = 'en-US' } = {}) {
  const browser = await chromium.launch(), context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, locale }), page = await context.newPage(), errors = []
  page.on('pageerror', e => errors.push(e.message + ' ' + String(e.stack).split('\n').slice(1, 5).join(' '))); if (log) page.on('console', m => console.log('  [page]', m.type(), m.text().slice(0, 300)))
  await context.route('**/*', async route => {
    const u = new URL(route.request().url()); if (u.protocol === 'blob:' || u.protocol === 'data:') return route.continue()
    const cdn = /cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com/.test(u.host); const img = u.host === 'cdn2-main.melvor.net'; if (!img && u.host !== 'melvoridle.com' || /\/cloud\/|cdn-cgi/.test(u.pathname)) { if (process.env.SHOW_FAIL) console.log('blocked', u.href.slice(0,120)); return cdn && /velocity/.test(u.pathname) ? route.fulfill({ body: '', contentType: 'text/javascript' }) : route.abort() }
    const f = path.join(CACHE, u.pathname === '/' ? 'index.php' : u.pathname); if (!fs.existsSync(f) && !await fetchFile(HOST + u.pathname.slice(1), f)) return route.fulfill({ status: 404, body: '' })
    let body = fs.readFileSync(f); if (u.pathname.endsWith('/mod.js')) body = body.toString().replace('const modApis = {};', 'window.__gp = { loader, parser, modStore }; $&')
    route.fulfill({ body, contentType: TYPE[f.split('.').pop()] || 'application/octet-stream' })
  })
  await context.addInitScript(() => { localStorage.setItem('language', 'en'); const f = () => {}, P = new Proxy(f, { get: (t, k) => k === 'IsClientLoggedIn' ? () => false : k === 'then' ? undefined : P, apply: () => P }); window.PlayFab = P; window.PlayFabClientSDK = P; window.PlayFabEventsSDK = P })
  await page.goto(HOST + 'index_game.php', { waitUntil: 'load' })
  await page.waitForFunction(() => typeof game !== 'undefined' && game.gamemodes && game.gamemodes.getObjectByID("melvorD:Standard") && typeof createNewCharacterInSlot === 'function' && loadedLangJson && Object.keys(loadedLangJson).length > 100, null, { timeout: 60000 }).catch(e => { console.log('page errors', errors.slice(0, 10)); throw e })
  return { browser, page, errors }
}
async function start(page) {
  await page.evaluate(async () => { game.tutorial.complete = true; await createNewCharacterInSlot(0, game.gamemodes.getObjectByID('melvorD:Standard'), 'Test') })
  await page.waitForFunction(() => confirmedLoaded || isLoaded, null, { timeout: 90000 }); await page.waitForTimeout(1500)
}
module.exports = { open, start }
if (require.main === module) (async () => { const g = await open({ log: true }); await start(g.page); console.log('errors', g.errors.slice(0, 8)); console.log(await g.page.evaluate(() => [game.items.size, game.characterName, currentCharacter, game.openPage && game.openPage.id, confirmedLoaded])); await g.page.screenshot({ path: '/tmp/game.png' }); await g.browser.close() })().catch(e => { console.log(e); process.exit(1) })
