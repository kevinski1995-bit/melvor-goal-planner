/* playx264.js: where the GP of a plan come from and go to: every step that changes the GP by more than MIN (default 300'000), and the sums by kind */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); let p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out('PLAN does not play', p.why && p.why.kind)
  const MIN = +(E.MIN || 3e5), sh = s => String(s).replace(/melvor\w+:/g, ''), S = p.snap; let inn = 0, outg = 0; const by = {}; out('T', (p.T / H).toFixed(2), 'h, GP', Math.round(S[0][1].gp), '->', Math.round(S[p.genes.length][1].gp))
  p.genes.forEach((x, k) => { const a = S[k][1].gp, b = S[k + 1][1].gp, dt = (S[k + 1][0] - S[k][0]) / H, n = b - a; if (n > 0) inn += n; else outg -= n; const w = x.k === 'do' ? 'do ' + sh(x.a) : x.k === 'buy' ? 'buy' : x.k; by[w] = (by[w] || 0) + n
    if (Math.abs(n) > MIN) out('G', k, (S[k][0] / H).toFixed(1), dt.toFixed(2) + ' h', (n / 1e6).toFixed(2) + 'M', x.k, sh(x.a ?? (x.g !== undefined ? (WT.shop && P.shop && P.shop.get ? JSON.stringify(x.g) : x.g) : x.n ?? '')), x.u ? x.u[0] : '', '| has', (b / 1e6).toFixed(2) + 'M', 'funds', (P.funds(S[k + 1][1]) / 1e6).toFixed(2) + 'M') })
  out('SUM in', (inn / 1e6).toFixed(2) + 'M', 'out', (outg / 1e6).toFixed(2) + 'M', Object.entries(by).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 14).map(([w, n]) => w + ' ' + (n / 1e6).toFixed(2)).join(', '))
}
