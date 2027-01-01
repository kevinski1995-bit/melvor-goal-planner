/* EDIT="<k>=<action>|<variant>;<k>=…" (empty = keep): one step of a stored plan with another action: how long is the plan then (repair)? several edits separated by ;; are tried one by one. SAVE= */
const fs = require('fs')
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; P.t0 = d.plan.begun || 0; P.reserve = +(process.env.RES || 1); P.estimate()
  const go = (w, g0) => { const g = g0.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); const p = P.plan(g), t = Date.now(); let ok; try { ok = P.repair(p, Infinity, 0, 400) } catch (e) { ok = 'ERR ' + (e.kind || e.message || e) } out('EDIT', w, ok, (p.T / H).toFixed(2), 'h', p.genes.length, 'of', g0.length, Date.now() - t, 'ms', ok === true ? '' : JSON.stringify(p.why || {}).slice(0, 160)); return p }
  go('as it is', d.plan.genes); let b = null
  for (const e of (process.env.EDIT || '').split(';;').filter(Boolean)) { const g = d.plan.genes.map(x => x.slice()); for (const q of e.split(';')) { const [k, r] = q.split('='), [a, v] = r.split('|'); if (a) g[+k][1] = a; if (v !== undefined) g[+k][2] = v } const p = go(e, g); if (!b || p.T < b.T) b = p }
  if (process.env.SAVE && b) fs.writeFileSync(process.env.SAVE, JSON.stringify({ state: d.state, goals: d.goals, plan: { ...d.plan, seconds: b.T, genes: b.genes.map(x => WC.to(x)) } }))
}
