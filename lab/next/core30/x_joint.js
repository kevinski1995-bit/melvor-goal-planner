'use strict'
/* the line with the training for Summoning at the end, and there the tablets of every long step at once: MIN= hours a step must have, LESS= share of its own time an offer must save, CLEAN= seconds for excess and forgo afterwards */
module.exports = ({ P, p, T, out, H }) => {
  P.under = true; const SM = P.SUM; P.harness(p, Date.now() + 2500); const q0 = P.hind_ ? P.hind_.q : p; out('line', (q0.T / H).toFixed(2), 'steps', q0.genes.length, P.hind_ ? 'behind' : 'the plan itself'); const leash = P.leash; P.leash = 0
  const dur = (q, k) => q.snap[k + 1][0] - q.snap[k][0]
  for (const min of (process.env.MIN || '1,2,4').split(',').map(Number)) for (const less of (process.env.LESS || '0.1,0.3').split(',').map(Number)) {
    const q = P.clone(q0), done = []; let from = Infinity
    q0.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI' || dur(q0, k) < min * H || P.rehearses(x) || P.act(x.a).kind === 'combat') return; const a = P.tier(q0.snap[k][1], x.a); if (!a.combos || a.combos.length < 2) return; P.glance(q0, k); const b = P.bare(q0, k), l = P.combos_(q0, k), c0 = b >= 0 ? b : x.c || 0, now = l.find(z => z[1] === c0), t0 = now ? now[0] : dur(q0, k), L = l.filter(([t, c]) => c !== c0 && t0 - t > less * dur(q0, k)).sort((u, v) => u[0] - v[0]); if (!L.length) return
      q.genes[k] = { ...x, c: L[0][1], e: undefined }; if (k < from) from = k; done.push((dur(q0, k) / H).toFixed(1) + 'h ' + x.a.split(':').pop() + (a.combos[c0].name || '') + ' > ' + a.combos[L[0][1]].name + ' -' + ((t0 - L[0][0]) / H).toFixed(1)) })
    if (!done.length) continue; P.bold = true; let ok; const t = Date.now(); try { ok = P.repair(q, q0.T + 100 * H, from, 600) } finally { P.bold = false } if (!ok) { out('min', min, 'less', less, done.length, 'steps: fails', JSON.stringify({ k: q.why.k, kind: q.why.kind, what: q.why.what, amt: q.why.amt }), done.slice(0, 5).join(' | ')); continue }
    const y = P.forgo(P.excess(P.clone(q), 0.7), 1.2, () => {}).p; out('min', min, 'less', less, done.length, 'steps:', (q.T / H).toFixed(1), 'cleaned', (y.T / H).toFixed(1), (Date.now() - t) + 'ms | ' + done.sort((a, b) => parseFloat(b) - parseFloat(a)).slice(0, 7).join(' | ')) }
  P.leash = leash
}
