'use strict'
/* node js/lab/far.js <part/parts> <commit> <queue file>: runs the lines of a list on the machines of the cloud (js/flags.json "check"). The commit lies on the branch `lab`: a folder with tools and finished builds of the mod that is
   unpacked to /tmp/m17, so a command runs there as it runs in the main container. A core folder without tables.json gets the one of this repository. */
const { execFileSync, spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..'), D = process.env.LABDIR || '/tmp/m17', [i, n] = process.argv[2].split('/').map(Number), hash = process.argv[3], file = process.argv[4]
if (!/^[0-9a-f]{7,40}$/.test(hash || '')) { console.log('which commit?'); process.exit(1) } const mark = path.join(D, '.lab-' + hash), lock = '/tmp/lab.lock', nap = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
for (let t = 0; !fs.existsSync(mark); t++) {
  let mine = false; try { fs.mkdirSync(lock); mine = true } catch { try { if (Date.now() - fs.statSync(lock).mtimeMs > 400000) fs.rmdirSync(lock) } catch { } }
  if (mine) try { fs.mkdirSync(D, { recursive: true }); for (let k = 0; ; k++) try { execFileSync('git', ['fetch', '-q', 'origin', '+lab:refs/remotes/origin/lab'], { cwd: R, timeout: 180000, stdio: 'inherit' }); break } catch (e) { if (k > 3) throw e; nap(4000 << k) }
    execFileSync('bash', ['-c', `git archive ${hash} | tar -x -C ${D}`], { cwd: R, stdio: 'inherit' }); for (const d of fs.readdirSync(D)) if (fs.existsSync(path.join(D, d, 'search.js')) && !fs.existsSync(path.join(D, d, 'tables.json'))) fs.copyFileSync(path.join(R, 'js/tables.json'), path.join(D, d, 'tables.json')); fs.writeFileSync(mark, new Date().toISOString()) } finally { fs.rmdirSync(lock) }
  else nap(2000); if (t > 200) { console.log('the folder does not come'); process.exit(1) }
}
const l = fs.readFileSync(path.join(D, file), 'utf8').split('\n').filter(x => x.trim() && x[0] !== '#'); let k = i
for (; k < l.length; k += n) { const t = Date.now(), r = spawnSync('bash', ['-c', l[k]], { cwd: D, encoding: 'utf8', maxBuffer: 1 << 28, timeout: 3600000 }); console.log(((r.stdout || '') + (r.stderr || '').slice(-1500)).trimEnd()); if (r.status) console.log(`line ${k} ended with ${r.status ?? r.signal} after ${((Date.now() - t) / 1000).toFixed(0)} s`) }
