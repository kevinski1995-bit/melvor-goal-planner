/* playx237.js: the long fights of a plan (MIN=<hours>, default 3) with levels, XP per hour, worn gear, food, prayer */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const sh = s => String(s).replace(/melvor\w+:/g, '')
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = 1800; P.t0 = d.plan.begun || 0; P.reserve = +(E.RES || 1); P.estimate(); const p = P.plan(d.plan.genes.map(x => WC.from(x))); if (!P.repair(p, Infinity, 0, 100)) return out('G does not play'); out('G', (p.T / H).toFixed(2), 'h', p.genes.length)
  p.genes.forEach((x, k) => { const t = p.snap[k + 1][0] - p.snap[k][0]; if (x.k !== 'do' || x.a === 'AGI' || P.styleof(x) < 0 || t < 3600 * +(E.MIN || 3)) return; const A = p.snap[k][1], B = p.snap[k + 1][1], lv = s => { let n = 1; while (n < 99 && WT.xpt[n] <= A.xp[s] + 1e-6) n++; return n }
    let w = []; try { w = P.worn(A).map(n => sh(WT.items[WT.eq[n].i])) } catch (e) { w = [e.message] }
    out('G', k, (p.snap[k][0] / H).toFixed(1) + ' h +' + (t / H).toFixed(1), sh(x.a), 'c' + x.c, sh((P.vars[x.c] || {}).name || ''), '|', WT.cs.map(s => sh(WT.skills[s]).slice(0, 3) + lv(s)).join(' '), '| XP/h', WT.cs.map(s => [sh(WT.skills[s]).slice(0, 3), Math.round((B.xp[s] - A.xp[s]) / t * H / 1000)]).filter(z => z[1]).map(z => z.join(' ') + 'k').join(' '), '| wears', w.length, w.join(',')) })
}
