/* playx256.js: what one move finds in a plan, and when. MOVE=<expression with P, p, s>, SECS=; several moves separated by ;; . SAVE=<file>: the last plan */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); let p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out('PLAN does not play', p.why && p.why.kind)
  out('PLAN', (p.T / H).toFixed(2), 'h', p.genes.length, 'genes'); const s = +(E.SECS || 10)
  for (const m of (E.MOVE || 'P.tonics(p, s)').split(';;')) { const t = Date.now(), f = new Function('P', 'p', 's', 'H', 'out', 'return ' + m); let q = f(P, p, s, H, out); if (q && q.p) q = q.p; if (q && q.genes && q.T > 0) p = q; out('MOVE', m.slice(0, 60), '->', (p.T / H).toFixed(2), 'h', p.genes.length, 'genes', ((Date.now() - t) / 1000).toFixed(1), 's') }
  if (E.SAVE) require('fs').writeFileSync(E.SAVE, JSON.stringify({ ...d, plan: { genes: p.genes.map(x => WC.to(x)), seconds: p.T, loot: P.loot === Infinity ? null : P.loot, begun: P.t0 } }))
}
