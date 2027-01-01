/* playx249.js: a plan that trains goal skills further than asked for: does lessen (the steps that are there for it get shorter, the last first) make it shorter? For every goal skill with too much at the end. SAVE=<file> */
const fs = require('fs')
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const E = process.env, goals = E.GOALS ? JSON.parse(E.GOALS) : d.goals, G = goalOf(goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); let p = P.plan(g); if (!P.repair(p, Infinity, 0, 800)) return out('does not play')
  const over = p => G.xp.map(([s, x]) => [s, p.snap[p.genes.length][1].xp[s] - x]).filter(z => z[1] > 1e-3 * 1.3e7).sort((a, b) => b[1] - a[1]), nm = s => T.skills[s].split(':').pop(), n0 = E.NAME || '', t0 = p.T
  out('L0', n0, (p.T / H).toFixed(2), 'h', p.genes.length, 'over', over(p).map(z => nm(z[0]) + ' ' + (z[1] / 1e6).toFixed(2)).join(' ') || '-'); let any = true
  for (let n = 0; n < 4 && any; n++) { any = false; for (const [s] of over(p)) { const a = Date.now(), q = P.lessen(p, p.T - 1, s, 80); if (E.V) out('   ', nm(s), q ? (q.T / H).toFixed(2) : 'no', P.why && P.why.kind, Date.now() - a, 'ms'); if (q) { p = q; any = true } } }
  /* B=1: afterwards one step at a time, the slowest for that skill first: shorter by what is too much, or gone */
  if (E.B) for (let n = 0, more = true; more && n < 6; n++) { more = false; for (const [s, x] of over(p)) {
    const l = p.genes.map((y, k) => [y, k]).filter(([y]) => y.k === 'do' && y.a !== 'AGI' && (y.u[0] === 'xp' && y.u[1] === s || y.u[0] === 'sec' && y.u[3] === 'xp' && y.u[4] === s)).map(([y, k]) => { const t = p.snap[k + 1][0] - p.snap[k][0], m = p.snap[k + 1][1].xp[s] - p.snap[k][1].xp[s]; return { y, k, t, m, w: t * Math.min(1, x / Math.max(1, m)) } }).filter(z => z.m > 1 && z.w > 600).sort((a, b) => b.w - a.w).slice(0, 6)
    for (const z of l) { const f = Math.max(0, 1 - x / z.m), B = p.snap[z.k + 1][1].xp[s], u = z.y.u, q = P.clone(p), a = Date.now(); q.genes = p.genes.slice(); if (f < 0.01) q.genes.splice(z.k, 1); else q.genes[z.k] = { ...z.y, u: u[0] === 'sec' ? [...u.slice(0, 2), u[2] * f, ...u.slice(3)] : [...u.slice(0, 2), B - x, ...u.slice(3)] }; const ok = P.repair(q, p.T - 1, z.k, 60); if (E.V) out('   B', nm(s), 'step', z.k, z.y.a.replace(/melvor[DF]:/g, ''), 'hope', (z.w / H).toFixed(2), 'h', ok ? (q.T / H).toFixed(2) : 'no', Date.now() - a, 'ms'); if (ok && q.T < p.T - 1) { p = q; more = true; break } }
    if (more) break } }
  out('L1', n0, (t0 / H).toFixed(2), '->', (p.T / H).toFixed(2), 'h', p.genes.length, 'over', over(p).map(z => nm(z[0]) + ' ' + (z[1] / 1e6).toFixed(2)).join(' ') || '-')
  if (E.SAVE) fs.writeFileSync(E.SAVE, JSON.stringify({ state: d.state, goals, plan: { seconds: p.T, loot: P.loot === Infinity ? null : P.loot, begun: 0, genes: p.genes.map(x => WC.to(x)) } }))
}
