'use strict'
/* node potshare.js <js/> <plans> <part/parts> <out.json>: for every stored plan the hours with a potion: [goal, hours, share, [[potion, tier item, hours, first hour], ..], brewing hours] */
const [, , J, D, part, out] = process.argv, fs = require('fs'), { Search } = require(J + 'search.js'), { Conv } = require(J + 'convert.js'), T = JSON.parse(fs.readFileSync(J + 'tables.json')), H = 3600; T.loot = T.stock = 1800; const C = new Conv(T), [i, N] = part.split('/').map(Number), R = []
for (const f of fs.readdirSync(D).filter(f => f.endsWith('.json')).sort().filter((f, n) => n % N === i)) {
  const d = JSON.parse(fs.readFileSync(`${D}/${f}`)), G = T.goals[d.goal]; if (!G || !d.genes) continue
  try { const P = new Search(T, G, 1); P.loot = d.loot ?? G.loot ?? 1800; P.estimate(); let p = P.plan(d.genes.map(x => C.from(x))); if (!P.repair(p, Infinity, 0, 300)) { R.push([d.goal, 0, 'broken']); continue } p = P.honest(p); const m = new Map(); let brew = 0
    p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI') return; const a = P.act(x.a), t = p.snap[k + 1][0] - p.snap[k][0], z = !x.c ? -1 : a.kind === 'combat' ? (P.vars[x.c].pot >= 0 ? T.cpots[P.vars[x.c].pot].i : -1) : a.combos && a.combos[x.c] && a.combos[x.c].pot ? a.combos[x.c].pot[0] : -1; if (a.skill === 7) brew += t; if (z >= 0 && t > 0) { const e = m.get(z) || [0, p.snap[k][0]]; e[0] += t; m.set(z, e) } })
    const l = [...m].map(([z, e]) => [T.items[z].split(':')[1], z, +(e[0] / H).toFixed(2), +(e[1] / H).toFixed(1)]).sort((a, b) => b[2] - a[2]); R.push([d.goal, +(p.T / H).toFixed(2), +(100 * l.reduce((s, e) => s + e[2], 0) * H / p.T).toFixed(1), l, +(brew / H).toFixed(2)]) } catch (e) { R.push([d.goal, 0, String(e && e.message || e && e.kind || e).slice(0, 80)]) }
}
fs.writeFileSync(out, JSON.stringify(R)); console.log(part, R.length)
