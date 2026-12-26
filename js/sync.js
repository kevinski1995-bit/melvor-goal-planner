'use strict'
/* Exchange of plans between two computers through two branches, without merges: node sync.js <other branch> [code]      (workers: all the other computers)
   Takes every plan of the other branch that is better (same or newer model); with "code" also its js folder. Returns/prints {plans, code}. */
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), zlib = require('zlib'), R = path.join(__dirname, '..'), D = path.join(R, 'runs', 'plans')
const git = (...a) => execFileSync('git', a, { cwd: R, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true })
const unpack = () => { const z = path.join(__dirname, 'tables.json.gz'), f = path.join(__dirname, 'tables.json'); if (fs.existsSync(z)) { fs.writeFileSync(f + '.tmp', zlib.gunzipSync(fs.readFileSync(z))); fs.renameSync(f + '.tmp', f) } }
/* many files at once: one git for each file took minutes */
const blobs = shas => { const out = new Map(), l = [...new Set(shas)]; if (!l.length) return out; const b = execFileSync('git', ['cat-file', '--batch'], { cwd: R, input: l.join('\n') + '\n', maxBuffer: 1 << 30, stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true }); let p = 0; for (const s of l) { const e = b.indexOf(10, p), n = +b.toString('latin1', p, e).split(' ')[2]; try { out.set(s, JSON.parse(b.toString('utf8', e + 1, e + 1 + n))) } catch { } p = e + 2 + n } return out }
const files = (ref, dir) => git('ls-tree', '-r', ref, dir).split('\n').map(l => l.split('\t')).filter(z => z[1] && z[1].endsWith('.json')).map(([a, f]) => [f, a.split(' ')[2]])
/* a lock left behind by a git that was cut off would stop every exchange; none of our calls takes 10 minutes */
const unlock = () => { const f = path.join(R, '.git', 'index.lock'); try { if (Date.now() - fs.statSync(f).mtimeMs > 600000) fs.unlinkSync(f) } catch { } }
const sync = (other, code, fetched) => {
  unlock()
  if (!fetched) git('fetch', '-q', 'origin', other); const ref = 'origin/' + other, out = { plans: 0, code: false }; fs.mkdirSync(D, { recursive: true })
  if (code) { const t = git('rev-parse', ref + ':js').trim(), m = path.join(R, '.git', 'js_tree'), old = fs.existsSync(m) ? fs.readFileSync(m, 'utf8') : ''; if (t !== old) { git('checkout', ref, '--', 'js'); unpack(); fs.writeFileSync(m, t); out.code = true } }
  let least = {}; try { least = JSON.parse(fs.readFileSync(path.join(__dirname, 'flags.json'))).least || {} } catch { }      // { goal: seconds }: a shorter plan is known not to play (made with an error that is mended now)
  const wrong = d => d.seconds < (least[d.goal] || 0), same = new Map(files('HEAD', 'runs/plans')), l = files(ref, 'runs/plans').filter(([f, sha]) => same.get(f) !== sha), B = blobs(l.map(z => z[1]))
  for (const [f, sha] of l) {
    const mine = path.join(R, f), d = B.get(sha); if (!d || wrong(d)) continue; let o = null; try { o = JSON.parse(fs.readFileSync(mine)) } catch { } if (o && wrong(o)) o = null
    if (!o || (d.model || 1) > (o.model || 1) || (d.model || 1) === (o.model || 1) && (d.seconds < o.seconds - 1e-6 || d.way?.at && !o.way?.at && d.seconds < o.seconds + 1e-6)) { fs.writeFileSync(mine + '.tmps', JSON.stringify(d)); fs.renameSync(mine + '.tmps', mine); out.plans++ }
  } return out
}
/* lower bounds of another branch: every bound is valid for itself, so the largest one counts */
const bounds = other => {
  const ref = 'origin/' + other; let n = 0, l = []; fs.mkdirSync(path.join(R, 'runs/bounds'), { recursive: true }); try { l = files(ref, 'runs/bounds') } catch { return 0 } const ours = new Map(files('HEAD', 'runs/bounds')); l = l.filter(([f, sha]) => ours.get(f) !== sha); const B = blobs(l.map(z => z[1]))
  for (const [f, sha] of l) {
    const d = B.get(sha), mine = path.join(R, f); if (!d) continue; let o = null; try { o = JSON.parse(fs.readFileSync(mine)) } catch { }
    if (o && (o.v || 0) > (d.v || 0)) continue; const m = o && o.v === d.v ? { ...o } : { goal: d.goal, v: d.v }; for (const k of ['early', 'window', 'lp', 'bound', 'ev', 'wv']) if (d[k] > (m[k] || 0)) m[k] = d[k]; if (d.mip && !m.mip) m.mip = d.mip
    let p = null; try { p = JSON.parse(fs.readFileSync(path.join(D, m.goal + '.json'))).seconds } catch { } m.plan = p || d.plan; m.gap = m.plan ? 1 - m.bound / m.plan : 0; if (JSON.stringify(m) !== JSON.stringify(o)) { fs.writeFileSync(mine + '.tmps', JSON.stringify(m)); fs.renameSync(mine + '.tmps', mine); n++ }
  } return n
}
const push = (branch, text) => { unlock(); const dirs = ['runs/plans', ...['runs/bounds', 'runs/status'].filter(d => fs.existsSync(path.join(R, d)))]; git('add', '-f', ...dirs); try { git('commit', '-qm', text, '--', ...dirs) } catch { return false } for (let n = 0; n < 3; n++) try { git('push', '-q', '-u', 'origin', branch); return true } catch { } return false }
module.exports = { sync, push, unpack, bounds, git }
if (require.main === module) {
  const many = process.argv[2] === 'workers'; if (many) { unlock(); git('fetch', '-q', '--prune', 'origin') }      // all branches at once: one by one took a minute
  const F = path.join(R, '.git', 'synced.json'); let seen = {}; if (many) try { seen = JSON.parse(fs.readFileSync(F)) } catch { }      // the commit of each branch that was taken in last: a computer that has pushed nothing since then has nothing new (to compare 2'185 plans again took 4 s of work for each of 25 computers)
  for (const b of many ? git('for-each-ref', '--format=%(refname:lstrip=3)', 'refs/remotes/origin').split('\n').filter(b => /^(cloud-w|claude\/project-thread-|pc-runs)/.test(b)) : [process.argv[2]]) try {
    const at = many ? git('rev-parse', 'origin/' + b).trim() : ''; if (many && seen[b] === at) continue
    console.log(new Date().toISOString().slice(11, 19), b, JSON.stringify(sync(b, process.argv[3] === 'code', many)), 'bounds', bounds(b)); if (many) { seen[b] = at; fs.writeFileSync(F, JSON.stringify(seen)) }
  } catch (e) { console.log(b, 'not readable', String(e.message).slice(0, 200)) }
}
