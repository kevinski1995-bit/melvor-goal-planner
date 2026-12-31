/* where a stored plan first fails to play: gene, what is missing, repaired one by one (N times) */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const fs = require('fs'), dir = process.env.DIR || '/tmp/m17/cuts', N = +(process.env.N || 3)
  for (const f of (process.env.ONLYF || '').split(',')) {
    const e = JSON.parse(fs.readFileSync(dir + '/' + f + '.json')), G = goalOf(e.goals), state = e.state; WT.farm = state.farm || null; WT.found = state.found || null
    const P = new (I.GS())(WT, G, e.plan.genes.length > 300 ? 1 : 1.4, I.root(new (I.Core())(WT, G), state)); P.occ = state.occ || 0; P.loot = e.plan.loot === null ? Infinity : e.plan.loot || 1800; P.tags = {}; P.t0 = 0
    const p = P.plan(e.plan.genes.map(x => WC.from(x))); let from = 0; out('==', f, 'loot', e.plan.loot, 'genes', p.genes.length, 'farm', !!state.farm)
    for (let n = 0; n < N; n++) {
      let s = null; try { P.simulate(p, from, Infinity) } catch (z) { if (!z.kind) throw z; s = z } if (!s) { out('  plays', (p.T / H).toFixed(2)); break }
      const x = p.genes[s.k], nm = T.items[s.what] || (s.kind === 'reqs' ? JSON.stringify(s.what) : s.what); out('  short at', s.k, 'h', (p.snap[s.k][0] / H).toFixed(1), s.kind, String(nm).slice(0, 60), typeof s.amt === 'number' ? s.amt.toFixed(1) : JSON.stringify(s.amt), '| gene', JSON.stringify(WC.to(x)).slice(0, 110))
      const L0 = p.genes.length, T0 = p.T; if (!P.repair(p, Infinity, from, n + 1)) { }
      from = 0; if (p.genes.length !== L0) out('    genes', L0, '->', p.genes.length)
    }
  }
}
