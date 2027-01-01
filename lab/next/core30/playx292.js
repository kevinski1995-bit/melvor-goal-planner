// playx292.js: every fight of a plan that is there for an item or a number of runs (not for XP), longer than MIN hours: the same fight in all other styles (and the best plain variants) put in its place, the whole plan repaired. KEY=<regex of the act> MIN=<hours>
module.exports = ({ d, I, WT, WC, goalOf }) => { const out = { push: (...l) => console.log(...l) }
const genes = d.plan.genes
const G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity
const g = genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); let p = P.plan(g); P.repair(p, Infinity, 0, 2500); out.push(`PLAN ${(p.T / 3600).toFixed(2)} h ${p.genes.length}`)
const MIN = +(process.env.MIN || 1) * 3600, KEY = process.env.KEY ? new RegExp(process.env.KEY) : null
for (let k = 0; k < p.genes.length; k++) {
  const x = p.genes[k]; if (x.k !== 'do' || x.a === 'AGI' || !/^(combat|dungeon|tasks):/.test(x.a) || x.u[0] === 'xp') continue; const t = p.snap[k + 1][0] - p.snap[k][0]; if (t < MIN || KEY && !KEY.test(x.a)) continue
  const b = x.a.slice(0, x.a.lastIndexOf(':') + 1), st = p.snap[k][1]; out.push(`F ${k} at ${(p.snap[k][0] / 3600).toFixed(1)} h ${(t / 3600).toFixed(2)} h ${x.a} ${P.vars[x.c || 0].name} until ${x.u.join(',')}`)
  for (const s of ['Stab', 'Slash', 'Block', 'Accurate', 'Rapid', 'Longrange', 'Magic', 'Defensive']) {
    const a = P.act(b + s); if (!a || b + s === x.a) continue; const r = P.fight(st, a, undefined, undefined, undefined, () => true, 0), sec = typeof r === 'string' ? r : (P.left(st, a, r, x.u, 0) / 3600).toFixed(2) + ' h'
    const h = p.genes.slice(); h[k] = { ...x, a: b + s, c: 0 }; let q = P.plan(h); const ok = P.repair(q, p.T * 1.3, 0, 400); out.push(`  ${s} alone ${sec} plan ${ok ? (q.T / 3600).toFixed(2) + ' h' : 'no ' + (q.why ? q.why.kind : '') }`)
  }
}
}
