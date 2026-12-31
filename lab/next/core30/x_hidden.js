'use strict'
/* which steps bring the herb seeds that the plots grow from, and do they say so? */
module.exports = ({ P, p, T, out, H }) => {
  const nm = g => g.k === 'do' ? g.a.split(':').slice(-2).join(':') + (g.c ? '#' + g.c : '') + '>' + g.u.map((y, i) => (g.u[0] === 'have' && i === 1) || (g.u[3] === 'have' && i === 4) ? T.items[y] : typeof y === 'number' && y > 100 ? Math.round(y) : y).join(',') : g.k
  if (!P.farm) return; const N = p.genes.length, E = p.snap[N][1], l = []
  for (const [i, f] of P.farm.of) { const crops = E.fm.n[f.j] - p.snap[0][1].fm.n[f.j]; if (crops < 3) continue; const r = []; p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI') return; const a = P.act(x.a), d = p.snap[k + 1][1].items[f.seed] - p.snap[k][1].items[f.seed]; if (d > 1 && a.skill !== P.brewer) r.push(`${(p.snap[k][0] / H).toFixed(0)}h +${d.toFixed(0)} ${nm(x)} ${((p.snap[k + 1][0] - p.snap[k][0]) / H).toFixed(1)}h${x.u[0] === 'have' && x.u[1] === f.seed ? '' : ' HIDDEN'}`) }); l.push(`${T.items[f.seed].slice(8)}: ${crops} crops, had ${p.snap[0][1].items[f.seed].toFixed(0)}: ${r.join(' ; ')}`) }
  out((p.T / H).toFixed(1), 'h'); for (const x of l) out('  ', x.slice(0, 700))
}
