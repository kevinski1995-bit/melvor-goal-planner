/* which single piece of equipment would make a fight of a running plan faster: PLAYB = the case, AT = number of the step in the mended plan (loan), every piece of equipment nobody has is put into the bank for a try; how long the way to it takes (price) and what the fight would take with it */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals), AT = (process.env.AT || '0').split(',').map(Number)
  WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; P.t0 = d.plan.begun || 0; P.estimate()
  const raw = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(raw.filter(x => x.k === 'slots')); const p = P.plan(P.stale(raw, P.start_, false)); P.fresh_ = true; P.temp = 16; P.until = Date.now() + 40000
  const q = P.loan(p.genes); const ok = q && P.repair(q, Infinity, 0, 2500); out('mended', ok, ok ? (q.T / H).toFixed(2) + ' h' : ''); if (!ok) return
  const gears = new Set([...T.gearitems, ...T.eq.map(e => e.i)]); out('pieces', gears.size)
  for (const k of AT) { const g = q.genes[k], a = g.k === 'do' ? P.act(g.a) : null; if (!a || a.kind !== 'combat') { out(k, 'no fight', JSON.stringify(g).slice(0, 100)); continue } const st = P.copy(q.snap[k][1]), base = P.fight(st, a, undefined, undefined, undefined, null, g.c || 0); if (typeof base === 'string') { out(k, base); continue }
    out(k, g.a, 'sec', (1 / base.aps).toFixed(2)); const l = []; for (const i of gears) { if (st.items[i] >= 1) continue; const was = st.items[i]; st.items[i] = 1; st.cm = undefined; st.ok = 0; let r; try { r = P.fight(st, a, undefined, undefined, undefined, null, g.c || 0) } catch (e) { r = 'x' } st.items[i] = was; if (typeof r !== 'string' && 1 / r.aps < 0.97 / base.aps) l.push([base.aps / r.aps, T.items[i], (P.unit(i) / H).toFixed(1)]) }
    l.sort((x, y) => x[0] - y[0]); l.slice(0, 14).forEach(z => out('  ', z[0].toFixed(3), z[1], 'price', z[2], 'h')) }
}
