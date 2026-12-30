'use strict'
/* every Summoning step of plan p: action, end condition, duration, XP, tablets made, and what is left of them at the end */
module.exports = ({ P, p, out, nm, H }) => { const SM = P.SUM, T = P.T, last = p.snap[p.snap.length - 1][1], agg = new Map()
  out('T', (p.T / H).toFixed(2), 'GP at the end', Math.round(last.gp).toLocaleString('en')); let tot = 0, on = 0
  p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI') return; const a = P.act(x.a); if (a.skill !== SM) return; const A = p.snap[k], B = p.snap[k + 1], d = B[0] - A[0], i = a.out[0][0], made = B[1].items[i] - A[1].items[i], xp = B[1].xp[SM] - A[1].xp[SM]; tot += d; if (x.u[0] === 'xp') on += d; const g = agg.get(x.a) || [0, 0, 0, i]; g[0] += d; g[1] += made; g[2] += xp; agg.set(x.a, g)
    if (d > +(process.env.MIN || 1200)) out('at', (A[0] / H).toFixed(1), (d / H).toFixed(2) + ' h', x.a.replace(/melvor\w:/g, ''), JSON.stringify(x.u.slice(0, 5)), 'made', Math.round(made), 'XP', Math.round(xp), 'XP/h', Math.round(xp / d * H), 'GP', Math.round(B[1].gp - A[1].gp)) })
  out('all', (tot / H).toFixed(2), 'h, with an XP end', (on / H).toFixed(2), 'h, of Summoning XP', Math.round(last.xp[SM] - p.snap[0][1].xp[SM]))
  for (const [n, g] of [...agg].sort((a, b) => b[1][0] - a[1][0])) out('  ', n.replace(/melvor\w:/g, ''), (g[0] / H).toFixed(2) + ' h', 'made', Math.round(g[1]), 'XP', Math.round(g[2]), 'left at the end', Math.round(last.items[g[3]])) }
