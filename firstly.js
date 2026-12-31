'use strict'
/* node -r ./cpuclock.js firstly.js <dist/> <case.json> <n> <run.json or -> <seconds> <seed>: the worker with a running plan: every plan that it posts, with its first steps and the bank slots. From playx36: OUT_case.json, OUT_run.json. SAVE=<file>: the last plan */
const fs = require('fs'), [, , DD, CF, N = 0, RF = '-', RUN = 20, SEED = 5] = process.argv, [f, goals] = JSON.parse(fs.readFileSync(CF))[+N], state = JSON.parse(fs.readFileSync(f)).state, r = RF === '-' ? null : JSON.parse(fs.readFileSync(RF))
const later = globalThis.setTimeout; globalThis.setTimeout = (g, ms, ...a) => setImmediate(g, ...a); let t0 = 0; const t = () => ((Date.now() - t0) / 1000).toFixed(1), H = 3600
const self = { postMessage(m) {
  if (m.type === 'meta') { t0 = Date.now(); setImmediate(() => self.onmessage({ data: { type: 'plan', id: 1, mates: 1, goals, loot: 1800, state, budget: +RUN, on: false, seed: +SEED * 1000 + 1, pools: undefined, found: state.found, ...(r ? { genes: r.genes, was: r.seconds, limit: r.loot } : {}) } })); return }
  if (m.type === 'plan') { console.log('PLAN', t(), 's', m.stage, (m.seconds / H).toFixed(2), 'h', m.genes.length, 'genes, roomy', m.roomy, '| slots', m.genes.map((g, k) => g[0] === 'slots' ? k + ':' + g[1] : '').filter(x => x).join(' '), '|', m.blocks.slice(0, +(process.env.B || 3)).map(b => (b.act || b.k || '?').split(':').slice(-1)[0] + ' ' + (b.dt / H).toFixed(1)).join(', ')); if (process.env.SAVE) fs.writeFileSync(process.env.SAVE, JSON.stringify({ name: 'x', goals, state, plan: { blocks: m.blocks, genes: m.genes, begun: m.begun || 0, loot: m.loot || 1800, seconds: m.seconds } })); if (m.stage === 'done') process.exit(0) }
  if (m.type === 'fail') { console.log('FAIL', JSON.stringify(m).slice(0, 300)); process.exit(1) }
} }
let code = fs.readFileSync(DD + 'worker.js', 'utf8'); if (process.env.PRE) code = require(process.env.PRE)(code)
new Function('self', 'VAR', 'setInterval', code)(self, '', () => { }); self.onmessage({ data: { type: 'init', tables: JSON.parse(fs.readFileSync(DD + 'tables.json', 'utf8')), seeds: JSON.parse(fs.readFileSync(DD + 'seeds.json')) } })
