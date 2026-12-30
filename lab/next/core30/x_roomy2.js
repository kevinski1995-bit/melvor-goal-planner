'use strict'
/* roomy once more, as the worker calls it, without and with keep: what it makes of the slots and the plan */
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; const show = (n, q, t) => out(n, (q.T / H).toFixed(2), 'h', q.genes.length, 'genes, slots', P.slots(q.snap[q.genes.length][1]), 'keeping most', Math.max(...P.keeping(q)).toFixed(1), t.toFixed(1) + ' s', q.genes.map((x, k) => x.k === 'slots' ? (q.snap[k][0] / H).toFixed(0) + 'h:' + (x.n + 20) + (x.q ? 'q' : '') : '').filter(x => x).join(' ')); show('plan', p, 0)
  let best = null; for (const [n, a] of [['worker', [5, 300, 0.025, 1e6, false]], ['60 s a slot', [5, 60, 0.01, 1e6, false]], ['keep', [5, 300, 0.025, 1e6, true]]]) { P.slotsBy = null; const t = Date.now(), q = P.roomy(p, ...a), d = (Date.now() - t) / 1000; show(n, q, d); out('    slotsBy', JSON.stringify((P.slotsBy || []).map(z => [(z[0] / H).toFixed(1), z[1] + 20])).slice(0, 150), 'roomed', ((P.roomed || 0) / H).toFixed(2)); if (!best) best = q }
  P.slotsBy = null; const t = Date.now(); let y = P.vend(P.excess(best, 1), 1.5); show('worker, then excess and vend', y, (Date.now() - t) / 1000); require('/tmp/m17/save2.js')(I, y)
}
