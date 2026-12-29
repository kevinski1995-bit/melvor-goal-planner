'use strict'
/* sources of the goal item ITEM= at hours AT= of the plan: rates by action and tablets */
module.exports = ({ P, p, T, out, H }) => { const i = +(process.env.ITEM || 8), leash = P.leash; P.leash = 0
  for (const h of (process.env.AT || '180,300').split(',').map(Number)) { const k = Math.min(p.genes.length, Math.max(0, p.snap.findIndex(z => z[0] >= h * H))), st = p.snap[k][1]; P.glance(p, Math.min(k, p.genes.length - 1)); out('at', h, 'h step', k, 'has', st.items[i].toFixed(3)); const L = []
    for (const key of Object.keys(T.tiers)) { let a; try { a = P.tier(st, key) } catch (e) { continue } if (!a || a.kind === 'combat' || !a.combos || !a.reqs.every(q => q[0] === 2 || P.has(st, q))) continue; const B = new Map(); a.combos.forEach((z, c) => { if (z.pot || z.cons.length || z.gl) return; const g = P.gearFor(st, a, c, ['have', i, 1]), r = P.rec(st, a, c, g); if (!r) return; const v = P.item(r, i); if (v > 0) { const n = z.name; L.push([1 / v / 3600, key, n, Math.round(P.xpr(a, r, P.SUM) * 3600), g.map(z => T.items[z[0]]).join(' ').slice(0, 80)]) } }) }
    L.sort((a, b) => a[0] - b[0]); const seen = new Map(); let n = 0; for (const z of L) { const m = seen.get(z[1]) || 0; if (m >= 3) continue; seen.set(z[1], m + 1); out('  ', z[0].toFixed(1), 'h', z[1], z[2], 'Sum', z[3], '/h', z[4]); if (++n > 18) break } }
  P.leash = leash }
