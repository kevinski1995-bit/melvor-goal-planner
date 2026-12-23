'use strict'
/* One more cloud machine:  node js/cloud_worker.js <number> <of how many>      (started by cloud_worker.sh, own branch: the one that is checked out)
   Its share of the lower bounds first, then the search for plans with all cores. Every 10 minutes: new code and better plans from cloud-runs, own results to the own branch. */
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), { sync, push, unpack, bounds, git } = require('./sync.js'), R = path.join(__dirname, '..'), [i, n] = process.argv.slice(2).map(Number), B = process.env.BRANCH || git('rev-parse', '--abbrev-ref', 'HEAD').trim(), os = require('os'), cores = os.cpus().length
const log = s => console.log(new Date().toISOString().slice(0, 19), s), tree = () => ['js', 'engine'].map(d => git('rev-parse', 'origin/cloud-runs:' + d).trim()).join()
let jobs = [], code = '', gen = 0, stage = '', used = ''
/* js/flags.json steers all machines from cloud-runs: { "bounds": 0 } = no lower bounds for now, all cores look for plans (before a new MODEL, which makes the bounds void) */
const flags = () => { try { return JSON.parse(fs.readFileSync(path.join(R, 'js/flags.json'))) } catch { return {} } }
/* what the lower bounds depend on: only a change there starts them again, a big goal takes 10 minutes */
const basis = () => ['js/early.js', 'js/window.js', 'js/bound.js', 'js/core.js', 'js/tables.json.gz', 'engine/window.py'].map(f => git('rev-parse', 'origin/cloud-runs:' + f).trim()).join()
const run = (cmd, args, tag, env = {}) => new Promise(r => { const f = fs.openSync(`/tmp/worker_${tag}.log`, 'a'), p = spawn(cmd, args, { cwd: R, detached: true, stdio: ['ignore', f, f], env: { ...process.env, ...env } }); fs.closeSync(f); jobs.push(p); p.on('exit', c => { jobs = jobs.filter(q => q !== p); r(c) }) })
const stop = () => { gen++; for (const p of jobs) try { process.kill(-p.pid) } catch { } }
/* what the linear program of js/trade.js needs; asked for once */
let lp_ = null; const lp = () => { if (lp_ !== null) return lp_; const has = () => { try { execFileSync('python3', ['-c', 'import highspy, highspy_extras'], { stdio: 'ignore' }); return true } catch { return false } }; if (!(lp_ = has())) { try { execFileSync('python3', ['-m', 'pip', 'install', '-q', 'highspy==1.16.1', 'highspy-extras==1.16.1'], { stdio: 'ignore', timeout: 240000 }) } catch { } lp_ = has() } log('linear program: ' + (lp_ ? 'yes' : 'no')); return lp_ }
/* every core goes through its own share: early bounds, window bounds, then plans; so no core waits for the slowest one */
const work = () => {
  const g = gen, big = i >= 10 && i % 2, own = process.env.BOUNDS === '0' || flags().bounds === 0 || i >= n ? 0 : cores; stage = own ? 'bounds' : 'plans'; let left = own; log(stage + (big ? ' big' : ''))
  const plans = (n1, slot, tag) => { if (g !== gen) return; run('node', ['js/batch.js', big ? '300' : '30', String(n1), ...(big ? ['all99,all99m,all90,all99,all99m,all80,all99,all99m,all70,all99,all99m,all60,all50,all99,all99m,all40'] : [])], tag, { SLOT: slot, LOOP: '1' }).then(() => setTimeout(plans, 5000, n1, slot, tag)) }      // every second later machine: only the goals with all skills, where most of the time can still be saved
  const trade = () => { if (g === gen) run('node', ['js/trade.js', 'loop', `${i}/${n}`, '420'], 'trade').then(() => setTimeout(trade, 5000)) }, ex = !own && cores > 2 && os.totalmem() > 12e9 && lp() ? 1 : 0; if (ex) trade()      // one core for exchanges, the others for the search
  if (!own) return plans(cores - ex, `${i}/${n}`, 'plans')
  for (let k = 0; k < cores; k++) (async () => {
    const part = `${i * cores + k}/${n * cores}`; await run('node', ['--max-old-space-size=3000', 'js/early.js', 'all', '0.05', part], 'b' + k); if (g !== gen) return
    for (let c = 1, h = 0; c !== 0 && h < 20 && g === gen; h++) c = await run('python3', ['engine/window.py', 'all', '1.3', '0', part], 'b' + k); if (g !== gen) return; if (!--left) stage = 'plans'; log('bounds of core ' + k + ' done'); plans(1, part, 'plans' + k)
  })()
}
/* how this machine is doing, pushed with its plans: runs/status/<number>.json */
const status = () => { try { const last = (f, n) => { try { return fs.readFileSync(`/tmp/worker_${f}.log`, 'utf8').trim().split('\n').slice(-n).map(x => x.slice(0, 220)) } catch { return [] } }, d = path.join(R, 'runs/status'); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, i + '.json'), JSON.stringify({ time: new Date().toISOString().slice(0, 16), stage, cores, jobs: jobs.length, load: +os.loadavg()[0].toFixed(1), free: +(os.freemem() / 1e9).toFixed(1), lp: lp_, trade: last('trade', 6), plans: last('plans', 3) }, null, 1)) } catch { } }
const self = () => git('rev-parse', 'origin/cloud-runs:js/cloud_worker.js').trim(); let me = ''
const turn = async first => {
  try {
    if (!first) status(); const up = first || push(B, 'worker ' + i + ' ' + new Date().toISOString().slice(11, 16))      // own plans first: a better one from cloud-runs would replace them, and js/merge.js needs both
    const s = sync('cloud-runs', false), t = tree(); bounds('cloud-runs'); if (!me) me = self(); else if (self() !== me) { git('checkout', 'origin/cloud-runs', '--', 'js', 'engine'); log('starts again with its own new code'); stop(); spawn('bash', ['-c', `sleep 3; ./cloud_worker.sh ${i} ${n}`], { cwd: R, detached: true, stdio: 'ignore', env: { ...process.env, BRANCH: B } }).unref(); return process.exit() } if (t !== code) { git('checkout', 'origin/cloud-runs', '--', 'js', 'engine'); unpack(); code = t; const u = basis(); if (!first && (stage === 'plans' || u !== used)) { log('new code'); stop(); setTimeout(work, 3000) } used = u }
    if (!first) log(`${s.plans} better plans taken, push ${up}`)
  } catch (e) { log('ERR ' + String(e.message).slice(0, 200)) }
}
turn(true).then(() => { work(); setInterval(turn, +process.env.TURN || 600000, false) }); process.on('SIGTERM', () => { stop(); process.exit() })
