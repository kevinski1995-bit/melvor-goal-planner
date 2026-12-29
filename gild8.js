// gild8.js <js dir/> <plans dir> <part>/<parts> <seconds a plan> <tag> [seed] [file with goals to leave out]: every stored plan with the new way to choose steps for money: gloves out of them (gloveless), the quickest action (quickpay), cheaper and earlier purchases (regild, groom),
// then a short search from there. PLAN <tag> <goal>_<seed> <gzip, base64> where that is shorter and plays as it is from a new game. The clock is the CPU time (node -r cpuclock.js)
const [, , J, D, part, secs, tag, seed = 1, out = ''] = process.argv, fs = require('fs'), zlib = require('zlib'), { Search } = require(J + 'search.js'), { Conv } = require(J + 'convert.js'), T = JSON.parse(fs.readFileSync(J + 'tables.json')), H = 3600; T.loot = T.stock = 1800; const C = new Conv(T), T2 = JSON.parse(fs.readFileSync(J + 'tables.json')), C2 = new Conv(T2), h = x => (x / H).toFixed(3)
const no = new Set(out ? fs.readFileSync(out, 'utf8').split('\n').map(l => l.split(' ')[0]) : []), [i, N] = part.split('/').map(Number), S = +secs, L = fs.readdirSync(D).filter(f => f.endsWith('.json') && !no.has(f.slice(0, -5))).sort().filter((f, n) => n % N === i)
for (const f of L) {
  const g = f.slice(0, -5), d = JSON.parse(fs.readFileSync(`${D}/${f}`)), G = T.goals[d.goal]; if (!G || !d.genes) continue; const t0 = Date.now(), el = () => (Date.now() - t0) / 1000, log = ['GILD', g, seed, h(d.seconds)]; let done = null
  const read = (l, n) => { const R = new Search(T2, T2.goals[d.goal], 1); R.loot = d.loot ?? G.loot ?? 1800; if (n) R.estimate(); const z = R.plan(JSON.parse(JSON.stringify(l)).map(x => C2.from(x))); return R.repair(z, Infinity, 0, n) ? [z.T, n ? z.genes.map(x => C2.to(x)) : l] : null }, plays = q => { const l = q.genes.map(x => C.to(x)), a = read(l, 0); if (a) return a; const b = read(l, 3000); return b && read(b[1], 0) }
  try {
    const P = new Search(T, G, +seed); P.loot = d.loot ?? G.loot ?? 1800; P.estimate(); let p = P.plan(d.genes.map(x => C.from(x))); if (!P.repair(p, Infinity, 0, 3000)) { log.push('broken'); console.log(...log); continue } const t = p.T
    const keep = (q, lax = 0) => { if (!(q.T < (done ? done[0] : d.seconds) - 1 + lax)) return; const r = plays(q); if (r && r[0] < (done ? done[0] : d.seconds) - 0.5 + lax) done = r }
    const w = Math.max(1, Math.min(S, 4 + 0.05 * p.genes.length)); p = P.gloveless(p, 0.3 * w); log.push('gloves ' + h(p.T)); p = P.quickpay(p, w, 1e9); log.push('money ' + h(p.T)); keep(p)
    const left = () => S - el(); if (left() > 3) { p = p.genes.length > 300 ? (r => r.p || r)(P.grind(p, left())) : P.strive(p, left()); log.push('search ' + h(p.T)); keep(p) } const q = P.groom(p, Math.min(4, 0.1 * S + 1), 1e9) || p; if (q.T < p.T + 1) { log.push('tidy ' + h(q.T)); keep(q, 1) }
  } catch (e) { log.push('crash ' + String(e && e.stack || e && e.kind || e).slice(0, 200)) }
  log.push(done ? 'plays ' + h(done[0]) : 'as it was', el().toFixed(0) + ' s'); console.log(...log); if (done) { const { way, events, ...y } = d; console.log('PLAN', tag, g + '_' + seed, zlib.gzipSync(JSON.stringify({ ...y, seconds: done[0], genes: done[1] }), { level: 9 }).toString('base64')) }
}
console.log('end')
