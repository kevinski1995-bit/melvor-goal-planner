'use strict'
/* node mates.js <dist folder/> <js folder/> <secs> <seed>: several searches at once as the mod runs them (setup.mjs): one main worker and MATES - 1 helpers in threads, plans that are better go to and fro. Each thread on the clock of its own CPU time.
   env ALL=1: every plan goes to the other one, not only the better ones; CASES=<file> ONLY=<numbers> MATES=<threads, 3>. PLANOUT=1: also the best plan of all threads (PLAN line, mxtake.py). Prints when the player sees which plan (STAGES), and what each helper found */
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), fs = require('fs'), H = 3600
if (!isMainThread) {
  const { performance: perf_ } = require('perf_hooks'), B0 = Date.now(), C0 = process.threadCpuUsage(), cpu = () => { const u = process.threadCpuUsage(); return (u.user - C0.user + u.system - C0.system) / 1000 }
  if (!process.env.WALL) { Date.now = () => B0 + Math.floor(cpu()); perf_.now = cpu; if (globalThis.performance !== perf_) globalThis.performance.now = cpu }
  const { DD } = workerData, raw = fs.readFileSync(DD + 'tables.json', 'utf8'), seeds = JSON.parse(fs.readFileSync(DD + 'seeds.json')); console.warn = process.env.SHOW ? (...x) => parentPort.postMessage({ type: 'warn', stage: x.join(' ').slice(0, 400) }) : () => { }
  const self = { postMessage(m) { parentPort.postMessage(m) }, KNIT: x => parentPort.postMessage({ type: 'knit', x }) }; new Function('self', 'VAR', 'setInterval', fs.readFileSync(DD + 'worker.js', 'utf8'))(self, '', () => { })
  parentPort.on('message', m => { if (m.type === 'up') { const t0 = Date.now(); self.onmessage({ data: { type: 'init', tables: JSON.parse(raw), seeds } }); return } self.onmessage({ data: m }) })
} else {
  const [, , DD, , SECS = 60, SEED = 1] = process.argv, N = +process.env.MATES || 3, list = JSON.parse(fs.readFileSync(process.env.CASES)), whole = p => p.seconds + (p.sold || 0)
  const run = g => new Promise(done => {
    const [f, goals, pools] = list[g], state = JSON.parse(fs.readFileSync(f)).state, id = 1; let top = Infinity, up = 0, ready = false, t0 = 0; let top_ = null; const says = [], helps = [], knit = [], W = Array.from({ length: N }, () => new Worker(__filename, { workerData: { DD }, resourceLimits: { maxOldGenerationSizeMb: +process.env.MB || 2600 } })), el = () => (Date.now() - t0) / 1000
    const T = JSON.parse(fs.readFileSync(DD + 'tables.json', 'utf8')).skills.length, job = { type: 'plan', id, mates: N, goals, pools: pools ? Array(T).fill(10) : undefined, loot: 1800, state, budget: +SECS, on: false }, end = why => { for (const w of W) w.terminate(); if (process.env.PLANOUT && top_) { const { blocks, ...d } = top_, name = `h${g}_${SEED}`; console.log('PLAN', name, (d.seconds / H).toFixed(2), require('zlib').gzipSync(JSON.stringify({ ...d, state, goals, pools, name }), { level: 9 }).toString('base64')) } console.log(`MATES ${g} ${f.split('/').pop().replace('.json', '')} seed ${SEED} | STAGES`, says.join(' | '), why || '', '| HELPERS', helps.join(' | '), '| KNIT [received, with changes, better, s gained, places changed by both, ms]', JSON.stringify(knit)); done() }
    W.forEach((w, n) => {
      w.on('error', e => { console.log('BAD', g, 'thread', n, String(e && e.stack || e).slice(0, 300)); end('error') })
      w.on('message', m => {
        if (m.type === 'knit') { const [a, b, k, c, t, ms] = m.x, d = t ? Math.min(a, b) - t : 0; const z = knit[n] ||= [0, 0, 0, 0, 0, 0]; z[0]++; if (k) z[1]++; if (t) z[2]++; z[3] += d; z[4] += c; z[5] += ms; if (process.env.SHOW) console.log('   knit', n, m.x.join(' '), t ? 'gain ' + (d / 60).toFixed(1) + ' min' : ''); return } if (process.env.SHOW) console.log('  ', n, m.type, m.stage || '', m.elapsed ? m.elapsed.toFixed(1) : '', m.seconds ? (m.seconds / H).toFixed(1) : '', m.rough ? 'rough' : '');
        if (m.type === 'meta') { if (++up === N) { t0 = Date.now(); W.forEach((w, n) => w.postMessage({ ...job, ...(n ? { mate: n } : {}), seed: g * 50 + +SEED * 1000 + n * 101 + 1 })) } return }
        if (m.type === 'fail' || m.type === 'error') { console.log('BAD', g, 'thread', n, JSON.stringify(m).slice(0, 300)); if (!n) end('fail'); return } if (m.type !== 'plan' || m.id !== id) return
        if (n) { if (!m.rough && !m.roomy && !(top_ && whole(top_) <= whole(m))) top_ = m; helps.push(`${n}: ${m.elapsed.toFixed(1)} s ${(m.seconds / H).toFixed(1)}`); if (!m.rough && !m.roomy && whole(m) < top * (process.env.ALL ? 1.03 : 0.9995)) { top = Math.min(top, whole(m)); W[0].postMessage({ type: 'mate', id, genes: m.genes, loot: m.loot, seconds: m.seconds }) } return }
        if (!m.rough && !m.roomy && !(top_ && whole(top_) <= whole(m))) top_ = m; says.push(`${m.elapsed.toFixed(1)} s ${m.stage} ${(m.seconds / H).toFixed(2)}`); if (whole(m) < top) top = whole(m); if (m.stage === 'done') ready = true; if ((ready || process.env.ALL) && !m.rough) for (const h of W.slice(1)) h.postMessage({ type: 'mate', id, genes: m.genes, loot: m.loot, seconds: m.seconds }); if (m.stage === 'done') end()
      })
      w.postMessage({ type: 'up' })
    })
  })
  ;(async () => { for (const g of (process.env.ONLY || '0').split(',').map(Number)) await run(g); process.exit(0) })()
}
