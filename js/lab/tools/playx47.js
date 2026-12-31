/* genes moved by hand: MOVE=56,57 TO=43,41,24 (each a try), then mended; SOW=secs: sow after it; GRIND=secs: grind after it */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals), mk = (state, begun) => { WT.farm = state.farm || null; WT.found = state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), state)); P.occ = state.occ || 0; P.loot = d.plan.loot || 1800; P.tags = {}; P.t0 = begun || 0; P.reserve = +(process.env.RES || 1.4); return P }
  const P = mk(d.state, d.plan.begun), p = P.plan(d.plan.genes.map(x => WC.from(x))); P.sure = new WeakSet(p.genes.filter(x => x.k === 'slots')); if (!P.repair(p, Infinity, 0, 0)) return out('no'); out('plan', (p.T / H).toFixed(2))
  const M = process.env.MOVE.split(',').map(Number); for (const k of M) out('  moves', k, p.genes[k].a, p.genes[k].u.join(' '))
  const poor = q => { const l = []; for (let o = q.snap[q.genes.length][1].fm.o; o; o = o[0]) l.push(o); const n = {}; for (const [, i, got, k] of l) { const s = T.items[i].split(':').pop().replace('_Herb', ''); n[s] = (n[s] || 0) + k } return JSON.stringify(n) }
  for (const to of process.env.TO.split(',').map(Number)) { const g = p.genes, S = new Set(M), z = P.clone(p); z.genes = [...g.slice(0, to).filter((x, k) => !S.has(k)), ...M.map(k => g[k]), ...g.slice(to).filter((x, k) => !S.has(to + k))]; const t0 = Date.now(), ok = P.repair(z, Infinity, 0, 600)
    out('to', to, 'at', (p.snap[to][0] / H).toFixed(1), 'h:', ok ? (z.T / H).toFixed(2) : 'no', ((Date.now() - t0) / 1000).toFixed(1), 's', ok ? poor(z) : ''); if (!ok) continue; let q = z
    if (process.env.SOW) { const t1 = Date.now(); P.tilled_ = Infinity; q = P.sow(q, +process.env.SOW); out('   sow', (q.T / H).toFixed(2), ((Date.now() - t1) / 1000).toFixed(1), 's', poor(q)) }
    if (P.whilst) { q = P.whilst(q, 3); out('   whilst', (q.T / H).toFixed(2)) }
    if (process.env.GRIND) { const t1 = Date.now(); P.mill = null; q = P.grind(q, +process.env.GRIND, {}, +(process.env.LOG || 0)); out('   grind', (q.T / H).toFixed(2), ((Date.now() - t1) / 1000).toFixed(1), 's', poor(q)) } }
}
