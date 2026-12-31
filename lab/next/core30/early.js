/* steps with a time (sec) that end before it: how many, by how much (plan as it is stored) */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; P.t0 = 0
  const p = P.plan(d.plan.genes.map(x => WC.from(x))); if (!P.repair(p, Infinity, 0, 0)) return out('EARLY does not play'); let n = 0, m = 0, hv = 0, early = 0, eh = 0; const L = []
  p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'sec' || x.u[1] === 1) return; n++; const dt = p.snap[k + 1][0] - p.snap[k][0], a = P.act(x.a); if (a.kind === 'combat') return; m++; if (x.u[3] === 'have') hv++; if (dt < 0.98 * x.u[2] - 5) { early++; if (x.u[3] === 'have') { eh++; if (L.length < 5) L.push(k + ' ' + x.a.split(':')[1] + ' ' + (dt / H).toFixed(2) + ' of ' + (x.u[2] / H).toFixed(2) + (x.e ? ' e' : '')) } } })
  out('EARLY', p.genes.length, 'steps, with a time', n, 'no fights', m, 'for items', hv, '| end early', early, 'of those for items', eh, L.join('; '))
}
