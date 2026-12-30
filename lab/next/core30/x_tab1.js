'use strict'
/* tablets for the block AT=k: what combos_ thinks of each variant and what the whole plan says (repair without limit) */
module.exports = ({ P, p, T, out, nm, H, f }) => {
  P.estimate(p.snap[0][1]); const L = P.leash; P.leash = 0; const sh = s => String(s).replace(/melvor[A-Z]\w*:|Summoning_Familiar_/g, '')
  for (const k of process.env.AT.split(',').map(Number)) { const x = p.genes[k], a = P.act(x.a); P.look(p, k); const l = (a.kind === 'combat' ? P.extras_(p, k, 'fam').map(([t, z]) => [t, P.vary(P.vars[x.c || 0], z)]) : P.combos_(p, k)).slice().sort((x, y) => x[0] - y[0]); P.look(p); const st = p.snap[k][1]
    out('at', k, (p.snap[k][0] / H).toFixed(1), nm(x).slice(0, 80), ((p.snap[k + 1][0] - p.snap[k][0]) / 60).toFixed(0), 'min Summoning', P.level(st.xp[P.SUM]), 'variants', l.length)
    for (const [t, c] of l.slice(0, +process.env.N || 8)) { const name = a.kind === 'combat' ? JSON.stringify(P.vars[c]).slice(0, 80) : sh(a.combos[c].name), r = []; for (const e of [undefined, 1]) for (const own of [0, 1]) { const g = own ? P.ownwares(p, k, c) : [{ ...x, c, e }]; if (!g || own && e) { r.push('-'); continue } const q = P.clone(p); q.genes.splice(k, 1, ...g); P.due = Date.now() + 6000; const ok = P.repair(q, Infinity, k, 150); P.due = undefined; r.push(ok ? ((q.T - p.T) / 60).toFixed(1) : 'no ' + (q.why && q.why.kind)) } out('   ', (t / H).toFixed(2), 'h', name, '| strict', r[0], 'own goods', r[1], 'easy', r[2], 'min') } }
  P.leash = L
}
