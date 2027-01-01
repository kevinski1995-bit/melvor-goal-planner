#!/usr/bin/env node
'use strict'
/* bastry.js <js/> <plans> <bases.json> <seconds per goal> <goal,goal,..>: bases.js `try` for these goals on a copy of the plans they need; what got shorter as P36 lines (take36.py) */
const fs = require('fs'), path = require('path'), zlib = require('zlib'), os = require('os'), { spawnSync } = require('child_process'), [, , J, D, B, S, L] = process.argv, b = JSON.parse(fs.readFileSync(B)), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bt_')), h = s => (s / 3600).toFixed(4)
for (const g of L.split(',')) {
  const t0 = Date.now(); for (const x of new Set([g, ...(b[g] || []).map(z => z[1])])) { const f = path.join(D, x + '.json'); if (fs.existsSync(f) && !fs.existsSync(path.join(dir, x + '.json'))) fs.writeFileSync(path.join(dir, x + '.json'), fs.readFileSync(f)) }
  const f = path.join(dir, g + '.json'), was = JSON.parse(fs.readFileSync(f)).seconds, r = spawnSync('node', ['-r', path.join(__dirname, 'cpuclock.js'), '--max-old-space-size=3000', path.join(J, 'bases.js'), 'try', '0/1', S, g], { env: { ...process.env, PLANS: dir, BASES: B }, encoding: 'utf8', maxBuffer: 1e8 }), d = JSON.parse(fs.readFileSync(f)); console.log('BT', (r.stdout || '').trim().split('\n').pop().slice(0, 250), (r.stderr || '').trim().slice(0, 200))
  if (d.seconds < was - 1) console.log('P36', g, '|', h(was), '|', h(d.seconds), '|', h(d.seconds), '|', h(d.seconds), '|', d.genes.length, '|', ((Date.now() - t0) / 1000).toFixed(0) + ' s', '|', zlib.gzipSync(JSON.stringify({ s: d.seconds, l: 1800, g: d.genes }), { level: 9 }).toString('base64'))
}
fs.rmSync(dir, { recursive: true, force: true })
