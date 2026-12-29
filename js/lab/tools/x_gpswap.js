'use strict'
/* steps for money in the first hours: every quick way to money in their place, what the plan takes then */
module.exports = ({ P, p, T, out, H }) => {
  const nm = x => x.a.split(':').pop() + (x.c ? '+' + x.c : ''), far = +(process.env.HOURS || 24) * H; P.estimate()
  p.genes.forEach((x, k) => { const [t, st] = p.snap[k], d = p.snap[k + 1][0] - t; if (x.k !== 'do' || x.u[0] !== 'gp' || t > far || d < 300) return; const f = P.funds(p.snap[k + 1][1]) - P.funds(st); out((t / H).toFixed(2), nm(x), (d / 60).toFixed(0) + 'm', 'GP', Math.round(f), 'rate', Math.round(f / d * 3.6) + 'k/h')
    ;(f => f())(() => { const l = P.src(st, 'gp', 0).filter(s => s[2].every(r => P.has(st, r))).sort((a, b) => a[1] - b[1]), seen = new Set(); let n = 0; for (const s of l) { if (seen.has(s[0].key) || n > 7) continue; seen.add(s[0].key); n++; const q = P.clone(p), y = P.do(s, x.u); q.genes = p.genes.map(g => g === x ? y : g); const ok = P.repair(q, p.T + 4 * H, k, 60), i = q.genes.indexOf(y); out('    ', nm(y).padEnd(24), 'expected', (3.6 / s[1]).toFixed(0) + 'k/h', ok ? (q.T / H).toFixed(2) + ' h ' + ((q.T - p.T) / 60).toFixed(0) + ' min, step ' + (i >= 0 ? ((q.snap[i + 1][0] - q.snap[i][0]) / 60).toFixed(0) + 'm' : 'gone') : 'no ' + (q.why && q.why.kind)) } }) })
}
