/* a cut at K mended with the loan: what every single move of `recover` makes of it, and more (excess, vend, harness ..), alone and from the same plan, with fresh_ on: hours after, milliseconds. KS=, SECS= seconds for each */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T, cut }) => {
  const G = goalOf(d.goals), mk = (state, begun, loot = d.plan.loot) => { WT.farm = state.farm || null; WT.found = state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), state)); P.occ = state.occ || 0; P.loot = loot === null ? Infinity : loot || 1800; P.t0 = begun || 0; return P }
  const plan = (P, genes) => { const g = genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); return P.plan(g) }
  const P = mk(d.state, d.plan.begun), p = plan(P, d.plan.genes); if (!P.repair(p, Infinity, 0, 0)) return out('does not play'); const S = +(process.env.SECS || 1.5)
  const M = (process.env.MV || 'whilst,attire,shed,excess,vend,medley,lessen,forgo,tidy,closing,harness,till').split(',')
  for (const K of process.env.KS.split(',').map(Number)) {
    const m = cut(P, p, K, 0, false, d.state), t = p.snap[K][0], Q = mk(m.state, P.t0 + t, m.limit); Q.estimate(); Q.fresh_ = true; Q.temp = 16; const q = Q.loan(plan(Q, m.genes).genes); if (!q || !Q.repair(q, Infinity, 0, 900)) { out(K, 'no plan'); continue }
    const l = []; for (const n of M) { if (!Q[n]) { l.push(n + ' -'); continue } const t0 = Date.now(); let z = null; try { z = Q[n](q, S); if (z && z.p && z.p.genes) z = z.p } catch (e) { l.push(n + ' ' + String(e && (e.kind || e.message)).slice(0, 30)); continue } l.push(n + ' ' + (z && z.T ? (z.T / H).toFixed(2) : '?') + ' ' + (Date.now() - t0)) }
    if (process.env.SH) { out('start', q.genes.length, 'slots', q.genes.map((g, k) => g.k === 'slots' ? k + ':' + g.n + (Q.sure && Q.sure.has(g) ? 's' : '') : '').filter(Boolean).join(' '), 'step', WT.step, 'cushion', Q.cushion, 'dues', JSON.stringify(Q.dues(q)).length, 'slims', Q.slims, 'loot', Q.loot); out('sheds', JSON.stringify(Q.sheds).slice(0, 900)) }
    out('K', K, 'rest', (m.seconds / H).toFixed(2), 'mended', (q.T / H).toFixed(2), '|', l.join(' | '))
  }
}
