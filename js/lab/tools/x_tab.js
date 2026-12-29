'use strict'
/* step K= with A= instead: tablets of both plans, per step with a familiar (N= name part of the steps to show): actions, tablets before and after, XP per hour of the skill */
module.exports = ({ P, p, T, out, H }) => {
  const nm = x => x.k === 'do' ? x.a.split(':').slice(-1)[0] + (x.c ? '#' + x.c : '') + '>' + JSON.stringify(x.u).slice(0, 44) : x.k; P.under = true
  const k = +process.env.K, x = p.genes[k], [t, st] = p.snap[k], z = P.during(st, () => P.src(st, 'gp', 0)).filter(z => z[0].key.includes(process.env.A) && z[2].every(q => P.has(st, q))).sort((a, b) => a[1] - b[1])[0], y = P.do(z, x.u), q = P.clone(p); q.genes = p.genes.map(g => g === x ? y : g)
  const ok = P.repair(q, p.T + 360000, k, 60), I = process.env.I.split(',').map(Number)
  const show = (q, tag) => { out(tag, (q.T / H).toFixed(2)); q.genes.forEach((g, i) => { if (g.k !== 'do' || !new RegExp(process.env.N).test(g.a + '#' + (g.c || ''))) return; const [a, s] = q.snap[i], [b, e] = q.snap[i + 1]; if (b - a < 60) return; const A = P.act(g.a), sk = A.skill; out(String(i).padStart(3), (a / H).toFixed(2).padStart(7), ((b - a) / 60).toFixed(1).padStart(7), 'min', nm(g).slice(0, 60).padEnd(60), 'xp/h', sk >= 0 ? ((e.xp[sk] - s.xp[sk]) / (b - a) * 3.6).toFixed(1) + 'k' : '', 'mxp', Math.round(s.mxp[A.id ?? A.m ?? 0] || 0), I.map(i => T.items[i].split(':').pop() + ' ' + Math.round(s.items[i]) + '>' + Math.round(e.items[i])).join(' ')) }) }
  show(p, 'old'); show(q, 'new')
}
