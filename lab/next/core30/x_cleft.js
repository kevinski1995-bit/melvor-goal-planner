'use strict'
/* cleft: what the split line looks like */
module.exports = ({ P, p, T, out, H }) => {
  P.under = true; P.leash = 0; P.harness(p, Date.now() + 2500); const q0 = P.hind_ && process.env.OWN !== '1' ? P.hind_.q : p; out('plan', (p.T / H).toFixed(1), 'line', (q0.T / H).toFixed(1))
  const wk = q0.genes.findIndex((x, k) => P.rehearses(x) && q0.snap[k + 1][0] - q0.snap[k][0] > 600), b = P.premature(q0, q0.snap[Math.max(0, wk)][1].xp[P.SUM]); out('premature', b ? [b[0], b[1].size, (b[2] / H).toFixed(1), (b[4] / H).toFixed(1)].join(' ') : 'none')
  const rp = P.repair.bind(P); P.repair = (q, lim, a, n, c) => { const t = Date.now(), n0 = q.genes.length, r = rp(q, lim, a, n, c); if (Date.now() - t > 200) out('   repair from', a, 'limit', (lim / H).toFixed(1), '->', r, (q.T / H).toFixed(1), n0, '>', q.genes.length, 'genes', q.why ? JSON.stringify(q.why).slice(0, 120) : '', Date.now() - t, 'ms'); return r }
  if (P.medley) { const md = P.medley.bind(P); P.medley = (q, e, v) => { const t = Date.now(), r = md(q, e, v); out('   medley', (q.T / H).toFixed(1), '->', (r.T / H).toFixed(1), q.genes.length, '>', r.genes.length, Date.now() - t, 'ms'); return r } }
  const t = Date.now(); const src = P.src.bind(P); P.src = (st, k, i) => { const l = src(st, k, i); return l }
  const y = P.cleft(q0); out('cleft', y ? (y.T / H).toFixed(1) : 'null', Date.now() - t, 'ms'); global.kept_ = y
}
