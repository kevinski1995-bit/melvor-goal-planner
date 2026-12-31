/* the fights of a plan and what they eat: block, time, action, end, the meal it names (f), who made it (fed), hitpoints of each kind that go. PLAYB=<plan> */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; P.t0 = d.plan.begun || 0; P.reserve = +(process.env.RES || (d.plan.genes.length > 300 ? 1 : 1.4))
  const g0 = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g0.filter(x => x.k === 'slots')); const p = P.plan(g0); P.slims = false; if (!P.repair(p, Infinity, 0, 0)) return out('does not play')
  const nm = i => T.items[i].replace(/^.*?:/, ''), S = p.snap; let sum = 0
  p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI' || !/combat|thieving/.test(P.act(x.a).kind)) return; const a = S[k][1].items, b = S[k + 1][1].items, l = T.food.filter(([i]) => a[i] > b[i] + 1e-9).map(([i, h]) => [i, (a[i] - b[i]) * h]), hp = l.reduce((s, z) => s + z[1], 0); sum += hp
    const small = T.food.filter(([i]) => a[i] >= 0.5).map(([i, h]) => a[i] * h).sort((u, v) => u - v); let n = 0, w = 0; while (n < small.length && w + small[n] <= hp) w += small[n++]
    out(k, (S[k][0] / H).toFixed(1) + ' h', ((S[k + 1][0] - S[k][0]) / H).toFixed(2) + ' h', P.act(x.a).kind.slice(0, 6), x.a.replace(/^.*?:/, '').slice(0, 34), x.u[0], 'f', x.f >= 0 ? nm(x.f) : '-', 'fed', x.fed || '-', 'eats', Math.round(hp), l.map(([i, q]) => nm(i) + ' ' + Math.round(q)).join(', '), '| kinds', small.length, 'could finish', n) }); out('all', Math.round(sum))
}
