'use strict'
/* Exchange of the reference plans (runs/ref): node ref_sync.js take <branch>|workers      takes every plan that is better (same or newer model) and the notes on the tries of other machines */
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), { git } = require('./sync.js'), R = path.join(__dirname, '..'), D = path.join(R, 'runs/ref'), KEEP = new Set(['schedule.json', 'library.json'])
const blobs = shas => { const out = new Map(), l = [...new Set(shas)]; if (!l.length) return out; const b = execFileSync('git', ['cat-file', '--batch'], { cwd: R, input: l.join('\n') + '\n', maxBuffer: 1 << 30, stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true }); let p = 0; while (p < b.length) { const e = b.indexOf(10, p), [sha, , n] = b.toString('latin1', p, e).split(' '); if (!n) break; out.set(sha, b.toString('utf8', e + 1, e + 1 + +n)); p = e + 2 + +n } return out }
const list = ref => { try { return git('ls-tree', '-r', ref, 'runs/ref').split('\n').filter(Boolean).map(l => l.split('\t')).map(([a, f]) => [f, a.split(' ')[2]]) } catch { return [] } }
/* settings: schedule and library come from the branch that leads, plans from everywhere if they are better */
const take = (branch, settings = false) => {
  git('fetch', '-q', 'origin', branch); const l = list('origin/' + branch), mine = new Map(list('HEAD')), B = blobs(l.filter(([f, s]) => mine.get(f) !== s || KEEP.has(path.basename(f)) || !fs.existsSync(path.join(R, f))).map(z => z[1])); let n = 0; fs.mkdirSync(D, { recursive: true })
  for (const [f, sha] of l) {
    const txt = B.get(sha), at = path.join(R, f), put = () => { fs.writeFileSync(at + '.tmps', txt); fs.renameSync(at + '.tmps', at) }; if (txt === undefined) continue; if (KEEP.has(path.basename(f))) { if (settings) put(); continue }
    if (f.endsWith('.jsonl')) { if (!fs.existsSync(at) || fs.statSync(at).size < Buffer.byteLength(txt)) put(); continue } if (!f.endsWith('.json')) continue
    let d, o = null; try { d = JSON.parse(txt) } catch { continue } try { o = JSON.parse(fs.readFileSync(at)) } catch { } if (!o || (d.model || 0) > (o.model || 0) || (d.model || 0) === (o.model || 0) && d.seconds < o.seconds - 1e-6) { put(); n++ }
  } return n
}
const workers = () => git('ls-remote', '--heads', 'origin', 'cloud-w*', 'pc-runs', 'claude/project-thread-*').split('\n').filter(Boolean).map(l => l.split('refs/heads/')[1])
module.exports = { take, workers, D, R, git }
if (require.main === module && process.argv[2] === 'take') for (const b of process.argv[3] === 'workers' ? workers().filter(b => b !== process.argv[4]) : [process.argv[3]]) try { const n = take(b); if (n) console.log(b, n, 'better plans') } catch (e) { console.log(b, String(e.message).slice(0, 100)) }
