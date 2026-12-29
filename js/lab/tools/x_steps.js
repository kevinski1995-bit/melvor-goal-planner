'use strict'
/* every step for money of plan p: funds before and after, GP per hour in the plan, next to the rate of the record at its start; N= first genes, ALL=1 every gene */
module.exports = ({ P, p, T, out, H }) => {
  const sh = i => T.items[i].split(':').pop(), lv = x => { let l = 1; while (l < 120 && P.X(l + 1) <= x + 1e-9) l++; return l }
  P.uses_ = 1; for (let k = 0; k < Math.min(p.genes.length, +(process.env.N || 40)); k++) {
    const x = p.genes[k], [t, a] = p.snap[k], [t2, b] = p.snap[k + 1], dt = t2 - t; if (x.k !== 'do') { if (process.env.ALL) out(k, (t / H).toFixed(2), x.k, x.i !== undefined ? sh(x.i) : x.g !== undefined ? T.boosts[x.g].key : x.n, 'gp', Math.round(a.gp), '->', Math.round(b.gp), 'funds', Math.round(P.funds(a)), '->', Math.round(P.funds(b))); continue }
    if (x.u[0] !== 'gp' && !process.env.ALL) continue; P.prices(a); const f0 = P.funds(a), f1 = P.funds(b), A = P.act(x.a), g = A.kind === 'combat' ? [] : P.gearFor(a, A, x.c || 0, x.u), r = A.kind === 'combat' ? null : P.rec(a, A, x.c || 0, g)
    const it = []; for (let i = 0; i < T.items.length; i++) { const d = b.items[i] - a.items[i]; if (d > 0.01) it.push([i, d, d * P.sell[i]]) }
    out(k, (t / H).toFixed(2) + 'h', (dt / 60).toFixed(1) + ' min', x.a.split(':').pop(), x.c || '', JSON.stringify(x.u), x.h ? 'h=' + x.h : '', 'gp', Math.round(a.gp), '->', Math.round(b.gp), 'funds', Math.round(f0), '->', Math.round(f1), '=', dt > 0 ? ((f1 - f0) / dt * 3.6).toFixed(0) + 'k/h' : '-', '| record', r ? (P.value(r) * 3.6).toFixed(0) + 'k/h coins ' + (r.gp * 3.6).toFixed(0) + 'k' : '-', '| Thieving', lv(a.xp[13]), '->', lv(b.xp[13]), '|', it.sort((x, y) => y[2] - x[2]).slice(0, 6).map(([i, d, v]) => sh(i) + ' ' + d.toFixed(1) + '=' + (v / 1000).toFixed(1) + 'k').join(', '), '| gear', g.map(y => sh(y[0])).join('+'))
  }
}
