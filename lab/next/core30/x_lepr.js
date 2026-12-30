'use strict'
module.exports = ({ P, p, T, out, H }) => {
  const SM = P.SUM, k = +process.env.K, x = p.genes[k], s = p.snap[k][1], s2 = p.snap[k + 1][1], a = P.act(x.a), c = a.combos[x.c || 0]; out(JSON.stringify(x), c.name, 'reqs', JSON.stringify(c.reqs), 'tabs', JSON.stringify(c.tabs), 'level', P.level(s.xp[SM]), 'xp', s.xp[SM], '>', s2.xp[SM], 'tablets', s.items[712], '>', s2.items[712], 'marks', JSON.stringify(s.marks), JSON.stringify(s2.marks)); out(JSON.stringify(p.logs && p.logs[k] || p.log && p.log[k] || null).slice(0, 600)); const u = p.uses && p.uses[k]; out(JSON.stringify(u || null).slice(0, 300)); for (const d of ['notes', 'way']) if (x[d]) out(d, JSON.stringify(x[d]).slice(0, 200))
  let r; for (let j = k - 3; j <= k + 4; j++) { const z = p.genes[j]; out(j, JSON.stringify(z).slice(0, 160), 'Sum', p.snap[j][1].xp[SM].toFixed(0), 'tablets', p.snap[j][1].items[712]) }
}
