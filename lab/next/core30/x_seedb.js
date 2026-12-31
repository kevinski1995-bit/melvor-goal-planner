'use strict'
module.exports = ({ P, p, T, out, H }) => {
  const sim = P.simulate; P.simulate = function (r, k, l) { try { const z = sim.call(this, r, k, l); out('sim from', k, 'T', r.T, 'of', p.T, 'len', r.genes.length); return z } catch (e) { out('sim from', k, 'throws', e.kind, e.k, T.items[e.what] || e.what, e.amt, 'at', r.snap[e.k] && (r.snap[e.k][0] / H).toFixed(2)); throw e } }
  P.seeded(p)
}
