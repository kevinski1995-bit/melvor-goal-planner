'use strict'
/* upd.js <dist/> <message.json> [secs] [seed]: a running plan of an older version (the file SAVE1 .. _1.json of logic.js with one later plan: state, goals, genes, was) goes to the worker of another version, as it happens when the player updates the mod: the stages */
const { performance: perf_ } = require('perf_hooks'), B0 = Date.now(), C0 = process.threadCpuUsage(), cpu = () => { const u = process.threadCpuUsage(); return (u.user - C0.user + u.system - C0.system) / 1000 }
Date.now = () => B0 + Math.floor(cpu()); perf_.now = cpu; if (globalThis.performance !== perf_) globalThis.performance.now = cpu
const fs = require('fs'), [, , DD, file, S = 40, seed = 1] = process.argv, H = 3600, m = JSON.parse(fs.readFileSync(file)), raw = fs.readFileSync(DD + 'tables.json', 'utf8'), seeds = JSON.parse(fs.readFileSync(DD + 'seeds.json'))
let wait = null; const self = { postMessage(x) { if (wait) wait(x) } }; new Function('self', 'VAR', 'setInterval', fs.readFileSync(DD + 'worker.js', 'utf8'))(self, '', () => { })
const main = async () => {
  await new Promise(r => { wait = x => { if (x.type === 'meta') { wait = null; r() } }; self.onmessage({ data: { type: 'init', tables: JSON.parse(raw), seeds } }) }); const t0 = Date.now(), l = []
  await new Promise(r => { wait = x => { if (x.type === 'plan') { l.push(((Date.now() - t0) / 1000).toFixed(1) + ' s ' + x.stage + ' ' + (x.seconds / H).toFixed(2)); if (x.stage === 'done') r() } else if (x.type === 'fail' || x.type === 'reached' || x.type === 'lack') { l.push(x.type); r() } }; const { k, ...o } = m; self.onmessage({ data: { type: 'plan', id: 1, budget: +S, on: false, seed: +seed, loot: 1800, ...o, limit: process.env.NOLIMIT ? undefined : o.limit } }) })
  console.log('was', (m.was / H).toFixed(2), 'h |', l.join(' | ')); process.exit()
}
main().catch(e => { console.log('crash', e && e.stack || e); process.exit(1) })
