/* playx243.js: what `zeal` and `rival` try on a plan (MOVE=zeal,rival SECS=6 N=25 lines each): step, its length, from -> to, what is expected, what comes out */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const sh = s => String(s).replace(/melvor\w+:/g, '')
  for (const m of (E.MOVE || 'zeal,rival').split(',')) {
    const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = 1800; P.reserve = +(E.RES || 1); P.estimate(); P.until = Infinity
    const p = P.plan(d.plan.genes.map(x => WC.from(x))); if (!P.repair(p, Infinity, 0, 2500)) return out('Z does not play'); let n = 0; const nm = c => sh((P.vars[c || 0] || {}).name || '-').slice(0, 50)
    const log = (z, p0, r, q) => { if (n++ > +(E.N || 25)) return; const x = p0.genes[z.k]; out('Z', m, z.k, ((p0.snap[z.k + 1][0] - p0.snap[z.k][0]) / H).toFixed(1) + ' h', sh(x.a), nm(x.c), JSON.stringify(x.u).replace(/melvor\w+:/g, '').slice(0, 40), '=>', z.y ? sh(z.y) : '', nm(z.c), 'expects', (z.g / H).toFixed(2), 'gets', r ? ((p0.T - r.T) / H).toFixed(2) : 'no ' + JSON.stringify(P.why ? [P.why.kind, P.why.k, P.why.what, Math.round(P.why.amt)] : 0) + (q && q.T ? ' ' + ((p0.T - q.T) / H).toFixed(2) : '')) }
    const t0 = Date.now(), q = P[m](p, +(E.SECS || 6), { tried: 0, ok: 0, log }); out('Z', m, 'all', n, (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2), ((Date.now() - t0) / 1000).toFixed(1), 's')
  }
}
