/* the plans of several goals one behind the other. PLAYB=<plan with all the goals> FILES=<a.json,b.json,..> (plans of the single goals from the same state) SECS=5,10,15 [SEED=] [OWN=1] [SAVE=<prefix>]: every order is mended and polished; OWN=1 the plan itself as well */
const fs = require('fs')
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const F = (process.env.FILES || '').split(',').filter(Boolean).map(f => JSON.parse(fs.readFileSync(f)).plan.genes), perms = l => l.length < 2 ? [l] : l.flatMap((x, i) => perms([...l.slice(0, i), ...l.slice(i + 1)]).map(r => [x, ...r]))
  const L = perms(F.map((_, i) => i)).slice(0, 6).map(o => [o.join('|'), o.flatMap(i => F[i])]); if (process.env.OWN) L.push(['own', d.plan.genes])
  for (const [n, l] of L) {
    const P = new (I.GS())(WT, G, +(process.env.SEED || 1), I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = 1800; P.reserve = +(process.env.RES || 1.4); P.estimate(); P.until = Infinity; const t0 = Date.now(), el = () => ((Date.now() - t0) / 1000).toFixed(1)
    let p = P.plan(l.map(x => WC.from(x))); const ok = P.repair(p, Infinity, 0, 2500); let s = `JOIN ${n} mended ${el()} s ${ok} ${(p.T / H).toFixed(2)} h ${p.genes.length}`; if (!ok) { out(s, JSON.stringify(p.why || '').slice(0, 120)); continue }
    for (const x of (process.env.SECS || '5,10,15').split(',')) { const q = P.strive(p, +x); if (q && P.score(q) < P.score(p)) p = q; s += ` | ${el()} s ${(p.T / H).toFixed(2)} (${p.genes.length})` }
    out(s); if (process.env.JOBS) out('JOBS', Object.entries(P.offer().count).sort((a, b) => b[1][2] - a[1][2]).map(([k, v]) => k + ' ' + v[0] + 'x ' + v[1].toFixed(1) + 's ' + (100 * v[2]).toFixed(2) + '%').join(', '))
    if (process.env.SAVE) fs.writeFileSync(process.env.SAVE + '_' + n.replace(/\|/g, '') + '.json', JSON.stringify({ state: d.state, goals: d.goals, plan: { genes: p.genes.map(x => WC.to(x)), seconds: p.T, loot: 1800 } }))
  }
}
