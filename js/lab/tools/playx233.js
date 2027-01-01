/* playx233.js: prices at the state of step K (or the start): coins, packs, food, prayer points, GP */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = 1800; P.reserve = +(E.RES || 1); P.estimate(); P.until = Infinity
  const p = P.plan((d.plan || d).genes.map(x => WC.from(x))); if (!P.repair(p, Infinity, 0, 2500)) return out('M does not play'); const sh = s => String(s).replace(/melvor\w+:/g, '')
  for (const k of (E.K || '0').split(',').map(Number)) { const st = p.snap[k][1]; P.estimate(st); const q = i => 3600 * P.unit(i); out('M', 'step', k, (p.snap[k][0] / H).toFixed(1), 'h; seconds for: 1000 coins', (1000 * P.unit(WT.coins)).toFixed(0), '| 1000 HP of food', (1000 * P.cf / 10).toFixed(0), '| 1000 prayer points', (1000 * P.cb).toFixed(0), '| 1M GP', (1e6 * P.cg).toFixed(0), '|', ...[193, 203, 865, 96, 92].map(i => sh(WT.items[i]) + ' x100 ' + (100 * P.unit(i)).toFixed(0))) }
}
