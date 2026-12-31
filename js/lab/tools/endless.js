'use strict'
/* node -r ./snapat.js endless.js <dist made by snapat.py/> <seed> <seconds of CPU>: one search that goes on after 'done' (on: true) without its rests, as it runs in the game for hours: with SNAPS=200,900 SNAPTO=<prefix> heap snapshots, to see which store grows.
   env CASES=<file> ONLY=<n> BUDGET=<seconds until 'done', 120>; every minute the live heap after a full collection (needs --expose-gc) */
const fs = require('fs'), [, , DD, SEED = 5, RUN = 900] = process.argv, [f, goals] = JSON.parse(fs.readFileSync(process.env.CASES))[+process.env.ONLY || 0], state = JSON.parse(fs.readFileSync(f)).state, cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1e6 }
const later = globalThis.setTimeout; globalThis.setTimeout = (g, ms, ...a) => setImmediate(g, ...a); let t0 = 0, n = 0; console.warn = () => { }
const self = { postMessage(m) {
  if (m.type === 'meta') { t0 = cpu(); setImmediate(() => self.onmessage({ data: { type: 'plan', id: 1, mates: 1, goals, loot: 1800, state, budget: +(process.env.BUDGET || 120), on: true, seed: +SEED * 1000 + 1 } })); return }
  if (m.type === 'plan') console.log('PLAN', (cpu() - t0).toFixed(0), m.stage, (m.seconds / 3600).toFixed(2)); if (m.type === 'fail') console.log('FAIL', JSON.stringify(m).slice(0, 300))
  if (m.type === 'on' || m.type === 'plan') { const t = cpu() - t0; if (t > 60 * (n + 1)) { n = Math.floor(t / 60); if (globalThis.gc) globalThis.gc(); console.log('HEAP', t.toFixed(0), 's:', (process.memoryUsage().heapUsed / 1048576).toFixed(0), 'MB left') } if (t > +RUN) process.exit(0) }
} }
new Function('self', 'VAR', 'setInterval', fs.readFileSync(DD + 'worker.js', 'utf8'))(self, '', () => { }); self.onmessage({ data: { type: 'init', tables: JSON.parse(fs.readFileSync(DD + 'tables.json', 'utf8')), seeds: JSON.parse(fs.readFileSync(DD + 'seeds.json')) } })
