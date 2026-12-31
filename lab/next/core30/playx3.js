module.exports = ({ d, I, WT, WC, H, goalOf, out, T, fs }) => {
  const G = goalOf(d.goals), P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot || 1800; P.tags = {}; P.t0 = d.plan.begun || 0; P.estimate(); const p = P.plan(d.plan.genes.map(x => WC.from(x))); P.slims = false; P.sure = new WeakSet(p.genes.filter(x => x.k === 'slots'))
  if (process.env.LONG) for (const x of p.genes) if (x.k === 'do' && x.u[0] === 'sec' && x.u.length > 3) x.u = ['sec', x.u[1], x.u[2] * +process.env.LONG, ...x.u.slice(3)]
  const ok = P.repair(p, Infinity, 0, 60), y = p.why; out('worker', (d.plan.seconds / H).toFixed(2), 'h; repaired:', ok, ok ? (p.T / H).toFixed(2) : y && [y.kind, T.items[y.what] || y.what, y.k].join(' '), 'genes', p.genes.length); if (!ok) return
  const st = p.snap[p.genes.length][1], m = new Map(); let z = st.fm.o, n = 0; while (z) { const k = T.items[z[1]].slice(8), e = m.get(k) || [0, 0, 0]; e[0] += z[2]; e[1] += z[3]; e[2]++; m.set(k, e); z = z[0]; n++ }
  out('herb: crops, herbs, requests, left at the end:', [...m].map(([k, e]) => k.replace('_Herb', '') + ' ' + e[1] + '/' + Math.round(e[0]) + '/' + e[2] + '/' + Math.round(st.items[T.items.findIndex(x => x.endsWith(k))])).join(', '))
}
