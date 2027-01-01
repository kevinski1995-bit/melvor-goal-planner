/* playx288.js: which fights the sources of GP look at (quick), and what comes of them: AT=<k,k> FOE=<monster> */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); const p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out('PLAN does not play', p.why && p.why.kind)
  out('PLAN', (p.T / H).toFixed(2), 'h', p.genes.length, 'genes')
  for (const k of E.AT.split(',').map(Number)) { const st = p.snap[k][1], S = P.live(st), l = P.sources(S, 'gp'), q = WT.acts.filter(a => a.kind === 'combat').map(a => [P.quick(S, a, true), a]).sort((a, b) => b[0] - a[0]); out('AT', k, 'same state', S.st === st, 'levels', S.lvA.join(' '), 'real', P.levels(st).join(' ')); q.slice(0, +(E.N || 12)).forEach(([v, a], n) => { const f = P.fightsOf(S, a, 'loot'), y = l.filter(z => z[0] === a); out('   ', n, a.key, 'quick', Math.round(v * H), 'fightsOf', f.length, f[0] ? 'best ' + (1e7 * f[0][1] / f[0][4] / H).toFixed(1) + ' h/10M' : P.fight(st, a, undefined, undefined, undefined, null, 0) + '' .slice(0, 20), 'in sources', y.length) }); q.forEach(([v, a], n) => { if (a.key.includes(':' + E.FOE + ':')) out('      rank', n, a.key, Math.round(v * H)) }) }
}
