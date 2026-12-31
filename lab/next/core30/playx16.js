/* the rest of a running plan (DUMP form): how long it gets with every way to mend it */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals), mk = () => { WT.farm = d.state.farm || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot || 1800; P.tags = {}; P.t0 = 0; P.each = 900; P.estimate(); return P }
  out('was', (d.plan.seconds / H).toFixed(2), 'h', d.plan.genes.length, 'genes, temp by itself', mk().temp)
  for (const slims of [false, true]) for (const fresh of ['no', 'first']) for (const over of [false, true]) for (const temp of [0, 1, 4, 16]) {
    const P = mk(); P.slims = slims; P.fresh_ = over; P.temp = temp; let p = P.plan(P.stale(d.plan.genes.map(x => WC.from(x)), P.start_, false)); P.sure = new WeakSet(p.genes.filter(x => x.k === 'slots')); const t = Date.now(), ok = P.repair(p, Infinity, 0, 2500, fresh === 'first' ? P.firstly() : false); out('slims', slims ? 1 : 0, 'fresh', fresh, 'fresh_', over ? 1 : 0, 'temp', temp, ok ? (p.T / H).toFixed(2) : 'no', p.genes.length, Date.now() - t, 'ms')
  }
  for (const temp of [4, 16]) { const P = mk(); P.fresh_ = true; P.temp = temp; let p = null; const t = Date.now(); try { p = P.loan(P.plan(P.stale(d.plan.genes.map(x => WC.from(x)), P.start_, false)).genes); if (p && !P.repair(p, Infinity, 0, 2500)) p = null } catch (e) { out('loan', e.kind || String(e).slice(0, 80)) } out('loan temp', temp, p ? (p.T / H).toFixed(2) : 'no', Date.now() - t, 'ms') }
}
