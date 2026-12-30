'use strict'
/* where the experience of every skill comes from, in bands of levels: hours of the steps that are there for it and what they brought, and what came with other steps. RT=<file> takes the numbers (ratecmp.py compares two plans) */
module.exports = ({ P, p, T, out, H }) => {
  const S = p.snap, SK = T.skills.map(s => s.replace(/^.*:/, '')), L = [1, 20, 40, 60, 70, 80, 90, 95, 99], X = L.map(l => l > 1 ? P.X(l) : 0), o = {}, sh = s => s.replace(/melvor[A-Za-z]*:/g, '')
  p.genes.forEach((x, k) => {
    const d = S[k + 1][0] - S[k][0], A = S[k][1], B = S[k + 1][1]; if (x.k !== 'do' || !(d > 0.01)) return; const [w, q] = P.aim(x.u), a = x.a === 'AGI' ? null : P.act(x.a), on = w === 'xp' ? q : w === 'mxp' || w === 'pool' ? (a ? a.skill : 0) : -1
    for (let s = 0; s < SK.length; s++) { const y = B.xp[s] - A.xp[s]; if (!(y > 0.5)) continue; const e = o[SK[s]] ||= L.slice(0, -1).map(() => [0, 0, 0, {}]); for (let b = 0; b < X.length - 1; b++) { const g = Math.min(B.xp[s], X[b + 1]) - Math.max(A.xp[s], X[b]); if (!(g > 0)) continue; if (s === on) { e[b][0] += d * g / y; e[b][1] += g; const n = sh(x.a) + '+' + (x.c || 0), z = e[b][3][n] ||= [0, 0]; z[0] += d * g / y; z[1] += g } else e[b][2] += g } }
  })
  for (const [s, e] of Object.entries(o)) out(s.padEnd(13), e.map(([t, y, z], b) => `${L[b]}-${L[b + 1]}: ${(t / H).toFixed(1)}h ${t ? (y / t * 3.6).toFixed(0) : '-'}k/h +${(100 * z / Math.max(1, y + z)).toFixed(0)}%`).join(' | ')); if (process.env.RT) require('fs').writeFileSync(process.env.RT, JSON.stringify({ L, o, T: p.T }))
}
