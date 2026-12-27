'use strict'
/* what harness would try on a plan: every candidate with its estimate and what comes of it */
module.exports = ({ P, p, T, I, out, nm, H, f, d }) => {
  const S = P.SUM, short = s => String(s).split(':').pop().replace('Summoning_Familiar_', ''), l = [], old = P.leash; P.leash = 0
  p.genes.forEach((x, k) => { const D = p.snap[k + 1][0] - p.snap[k][0]; if (x.k !== 'do' || x.a === 'AGI' || x.u[0] === 'xp' && x.u[1] === S || D < Math.max(900, 0.01 * p.T)) return; const a = P.act(x.a); if (a.kind !== 'combat' && !(a.combos && a.combos.length > 1)) return
    const w = a.kind === 'combat' ? P.extras_(p, k, 'fam').map(([t, z]) => [t, P.vary(P.vars[x.c || 0], z)]) : P.combos_(p, k), now = w.find(z => z[1] === (x.c || 0)), t0 = now ? now[0] : D
    const nm = c => a.kind === 'combat' ? P.vars[c].name + ' ' + P.vars[c].fam.map(n => short(T.cfam[n].id || T.cfam[n].name || n)).join('+') : a.combos[c].name
    const b = w.filter(z => t0 - z[0] > 60 && z[1] !== (x.c || 0)).sort((u, v) => u[0] - v[0]).slice(0, +process.env.V || 3); for (const z of b) l.push([t0 - z[0], k, z[1], D, t0, nm(z[1])]); if (!b.length) l.push([0, k, -1, D, t0, 'nothing better than ' + nm(x.c || 0) + ' of ' + w.length]) })
  out(f.split('/').pop(), (p.T / H).toFixed(2) + ' h, price of Summoning XP', P.costs(p, 0).xp.get(S), 'room', [...P.costs(p, 0).room].map(z => short(T.skills[z[0]]) + ' ' + z[1].toFixed(0)).join(' '))
  for (const [y, k, c, D, t0, name] of l.sort((u, v) => v[0] - u[0]).slice(0, +process.env.N || 20)) { let r = ''; if (c >= 0) { const q = P.clone(p); q.genes[k] = { ...q.genes[k], c }; const t = Date.now(), ok = P.repair(q, 1.3 * p.T, k, 80); r = ok ? '-> ' + (q.T / H).toFixed(2) + ' h, ' + q.genes.length + ' blocks' : '-> no: ' + JSON.stringify(q.why || '').slice(0, 120); r += ' ' + (Date.now() - t) + ' ms' } out('  ', k, short(p.genes[k].a), JSON.stringify(p.genes[k].u).slice(0, 40), (D / H).toFixed(2) + ' h', 'est', (t0 / H).toFixed(2), 'gain', (y / H).toFixed(2), name, r) }
  P.leash = old
}
