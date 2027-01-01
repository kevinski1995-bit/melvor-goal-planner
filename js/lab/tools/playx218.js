/* AT=<k> AS="<action>|<variant>;…" X="<xp>,<xp>…": the training step k only until X, the rest by a fight (each of AS): how long is the plan after the repair, after lessen/excess, and after SECS of strive. SAVE=<file> keeps the best */
const fs = require('fs')
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, +(process.env.SEED || 1), I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; P.t0 = d.plan.begun || 0; P.reserve = +(process.env.RES || 1); P.estimate()
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); const p = P.plan(g), ok = P.repair(p, Infinity, 0, 50); out('PLAN', ok, (p.T / H).toFixed(2), 'h', p.genes.length); if (!ok) return
  const k = +process.env.AT, x = p.genes[k], A = p.snap[k][1], sk = x.u[1]; out('STEP', k, x.a, JSON.stringify(x.u), 'from', Math.round(A.xp[sk]), ((p.snap[k + 1][0] - p.snap[k][0]) / H).toFixed(2), 'h', 'worn', P.worn(A).map(n => (WT.items ? '' : '') + (T.names ? T.names[WT.eq[n].i] : WT.eq[n].i)).join(',').slice(0, 200))
  let best = null; for (const as of process.env.AS.split(';')) for (const X of process.env.X.split(',').map(Number)) {
    const [a, v] = as.split('|'); const act = P.act(a); let c = 0; if (v) { c = P.vars.findIndex(z => z.name === v); if (c < 0) { out('no variant', v); continue } }
    const q = P.clone(p), rest = { ...x, a, c, e: undefined, h: undefined, u: x.u.slice() }; if (X > A.xp[sk]) q.genes.splice(k, 1, { ...x, u: [x.u[0], sk, X] }, rest); else q.genes.splice(k, 1, rest)
    const o = P.repair(q, Infinity, k, 400); if (!o) { out('NO', as, X, JSON.stringify(q.why || {}).slice(0, 150)); continue } let z = P.lessen(q) || q; z = P.excess(z, 1); let s = z; if (+process.env.SECS) { s = P.strive(z, +process.env.SECS, 0) } out('SPLIT', as, X, (q.T / H).toFixed(2), (z.T / H).toFixed(2), (s.T / H).toFixed(2), s.genes.length); if (!best || s.T < best.T) best = s }
  if (process.env.SAVE && best) fs.writeFileSync(process.env.SAVE, JSON.stringify({ state: d.state, goals: d.goals, plan: { genes: best.genes.map(x => WC.to(x)), seconds: best.T, loot: d.plan.loot, begun: d.plan.begun } }))
}
