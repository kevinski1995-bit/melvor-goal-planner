'use strict'
/* hours by skill and by purpose as one line each, for comparing two plans (JSON=file: writes {skill: {purpose: hours}}, and hours per action) */
module.exports = ({ P, p, T, out, nm, H }) => { const S = p.snap, SK = T.skills.map(s => s.replace(/^.*:/, '')), o = {}, act = {}, sh = s => String(s).replace(/melvor[A-Z]\w*:/g, ''); let tot = 0
  p.genes.forEach((x, k) => { const D = S[k + 1][0] - S[k][0]; if (!(D > 1) || x.k !== 'do') return; const a = x.a === 'AGI' ? null : P.act(x.a), s = a ? (a.kind === 'combat' ? 'Combat' : SK[a.skill]) : 'Agility', t = P.aim(x.u)[0], e = o[s] ||= {}; e[t] = (e[t] || 0) + D / H; e.all = (e.all || 0) + D / H; tot += D / H; const n = s + ' ' + sh(x.a) + ' ' + t; act[n] = (act[n] || 0) + D / H })
  out('T', (p.T / H).toFixed(2), 'genes', p.genes.length); if (process.env.JSON_) require('fs').writeFileSync(process.env.JSON_, JSON.stringify({ T: p.T / H, o, act })) }
