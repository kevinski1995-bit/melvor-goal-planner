'use strict'
/* gloves in the steps for money of plan p: wasteful? what packpays says; then gloveless */
module.exports = ({ P, p, T, out, H }) => {
  p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI' || !x.c) return; const a = P.tier(p.snap[k][1], x.a); if (a.kind === 'combat' || !a.combos || !a.combos[x.c].gl) return; const st = p.snap[k][1], j = P.ungloved(a, x.c), r = P.rec(st, a, x.c, P.gearFor(st, a, x.c, x.u)), q = j >= 0 && P.rec(st, a, j, P.gearFor(st, a, j, x.u)); out(k, a.key, a.combos[x.c].name, JSON.stringify(x.u).slice(0, 60), 'e', x.e, 'earns', P.earns(x.u), 'wasteful', P.wasteful(st, a, x.c, x.u), 'ungloved', j, a.combos[j] && a.combos[j].name, 'gp/s', r && P.value(r).toFixed(2), q && P.value(q).toFixed(2)) })
  const t = Date.now(), q = P.gloveless(p, 1); out('gloveless', (p.T / H).toFixed(3), (q.T / H).toFixed(3), Date.now() - t, JSON.stringify(P.gloveless_)); q.genes.forEach((x, k) => { if (x.k === 'do' && x.a !== 'AGI') out(k, x.a, x.c, x.e, JSON.stringify(x.u).slice(0, 50), ((q.snap[k + 1][0] - q.snap[k][0]) / H).toFixed(2)) })
}
