'use strict'
/* Runs on the PC in a clone on branch pc-runs: node pc/heavy.js [workers for the large goals] [workers for the others]
   Some workers stay with the goals for all skills all the time: those need fast cores and more than 2 GB of memory each. The others take the remaining goals as far as memory allows, and start later, when it shows how much is left.
   Every 10 minutes: new code and better plans from cloud-runs, own plans to pc-runs. Log: pc_heavy.log; the workers write to pc_big.log and pc_small.log */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), R = path.join(__dirname, '..'), { sync, push, unpack } = require('../js/sync.js')
const big = +process.argv[2] || 8, small = +process.argv[3] || 12, BIG = ['all99m', 'all99', 'all99m_over', 'all90', 'all80', 'all99m', 'all99', 'all99m_over', 'all70', 'all60', 'all90']
const log = s => { const x = new Date().toISOString().slice(0, 19) + ' ' + s + '\n'; fs.appendFileSync(path.join(R, 'pc_heavy.log'), x); process.stdout.write(x) }
let jobs = [], later = null, on = false
const run = (name, secs, n, goals) => {
  const f = fs.openSync(path.join(R, `pc_${name}.log`), 'a'), j = spawn(process.execPath, [path.join(R, 'js', 'batch.js'), String(secs), String(n), goals.join()], { stdio: ['ignore', f, f], windowsHide: true, env: { ...process.env, LOOP: '1', SLOT: '0.5/1' } }); fs.closeSync(f); jobs.push(j); log(`${name}: ${n} workers, ${goals.length} goals, pid ${j.pid}`)
  j.on('exit', c => { jobs = jobs.filter(x => x !== j); log(`${name} ended ${c}`); if (on) setTimeout(() => { if (on && !j.old) run(name, secs, n, goals) }, 5000) })
}
const start = () => { on = true; run('big', 50, big, BIG); later = setTimeout(() => { const T = JSON.parse(fs.readFileSync(path.join(R, 'js', 'tables.json'))); run('small', 30, small, Object.keys(T.goals).filter(g => !BIG.includes(g) && g !== 'hp10')) }, 360000) }
const stop = async () => { on = false; clearTimeout(later); const l = jobs; await Promise.all(l.map(j => new Promise(r => { j.old = true; j.once('exit', r); j.kill() }))) }
const turn = async first => {
  try {
    if (!first) log('push ' + push('pc-runs', 'pc plans ' + new Date().toISOString().slice(11, 16))); const s = sync('cloud-runs', true); if (s.code && !first) { log('new code'); await stop(); start() }
    log(`${s.plans} better plans from the cloud, free memory ${(os.freemem() / 1e9).toFixed(1)} GB`)
  } catch (e) { log('ERR ' + String(e.message).slice(0, 200)) }
}
unpack(); turn(true).then(() => { start(); setInterval(turn, 600000, false) })
