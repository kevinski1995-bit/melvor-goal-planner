'use strict'
/* what the blocks AT=a-b give and who uses it: uses (what the plan takes from it) */
module.exports = ({ P, p, T, out, nm, H, f }) => {
  const [a, b] = (process.env.AT || '0-20').split('-').map(Number), it = i => String(T.items[i] || i).replace(/melvor[A-Z]\w*:/, '')
  for (let k = a; k <= b && k < p.genes.length; k++) { const s = p.snap[k][1], e = p.snap[k + 1][1], d = []; for (let i = 0; i < P.nI; i++) { const q = e.items[i] - s.items[i]; if (Math.abs(q) > 0.05) d.push([Math.abs(q) * Math.min(1e6, P.unit(i)), it(i), q]) } d.sort((x, y) => y[0] - x[0])
    out(k, ((p.snap[k + 1][0] - p.snap[k][0]) / 60).toFixed(1), 'min', nm(p.genes[k]).slice(0, 80), '| why', p.why && p.why[k] ? JSON.stringify(p.why[k]).slice(0, 80) : '', '| xp', s.xp.map ? [...s.xp].map((x, i) => e.xp[i] - x > 1 ? String(T.skills[i]).replace(/melvorD:/, '').slice(0, 6) + ' ' + Math.round(e.xp[i] - x) : '').filter(Boolean).join(' ') : '', '| gp', Math.round(e.gp - s.gp), '|', d.slice(0, +process.env.N || 8).map(z => z[1] + ' ' + (Math.abs(z[2]) < 10 ? z[2].toFixed(2) : Math.round(z[2]))).join(', ')) }
}
