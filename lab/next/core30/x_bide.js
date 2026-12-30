'use strict'
/* the long steps at KEY (Bob) for items go behind the level of the late familiar, with it and its partner (VAR = name of the variant) */
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; const SM = P.SUM, i = +(process.env.ITEM || 752), N = p.genes.length, S = p.snap, X90 = P.X(90), kS = S.findIndex(z => z[1].xp[SM] >= X90 - 1), dur = k => S[k + 1][0] - S[k][0], key = process.env.KEY || 'BOB_THE_FARMER'; out('90 at', (S[kS][0] / H).toFixed(0), 'h, step', kS)
  const min = +(process.env.MIN || 8) * H, W = p.genes.map((x, k) => k).filter(k => { const x = p.genes[k]; return x.k === 'do' && x.a.includes(key) && k < kS && k >= +(process.env.FROM || 0) && dur(k) > min }); out('moved', W.map(k => k + ': ' + (dur(k) / H).toFixed(1) + ' h ' + JSON.stringify(p.genes[k].u)).join(', '))
  const base = p.genes[W[0]], a = P.act(base.a); for (const name of (process.env.VAR || '+Leprechaun+Devil,+Leprechaun+Devil+Thieving_Gloves').split(',')) {
    const c = a.combos.findIndex(z => z.name === name); if (c < 0) { out('no', name); continue } const t = Date.now(), q = P.clone(p), G = []; p.genes.forEach((x, k) => { if (W.includes(k)) return; if (k === kS) G.push({ ...base, c, u: ['have', i, P.goal.items.find(z => z[0] === i)[1]], e: undefined, h: undefined, f: undefined, piece: undefined, sd: undefined, b: undefined }); G.push(x) }); q.genes = G
    P.bold = true; let ok; try { ok = P.repair(q, 1.6 * p.T, W[0], 2500) } finally { P.bold = false } if (!ok) { out(name, 'no', q.why && q.why.kind, q.why && q.why.k); continue }
    const r = [q.T]; let y = P.excess(q, 2); r.push(y.T); y = P.vend(y, 2); r.push(y.T); y = P.medley(y, Date.now() + 1500); r.push(y.T); y = P.forgo(y, 2.5, () => {}).p; r.push(y.T); out(name, (p.T / H).toFixed(1), '->', r.map(x => (x / H).toFixed(1)).join(' > '), ((Date.now() - t) / 1000).toFixed(1) + ' s', y.genes.length); if (process.env.DIFF) require('/tmp/m17/hours.js')(P, p, y, out, 0.6); if (process.env.SAVE2) require('/tmp/m17/save2.js')(I, y)
  }
}
