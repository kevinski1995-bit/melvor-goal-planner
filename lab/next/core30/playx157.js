/* one fight in detail: what the short form (tell) and the fight itself say for every ring (or slot SLOT) at block K. PLAYB=<plan> K= SLOT=Ring */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T, cut }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; P.reserve = +(process.env.RES || 1)
  const g0 = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g0.filter(x => x.k === 'slots')); const p0 = P.plan(g0); P.slims = false; if (!P.repair(p0, Infinity, 0, +(process.env.FIX || 0))) return out('does not play')
  const nm = x => T.items[x] ? T.items[x].split(':')[1] : x, LAM = [0.3, 0, 1.5], slot = process.env.SLOT || 'Ring'
  for (const k of (process.env.K || '0').split(',').map(Number)) {
    const st = P.copy(p0.snap[k][1]), x = p0.genes[k], a = P.act(x.a), v = P.vars[x.c || 0], lv = P.levels(st), eq = P.worn(st), tier = P.tierOf(T.mon[a.mon]); out('--- k', k, a.key, 'variant', JSON.stringify(v).slice(0, 300), 'aim', JSON.stringify(x.u || x.e || '').slice(0, 120), 'tier', tier, 'levels', lv.join())
    const val = r => Math.log(r.aps) - Math.log(1 + LAM[v.lam || 0] * r.need), r0 = P.fight(st, a, undefined, undefined, undefined, undefined, x.c || 0); if (typeof r0 === 'string') { out(r0); continue }
    out('chosen', r0.worn.map(nm).join(' '), 'aps', r0.aps.toPrecision(4), 'xp', r0.xp.toFixed(3), 'need', r0.need.toFixed(3)); const l = []
    for (const n of eq) { const e = T.eq[n]; if (e.slot !== slot) continue; const q = P.fight(st, a, undefined, undefined, undefined, undefined, P.vary(v, { wear: [...v.wear, e.i] })); l.push([typeof q === 'string' ? -99 : val(q), nm(e.i), typeof q === 'string' ? q : 'aps ' + q.aps.toPrecision(4) + ' xp ' + q.xp.toFixed(3) + ' need ' + q.need.toFixed(3) + ' val ' + (val(q) - val(r0)).toFixed(4) + ' | ' + q.worn.filter(i => !r0.worn.includes(i)).map(nm).join(' ') + ' for ' + r0.worn.filter(i => !q.worn.includes(i)).map(nm).join(' '), JSON.stringify(e.mods).slice(0, 200), JSON.stringify(e.stats).slice(0, 120)]) }
    l.sort((x, y) => y[0] - x[0]); for (const z of l.slice(0, +(process.env.N || 12))) out(z.slice(1).join(' '))
  }
}
