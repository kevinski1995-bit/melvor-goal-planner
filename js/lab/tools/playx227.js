/* playx227.js: the variants of action ACT with what they give, rates at the state before step AT of the plan */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = 1800; P.reserve = +(E.RES || 1); P.estimate(); P.until = Infinity
  const p = P.plan((d.plan || d).genes.map(x => WC.from(x))), ok = P.repair(p, Infinity, 0, 2500); if (!ok) return out('S', 'does not play')
  const k = +(E.AT || 0), st = p.snap[k][1]; for (const key of (E.ACT || '').split(',')) { const a = P.act(key); out('ACT', key, 'skill', WT.skills[a.skill], 'ms', a.ms, 'xp', a.xp, 'combos', a.combos.length); a.combos.forEach((c, n) => { if (E.ONLY && !new RegExp(E.ONLY).test(c.name)) return; let r = null; try { r = P.rec(st, a, n, P.gearFor(st, a, n, ['xp', a.skill, 1e9])) } catch (e) { r = null } out(' ', n, c.name || '-', r ? 'xp/h ' + (r.xp * H).toFixed(0) + ' gp/h ' + ((r.gp || 0) * H).toFixed(0) + ' | ' + (r.xp2 || []).map(z => WT.skills[z[0]].split(':').pop() + ' ' + (z[1] * H).toFixed(0)).join(' ') : 'no rates', JSON.stringify(c.reqs || []).slice(0, 80)) }) }
}
