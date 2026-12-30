'use strict'
module.exports = ({ P, p, T, out, H }) => {
  p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI' || !x.c) return; const st = p.snap[k][1], a = P.tier(st, x.a), z = a.combos[x.c], i = z.use.find(j => P.glove.has(j)), j = P.ungloved(a, x.c)
    const net = v => { const r = P.rec(st, a, v, P.gearFor(st, a, v, x.u)); if (!r) return null; let f = P.value(r), q = 0; const L = []; for (const y of r.neg) { if (r.it[y] === i) q -= r.iq[y]; else if (!P.glove.has(r.it[y])) { L.push([T.items[r.it[y]], r.iq[y], P.unit(r.it[y]), P.cg]); f += r.iq[y] * P.unit(r.it[y]) / Math.max(P.cg, 1e-12) } } return [f, q, L] }
    out('i', i, T.items[i], 'glove', JSON.stringify(P.glove.get(i)), 'price', P.glovePrice(st, i), 'cg', P.cg); out(JSON.stringify(net(x.c)).slice(0, 600)); out(JSON.stringify(net(j)).slice(0, 600)); out('packpays', P.packpays(st, { a: a.key, c: x.c, u: x.u }, i), 'direct', P.packpays(st, x, i)) })
}
