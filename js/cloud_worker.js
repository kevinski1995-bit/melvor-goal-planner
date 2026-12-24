'use strict'
/* One more cloud machine:  node js/cloud_worker.js <number> <of how many>      (started by cloud_worker.sh, own branch: the one that is checked out)
   Its share of the lower bounds first, then the search for plans with all cores. Every 5 minutes: new code and better plans from cloud-runs, own results to the own branch. */
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), { sync, push, unpack, bounds, git } = require('./sync.js'), R = path.join(__dirname, '..'), [i, n] = process.argv.slice(2).map(Number), B = process.env.BRANCH || git('rev-parse', '--abbrev-ref', 'HEAD').trim(), os = require('os'), cores = os.cpus().length
const log = s => console.log(new Date().toISOString().slice(0, 19), s), tree = () => ['js', 'engine'].map(d => git('rev-parse', 'origin/cloud-runs:' + d).trim()).join()
let jobs = [], code = '', gen = 0, stage = '', used = ''
/* js/flags.json steers all machines from cloud-runs: { "bounds": 0 } = no lower bounds for now, all cores look for plans (before a new MODEL, which makes the bounds void) */
const flags = () => { try { return JSON.parse(fs.readFileSync(path.join(R, 'js/flags.json'))) } catch { return {} } }
/* what the lower bounds depend on: only a change there starts them again, a big goal takes 10 minutes */
const basis = () => ['js/early.js', 'js/window.js', 'js/bound.js', 'js/core.js', 'js/tables.json.gz', 'js/flags.json', 'engine/window.py'].map(f => git('rev-parse', 'origin/cloud-runs:' + f).trim()).join()
const run = (cmd, args, tag, env = {}) => new Promise(r => { const f = fs.openSync(`/tmp/worker_${tag}.log`, 'a'), p = spawn(cmd, args, { cwd: R, detached: true, stdio: ['ignore', f, f], env: { ...process.env, ...env } }); fs.closeSync(f); jobs.push(p); p.on('exit', c => { jobs = jobs.filter(q => q !== p); r(c) }) })
const stop = () => { gen++; for (const p of jobs) try { process.kill(-p.pid) } catch { } }
/* what the linear program of js/trade.js needs; asked for once */
let lp_ = null; const lp = () => { if (lp_ !== null) return lp_; const has = () => { try { execFileSync('python3', ['-c', 'import highspy, highspy_extras'], { stdio: 'ignore' }); return true } catch { return false } }; if (!(lp_ = has())) { try { execFileSync('python3', ['-m', 'pip', 'install', '-q', 'highspy==1.16.1', 'highspy-extras==1.16.1'], { stdio: 'ignore', timeout: 240000 }) } catch { } lp_ = has() } log('linear program: ' + (lp_ ? 'yes' : 'no')); return lp_ }
/* every core goes through its own share: early bounds, window bounds, then plans; so no core waits for the slowest one */
const work = () => {
  const g = gen, big = i >= 10 && i % 2, own = process.env.BOUNDS === '0' || flags().bounds === 0 || i >= n ? 0 : cores; stage = own ? 'bounds' : 'plans'; let left = own; log(stage + (big ? ' big' : ''))
  const plans = (n1, slot, tag) => { if (g !== gen) return; run('node', ['js/batch.js', big ? '300' : '30', String(n1), ...(big ? ['all99,all99m,all90,all99,all99m_over,all80,all99,all99m,all70,all99,all99m_over,all60,all50,all99,all99m,all99m_over,all40'] : [])], tag, { SLOT: slot, LOOP: '1' }).then(() => setTimeout(plans, 5000, n1, slot, tag)) }      // every second later machine: only the goals with all skills, where most of the time can still be saved
  const trade = () => { if (g === gen) run('node', ['js/trade.js', 'loop', `${i}/${n}`, '420'], 'trade').then(() => setTimeout(trade, 5000)) }, ex = !own && cores > 2 && os.totalmem() > 12e9 && lp() ? 1 : 0; if (ex) trade()      // one core for exchanges, the others for the search
  if (!own) return plans(cores - ex, `${i}/${n}`, 'plans')
  for (let k = 0; k < cores; k++) (async () => {
    const part = `${i * cores + k}/${n * cores}`; await run('node', ['--max-old-space-size=3000', 'js/early.js', 'all', '0.05', part], 'b' + k); if (g !== gen) return
    for (let c = 1, h = 0; c !== 0 && h < 20 && g === gen; h++) c = await run('python3', ['engine/window.py', 'all', '1.3', '0', part], 'b' + k); if (g !== gen) return; if (!--left) stage = 'plans'; log('bounds of core ' + k + ' done'); plans(1, part, 'plans' + k)
  })()
}
/* A comparison with the game that is shared out between the machines, before anything else: js/flags.json { "check": { "tag": "skill16", "parts": 72, "machines": [0, 1, ..], "game": 1, "cmds": [["js/skill_check.js", "$p/$n", "20", "", "177"], ..] } }.
   A command may begin with settings ("LAP=1"). Every part of every command runs on one machine, what it prints goes to runs/status/check-<tag>-<command>-<part>.txt and is pushed at once. The game's own files come from its web page, into /tmp only */
