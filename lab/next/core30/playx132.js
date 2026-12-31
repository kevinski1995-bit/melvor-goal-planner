/* goals one after another on a stored plan, "all skills" split into skills: jumps before and after P.serial. PLAYB=<plan> SECS=8 ROUNDS=1 V=1 (groups) SAVE=<file> FIX=0 SPLIT=1 (0: "all" stays one goal) */
const { labels, jumps } = require('/tmp/m17/series1.js')
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals), of = [], goals = []; const split = process.env.SPLIT !== '0'; d.goals.forEach((g, n) => { const z = goalOf([g]); if (g.t !== 'all' || !split) { goals.push(z); of.push([n]); return } for (const [i, x] of z.xp) { const mx = z.mxp.filter(m => T.mskill[m[0]] === i); if ((d.state.xp[T.skills[i]] || 0) + 1e-3 >= x && !mx.length) continue; goals.push({ ...z, xp: [[i, x]], mxp: mx }); of.push([n, i]) } })
  WT.farm = d.state.farm || null; WT.found = d.state.found || null; WT.pools = d.pools; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; P.t0 = d.plan.begun || 0; P.reserve = +(process.env.RES || (d.plan.genes.length < 300 ? 1.4 : 1)); P.finals = goals; P.finalOf = of
  const g0 = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g0.filter(x => x.k === 'slots')); let q = P.plan(g0); P.slims = false; if (!P.repair(q, Infinity, 0, +(process.env.FIX || 40))) return out('does not play'); P.estimate(); P.look(q)
  const nm = j => of[j].length > 1 ? of[j][0] + '/' + T.skills[of[j][1]].replace(/^.*?:/, '') : '' + of[j][0]
  const tell = (q, w) => {
    const S = P.lineage(q), R = P.attained(q), o = R.map((t, j) => [t, j]).sort((a, b) => a[0] - b[0]).map(z => z[1]), l = labels(S, o), seen = new Set(); let n = 0, u = null, early = 0, m = Infinity; const D = k => q.snap[k + 1][0] - q.snap[k][0]
    l.forEach((x, k) => { if (D(k) < 60) return; if (x !== u) { if (seen.has(x)) n++; seen.add(x); u = x } }); for (let k = l.length - 1; k >= 0; k--) { m = Math.min(m, l[k]); if (l[k] > m) early += D(k) }
    out(w, (q.T / H).toFixed(3), 'h', q.genes.length, 'steps', goals.length, 'goals jumps', jumps(l), 'long', n, 'mean', (R.reduce((s, x) => s + x, 0) / R.length / H).toFixed(2), 'h early', (early / H).toFixed(2), 'h')
    if (process.env.V) { const g = []; l.forEach((x, k) => { if (g.length && g[g.length - 1][0] === x) { g[g.length - 1][1] += D(k); g[g.length - 1][2]++ } else g.push([x, D(k), 1]) }); out('  ends', o.map(j => nm(j) + ':' + (R[j] / H).toFixed(1)).join(' ')); out('  groups', g.map(([x, t, n]) => nm(o[x]) + '(' + n + ',' + (t / H).toFixed(1) + ')').join(' ')) }
  }
  tell(q, 'before'); for (let r = 0; r < +(process.env.ROUNDS || 1); r++) { const t = Date.now(); q = P.serial(q, +(process.env.SECS || 8)); const { from, to, ...s } = P.serial_; tell(q, 'round ' + r + ' ' + ((Date.now() - t) / 1000).toFixed(1) + ' s ' + JSON.stringify(s)) }
  if (process.env.SAVE) require('fs').writeFileSync(process.env.SAVE, JSON.stringify({ ...d, plan: { ...d.plan, seconds: q.T, genes: q.genes.map(x => WC.to(x)) } }))
}
