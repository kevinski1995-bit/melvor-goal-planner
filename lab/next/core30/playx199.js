/* hours per skill and action of two plans for the same goals, the largest differences first. PLAYB=<plan a> B2=<plan b> [N=30] */
const fs = require('fs')
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const of = d => { const G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; P.t0 = d.plan.begun || 0; P.reserve = +(process.env.RES || 1); P.estimate()
    const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); const p = P.plan(g), ok = P.repair(p, Infinity, 0, 50), A = {}, K = {}; out('PLAN', ok, (p.T / H).toFixed(2), 'h', p.genes.length)
    p.genes.forEach((x, k) => { if (x.k !== 'do') return; const t = (p.snap[k + 1][0] - p.snap[k][0]) / H, a = P.act(x.a), s = x.a === 'AGI' ? 'Agility' : a.kind === 'combat' ? 'Combat' : String(T.skills[a.skill]).split(':').pop(), n = s + ' ' + x.a.split(':').pop().split('&').pop().slice(0, 34) + (WC.to(x)[2] ? ' ' + String(WC.to(x)[2]).replace(/Thieving_Gloves|Summoning_Familiar_/g, '').slice(0, 30) : ''); A[n] = (A[n] || 0) + t; K[s] = (K[s] || 0) + t }); return [A, K] }
  const [A, KA] = of(d), [B, KB] = of(JSON.parse(fs.readFileSync(process.env.B2))), show = (a, b, n) => [...new Set([...Object.keys(a), ...Object.keys(b)])].sort((x, y) => Math.abs((a[y] || 0) - (b[y] || 0)) - Math.abs((a[x] || 0) - (b[x] || 0))).slice(0, n).forEach(k => out('HRS', k.padEnd(60), (a[k] || 0).toFixed(1).padStart(7), (b[k] || 0).toFixed(1).padStart(7), ((b[k] || 0) - (a[k] || 0)).toFixed(1).padStart(7)))
  show(KA, KB, 24); out('HRS ---'); show(A, B, +(process.env.N || 30))
}
