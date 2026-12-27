'use strict'
/* blocks FROM..TO of a plan with the time, GP, Summoning level and what is worn */
module.exports = ({ P, p, T, I, out, nm, H, f }) => { P.show = null
  const a = +(process.env.FROM || 0), b = Math.min(p.genes.length, +(process.env.TO || 1e9)), short = s => String(s).split(':').pop().replace('Summoning_Familiar_', ''), least = +(process.env.MIN || 0); out(f.split('/').pop(), (p.T / H).toFixed(2) + ' h')
  for (let k = a; k < b; k++) { const x = p.genes[k], s = p.snap[k][1], e = p.snap[k + 1][1], dt = p.snap[k + 1][0] - p.snap[k][0]; if (x.k === 'do' && dt < least) continue; let v = ''; if (x.k === 'do' && x.a !== 'AGI') { const c = P.act(x.a); v = c.kind === 'combat' ? P.vars[x.c || 0].name : c.combos[x.c || 0].name } out(k, (p.snap[k][0] / H).toFixed(2), (dt / H).toFixed(2) + ' h', nm(x).slice(0, 60), v, x.e ? 'easy' : '', 'GP', Math.round(P.funds(s) / 1000) + 'k', 'Sum', P.level(s.xp[P.SUM]) + '->' + P.level(e.xp[P.SUM]), process.env.MARKS ? 'marks ' + T.marks.map((m, i) => [short(m), e.marks[i] - s.marks[i], e.marks[i]]).filter(z => z[1] > 0.3).map(z => z[0] + ' +' + z[1].toFixed(1) + '=' + z[2].toFixed(1)).join(' ') : '') }
}
