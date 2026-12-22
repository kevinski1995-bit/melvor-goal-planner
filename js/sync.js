'use strict'
/* Exchange of plans between two computers through two branches, without merges: node sync.js <other branch> [code]
   Takes every plan of the other branch that is better (same or newer model); with "code" also its js folder. Returns/prints {plans, code}. */
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), zlib = require('zlib'), R = path.join(__dirname, '..'), D = path.join(R, 'runs', 'plans')
const git = (...a) => execFileSync('git', a, { cwd: R, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true })
const unpack = () => { const z = path.join(__dirname, 'tables.json.gz'), f = path.join(__dirname, 'tables.json'); if (fs.existsSync(z)) { fs.writeFileSync(f + '.tmp', zlib.gunzipSync(fs.readFileSync(z))); fs.renameSync(f + '.tmp', f) } }
/* a lock left behind by a git that was cut off would stop every exchange; none of our calls takes 10 minutes */
const unlock = () => { const f = path.join(R, '.git', 'index.lock'); try { if (Date.now() - fs.statSync(f).mtimeMs > 600000) fs.unlinkSync(f) } catch { } }
const sync = (other, code) => {
  unlock()
  git('fetch', '-q', 'origin', other); const ref = 'origin/' + other, out = { plans: 0, code: false }; fs.mkdirSync(D, { recursive: true })
  if (code) { const t = git('rev-parse', ref + ':js').trim(), m = path.join(R, '.git', 'js_tree'), old = fs.existsSync(m) ? fs.readFileSync(m, 'utf8') : ''; if (t !== old) { git('checkout', ref, '--', 'js'); unpack(); fs.writeFileSync(m, t); out.code = true } }
  for (const l of git('ls-tree', '-r', ref, 'runs/plans').split('\n')) {
    const [a, f] = l.split('\t'); if (!f || !f.endsWith('.json')) continue; const mine = path.join(R, f), sha = a.split(' ')[2]
    const d = JSON.parse(git('cat-file', 'blob', sha)); let o = null; try { o = JSON.parse(fs.readFileSync(mine)) } catch { }
    if (!o || (d.model || 1) > (o.model || 1) || (d.model || 1) === (o.model || 1) && d.seconds < o.seconds - 1e-6) { fs.writeFileSync(mine + '.tmps', JSON.stringify(d)); fs.renameSync(mine + '.tmps', mine); out.plans++ }
  } return out
}
const push = (branch, text) => { unlock(); git('add', '-f', 'runs/plans'); try { git('commit', '-qm', text, '--', 'runs/plans') } catch { return false } for (let n = 0; n < 3; n++) try { git('push', '-q', '-u', 'origin', branch); return true } catch { } return false }
module.exports = { sync, push, unpack }
if (require.main === module) console.log(new Date().toISOString().slice(11, 19), JSON.stringify(sync(process.argv[2], process.argv[3] === 'code')))
