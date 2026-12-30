'use strict'
/* every fight step of at least MIN minutes: place, monster, style, XP per hour, GP per hour, food, slayer coins; and at the same moment the same style against every other monster (TOP=n best by XP) */
module.exports = ({ P, p, T, out, H }) => {
  const S = p.snap, sh = s => s.replace(/melvor[A-Za-z]*:/g, ''), SK = T.skills.map(sh), min = +(process.env.MIN || 60) * 60
  p.genes.forEach((x, k) => { const D = S[k + 1][0] - S[k][0]; if (x.k !== 'do' || x.a === 'AGI' || D < min) return; const a = P.act(x.a); if (a.kind !== 'combat') return; const A = S[k][1], B = S[k + 1][1], [w, q] = P.aim(x.u), dx = SK.map((n, s) => [n, (B.xp[s] - A.xp[s]) / D * 3.6]).filter(z => z[1] > 0.5).map(z => z[0].slice(0, 5) + ' ' + z[1].toFixed(0) + 'k').join(' '); out(k, (S[k][0] / H).toFixed(0) + 'h', (D / H).toFixed(1) + 'h', sh(x.a) + '+' + (x.c || 0), sh(JSON.stringify(x.u.slice(0, 2))), w === 'xp' ? SK[q] : w === 'have' ? sh(T.items[q]) : '', '|', dx, '| gp/h', ((B.gp - A.gp) / D * 3.6).toFixed(0) + 'k', '| used', (p.uses[k] || []).filter(i => A.items[i] - B.items[i] > 1).map(i => sh(T.items[i]) + ' ' + ((A.items[i] - B.items[i]) / D * H).toFixed(0) + '/h').slice(0, 6).join(', ')) })
}
