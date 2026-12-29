/* node jobstat.js <js/> <part/parts> <secs per slice> <slices> <files with PAIR lines ..>: which kind of work of strive gains how much per second, from the worse plans of the gap test. Prints JS <game> <hours after each slice ..> | {job: [turns, s, gain in %], .. of each slice} */
const fs = require('fs'), zlib = require('zlib'), [, , JS, PP, S, N, ...F] = process.argv, L = require('/tmp/m17/gamelib.js'), H = 3600, [part, parts] = PP.split('/').map(Number), Q = []
for (const f of F) { const t = fs.readFileSync(f, 'utf8').split('\n'); for (let i = 0; i < t.length; i++) if (t[i].startsWith('PAIR')) { const g = t.slice(Math.max(0, i - 3), i).reverse().find(l => l.startsWith('GAP')); try { Q.push([(g || '? ?').split('|')[1].trim().split(' ')[0] + '@' + f.split('-')[1], JSON.parse(zlib.gunzipSync(Buffer.from(t[i].split(' ').pop(), 'base64')))]) } catch (e) { } } }
if (!part) console.log(Q.length, 'pairs')
Q.forEach(([name, D], i) => {
  if (i % parts !== part) return
  try {
    const g = L.load(JS, { state: D.state, goals: D.goals, pools: D.pools, loot: D.loot }), P = g.Q; P.rng.s = +(process.env.SEED || 1); let [ok, p] = g.plan(D.bad, 60); if (!ok || p.T > 1.5e6 || p.genes.length > 300) return console.log('no', name, ok, p && (p.T / H).toFixed(1)); P.tags = null
    const T = [p.T / H], C = []; let was = {}; for (let n = 0; n < +N; n++) { p = P.strive(p, +S); T.push(p.T / H); const c = {}, o = P.lines.count; for (const m in o) { const a = was[m] || [0, 0, 0]; if (o[m][0] > a[0]) c[m] = [o[m][0] - a[0], +(o[m][1] - a[1]).toFixed(2), +(100 * (o[m][2] - a[2])).toFixed(3)] } C.push(c); was = JSON.parse(JSON.stringify(o)) }
    console.log('JS', name, p.genes.length, T.map(x => x.toFixed(2)).join(' '), '|', JSON.stringify(C))
  } catch (e) { console.log('err', name, String(e.stack).slice(0, 200)) }
})
