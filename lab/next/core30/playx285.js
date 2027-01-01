/* playx285.js: what could be sold at the steps AT=k,k: cash, funds, the items with the most value (and whether the rules let them go); CUTGP=1: the plan without the GP steps right before each purchase of slots, repaired */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); const p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out('PLAN does not play', p.why && p.why.kind)
  out('PLAN', (p.T / H).toFixed(2), 'h', p.genes.length, 'genes'); const M = x => (x / 1e6).toFixed(2) + 'M'
  const at = E.AT ? E.AT.split(',').map(Number) : p.genes.flatMap((x, k) => x.k === 'slots' ? [k] : [])
  for (const k of at) { const st = p.snap[k][1]; out('AT', k, (p.snap[k][0] / H).toFixed(1), 'h', p.genes[k].k, p.genes[k].n || p.genes[k].a || '', 'gp', M(st.gp), 'funds', M(P.funds(st)), 'slots', st.bank, 'keeping', (P.keeping(p)[k] || 0).toFixed(1))
    const sale = WT.sale || WT.sell || WT.price || null, l = []; WT.items.forEach((n, i) => { const v = (P.saleOf ? P.saleOf(i) : sale ? sale[i] : 0) * st.items[i]; if (v > 2e4) l.push([v, n, st.items[i]]) }); l.sort((a, b) => b[0] - a[0]); for (const [v, n, m] of l.slice(0, +(E.N || 14))) out('   ', M(v), n.split(':')[1], Math.round(m)) }
  if (E.CUTGP) { const L = p.genes, drop = new Set(); L.forEach((x, k) => { if (x.k !== 'slots') return; for (let j = k - 1; j >= 0 && (L[j].k !== 'do' || L[j].u[0] === 'gp'); j--) if (L[j].k === 'do') drop.add(j) }); const q = P.clone(p); q.genes = L.filter((_, k) => !drop.has(k)); const ok = P.repair(q, Infinity, 0, 800); out('without', drop.size, 'GP steps', ok ? (q.T / H).toFixed(2) : q.why && q.why.kind); q.genes.forEach((x, k) => { if (x.k === 'slots') out('  slots', k, x.n, 'at', (q.snap[k][0] / H).toFixed(1)) }) }
}
