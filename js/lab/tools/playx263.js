/* playx263.js (C: also the plan from the step on where the character stands, by the noted times of the steps behind and ahead; D: that and a scan over eight starts): a stored plan on a later state, what lies behind the character: W as the worker does now (only what the repair added or what takes far longer), A: steps whose training lies behind are in question too, one by one, B: those first all at once, then in halves, then one by one. Then excess and omit for the same time. SECS= */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const S = +(E.SECS || 4), xp = d.state.xp, L = d.plan.genes, sid = z => typeof z[0] === 'number' ? WT.skills[z[0]] : z[0], behind = x => x[0] === 'do' && !!x[8] && (xp[sid(x[8])] || 0) >= x[8][2], dt = (p, k) => p.snap[k + 1][0] - p.snap[k][0]
  const run = name => {
    const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity
    const g = L.map(x => WC.from(x)), old = new Map(g.map((x, k) => [x, L[k]])); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); let t = Date.now(), p = P.plan(g)
    if (!P.repair(p, Infinity, 0, 2500)) { P.fresh_ = true; p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out(name, 'no', p.why && p.why.kind) } const T0 = p.T, n0 = p.genes.length, t1 = (Date.now() - t) / 1000; t = Date.now(); let tries = 0, oks = 0, TB = 0
    if (name[0] === 'F') { const q = P.excess(p, +(E.XS || 1.5)); p = q.p || q; TB = (Date.now() - t) / 1000 }
    let at = 0; if (name === 'C' || name === 'D') {
      const good = new Set(G.items.map(z => z[0])), val = L.map((x, k) => { const z = x[8]; return x[0] === 'do' && z ? (behind(x) ? 1 : -1) * (z[3] || 0) : 0 }); let sum = 0, top = 0; L.forEach((x, k) => { sum += val[k]; if (sum > top) { top = sum; at = k + 1 } })
      const from = K => { const keep = L.map((x, k) => k >= K || x[0] !== 'do' || x[3] && x[3][0] === 'have' && good.has(x[3][1])), h = g.filter((x, k) => keep[k]), q = P.plan(h); tries++; try { if (P.repair(q, p.T - 1, 0, 600) && q.T < p.T - 1) { p = q; oks++; return true } } catch (e) { } return false }
      const Ks = name === 'C' ? [at] : [at, ...[1, 2, 3, 4, 5, 6, 7].map(i => Math.round(i * L.length / 8))]; let b = 0; for (const K of Ks) if (K > 0 && from(K)) b = K; at = b; TB = (Date.now() - t) / 1000
    }
    if (name === 'B') {
      const go = l => {
        if (!l.length || Date.now() > t + 1000 * S) return; const s = new Set(l), k0 = p.genes.findIndex(x => s.has(x)); if (k0 < 0) return; const q = P.clone(p); q.genes = p.genes.filter(x => !s.has(x)); tries++; let ok = false
        try { ok = P.repair(q, p.T - 1, k0, 300) } catch (e) { ok = false } if (ok && q.T < p.T - 1) { p = q; oks++; return } if (l.length > 1) { const h = l.length >> 1; go(l.slice(0, h)); go(l.slice(h)) }
      }; go(p.genes.filter((x, k) => old.has(x) && behind(old.get(x)) && dt(p, k) > 30)); TB = (Date.now() - t) / 1000
    }
    const T1 = p.T, known = (x, t) => { const z = old.get(x); return !!z && !(z[8] && (t > 1.5 * z[8][3] + 900 || name !== 'W' && behind(z))) }
    const q = P.omit(p, S, () => { }, null, known); p = q.p; const t2 = (Date.now() - t) / 1000, T2 = p.T; t = Date.now(); let r = P.excess(p, 1); r = r.p || r; const r2 = P.omit(r, 3, () => { })
    out(name, 'fit', (T0 / H).toFixed(2), n0, t1.toFixed(1) + ' s', '| halves', (T1 / H).toFixed(2), tries, oks, TB.toFixed(1) + ' s', 'at ' + at, '| questions', (T2 / H).toFixed(2), t2.toFixed(1) + ' s', '| end', (r2.p.T / H).toFixed(2), ((Date.now() - t) / 1000).toFixed(1) + ' s', r2.p.genes.length); if (E.V) { const q = r2.p, sh = s => String(s).replace(/melvor\w+:/g, ''); out('   ' + q.genes.map((x, k) => [dt(q, k), x, k]).sort((a, b) => b[0] - a[0]).slice(0, +E.V).map(([s, x, k]) => k + ': ' + (s / H).toFixed(2) + ' ' + sh(x.a) + ' > ' + (x.u ? x.u[0] + ' ' + (x.u[0] === 'have' ? sh(WT.items[x.u[1]]) + ' ' + Math.round(x.u[2]) : x.u[0] === 'xp' ? sh(WT.skills[x.u[1]]) : x.u[1]) : '')).join(' | ')) } if (E.SAVE) require('fs').writeFileSync(E.SAVE + '_' + name + '.json', JSON.stringify({ ...d, plan: { ...d.plan, genes: r2.p.genes.map(x => WC.to(x)), seconds: r2.p.T } }))
  }
  for (const n of (E.ONLY || 'W,A,C,D').split(',')) run(n)
}
