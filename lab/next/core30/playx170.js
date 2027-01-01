/* playx tool: the repair of a stored plan for several goals, after other plans were mended in the same process (FILES in order, the last one is logged): what every fix asks for, and how long the plan gets. SKIP=1 also logs the first ones */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const fs = require('fs'), G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const limit = l => l === null ? Infinity : l || 1800, mk = l => { const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = l; return P }, h = t => (t / H).toFixed(2)
  const nm = i => typeof i === 'number' && T.items[i] ? T.items[i].replace(/^.*?:/, '') : String(i), J = x => x ? JSON.stringify(WC.to(x).slice(0, 5)).replace(/melvor[A-Za-z]*:/g, '').slice(0, 130) : '-'
  const L0 = (process.env.FILES || '').split(',').filter(Boolean)
  for (const [n, f] of L0.entries()) {
    const e = JSON.parse(fs.readFileSync(f)), P = mk(limit(e.plan.loot)), log = n === L0.length - 1 || process.env.SKIP; P.estimate(); const g = e.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); P.slims = false; const p = P.plan(g); let c = 0
    const fix = P.fix; P.fix = function (pl, s, ...l) { const who = pl.genes[s.k], t = pl.snap[Math.min(s.k, pl.snap.length - 1)][0], old = new Set(pl.genes), r = fix.call(this, pl, s, ...l); if (pl === p) { c++; if (log) { const put = pl.genes.map((x, k) => [k, x]).filter(([, x]) => !old.has(x)), now = new Set(pl.genes), gone = [...old].filter(x => !now.has(x)); out('F', c, 'k', s.k, h(t), s.kind, nm(s.what), s.amt === undefined ? '' : +(+s.amt).toPrecision(5), '<-', J(who), '| +', put.slice(0, 6).map(([k, x]) => k + ' ' + J(x)).join(' ; '), '| -', gone.slice(0, 4).map(J).join(' ; '), put.length, gone.length) } } return r }
    let ok; try { ok = P.repair(p, Infinity, 0, 900) } catch (x) { ok = false } out('CAND', f.split('/').pop(), 'stored', h(e.plan.seconds), 'mended', ok ? h(p.T) : 'no', c, 'fixes')
  }
}
