/* short fights in a plan (under MAXS seconds, default 300): block, hour, seconds, gene; and those for money */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, +(process.env.RES || 1), I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; P.t0 = 0
  const p = P.plan(d.plan.genes.map(x => WC.from(x))); if (!P.repair(p, Infinity, 0, 0)) return out('does not play'); const M = +(process.env.MAXS || 300); let n = 0, m = 0, g = 0; const L = []
  for (let k = 0; k < p.genes.length; k++) { const x = p.genes[k], t = p.snap[k + 1][0] - p.snap[k][0]; if (x.k !== 'do' || x.a === 'AGI' || P.act(x.a).kind !== 'combat') continue; n++; if (t < M) { m++; if (x.u[0] === 'gp') g++; L.push([k, (p.snap[k][0] / H).toFixed(1), Math.round(t), JSON.stringify(WC.to(x)).slice(0, 150)]) } }
  out('FIGHTS', n, 'short', m, 'for money', g, 'plan', (p.T / H).toFixed(1)); for (const l of L.slice(0, +(process.env.TOP || 6))) out('  ', l.join(' '))
}
