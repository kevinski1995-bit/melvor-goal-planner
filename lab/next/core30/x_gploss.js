'use strict'
/* money steps of plan p against the fastest way to GP that is open at that moment: what they bring in the plan, what the best one would, time lost. LIST=1: every step; MIN= minutes lost that are shown */
module.exports = ({ P, p, T, out, H }) => {
  const sh = i => T.items[i].split(':').pop(), nm = a => a.key.replace(/melvor\w:/g, ''); let lost = 0, all = 0, n = 0; const L = []
  for (let k = 0; k < p.genes.length; k++) {
    const x = p.genes[k]; if (x.k !== 'do' || !(x.u[0] === 'gp' || process.env.SEC && x.u[0] === 'sec' && x.u[1] === 1)) continue; const [t, a] = p.snap[k], [t2, b] = p.snap[k + 1], dt = t2 - t; if (dt < 60) continue; P.prices(a); const got = (P.funds(b) - P.funds(a)) / dt
    const best = z => { let v = null; for (const s of P.src(z, 'gp')) if (s[1] > 0 && (!v || s[1] < v[1]) && (s[2] || []).every(q => P.has(z, q))) v = s; return v }, m = best(a), r = m ? 1 / m[1] : 0, was = P.act(x.a), g = was.kind === 'combat' ? null : P.rec(a, was, x.c || 0, P.gearFor(a, was, x.c || 0, x.u)), rate = g ? P.value(g) : got
    const w = dt * Math.max(0, 1 - rate / Math.max(r, 1e-9)); all += dt; lost += w; n++; L.push([w, k, t, dt, x, got, rate, m, b, a])
  }
  out(n, 'money steps', (all / H).toFixed(1), 'h of', (p.T / H).toFixed(1), 'h; with the best rate at their start', (lost / H).toFixed(2), 'h less')
  for (const [w, k, t, dt, x, got, rate, m, b, a] of L.sort((p, q) => q[0] - p[0]).slice(0, process.env.LIST ? 99 : 8)) if (w > 60 * +(process.env.MIN || 3)) out('  step', k, 'at', (t / H).toFixed(1) + ' h', (dt / 60).toFixed(0) + ' min', nm(P.act(x.a)), x.c || '', JSON.stringify(x.u[0]), 'record', (rate * 3.6).toFixed(0) + 'k/h in the plan', (got * 3.6).toFixed(0) + 'k/h | best', nm(m[0]), m[3] || '', (3.6 / m[1]).toFixed(0) + 'k/h | lost', (w / 60).toFixed(0), 'min | uses later', [...(p.uses[k] || [])].slice(0, 5).map(sh).join(','))
}
