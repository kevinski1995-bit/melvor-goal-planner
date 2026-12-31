'use strict'
/* A machine that solves reference goals:  BRANCH=<own branch> node js/ref_worker.js [cores] [until, UTC hh:mm]      (started by ref_worker.sh)
   Code, schedule and plans come from the branch that leads (LEAD), own plans and notes go to the own branch, every 4 minutes. */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), { take, git, R, D } = require('./ref_sync.js'), { unpack } = require('./sync.js'), LEAD = process.env.LEAD || 'claude/project-thread-nbf797', B = process.env.BRANCH || git('rev-parse', '--abbrev-ref', 'HEAD').trim(), cores = +process.argv[2] || require('os').cpus().length, end = process.argv[3]
const log = s => console.log(new Date().toISOString().slice(0, 19), s), jobs = new Map(); let tree = '', on = true
const start = k => { if (!on || jobs.has(k)) return; const f = fs.openSync(path.join(require('os').tmpdir(), `ref_${k}.log`), 'a'), p = spawn(process.execPath, ['--max-old-space-size=3000', 'js/solve.js', 'loop', `${k}/${cores}`], { cwd: R, stdio: ['ignore', f, f], windowsHide: true, env: { ...process.env, HOST_ID: B.replace(/[^\w-]/g, '_').slice(-24) } }); fs.closeSync(f); jobs.set(k, p); p.on('exit', () => { jobs.delete(k); setTimeout(start, 3000, k) }) }
const stop = () => { on = false; for (const p of jobs.values()) try { p.kill() } catch { } }
const push = () => { if (process.env.NOPUSH) return 'push is off'; git('add', '-f', 'runs/ref'); try { git('commit', '-qm', 'reference plans ' + new Date().toISOString().slice(11, 16), '--', 'runs/ref') } catch { return 'nothing new' } for (let n = 0; n < 3; n++) { try { git('push', '-q', 'origin', 'HEAD:refs/heads/' + B); return 'pushed' } catch { try { git('fetch', '-q', 'origin', B); git('merge', '-q', '--no-edit', '-X', 'ours', 'origin/' + B) } catch { try { git('merge', '--abort') } catch { } } } } return 'PUSH FAILED' }
const turn = () => {
  try {
    const n = take(LEAD, true), t = ['js', 'ref_worker.sh'].map(f => { try { return git('rev-parse', `origin/${LEAD}:${f}`).trim() } catch { return '' } }).join(); if (t !== tree) { git('checkout', 'origin/' + LEAD, '--', 'js'); unpack(); if (tree) { log('new code'); for (const p of jobs.values()) try { p.kill() } catch { } } tree = t }
    log(`${n} better plans taken, ${push()}`)
  } catch (e) { log('ERR ' + String(e.message).slice(0, 200)) }
  if (end) { const [h, m] = end.split(':').map(Number), d = new Date(); if (d.getUTCHours() * 60 + d.getUTCMinutes() >= h * 60 + m) { log('time is up'); stop(); setTimeout(() => { log(push()); process.exit() }, 1500) } }
}
turn(); for (let k = 0; k < cores; k++) start(k); setInterval(turn, +process.env.TURN || 240000); process.on('SIGTERM', () => { stop(); process.exit() })
