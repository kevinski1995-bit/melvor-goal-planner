/* the trial of a fight (what decides on the outfit) against the fight itself: block K, chosen and with WEAR (item names). PLAYB=<plan> K= WEAR=Glacia_Godsword */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T, cut }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; P.reserve = +(process.env.RES || 1)
  const g0 = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g0.filter(x => x.k === 'slots')); const p0 = P.plan(g0); P.slims = false; if (!P.repair(p0, Infinity, 0, +(process.env.FIX || 0))) return out('does not play')
  const nm = x => T.items[x] ? T.items[x].split(':')[1] : x, of = n => T.items.findIndex(x => x.endsWith(':' + n)), LAM = [0.3, 0, 1.5], PAY = [1, 0, 3]
  for (const k of (process.env.K || '0').split(',').map(Number)) {
    const st = P.copy(p0.snap[k][1]), x = p0.genes[k], a = P.act(x.a), v0 = P.vars[x.c || 0]; out('--- k', k, a.key, 'prayers', v0.pr.map(p => T.prayers[p].id).join('+'), 'price pp', T.price && T.price.pp, 'style', a.style)
    for (const w of [[], ...(process.env.WEAR || '').split(',').filter(Boolean).map(n => [of(n)])]) {
      const calls = [], f0 = { duel: P.duel, delve: P.delve, gearUp: P.gearUp }, sh = f => f && { xp: +f.xp.toFixed(3), kps: +f.kps.toPrecision(4), need: +(f.need / 10).toFixed(3), pp: +(f.pp || 0).toPrecision(3) }
      P.gearUp = function (...z) { const g = f0.gearUp.apply(this, z), real = z[13], v = z[11], K = { lam: LAM[v.lam || 0], pay: T.price ? PAY[v.lam || 0] : 0 }; if (g) { const m = this.brief; let t = null; const d0 = this.delve, e0 = this.duel; this.delve = function (...y) { const r = f0.delve.apply(this, y); if (this.trial) t = r; return r }; this.duel = function (...y) { const r = f0.duel.apply(this, y); if (this.trial && !t) t = r; return r }; const val = real ? real(g, z[1], K) : null; this.delve = d0; this.duel = e0; calls.push(['tank', z[6], 'val', val === null ? 'none' : val.toFixed(3), JSON.stringify(sh(t)), 'tell', g.v === undefined ? '' : g.v.toFixed(3), 'area', z[5], z[0].key || z[0].mon, process.env.GEAR ? g[1].map(e => nm(e.i)).join(' ') : ''].join(' ')) } else calls.push('tank ' + z[6] + ' none'); return g }
      T.reg.fights = {}; P.T.reg.fights = {}; P.fights = null; const r = P.fight(st, a, undefined, undefined, undefined, undefined, w.length ? P.vary(v0, { wear: [...v0.wear, ...w] }) : x.c || 0); P.gearUp = f0.gearUp
      out(w.map(nm).join() || 'chosen', typeof r === 'string' ? r : 'aps ' + r.aps.toPrecision(4) + ' xp ' + r.xp.toFixed(3) + ' need ' + r.need.toFixed(3) + ' pp ' + (r.pp || 0).toPrecision(3)); for (const z of calls) out('   ', z); if (typeof r !== 'string') out('    worn', r.worn.map(nm).join(' '))
    }
  }
}
