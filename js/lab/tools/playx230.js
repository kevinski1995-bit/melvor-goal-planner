/* playx230.js: what `rival` tries on a plan, and why it does not work */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, +(E.SEED || 1), I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan?.loot === null ? Infinity : d.plan?.loot || 1800; P.t0 = d.plan?.begun || 0; P.reserve = +(E.RES || 1); P.estimate(); P.until = Infinity
  const p = P.plan((d.plan || d).genes.map(x => WC.from(x))); if (!P.repair(p, Infinity, 0, 2500)) return out('M does not play'); out('M', (p.T / H).toFixed(2), 'h', p.genes.length); const sh = s => String(s).replace(/melvor\w+:/g, '')
  const stat = { tried: 0, ok: 0, log: (z, p, r, q) => out('M', 'step', z.k, sh(p.genes[z.k].a), ((p.snap[z.k + 1][0] - p.snap[z.k][0]) / H).toFixed(1) + ' h', '->', sh(z.y), 'c' + z.c, sh(P.vars[z.c]?.name || ''), 'gain', (z.g / H).toFixed(2), 'h food', Math.round(z.m), '|', r ? (r.T / H).toFixed(2) + ' h' : 'no ' + JSON.stringify(q.why && { kind: q.why.kind, k: q.why.k, what: q.why.kind === 'item' ? WT.items[q.why.what] : q.why.what, amt: q.why.amt }) + ' at ' + (q.snap && q.snap.length ? (q.snap[q.snap.length - 1][0] / H).toFixed(1) : '')) }
  const q = P[E.MOVE || 'rival'](p, +(E.SECS || 8), stat); out('M', 'tried', stat.tried, 'ok', stat.ok, (q.T / H).toFixed(2))
}
