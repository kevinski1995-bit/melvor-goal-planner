'use strict'
/* other action for the steps GENES: KEY, VAR (name of the variant), F = factor for the seconds; then excess, vend, medley, forgo. SAVE2 */
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; const SM = P.SUM, S = p.snap, L = process.env.GENES ? process.env.GENES.split(',').map(Number) : p.genes.map((x, k) => k).filter(k => p.genes[k].k === 'do' && p.genes[k].a.includes(process.env.OLD) && (!process.env.OLDV || P.act(p.genes[k].a).combos?.[p.genes[k].c || 0].name === process.env.OLDV) && S[k + 1][0] - S[k][0] > (+(process.env.MIN || 1)) * H && (!process.env.ENDS || process.env.ENDS.split(',').includes(p.genes[k].u[0]))), key = process.env.KEY, dur = k => S[k + 1][0] - S[k][0]
  for (const k of L) out(k, (S[k][0] / H).toFixed(1), (dur(k) / H).toFixed(2), 'h', JSON.stringify(p.genes[k]), 'XP/h', ((S[k + 1][1].xp[SM] - S[k][1].xp[SM]) / dur(k) * H / 1000).toFixed(1), 'GP/h', ((P.funds(S[k + 1][1]) - P.funds(S[k][1])) / dur(k) * H / 1000).toFixed(0))
  const acts = T.acts.filter(a => a.key.includes(key)); for (const a of acts.slice(0, 3)) for (const name of process.env.VAR.split(',')) {
    const c = a.combos ? a.combos.findIndex(z => z.name === name) : -1; if (c < 0) { out('no', a.key, name); continue }
    const t = Date.now(), q = P.clone(p); for (const f of (process.env.F || '1').split(',').map(Number)) { q.genes = p.genes.map((x, k) => L.includes(k) ? { ...x, a: a.key, c, u: x.u[0] === 'sec' ? [...x.u.slice(0, 2), x.u[2] * f, ...x.u.slice(3)] : x.u } : x)
    P.bold = true; let ok; try { ok = P.repair(q, 1.5 * p.T, L[0], 900) } finally { P.bold = false } if (!ok) { out(a.key, name, f, 'no', q.why && q.why.kind, q.why && q.why.k); continue }
    const r = [q.T]; let y = P.excess(q, 2); r.push(y.T); y = P.vend(y, 2); r.push(y.T); y = P.medley(y, Date.now() + 1500); r.push(y.T); y = P.forgo(y, 2.5, () => {}).p; r.push(y.T); out(a.key, name, f, (p.T / H).toFixed(1), '->', r.map(x => (x / H).toFixed(1)).join(' > '), ((Date.now() - t) / 1000).toFixed(1) + ' s', y.genes.length); if (process.env.DIFF) require('/tmp/m17/hours.js')(P, p, y, out, 0.6); if (process.env.SAVE2) require('/tmp/m17/save2.js')(I, y) }
  }
}
