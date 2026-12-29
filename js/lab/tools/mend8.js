'use strict'
/* mend8.js <js/> <plans> <part/parts> <seconds a plan> <tag> [seed] [goals, comma]: the stored plans that do not play any more as they are (a rule has changed) are mended, searched on for a while and always printed: PLAN <tag> <goal>_<seed> <gzip, base64>. LOOK=1: only says which ones and how long the mended plan is. The clock is the CPU time with node -r cpuclock.js */
const [, , J, D, part, secs, tag, seed = 1, only] = process.argv, fs = require('fs'), zlib = require('zlib'), { Search } = require(J + 'search.js'), { Conv } = require(J + 'convert.js'), T = JSON.parse(fs.readFileSync(J + 'tables.json')), H = 3600; T.loot = T.stock = 1800
const C = new Conv(T), T2 = JSON.parse(fs.readFileSync(J + 'tables.json')), C2 = new Conv(T2), h = x => (x / H).toFixed(3), [i, N] = part.split('/').map(Number), S = +secs, W = only && new Set(only.split(',')); let all = 0, no = 0
for (const f of fs.readdirSync(D).filter(f => f.endsWith('.json')).sort().filter((f, n) => W ? W.has(f.slice(0, -5)) : n % N === i)) {
  const g = f.slice(0, -5), d = JSON.parse(fs.readFileSync(`${D}/${f}`)), G = T.goals[d.goal]; if (!G || !d.genes) continue; all++
  const read = (l, n) => { const R = new Search(T2, T2.goals[d.goal], 1); R.loot = d.loot ?? G.loot ?? 1800; if (n) R.estimate(); const z = R.plan(JSON.parse(JSON.stringify(l)).map(x => C2.from(x))); return R.repair(z, Infinity, 0, n) ? [z.T, n ? z.genes.map(x => C2.to(x)) : l] : (read.why = z.why || R.why, null) }, plays = q => { const l = q.genes.map(x => C.to(x)), a = read(l, 0); if (a) return a; const b = read(l, 3000); return b && read(b[1], 0) }
  if (read(d.genes, 0)) continue; no++; const w = read.why || {}, t0 = Date.now(), el = () => (Date.now() - t0) / 1000, log = ['MEND', g, seed, h(d.seconds), `${w.k} ${w.kind} ${w.what}`]; let done = null
  const keep = q => { const r = plays(q); if (r && !(done && r[0] >= done[0])) done = r }
  try {
    const P = new Search(T, G, +seed); P.loot = d.loot ?? G.loot ?? 1800; P.estimate(); let p = P.plan(d.genes.map(x => C.from(x))); if (!P.repair(p, Infinity, 0, 6000)) { const v = p.why || {}; log.push('broken', `${v.k} ${v.kind} ${v.what}`); console.log(...log); continue } log.push('mended ' + h(p.T), p.genes.length + ' steps')
    if (!process.env.LOOK) {
      keep(p); const m = Math.max(1, Math.min(S, 4 + 0.05 * p.genes.length)); p = P.gloveless(p, 0.3 * m); p = P.quickpay(p, m, 1e9); log.push('money ' + h(p.T)); keep(p); const left = () => S - el()
      if (left() > 3) { p = p.genes.length > 300 ? (r => r.p || r)(P.grind(p, left())) : P.strive(p, left()); log.push('search ' + h(p.T)); keep(p) } const q = P.groom(p, Math.min(4, 0.1 * S + 1), 1e9) || p; log.push('tidy ' + h(q.T)); if (q.T < p.T + 1) keep(q)
    }
  } catch (e) { log.push('crash ' + String(e && e.stack || e && e.kind || e).slice(0, 300)) }
  if (process.env.LOOK) { console.log(...log); continue } log.push(done ? 'plays ' + h(done[0]) : 'does not play', el().toFixed(0) + ' s'); console.log(...log)
  if (done) { const { way, events, ...y } = d; console.log('PLAN', tag, g + '_' + seed, zlib.gzipSync(JSON.stringify({ ...y, seconds: done[0], genes: done[1] }), { level: 9 }).toString('base64')) }
}
console.log('plans', all, 'mended', no)