const game = () => {
  const G = '/tmp/melvor_game', J = path.join(G, 'js'), l = fs.readFileSync(path.join(R, 'engine/combatsim/script_order.txt'), 'utf8').trim().split('\n'), W = 'https://melvoridle.com/assets/', want = [...l.map(f => [path.join(J, f), W + 'js/built/' + f]), ...['melvorDemo.json', 'melvorFull.json'].map(f => [path.join(G, f), W + 'data/' + f])].filter(z => !fs.existsSync(z[0])); fs.mkdirSync(J, { recursive: true })
  if (want.length) { fs.writeFileSync(G + '/list', want.map(([f, u]) => `url = "${u}"\noutput = "${f}"\n`).join('')); execFileSync('curl', ['-sSf', '--retry', '4', '--parallel', '--parallel-max', '6', '-K', G + '/list'], { timeout: 300000, stdio: 'ignore' }) } return G
}
const check = async () => {
  const c = flags().check, k = c ? c.machines.indexOf(i) : -1, d = path.join(R, 'runs/status'), out = (m, p) => path.join(d, `check-${c.tag}-${m}-${p}.txt`); if (k < 0) return; const todo = c.cmds.map((x, m) => [...Array(c.parts).keys()].filter(p => p % c.machines.length === k && !fs.existsSync(out(m, p))).map(p => [m, p])).filter(l => l.length); if (!todo.length) return
  const g = gen; stage = 'check'; log('check ' + c.tag); fs.mkdirSync(d, { recursive: true }); const env = c.game ? { MELVOR_GAME_DIR: game() } : {}
  for (const l of todo) {
    await Promise.all([...Array(cores)].map(async () => { while (l.length && g === gen) { const [m, p] = l.shift(), t = `check-${c.tag}-${m}-${p}`, f = `/tmp/worker_${t}.log`; try { fs.unlinkSync(f) } catch { } const x = c.cmds[m].map(x => x.replace('$p', p).replace('$n', c.parts)), own = x.filter(z => /^[A-Z]+=/.test(z)), code = await run('node', x.slice(own.length), t, { ...env, ...Object.fromEntries(own.map(z => z.split('='))) }); if (g === gen) fs.writeFileSync(out(m, p), `${code} ${new Date().toISOString().slice(0, 19)} machine ${i}\n` + fs.readFileSync(f, 'utf8').slice(-20000)) } }))
    if (g !== gen) return; push(B, 'check ' + c.tag)
  }
}
/* how this machine is doing, pushed with its plans: runs/status/<number>.json */
const status = () => { try { const last = (f, n) => { try { return fs.readFileSync(`/tmp/worker_${f}.log`, 'utf8').trim().split('\n').slice(-n).map(x => x.slice(0, 220)) } catch { return [] } }, d = path.join(R, 'runs/status'); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, i + '.json'), JSON.stringify({ time: new Date().toISOString().slice(0, 16), stage, cores, jobs: jobs.length, load: +os.loadavg()[0].toFixed(1), free: +(os.freemem() / 1e9).toFixed(1), lp: lp_, trade: last('trade', 6), plans: last('plans', 3) }, null, 1)) } catch { } }
const self = () => git('rev-parse', 'origin/cloud-runs:js/cloud_worker.js').trim(); let me = ''
const turn = async first => {
  try {
    if (!first) status(); const up = first || push(B, 'worker ' + i + ' ' + new Date().toISOString().slice(11, 16))      // own plans first: a better one from cloud-runs would replace them, and js/merge.js needs both
    const s = sync('cloud-runs', false), t = tree(); bounds('cloud-runs'); if (!me) me = self(); else if (self() !== me) { git('checkout', 'origin/cloud-runs', '--', 'js', 'engine'); log('starts again with its own new code'); stop(); spawn('bash', ['-c', `sleep 3; ./cloud_worker.sh ${i} ${n}`], { cwd: R, detached: true, stdio: 'ignore', env: { ...process.env, BRANCH: B } }).unref(); return process.exit() } if (t !== code) { git('checkout', 'origin/cloud-runs', '--', 'js', 'engine'); unpack(); code = t; const u = basis(); if (!first && (stage === 'plans' || u !== used)) { log('new code'); stop(); setTimeout(begin, 3000) } used = u }
    if (!first) log(`${s.plans} better plans taken, push ${up}`)
  } catch (e) { log('ERR ' + String(e.message).slice(0, 200)) }
}
const begin = (tag = '') => { const g = gen, now = flags().check?.tag || ''; if (now === tag) return work(); check().catch(e => log('ERR check ' + String(e.message).slice(0, 200))).then(() => { if (g === gen) begin(now) }) }      // (the next shared job can have come while this one was running)
turn(true).then(() => { begin(); setInterval(turn, +process.env.TURN || 300000, false) }); process.on('SIGTERM', () => { stop(); process.exit() })
