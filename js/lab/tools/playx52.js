/* one cut (K=): every try of `whilst`/`dregs`: length and how the wait and the brew behind changed. W=1: also the steps of the result */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T, cut }) => {
  if (process.env.WAYS) globalThis.WAYS = process.env.WAYS.split(',').map(Number)
  const G = goalOf(d.goals), mk = (state, begun) => { WT.farm = state.farm || null; WT.found = state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), state)); P.occ = state.occ || 0; P.loot = d.plan.loot || 1800; P.tags = {}; P.t0 = begun || 0; P.reserve = +(process.env.RES || 1.4); return P }
  const plan = (P, genes) => { const g = genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); return P.plan(g) }
  const P = mk(d.state, d.plan.begun), p = plan(P, d.plan.genes), ok = P.repair(p, Infinity, 0, 0); out('plan', ok, (p.T / H).toFixed(2), 'h', p.genes.length, 'genes'); if (!ok) return
  const nm = u => JSON.stringify(u.map((x, i) => i && (u[0] === 'have' && i === 1 || u[0] === 'sec' && i === 4 && u[3] === 'have') ? T.items[x] : i && (u[0] === 'xp' && i === 1 || u[0] === 'sec' && i === 4 && u[3] === 'xp') ? T.skills[x] : typeof x === 'number' ? Math.round(x) : x)).replace(/melvor\w:/g, '')
  const list = (P, p, min) => { p.genes.forEach((x, k) => { const dt = (p.snap[k + 1][0] - p.snap[k][0]) / H; if (x.k === 'do' && dt >= min) out('    ', k, (p.snap[k][0] / H).toFixed(2), dt.toFixed(2), 'h', String(x.a).replace(/melvor\w:/g, ''), nm(x.u), x.e ? 'e' : '', x.h ? 'h' : '', x.p ? 'p' : '') }) }
  for (const K of process.env.KS.split(',').map(Number)) {
    const m = cut(P, p, K, 0, false, d.state), t = p.snap[K][0], Q = mk(m.state, P.t0 + t); Q.estimate(); Q.fresh_ = true; Q.temp = 16; let q = Q.loan(plan(Q, m.genes).genes); if (!q || !Q.repair(q, Infinity, 0, 600)) { out('K', K, 'no plan'); continue } Q.fresh_ = false
    out('K', K, 'rest', (m.seconds / H).toFixed(2), 'mended', (q.T / H).toFixed(2)); if (process.env.W) list(Q, q, 0.3)
    const f = Q.repair; let n = 0; Q.repair = function (z, lim, w, ...l) { const g0 = z.genes.slice(w, w + 8).map(x => x.k === 'do' ? String(x.a).replace(/melvor\w:/g, '').slice(0, 14) + nm(x.u) : x.k).join(' '), r = f.call(this, z, lim, w, ...l); if (w > 0) out('  try', ++n, 'limit', (lim / H).toFixed(2), r ? (z.T / H).toFixed(2) : 'no', '|', g0.slice(0, 260)); return r }
    const z = Q.whilst(q, 6); Q.repair = f; out('  ->', (z.T / H).toFixed(2)); if (process.env.W) list(Q, z, 0.3)
  }
}
