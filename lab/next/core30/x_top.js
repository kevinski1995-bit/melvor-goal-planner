'use strict'
/* hours by skill and the longest actions of a plan */
module.exports = ({ P, p, T, out, H, nm }) => {
  const by = new Map(), sk = new Map()
  p.genes.forEach((x, k) => { const d = (p.snap[k + 1][0] - p.snap[k][0]) / H; if (d < 1e-6) return
    const n = nm(x), g = x.k === 'act' || x.i !== undefined && x.k !== 'buy' ? x : null
    const a = x.k === 'act' && P.T.acts[x.a !== undefined ? x.a : x.i]
    const s = a ? (T.skills ? String(T.skills[a.skill]).replace(/.*:/, '') : a.skill) : x.k
    by.set(n.replace(/>.*/, ''), (by.get(n.replace(/>.*/, '')) || 0) + d); sk.set(s, (sk.get(s) || 0) + d) })
  out('T', (p.T / H).toFixed(1), 'genes', p.genes.length)
  out([...sk].sort((a, b) => b[1] - a[1]).map(([s, d]) => s + ' ' + d.toFixed(0)).join(', '))
  for (const [n, d] of [...by].sort((a, b) => b[1] - a[1]).slice(0, +(process.env.N || 45))) out(d.toFixed(1).padStart(7), n)
}
