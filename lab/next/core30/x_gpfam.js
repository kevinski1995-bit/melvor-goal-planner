'use strict'
/* what the GP of a plan are spent on, by family: tablets of every kind, gloves, slots, upgrades, the rest (what the steps themselves buy: shards, materials) */
module.exports = ({ P, p, T, I, out, H }) => {
  const m = new Map(), add = (n, x) => m.set(n, (m.get(n) || 0) + x); let made = 0
  p.genes.forEach((x, k) => { const a = p.snap[k][1], b = p.snap[k + 1][1], d = b.gp - a.gp; if (d > 0) { made += d; return } if (d > -1) return
    let n = x.k; if (x.k === 'do') { const c = x.a === 'AGI' ? null : P.act(x.a); n = x.a === 'AGI' ? 'Agility' : c.out && c.out.length && c.skill === P.SUM ? 'tablets ' + T.items[c.out[0][0]].split(':')[1] : (T.skills[c.skill] || c.kind || '').split(':').pop() + (c.combos && c.combos[x.c || 0] ? ' ' + c.combos[x.c || 0].name : '') } else if (x.k === 'glove') n = 'gloves ' + T.items[x.i].split(':')[1]; else if (x.k === 'item') n = 'item'; add(n, -d) })
  out((p.T / H).toFixed(1), 'made', (made / 1e6).toFixed(1) + 'M', [...m].sort((a, b) => b[1] - a[1]).slice(0, 16).map(([n, x]) => n.slice(0, 34) + ' ' + (x / 1e6).toFixed(1)).join(' | '))
}
