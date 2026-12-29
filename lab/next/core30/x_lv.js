'use strict'
/* level and XP of Summoning over the time of a plan, and when each familiar's tablets are first made */
module.exports = ({ P, p, T, out, H }) => { const L = x => { let l = 1; while (l < 120 && P.X(l + 1) <= x + 1) l++; return l }; let last = -1; const N = p.genes.length
  for (let k = 0; k <= N; k++) { const l = L(p.snap[k][1].xp[P.SUM]); if (l !== last && (l % 5 === 0 || l > 88 || k === N)) out((p.snap[k][0] / H).toFixed(1), 'h step', k, 'level', l, (p.snap[k][1].xp[P.SUM] / 1e6).toFixed(2) + 'M'); last = l }
  const seen = new Set(); p.genes.forEach((x, k) => { if (x.k !== 'do') return; const a = P.act(x.a); if (a.skill === P.SUM && !seen.has(x.a)) { seen.add(x.a); out('first', (p.snap[k][0] / H).toFixed(1), 'h', x.a, 'needs', JSON.stringify(a.reqs.filter(z => z[0] === 0)), 'marks at the end', Math.round(p.snap[N][1].marks[a.reqs.find(z => z[0] === 3)?.[1]] || 0)) } }) }
