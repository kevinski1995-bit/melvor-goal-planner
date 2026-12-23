'use strict'
/* node mod/build.js: bundles the planner for the background thread, packs tables and seed plans, writes mod/dist/ and the ZIP for the Mod Manager */
const fs = require('fs'), path = require('path'), zlib = require('zlib'), { execFileSync } = require('child_process'), J = path.join(__dirname, '../js'), S = path.join(__dirname, 'src'), D = path.join(__dirname, 'dist'), man = JSON.parse(fs.readFileSync(path.join(S, 'manifest.json'))), ver = fs.readFileSync(path.join(__dirname, 'VERSION'), 'utf8').trim()
fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true })
const mods = ['scopes.js', 'skills.js', 'arms.js', 'core.js', 'planner.js', 'search.js', 'convert.js', 'own.js'], wrap = (n, s) => `defs[${JSON.stringify('./' + n)}] = function (require, module, exports) {\n${s}\n}\n`
fs.writeFileSync(path.join(D, 'worker.js'), `/* built by mod/build.js, do not edit */\nconst process = { env: { FC: '12000', LIVE: '40' }, argv: [] }, defs = {}, got = {}\nfunction require(n) { if (got[n]) return got[n].exports; const m = got[n] = { exports: {} }; defs[n](require, m, m.exports); return m.exports }\nrequire.main = null\n` + mods.map(n => wrap(n, fs.readFileSync(path.join(J, n), 'utf8'))).join('') + wrap('worker.js', fs.readFileSync(path.join(S, 'worker.js'), 'utf8')) + `require('./worker.js')\n`)
/* the planner keeps an id and a price for each boost of an action that changes nothing: those entries only cost memory */
const T = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(J, 'tables.json.gz')))); T.goals = { all99: T.goals.all99, all99m: T.goals.all99m }
fs.writeFileSync(path.join(D, 'tables.json'), JSON.stringify(T))
const P = path.join(__dirname, '../runs/plans'), seeds = {}; for (const f of fs.readdirSync(P).filter(f => f.endsWith('.json'))) { const d = JSON.parse(fs.readFileSync(path.join(P, f))); if (d.genes) seeds[f.slice(0, -5)] = d.genes }
if (fs.existsSync(path.join(__dirname, 'plans'))) for (const f of fs.readdirSync(path.join(__dirname, 'plans'))) seeds[f.slice(0, -5)] ||= JSON.parse(fs.readFileSync(path.join(__dirname, 'plans', f))).genes      // goals that runs/plans does not have
fs.writeFileSync(path.join(D, 'seeds.json'), JSON.stringify(seeds, (k, v) => typeof v === 'number' ? +v.toPrecision(9) : v))
for (const f of fs.readdirSync(S)) if (f !== 'worker.js') { let s = fs.readFileSync(path.join(S, f)); if (f === 'setup.mjs') s = s.toString().replace('__VERSION__', ver); fs.writeFileSync(path.join(D, f), s) }
const zip = path.join(__dirname, `goal-planner-v${ver}.zip`); fs.rmSync(zip, { force: true }); execFileSync('zip', ['-9qr', zip, '.'], { cwd: D }); console.log(zip, (fs.statSync(zip).size / 1e3).toFixed(0), 'KB', Object.keys(seeds).length, 'seed plans')
