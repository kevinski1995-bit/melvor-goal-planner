module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = Infinity; P.estimate(); P.until = Infinity
  const p = P.plan(d.plan.genes.map(x => WC.from(x))); if (!P.repair(p, Infinity, 0, 2500)) return out('no'); p.genes.forEach((x, k) => { if (x.k === 'do' && x.a === 'AGI' && p.snap[k + 1][0] - p.snap[k][0] > 7200) { const a = P.act(x.a), c = P.vars[x.c || 0]; out('S', k, ((p.snap[k + 1][0] - p.snap[k][0]) / H).toFixed(2), 'skill', a.skill, 'combos', a.combos && a.combos.length, 'c', x.c, JSON.stringify(c).slice(0, 300), 'u', JSON.stringify(x.u)); } })
  const a = P.act('AGI'); out('A', Object.keys(a).join(' ').slice(0, 300)); if (a.combos) a.combos.slice(0, 12).forEach((y, i) => out('C', i, JSON.stringify(y).slice(0, 200)))
}
