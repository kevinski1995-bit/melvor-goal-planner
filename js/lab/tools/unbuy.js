// node unbuild.js <js/> <folder> <part/parts> <out folder> [min hours]: stored plans with parts of the agility course that are replaced at once: excess takes them out; better plans go to the out folder
const fs = require('fs'), path = require('path'), [, , JS, dir, part, out, least = 0] = process.argv, [a, b] = part.split('/').map(Number), { Search } = require(path.resolve(JS, 'search.js')), { Conv } = require(path.resolve(JS, 'convert.js')), T = JSON.parse(require('zlib').gunzipSync(fs.readFileSync(path.resolve(JS, 'tables.json.gz')))), H = 3600
fs.mkdirSync(out, { recursive: true }); let n = 0, hit = 0, won = 0; const L = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()
for (let i = a; i < L.length; i += b) {
  const d = JSON.parse(fs.readFileSync(path.join(dir, L[i]))), g = d.goal || L[i].slice(0, -5); if (!d.genes || !T.goals[g] || d.seconds < least * H ) continue
  const P = new Search(T, T.goals[g], 1), C = new Conv(T); P.loot = d.loot ?? T.goals[g].loot ?? 1800; const p = P.plan(d.genes.map(x => C.from(x))); if (!P.repair(p, Infinity, 0, 0)) { console.log(g, 'does not play'); continue } n++
  const bad = P.idle(p).filter(z => z[0].k !== 'do'); if (!bad.length) continue; hit++; const t = Date.now(), q = (() => { const z = P.idle; P.idle = function (y) { return z.call(this, y).filter(e => e[0].k !== 'do') }; try { return P.excess(p, 8) } finally { P.idle = z } })(), gain = p.T - q.T; won += gain
  console.log(g.padEnd(34), (p.T / H).toFixed(2), 'useless', bad.length, 'worth', (bad.reduce((s, z) => s + z[2], 0) / H).toFixed(3) + ' h', '->', (q.T / H).toFixed(2), 'gain', (gain / H).toFixed(3), ((Date.now() - t) / 1000).toFixed(1) + ' s')
  if (gain > 5) fs.writeFileSync(path.join(out, L[i]), JSON.stringify({ ...d, seconds: q.T, genes: q.genes.map(x => C.to(x)), by: 'unbuild' }))
} console.log('played', n, 'with useless parts', hit, 'gain', (won / H).toFixed(2) + ' h')
