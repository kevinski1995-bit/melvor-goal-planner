/* playx257.js: for the long steps of one action (KEY=): what each variant would bring per hour (rec), with the gear of the step */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); const p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out('no')
  p.genes.forEach((x, k) => { const h = (p.snap[k + 1][0] - p.snap[k][0]) / H; if (x.k !== 'do' || !String(x.a).includes(E.KEY || 'AGI') || h < +(E.MIN || 3)) return; const s = p.snap[k][1], agi = x.a === 'AGI', a = agi ? P.course : P.tier(s, x.a), ok = agi ? P.lap(s) : 1; P.prices(s); out('S', k, x.a, h.toFixed(2), 'h', JSON.stringify(x.u).slice(0, 80), 'lap', !!ok, 'turns', a.turns, 'kind', a.kind, 'combos', a.combos.length)
    a.combos.forEach((y, c) => { const gear = P.gearFor(s, a, c, x.u), r = P.rec(s, a, c, gear); if (r) out('  V', c, y.name || '-', 'xp/h', (r.xp * H).toFixed(0), 'pots/h', y.pot ? (P.item(r, y.pot[0]) * H).toFixed(1) : '-', 'neg', r.neg && r.neg.length, 'req', JSON.stringify(y.reqs).slice(0, 60)); else out('  V', c, y.name, 'no') }) })
}
