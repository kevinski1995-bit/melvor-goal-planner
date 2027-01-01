/* playx250.js: playx246 for a part of the goals of the plan (GOALS=<json>): a plan for five skills can be shorter than the best one known for three of them. A stored plan again with the worker's reserve (RES=1.4 under 300 steps, else 1), then SECS seconds of polishing (fray/strive, over 450 steps grind) and SAVE= */
const fs = require('fs')
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env; if (E.GOALS) d = { ...d, goals: JSON.parse(E.GOALS) }; const G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, +(E.SEED || 1), I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.t0 = d.plan.begun || 0; P.reserve = +(E.RES || (d.plan.genes.length < 300 ? 1.4 : 1)); P.estimate(); P.until = Infinity
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); let p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out('Q does not play'); const a = p.T, end = Date.now() + 1000 * +(E.SECS || 20)
  while (Date.now() < end - 1000) { const s = Math.min(12, (end - Date.now()) / 1000); p = p.genes.length > 450 ? P.grind(p, s) : P.strive(p, s) }
  const q = P.plan(p.genes.map(x => WC.from(WC.to(x)))); const ok = P.repair(q, Infinity, 0, 2500); out('Q', E.SAVE || '', (d.plan.seconds / H).toFixed(2), '->', (a / H).toFixed(2), 'as it is ->', (p.T / H).toFixed(2), 'polished, played again', ok ? (q.T / H).toFixed(2) : 'no')
  const b = ok && q.T < p.T ? q : p; if (E.SAVE) fs.writeFileSync(E.SAVE, JSON.stringify({ ...d, plan: { genes: b.genes.map(x => WC.to(x)), seconds: b.T, loot: P.loot === Infinity ? null : P.loot, begun: d.plan.begun || 0 } }))
}
