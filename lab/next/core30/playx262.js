/* playx262.js: a stored plan on a later state, what lies behind the character: W as the worker does now (only what the repair added or what takes far longer), A: steps whose training lies behind are in question too, one by one, B: those first all at once, then in halves, then one by one. Then excess and omit for the same time. SECS= */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const S = +(E.SECS || 4), xp = d.state.xp, L = d.plan.genes, sid = z => typeof z[0] === 'number' ? WT.skills[z[0]] : z[0], behind = x => x[0] === 'do' && !!x[8] && (xp[sid(x[8])] || 0) >= x[8][2], dt = (p, k) => p.snap[k + 1][0] - p.snap[k][0]
  const run = name => {
    const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity
    const g = L.map(x => WC.from(x)), old = new Map(g.map((x, k) => [x, L[k]])); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); let t = Date.now(), p = P.plan(g)
    if (!P.repair(p, Infinity, 0, 2500)) { P.fresh_ = true; p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out(name, 'no', p.why && p.why.kind) } const T0 = p.T, n0 = p.genes.length, t1 = (Date.now() - t) / 1000; t = Date.now(); let tries = 0, oks = 0, TB = 0
    if (name === 'B') {
      const go = l => {
        if (!l.length || Date.now() > t + 1000 * S) return; const s = new Set(l), k0 = p.genes.findIndex(x => s.has(x)); if (k0 < 0) return; const q = P.clone(p); q.genes = p.genes.filter(x => !s.has(x)); tries++; let ok = false
        try { ok = P.repair(q, p.T - 1, k0, 300) } catch (e) { ok = false } if (ok && q.T < p.T - 1) { p = q; oks++; return } if (l.length > 1) { const h = l.length >> 1; go(l.slice(0, h)); go(l.slice(h)) }
      }; go(p.genes.filter((x, k) => old.has(x) && behind(old.get(x)) && dt(p, k) > 30)); TB = (Date.now() - t) / 1000
    }
    const T1 = p.T, known = (x, t) => { const z = old.get(x); return !!z && !(z[8] && (t > 1.5 * z[8][3] + 900 || name !== 'W' && behind(z))) }
    const q = P.omit(p, S, () => { }, null, known); p = q.p; const t2 = (Date.now() - t) / 1000, T2 = p.T; t = Date.now(); let r = P.excess(p, 1); r = r.p || r; const r2 = P.omit(r, 3, () => { })
    out(name, 'fit', (T0 / H).toFixed(2), n0, t1.toFixed(1) + ' s', '| halves', (T1 / H).toFixed(2), tries, oks, TB.toFixed(1) + ' s', '| questions', (T2 / H).toFixed(2), t2.toFixed(1) + ' s', '| end', (r2.p.T / H).toFixed(2), ((Date.now() - t) / 1000).toFixed(1) + ' s', r2.p.genes.length)
  }
  for (const n of (E.ONLY || 'W,A,B').split(',')) run(n)
}
