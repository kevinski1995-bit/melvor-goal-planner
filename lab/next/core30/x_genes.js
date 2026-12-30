'use strict'
/* the long steps of a plan with their raw ends, and what they bring: XP by skill, GP, items; MIN= hours */
module.exports = ({ P, p, T, I, out, H }) => {
  const S = p.snap, min = +(process.env.MIN || 0.6) * H; p.genes.forEach((x, k) => { const d = S[k + 1][0] - S[k][0]; if (d < min || process.env.GREP && !JSON.stringify(x).match(process.env.GREP)) return; const A = S[k][1], B = S[k + 1][1], xp = T.skills.map((s, n) => [s.replace(/^.*:/, ''), B.xp[n] - A.xp[n]]).filter(z => z[1] > 1).map(z => z[0] + ' ' + (z[1] / 1000).toFixed(1) + 'k').join(' '), it = []; for (let i = 0; i < B.items.length; i++) { const q = B.items[i] - A.items[i]; if (q > 20 || q < -20) it.push([q, T.items[i].replace(/^.*:/, '')]) } it.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]))
    out(k, (S[k][0] / H).toFixed(1), (d / H).toFixed(2), 'h', JSON.stringify({ ...x, a: x.a && String(x.a).replace(/^.*:/, '') }), x.k === 'do' && x.a !== 'AGI' && P.act(x.a).combos ? P.act(x.a).combos[x.c || 0].name : '', '|', xp, '| GP', ((B.gp - A.gp) / 1000).toFixed(0) + 'k |', it.slice(0, 5).map(z => z[1] + ' ' + z[0].toFixed(0)).join(', ')) })
  out('want', T.skills.map((s, n) => [s.replace(/^.*:/, ''), P.gXp[n]]).filter(z => z[1] > 0).map(z => z[0] + ' ' + z[1]).join(', '), '| SUM', P.SUM)
}
