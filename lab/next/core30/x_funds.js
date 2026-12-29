'use strict'
/* GP and funds (with what may be sold) at the start of every step longer than M= minutes, the lowest funds from there on, and the big purchases */
module.exports = ({ P, p, T, out, H }) => {
  const N = p.genes.length, f = p.snap.map(z => P.funds(z[1])), low = f.slice(); for (let k = N - 1; k >= 0; k--) low[k] = Math.min(low[k], low[k + 1]); const m = +(process.env.M || 60)
  for (let k = 0; k < N; k++) { const x = p.genes[k], d = (p.snap[k + 1][0] - p.snap[k][0]) / 60, c = f[k + 1] - f[k]; if (d < m && Math.abs(c) < 1e6) continue; out(k, (p.snap[k][0] / H).toFixed(1), d.toFixed(0) + 'min', x.k === 'do' ? x.a.replace(/melvor.:/g, '') + (x.c ? '#' + x.c : '') + JSON.stringify(x.u).slice(0, 40) : x.k + (x.n || (x.g !== undefined ? ' ' + T.boosts[x.g].key : x.i !== undefined ? ' ' + T.items[x.i] : '')), 'gp', Math.round(p.snap[k][1].gp / 1000) + 'k', 'funds', Math.round(f[k] / 1000) + 'k', '->', Math.round(f[k + 1] / 1000) + 'k', 'low after', Math.round(low[k + 1] / 1000) + 'k') }
}
