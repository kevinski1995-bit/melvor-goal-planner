/* playx261.js: a stored plan on a later state: steps whose training lies behind the character are left out before the plan is fitted (TOL= share of the XP that may be missing), against the whole plan. Both then get the same questions (omit with everything from the stored plan as known). SECS= for the questions */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const sh = s => String(s).replace(/melvor\w+:/g, ''), S = +(E.SECS || 4), TOL = +(E.TOL || 0)
  const mk = () => { const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity; return P }
  const xp = d.state.xp, L = d.plan.genes, st = k => { const z = L[k][8]; if (!z || L[k][0] !== 'do') return 0; const s = typeof z[0] === 'number' ? WT.skills[z[0]] : z[0]; return (xp[s] || 0) >= z[2] * (1 - TOL) ? 1 : 2 }
  let n1 = 0, n2 = 0, s1 = 0, s2 = 0, last = 0; L.forEach((x, k) => { const z = st(k); if (z === 1) { n1++; s1 += L[k][8][3] || 0; last = k } if (z === 2) { n2++; s2 += L[k][8][3] || 0 } })
  const first = L.findIndex((x, k) => st(k) === 2); out('STEPS', L.length, 'behind', n1, (s1 / H).toFixed(1), 'h, ahead', n2, (s2 / H).toFixed(1), 'h; first ahead', first, 'last behind', last)
  const run = (name, M) => {
    const P = mk(), g = M.map(x => WC.from(x)), old = new Map(g.map((x, k) => [x, M[k]])); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); let t = Date.now(), p = P.plan(g); const dt = (p, k) => p.snap[k + 1][0] - p.snap[k][0]
    if (!P.repair(p, Infinity, 0, 2500)) { P.fresh_ = true; p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out(name, 'no', p.why && p.why.kind) } const T0 = p.T, t1 = (Date.now() - t) / 1000, n0 = p.genes.length
    const known = (x, t) => { const z = old.get(x); return !!z && !(z[8] && t > 1.5 * z[8][3] + 900) }; let odd = 0; p.genes.forEach((x, k) => { if (x.k === 'do' && !known(x, dt(p, k))) odd += dt(p, k) }); t = Date.now()
    const q = P.omit(p, S, () => { }, null, known); p = q.p; const t2 = (Date.now() - t) / 1000; t = Date.now(); let r = P.excess(p, 1); r = r.p || r; const r2 = P.omit(r, 3, () => { }); out(name, 'genes', M.length, 'fit', (T0 / H).toFixed(2), 'h', n0, 'genes', t1.toFixed(1), 's; odd', (odd / H).toFixed(1), 'h; questions', (p.T / H).toFixed(2), 'h', t2.toFixed(1), 's; excess', (r.T / H).toFixed(2), '; omit', (r2.p.T / H).toFixed(2), 'h', ((Date.now() - t) / 1000).toFixed(1), 's', r2.p.genes.length, 'genes')
    if (E.V) { const p = r2.p; out(p.genes.map((x, k) => [dt(p, k), x, k]).sort((a, b) => b[0] - a[0]).slice(0, +E.V).map(([s, x, k]) => k + ': ' + (s / H).toFixed(2) + ' ' + sh(x.a) + ' > ' + (x.u ? x.u[0] + ' ' + (x.u[0] === 'have' ? sh(WT.items[x.u[1]]) : x.u[0] === 'xp' ? sh(WT.skills[x.u[1]]) : x.u[1]) : '')).join(' | ')) }
    if (E.SAVE) require('fs').writeFileSync(E.SAVE + '_' + name + '.json', JSON.stringify({ ...d, plan: { ...d.plan, genes: r2.p.genes.map(x => WC.to(x)), seconds: r2.p.T } }))
  }
  run('whole', L); run('ahead', L.filter((x, k) => st(k) !== 1)); if (first > 0) run('from', L.slice(first))
}
