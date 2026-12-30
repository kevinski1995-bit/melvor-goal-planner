'use strict'
/* Firemaking pool: what does each kind of logs bring per second of burning, and what does it cost to cut them, at hour AT of a plan */
module.exports = ({ P, p, T, out, nm, H }) => {
  const h = +(process.env.AT || 400) * H; let k = p.snap.findIndex(z => z[0] >= h); if (k < 0) k = p.genes.length; const st = p.snap[k][1]; out('at', (p.snap[k][0] / H).toFixed(1), 'h, Firemaking', P.level(st.xp[4]), 'Woodcutting', P.level(st.xp[14]))
  for (const a of T.acts.filter(a => a.skill === 4)) {
    let best = null; for (let c = 0; c < a.combos.length; c++) { const r = P.rec(st, a, c, []); if (r && (!best || r.xp > best[1].xp)) best = [c, r] } const r = P.rec(st, a, 0, []); if (!r) { out(a.key, 'locked'); continue }
    const i = a.inp[0][0], l = P.src(st, 'item', i).filter(z => z[2].every(q => P.has(st, q))).sort((x, y) => x[1] - y[1])[0]
    out(a.key.replace(/.*:/, ''), 'xp/h', (r.xp * H / 1e3).toFixed(1) + 'k', 'best', (best[1].xp * H / 1e3).toFixed(1) + 'k', 'mxp/s', r.mxp?.toFixed(1), 'pool/s', r.pool?.toFixed(2), 'logs/s', (-r.iq[r.it.indexOf(i)] || 0).toFixed(3), 'cut a log', l ? l[1].toFixed(2) + ' s ' + (l[0].a?.key || l[0].key || '') : '-', 'cut per s burned', l ? (l[1] * -r.iq[r.it.indexOf(i)]).toFixed(2) : '-')
  }
}
