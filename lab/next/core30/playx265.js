/* playx265.js: the offers of `tonics` on a plan, with what they cost and save. SECS=, DEEP=<offers shown step by step>; HERBS=1: what each herb and each seed costs at the end of the plan, and how many herbs the plots give */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); let p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out('PLAN does not play', p.why && p.why.kind)
  out('PLAN', (p.T / H).toFixed(2), 'h', p.genes.length, 'genes'); const T = P.T, W = p.snap, N = p.genes.length, nm = i => T.items[i].split(':')[1]
  if (E.HERBS && P.farm) for (const [i, z] of P.farm.of) {
    const l = [0, N >> 1, N].map(k => { P.glance(p, k); return `h${(W[k][0] / H).toFixed(0)}: herb ${P.ci[i].toFixed(1)} s, seed ${P.ci[z.seed].toFixed(0)} s, has ${W[k][1].items[i].toFixed(0)}/${W[k][1].items[z.seed].toFixed(0)}, could have ${P.plotted(W[k][1], i, W[k][0]).toFixed(0)}, crops ${W[k][1].fm ? W[k][1].fm.n[z.j] : '-'}` }); out(nm(i).padEnd(18), l.join(' | '))
  }
  P.tonics_ = { run: null, done: new Map(), T: 0, any: false, p: null, until: 0, log: (...a) => out(a.join(' ')), deep: +(E.DEEP || 0), stat: { rounds: 0, offers: 0, tried: 0, ok: 0 } }
  const t = Date.now(), q = P.tonics(p, +(E.SECS || 10)); out('TONICS', (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2), ((Date.now() - t) / 1000).toFixed(1), 's', JSON.stringify(P.tonics_.stat))
  if (E.SAVE) require('fs').writeFileSync(E.SAVE, JSON.stringify({ ...d, plan: { genes: q.genes.map(x => WC.to(x)), seconds: q.T, loot: P.loot === Infinity ? null : P.loot, begun: P.t0 } }))
}
