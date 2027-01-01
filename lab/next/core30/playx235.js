/* playx235.js: from the same plan: what SECS of each of these bring: MOVES=fray,strive,rival,campaign (default fray,strive); one line per plan */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const R = []
  for (const m of (E.MOVES || 'fray,strive').split(',')) {
    const P = new (I.GS())(WT, G, +(E.SEED || 1), I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan?.loot === null ? Infinity : d.plan?.loot || 1800; P.t0 = d.plan?.begun || 0; P.reserve = +(E.RES || 1); P.estimate(); P.until = Infinity
    let p = P.plan((d.plan || d).genes.map(x => WC.from(x))); if (!P.repair(p, Infinity, 0, 2500)) return out('Q does not play'); if (!R.length) R.push((p.T / H).toFixed(2), p.genes.length); const t0 = Date.now(), end = t0 + 1000 * +(E.SECS || 6); let q = p; while (Date.now() < end - 100) { const s = P.score(q), z = P[m](q, (end - Date.now()) / 1000); if (!z || !(P.score(z) < s - 1e-6)) { if (z && P.score(z) <= s) q = z; if (m !== 'strive') break; continue } q = z }
    R.push(m, (100 * (q.T / p.T - 1)).toFixed(2) + ' %', ((Date.now() - t0) / 1000).toFixed(1) + ' s')
  }
  out('Q', E.NAME || '', ...R)
}
