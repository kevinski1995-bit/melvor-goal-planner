'use strict'
/* node -r ./cpuclock.js msgrun.js <dist/> <messages.json> <index> <sync index or -> <seconds> <seed>: a recorded message of the mod, as it was sent, to the worker (with the sync message before it). Every plan that it posts; SAVE=<file>: the last plan, NOGENES=1: without the running plan */
const fs = require('fs'), [, , DD, MF, N = 0, SY = '-', RUN = 30, SEED = 5] = process.argv, L = JSON.parse(fs.readFileSync(MF)), msg = L[+N], sync = SY === '-' ? null : L[+SY]
globalThis.setTimeout = (g, ms, ...a) => setImmediate(g, ...a); let t0 = 0, last_ = 0; const t = () => ((Date.now() - t0) / 1000).toFixed(1), H = 3600
const go = () => { t0 = Date.now(); const m = { ...msg, id: 1, budget: +RUN, on: !!process.env.ON, seed: +SEED * 1000 + 1 }; if (process.env.NOGENES) { m.genes = null; m.was = 0 } setImmediate(() => self.onmessage({ data: m })) }
const self = { AGAIN: (n, z, b) => console.log('AGAIN', t(), 's', n, (z / H).toFixed(2), 'against', (b / H).toFixed(2)), postMessage(m) {
  if (t0 && process.env.ON && t() > +process.env.ON && m.type !== 'beat') { console.log('END', t(), 's', (last_ / H).toFixed(2)); process.exit(0) } if (m.type === 'plan') last_ = m.seconds      // ON=<seconds>: as in the game, the search goes on in the background, until then
  if (m.type === 'meta') { if (sync) setImmediate(() => self.onmessage({ data: sync })); else go(); return }
  if (m.type === 'ready') { go(); return }
  if (m.type === 'plan') { console.log('PLAN', t(), 's', m.stage, (m.seconds / H).toFixed(2), 'h', m.genes.length, 'genes, roomy', m.roomy, '| slots', m.genes.map((g, k) => g[0] === 'slots' ? k + ':' + g[1] : '').filter(x => x).join(' '), '|', m.blocks.slice(0, 3).map(b => (b.act || b.k || '?').split(':').slice(-1)[0] + ' ' + (b.dt / H).toFixed(1)).join(', ')); if (process.env.SAVE) fs.writeFileSync(process.env.SAVE, JSON.stringify({ name: 'x', goals: msg.goals, state: { ...msg.state, found: msg.found }, plan: { blocks: m.blocks, genes: m.genes, begun: m.begun || 0, loot: m.loot || 1800, seconds: m.seconds, ends: m.ends } })); if (m.stage === 'done' && !process.env.ON) process.exit(0) }
  if (m.type === 'fail') { console.log('FAIL', JSON.stringify(m).slice(0, 300)); process.exit(1) }
} }
let code = fs.readFileSync(DD + 'worker.js', 'utf8'); if (process.env.PRE) code = require(process.env.PRE)(code)
new Function('self', 'VAR', 'setInterval', code)(self, '', () => { }); self.onmessage({ data: { type: 'init', tables: JSON.parse(fs.readFileSync(DD + 'tables.json', 'utf8')), seeds: JSON.parse(fs.readFileSync(DD + 'seeds.json')) } })
