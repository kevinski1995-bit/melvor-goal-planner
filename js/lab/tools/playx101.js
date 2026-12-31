/* steps that name potions or tablets that are not there when they begin, before and after `honest` (each stored plan in the folder CUTS) */
const fs = require('fs')
module.exports = ({ I, WT, WC, H, goalOf, out, T }) => {
  const files = process.env.FILES.split(','); let A = 0, B = 0, N = 0
  for (const f of files) {
    const d = JSON.parse(fs.readFileSync(f)), G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
    const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; P.t0 = d.plan.begun || 0
    const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); let p = P.plan(g); P.slims = false; P.given_ = true; if (!P.repair(p, Infinity, 0, 0)) { P.estimate(); P.fresh_ = P.whole_ = true; P.temp = 16; const q = P.loan(p.genes); if (!q || !P.repair(q, Infinity, 0, 2500)) { out(f, 'no plan'); continue } p = q; P.fresh_ = P.whole_ = false }
    const look = (p, say) => { let n = 0; p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI' || !x.c) return; const a = P.act(x.a), st = p.snap[k][1]; let l = []; if (a.kind === 'combat') { const v = P.vars[x.c]; l = v.fam.map(f => T.cfam[f].i); if (v.pot >= 0) l.push(T.cpots[v.pot].i) } else if (a.combos && a.combos[x.c]) l = P.supplies(a, x.c); const m = l.filter(i => !(st.items[i] > 1e-9)); if (m.length) { n++; if (say) out('   ', f.split('/').pop(), 'k', k, a.kind, x.a, (p.snap[k + 1][0] - p.snap[k][0]).toFixed(0), 's e', x.e || 0, 'missing', m.map(i => T.items[i].split(':')[1]).join('+'), 'of', l.length) } }); return n }
    const a = look(p, 0), q = P.honest(p), b = look(q, 1); A += a; B += b; N++; if (a) out(f.split('/').pop(), 'before', a, 'after', b, (p.T / H).toFixed(2), (q.T / H).toFixed(2))
  }
  out('SUM', N, 'plans, before', A, 'after', B)
}
