/* steps that end at an XP value which is no level and no goal, though what they make is used later (a making step in disguise): step, action, hours, end, product, made, used later */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; P.t0 = 0
  const p = P.plan(d.plan.genes.map(x => WC.from(x))); if (!P.repair(p, Infinity, 0, 0)) return out('does not play')
  const lv = []; for (let l = 2; l <= 120; l++) lv.push(P.X(l)); const N = p.genes.length, L = []; let odd = 0, xps = 0
  for (let k = 0; k < N; k++) {
    const x = p.genes[k]; if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'xp' || x.h) continue; xps++; const v = x.u[2]; if (lv.some(y => Math.abs(y - v) < 2)) continue; odd++
    const a = p.snap[k][1].items, b = p.snap[k + 1][1].items, M = P.mains(x.a); if (!M) continue
    for (const i of M) { const made = b[i] - a[i]; if (!(made > 1)) continue; let low = Infinity; for (let j = k + 1; j <= N; j++) low = Math.min(low, p.snap[j][1].items[i]); let used = 0; for (let j = k + 1; j < N; j++) used += Math.max(0, p.snap[j][1].items[i] - p.snap[j + 1][1].items[i]); if (used > 0.05 * made) L.push([k, x.a + '#' + (x.c || 0), ((p.snap[k + 1][0] - p.snap[k][0]) / H).toFixed(2), T.skills[x.u[1]].slice(8) + ' ' + Math.round(v), T.items[i].split(':')[1], Math.round(made), 'left ' + Math.round(low), 'used ' + Math.round(used)]) }
  }
  out('XPENDS', N, 'steps, xp ends', xps, 'odd', odd, 'making', L.length); for (const l of L.slice(0, +(process.env.N || 6))) out('  ', l.join(' ').slice(0, 170))
}
