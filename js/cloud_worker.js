'use strict'
/* One more cloud machine:  node js/cloud_worker.js <number> <of how many>      (started by cloud_worker.sh, own branch: the one that is checked out)
   Its share of the lower bounds first, then the search for plans with all cores. Every 10 minutes: new code and better plans from cloud-runs, own results to the own branch. */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), { sync, push, unpack, bounds, git } = require('./sync.js'), R = path.join(__dirname, '..'), [i, n] = process.argv.slice(2).map(Number), B = process.env.BRANCH || git('rev-parse', '--abbrev-ref', 'HEAD').trim(), cores = require('os').cpus().length
const log = s => console.log(new Date().toISOString().slice(0, 19), s), tree = () => ['js', 'engine'].map(d => git('rev-parse', 'origin/cloud-runs:' + d).trim()).join()
let jobs = [], code = '', gen = 0
const run = (cmd, args, tag, env = {}) => new Promise(r => { const f = fs.openSync(`/tmp/worker_${tag}.log`, 'a'), p = spawn(cmd, args, { cwd: R, detached: true, stdio: ['ignore', f, f], env: { ...process.env, ...env } }); fs.closeSync(f); jobs.push(p); p.on('exit', c => { jobs = jobs.filter(q => q !== p); r(c) }) })
const stop = () => { gen++; for (const p of jobs) try { process.kill(-p.pid) } catch { } }
const work = async () => {
  const g = gen, all = async (f) => { await Promise.all(Array.from({ length: cores }, (_, k) => f(i * cores + k, n * cores, k))); return g === gen }
  if (process.env.BOUNDS !== '0') { log('bounds 1'); if (!await all((a, b, k) => run('node', ['--max-old-space-size=3000', 'js/early.js', 'all', '0.05', `${a}/${b}`], 'b' + k))) return; log('bounds 2'); if (!await all((a, b, k) => run('python3', ['engine/window.py', 'all', '1.3', '0', `${a}/${b}`], 'b' + k))) return }
  log('plans'); await run('node', ['js/batch.js', '30', String(cores)], 'plans', { SLOT: `${i}/${n}` }); if (g === gen) setTimeout(work, 5000)
}
const turn = async first => {
  try {
    const s = sync('cloud-runs', false), t = tree(); bounds('cloud-runs'); if (t !== code) { git('checkout', 'origin/cloud-runs', '--', 'js', 'engine'); unpack(); code = t; if (!first) { log('new code'); stop(); setTimeout(work, 3000) } }
    if (!first) log(`${s.plans} better plans taken, push ${push(B, 'worker ' + i + ' ' + new Date().toISOString().slice(11, 16))}`)
  } catch (e) { log('ERR ' + String(e.message).slice(0, 200)) }
}
turn(true).then(() => { work(); setInterval(turn, +process.env.TURN || 600000, false) }); process.on('SIGTERM', () => { stop(); process.exit() })
