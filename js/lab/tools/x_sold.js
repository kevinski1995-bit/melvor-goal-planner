'use strict'
/* what a plan sells although a later step uses it: item, how many, GP, hours it costs by the prices of the plan against the hours for the same GP */
module.exports = ({ P, p, T, out, H }) => {
  const last = new Map(); p.genes.forEach((g, k) => { for (const i of p.uses[k] || []) last.set(i, k) }); const m = new Map(); let gp = 0, all = 0
  p.logs.forEach((l, k) => { for (const z of l || []) if (z[0] === 'sell') { const [, i, x] = z, v = x * P.sell[i]; all += v; if (!((last.get(i) ?? -1) > k)) continue; gp += v; const o = m.get(i) || [0, 0, 0, 0]; o[0] += x; o[1] += v; o[2]++; m.set(i, o) } })
  P.glance(p, 0); const L = [...m].map(([i, [x, v, n]]) => [x * Math.min(1e6, P.unit(i)) / H, v * P.cg / H, i, x, v, n]).sort((a, b) => b[0] - b[1] - a[0] + a[1]); let win = 0; for (const z of L) if (z[0] > z[1]) win += z[0] - z[1]
  out((p.T / H).toFixed(2), 'h, sold for', Math.round(all), 'GP, of it needed later', Math.round(gp), 'by the prices of the start it would save', win.toFixed(2), 'h:', L.slice(0, 6).map(z => `${T.items[z[2]].slice(8)} ${Math.round(z[3])} (${Math.round(z[4])} GP) costs ${z[0].toFixed(2)} against ${z[1].toFixed(2)} h`).join(' | '))
}
