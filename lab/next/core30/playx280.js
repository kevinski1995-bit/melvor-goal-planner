/* playx280.js: every step whose product has several recipes (tablets), with each of the others: how long the plan gets when it is made over. KEY=<regex> only these steps, MIN=<s> steps of at least so long, SAVE=<file> the plan with all changes that helped, one after the other, EX=1: with excess after each */
module.exports = ({ d, I, WT, WC, H, goalOf, out, fs }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); let p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out('PLAN does not play', p.why && p.why.kind)
  const sh = s => String(s).replace(/melvor\w+:/g, ''), re = new RegExp(E.KEY || '.'), kin = new Map(); for (const a of WT.acts) if (a.key && !/~$/.test(a.key) && WT.tiers[a.key] && a.kind === 'artisan' && a.out.length) { const k = a.m + '|' + a.out[0][0]; if (!kin.has(k)) kin.set(k, []); kin.get(k).push(a) }
  out('PLAN', (p.T / H).toFixed(2), 'h', p.genes.length); const done = new WeakSet(), t0 = Date.now(), end = t0 + 1000 * +(E.SECS || 60)
  for (let k = 0; k < p.genes.length && Date.now() < end; k++) {
    const x = p.genes[k]; if (x.k !== 'do' || x.a === 'AGI' || done.has(x) || !re.test(sh(x.a))) continue; const a = P.act(x.a); if (a.kind !== 'artisan' || !a.out.length) continue; const l = (kin.get(a.m + '|' + a.out[0][0]) || []).filter(b => b.key !== a.key && b.reqs.every(q => P.has(p.snap[k][1], q))); if (!l.length || p.snap[k + 1][0] - p.snap[k][0] < +(E.MIN || 60)) continue
    const res = []; let best = null; for (const b of l) { const q = P.clone(p), y = { ...x, a: b.key }; delete y.h; q.genes = p.genes.slice(); q.genes[k] = y; let ok = false; try { ok = P.repair(q, p.T * 1.05, k, 80) } catch (e) { } let r = q; if (ok && E.EX) r = P.excess(q, 0.5); res.push(sh(b.key).replace(/^[^#]*/, '') + ' ' + (ok ? ((r.T - p.T) / H).toFixed(2) : '-')); if (ok && P.score(r) < P.score(p) - 1 && (!best || P.score(r) < P.score(best))) best = r }
    out('V', k, (p.snap[k][0] / H).toFixed(1), ((p.snap[k + 1][0] - p.snap[k][0]) / H).toFixed(2), sh(x.a), JSON.stringify(x.u).replace(/melvor\w+:/g, '').slice(0, 60), '|', res.join('  ')); if (best) { p = best; out('  -> ', (p.T / H).toFixed(2)); k = -1 } for (const y of [x]) done.add(y)
  }
  out('END', (p.T / H).toFixed(2), 'h', ((Date.now() - t0) / 1000).toFixed(0), 's'); if (E.SAVE) fs.writeFileSync(E.SAVE, JSON.stringify({ ...d, plan: { ...d.plan, genes: p.genes.map(y => WC.to(y)), seconds: p.T } }))
}
