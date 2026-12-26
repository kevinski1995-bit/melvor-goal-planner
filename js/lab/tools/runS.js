'use strict'
/* node js/lab/ev/run.js <part/parts> <variants> <seeds> <secs> [regex] [goals]: the worker of the mod itself plans the goals of goals.json (or goals_long.json: the ones that take hundreds of hours) from the rebuilt running game (kko.js), one variant (worker_<name>.js.gz) after the other in turning order.
   A line for each run: goal seed variant | second:hours .. | hours at the end, blocks, second of the end, + hours to collect again what the plan sells. Evaluation: evsum.py */
const fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib'), { spawnSync } = require('child_process')
const [i, n] = (process.argv[2] || '0/1').split('/').map(Number), V = (process.argv[3] || 'A').split(','), S = (process.argv[4] || '1').split(','), secs = +process.argv[5] || 60, re = new RegExp(process.argv[6] || '.'), G = JSON.parse(fs.readFileSync(path.join(__dirname, process.argv[7] || 'goals.json')))
const read = f => zlib.gunzipSync(fs.readFileSync(path.join(__dirname, f + '.gz'))), dir = v => {      // what the worker needs, unpacked once for all processes of this computer
  const id = ['worker_' + v + '.js', 'tables.json', 'seeds.json'].map(f => fs.statSync(path.join(__dirname, f + '.gz')).size).join('_'), d = path.join(os.tmpdir(), `gpev_${v}_${id}`); if (fs.existsSync(d)) return d + '/'
  const t = d + '.tmp' + process.pid; fs.mkdirSync(t); fs.writeFileSync(t + '/worker.js', read('worker_' + v + '.js')); fs.writeFileSync(t + '/tables.json', read('tables.json')); fs.writeFileSync(t + '/seeds.json', read('seeds.json')); try { fs.renameSync(t, d) } catch { fs.rmSync(t, { recursive: true, force: true }) } return d + '/'
}
const pairs = []; for (const s of S) for (const g of Object.keys(G)) if (re.test(g)) pairs.push([g, s]); pairs.forEach(([g, s], k) => {
  if (k % n !== i) return; for (let j = 0; j < V.length; j++) {
    const v = V[(j + k + Math.floor(k / V.length)) % V.length], r = spawnSync(process.execPath, ['--max-old-space-size=2400', path.join(__dirname, 'kkoS.js'), String(secs)], { env: { ...process.env, DD: dir(v), G: JSON.stringify(G[g]), SEED: s, KINDS: '66', OCC: '66', BANK: '48', GP: '781', N: '1', OUT: path.join(os.tmpdir(), `gpev_${process.pid}.json`), ...(process.env.KEEPD ? { KEEP: path.join(process.env.KEEPD, `${g}_${s}_${v}.json`) } : {}) }, timeout: (secs + 240) * 1000, encoding: 'utf8', maxBuffer: 1 << 26 })
    const l = (r.stdout || '').split('\n').map(x => /^(\d+) (first|better|done) ([\d.]+) (\d+)(?: \+([\d.]+))?/.exec(x)).filter(x => x), e = l[l.length - 1]; console.log(g, s, v, '|', l.map(x => `${x[1]}:${x[3]}`).join(' '), '|', e && e[2] === 'done' ? `${e[3]} ${e[4]} ${e[1]}${e[5] ? ' +' + e[5] : ''}` : 'no end ' + ((r.stdout || '') + (r.stderr || '')).slice(-200).replace(/\s+/g, ' '))
  }
})
