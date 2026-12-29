'use strict'
module.exports = ({ P, p, T, out, H }) => {
  p.genes.forEach((x, j) => { if (!p.snap[j + 1] || x.k !== 'do' || x.a === 'AGI') return; const t = (p.snap[j + 1][0] - p.snap[j][0]) / H, a = P.act(x.a), c = a.combos && a.combos[x.c || 0]; if (!/BOB_THE|MARAUDER|GOLBIN_CHIEF|WOMAN|:MAN$/.test(a.key) || t < 0.3) return
    const A = p.snap[j][1], B = p.snap[j + 1][1], g = c && c.gl ? (T.gloves[c.gl] || c.gl) : 0; out(j, a.key.replace(/melvor.:/, ''), t.toFixed(2) + 'h', JSON.stringify(x.u).slice(0, 140), 'h', x.h, 's', x.s, 'c', JSON.stringify(c).slice(0, 160), 'gp', Math.round(A.gp), '->', Math.round(B.gp), 'earns', P.earns(x.u), 'wasteful', (() => { try { return P.wasteful ? P.wasteful(A, a, x.c || 0, x) : '-' } catch (e) { return 'err' } })()) })
}
