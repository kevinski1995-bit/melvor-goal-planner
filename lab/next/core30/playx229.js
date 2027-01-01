/* playx229.js: what each move of fray brings for a plan (SECS each, from the same plan), then one after the other until nothing helps (CHAIN=1) */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const mk = () => { const P = new (I.GS())(WT, G, +(E.SEED || 1), I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan?.loot === null ? Infinity : d.plan?.loot || 1800; P.t0 = d.plan?.begun || 0; P.reserve = +(E.RES || 1); P.estimate(); P.until = Infinity; return P }
  const P0 = mk(), p0 = P0.plan((d.plan || d).genes.map(x => WC.from(x))); if (!P0.repair(p0, Infinity, 0, 2500)) return out('M does not play'); out('M', (p0.T / H).toFixed(2), 'h', p0.genes.length)
  const M = (E.MOVES || 'restyle,campaign,rival,zeal,armour,menus,ration').split(','), sec = +(E.SECS || 5)
  for (const m of M) { const P = mk(); let p = P.plan(p0.genes.slice()); P.repair(p, Infinity, 0, 2500); const t = Date.now(); let q = p; try { q = P[m](p, sec) || p; if (q.p) q = q.p } catch (e) { out('M', m, String(e && e.message || e).slice(0, 100)); continue } out('M', m.padEnd(9), ((Date.now() - t) / 1000).toFixed(1) + ' s', (q.T / H).toFixed(2) + ' h', (100 * (q.T / p.T - 1)).toFixed(2) + ' %') }
}
