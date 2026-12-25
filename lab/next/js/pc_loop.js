'use strict'
/* Runs on the PC in a clone on branch pc-runs: node js/pc_loop.js [workers] [seconds per goal]
   Searches all goals with all cores, takes new code and better plans from cloud-runs and pushes its own plans every 10 minutes. */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), { sync, push, unpack } = require('./sync.js'), L = path.join(__dirname, '..', 'pc_loop.log')
const cores = process.argv[2] || String(require('os').cpus().length), secs = process.argv[3] || '30', log = s => { const x = new Date().toISOString().slice(0, 19) + ' ' + s + '\n'; fs.appendFileSync(L, x); process.stdout.write(x) }
let job = null; const start = () => { const f = fs.openSync(path.join(__dirname, '..', 'pc_batch.log'), 'a'); job = spawn(process.execPath, [path.join(__dirname, 'batch.js'), secs, cores], { stdio: ['ignore', f, f], windowsHide: true }); fs.closeSync(f); const j = job; j.on('exit', c => { log('batch ended ' + c); if (job === j) setTimeout(start, 5000) }); log(`batch started, ${cores} workers, pid ${j.pid}`) }
const stop = () => new Promise(r => { const j = job; job = null; if (!j) return r(); j.once('exit', r); j.kill() })
const turn = async first => { try { if (!first) log('push ' + push('pc-runs', 'pc plans ' + new Date().toISOString().slice(11, 16))); const s = sync('cloud-runs', true); if (s.code && !first) { log('new code'); await stop(); start() } if (s.plans) log(`${s.plans} better plans from the cloud`); } catch (e) { log('ERR ' + String(e.message).slice(0, 200)) } }
unpack(); turn(true).then(() => { start(); setInterval(turn, 600000, false) })
