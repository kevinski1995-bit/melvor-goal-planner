'use strict'
/* hours by skill: steps for experience, for masteries, for the pool, for things, for GP; and when a skill's masteries are done */
module.exports = ({ P, p, T, out, nm, H }) => { const S = p.snap, SK = T.skills.map(s => s.replace(/^.*:/, '')), o = {}; let tot = 0
  p.genes.forEach((x, k) => { const D = S[k + 1][0] - S[k][0]; if (!(D > 1) || x.k !== 'do') return; const a = x.a === 'AGI' ? null : P.act(x.a), s = a ? SK[a.skill] : 'Agility', t = P.aim(x.u)[0], e = o[s] ||= {}; e[t] = (e[t] || 0) + D; e.all = (e.all || 0) + D; tot += D; e.last = S[k + 1][0]; e.n = (e.n || 0) + 1 })
  out('total', (tot / H).toFixed(0)); for (const [s, e] of Object.entries(o).sort((a, b) => b[1].all - a[1].all)) out(s.padEnd(13), (e.all / H).toFixed(0).padStart(6) + 'h', String(e.n).padStart(5) + 'x', Object.entries(e).filter(z => !['all', 'last', 'n'].includes(z[0])).sort((a, b) => b[1] - a[1]).map(z => z[0] + ' ' + (z[1] / H).toFixed(0)).join('  '), ' last', (e.last / H).toFixed(0) + 'h')
}
