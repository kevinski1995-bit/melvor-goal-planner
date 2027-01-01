'use strict'
/* How things come that are found several at a time (T.heap in js/tables.json):  node heaps.js <folder with melvorDemo.json and melvorFull.json>
   The rates of an action know only the mean: a chest with 1 to 50 Emeralds once in 800 kills looks like an Emerald every 31 kills. Who needs one of them has to wait for the whole find, though, and has about 25 of them then.
   For every action (key), monster (without its variants), dungeon and class of slayer tasks: [item, b, o, item, b, o, ...]. b = pieces per find, o = how many more than asked for there are on average when a larger amount is reached:
   for finds of B pieces (E B^2 / E B - 1) / 2. To have q pieces takes as long as max(b, q + o) pieces take by the mean rate (P.whole). Only what comes in finds of at least LEAST pieces; what every single action makes (T.acts.out) is left out.
   Run it after everything else that changes js/tables.json. Doing it twice changes nothing. */
const fs = require('fs'), path = require('path'), { data } = require('./extend.js'), FILE = path.join(__dirname, 'tables.json'), LEAST = 1.2
const even = (a, b) => { const m = (a + b) / 2; return [m, m * m + ((b - a + 1) ** 2 - 1) / 12] }      // a to b pieces, each number as likely as the others: mean, mean square
const heaps = (T, D) => {
  const at = new Map(T.items.map((x, i) => [x, i])), full = (l, k = x => x.ns + ':' + x.id) => new Map(l.map(x => [k(x), x])), items = full(D.items), mons = full(D.monsters), npcs = full(D.skillData.filter(d => d.skillID === 'melvorD:Thieving').flatMap(d => (d.data.npcs || []).map(x => ({ ...x, ns: d.ns }))))
  const table = l => { const W = l.reduce((t, z) => t + z.weight, 0); return l.map(z => [at.get(z.itemID), z.weight / W, ...even(z.minQuantity, z.maxQuantity)]) }, inside = new Map()
  for (const [i, l] of T.open) { const d = items.get(T.items[i].replace(/^pack:/, ''))?.dropTable; inside.set(i, d ? table(d) : l.map(([o, q]) => [o, Math.min(1, q), Math.max(1, q), Math.max(1, q) ** 2])) }
  /* finds [item, how often, pieces, square] -> the list of the source: chests are opened, all ways to the same item together */
  const list = finds => {
    const all = new Map(), add = (i, p, m, s) => { const z = all.get(i) || [0, 0, 0]; z[0] += p; z[1] += p * m; z[2] += p * s; all.set(i, z) }
    for (const [i, p, m, s] of finds) if (p > 0) { if (inside.has(i)) for (const [o, q, a, b] of inside.get(i)) add(o, p * m * q, a, b); else add(i, p, m, s) }
    const out = []; for (const [i, [p, m, s]] of all) if (i !== undefined && m / p >= LEAST) out.push(i, +(m / p).toFixed(3), +((s / m - 1) / 2).toFixed(3)); return out
  }
  const H = {}, put = (k, l) => { if (l.length) H[k] = l }, one = (i, p, q) => [i, p, Math.max(1, q), Math.max(1, q) ** 2], loot = new Map()
  for (const [id, m] of mons) { const l = table(m.lootTable || []), r = T.mon[id]; if (!r) continue; const c = (m.lootChance ?? 100) / 100; loot.set(id, l.map(([i, p, a, b]) => [i, p * c, a, b])); if (r.bones) loot.get(id).push(one(r.bones[0], 1, r.bones[1])); put(id, list(loot.get(id))) }
  for (const d of T.dung) put('dungeon:' + d.id, list(d.loot.map(([i, q]) => one(i, Math.min(1, q), q)))); for (const a of T.acts) if (a.dung !== undefined && a.mon && !H[a.mon]) put(a.mon, list(T.dung[a.dung].loot.map(([i, q]) => one(i, Math.min(1, q), q))))
  T.slay.forEach(c => { const l = []; for (const [id, f] of loot) { const m = T.mon[id]; if (m.canSlayer && m.clv >= c.lo && m.clv <= c.hi) l.push(...f) } put('tasks:melvorD:' + c.id, list(l)); put('tasks:melvorF:' + c.id, list(l)) })
  for (const a of T.acts) if (a.kind !== 'combat') {
    const l = [], n = npcs.get(a.id); if (n) { const c = a.drops.reduce((t, z) => t + z[1], 0); l.push(...table(n.lootTable || []).map(([i, p, x, y]) => [i, p * c, x, y])) } else for (const [i, p, q] of a.drops || []) l.push(one(i, p, q))
    for (const [i, q] of a.auniq || []) l.push(one(i, a.area, q)); for (const [i, p] of a.gen || []) l.push(one(i, p, 1)); if (a.nu) l.push(one(a.nu[0], 0.01 / a.perc, a.nu[1])); if (a.fish) { for (const [i, q] of a.fish.special) l.push(one(i, a.fish.sc * q, 1)); for (const [i, q] of a.fish.junk) l.push(one(i, a.fish.jc * q, 1)) }
    for (const [i, p, q] of a.burn || []) l.push(one(i, p / 100, q)); for (const z of a.rare || []) if (z.p) l.push(one(z.i, z.p, 1)); put(a.key, list(l))
  }
  for (const k in H) if (/^tasks:/.test(k) && !T.mon[k]) delete H[k]; T.heap = H; return T
}
module.exports = { heaps }
if (require.main === module) {
  const T = heaps(JSON.parse(fs.readFileSync(FILE)), data(process.argv[2])), H = T.heap, s = JSON.stringify(T); console.log(Object.keys(H).length, 'sources,', Object.values(H).reduce((t, l) => t + l.length / 3, 0), 'things,', JSON.stringify(H).length, 'characters')
  if (process.argv[3]) { for (const k of process.argv[3].split(',')) console.log(k, (H[k] || []).map((x, n) => n % 3 ? x : T.items[x].split(':').pop()).join(' ')); process.exit() }
  fs.writeFileSync(FILE + '.tmp', s); fs.renameSync(FILE + '.tmp', FILE); fs.writeFileSync(FILE + '.gz', require('zlib').gzipSync(s, { level: 9 })); console.log((s.length / 1e6).toFixed(1), 'MB')
}
