'use strict'
/* what the Ring of Wealth would bring in the long steps of Thieving: rates of seeds and GP with each ring; and where the plan gets it */
module.exports = ({ P, p, T, out, H }) => {
  const nm = s => String(s).replace(/melvor[A-Za-z]*:/g, ''), I = n => T.items.findIndex(x => x.endsWith(':' + n)), RW = I('Ring_Of_Wealth'), GT = I('Gold_Topaz_Ring'), SEED = 752; let had = -1; p.genes.forEach((x, k) => { if (had < 0 && p.snap[k + 1][1].items[RW] >= 0.999) { had = k; out('Ring of Wealth in block', k, 'at', (p.snap[k][0] / H).toFixed(1), 'h, takes', ((p.snap[k + 1][0] - p.snap[k][0]) / H).toFixed(2), 'h', x.k, x.a && nm(x.a) || x.g || x.i, JSON.stringify(x.u)) } })
  p.genes.forEach((x, k) => { const d = (p.snap[k + 1][0] - p.snap[k][0]) / H; if (x.k !== 'do' || d < 3 || !/BOB/.test(x.a)) return; const st = P.copy(p.snap[k][1]), a = P.tier(st, x.a), c = x.c || 0, row = []
    for (const [n, i] of [['-', -1], ['RW', RW], ['GT', GT]]) { const s = P.copy(p.snap[k][1]); for (const j of [RW, GT]) s.items[j] = j === i ? 1 : 0; for (const u of [['have', SEED, 1e9], ['gp', 1e12]]) { const g = P.gearFor(s, a, c, u), r = P.rec(s, a, c, g); let seed = 0; for (let z = 0; z < r.n; z++) if (r.it[z] === SEED) seed += r.iq[z]; row.push(n + (u[0] === 'gp' ? ' gp ' : ' seed ') + (seed * H).toFixed(3) + '/h ' + (P.value(r) * H / 1000).toFixed(0) + 'k') } }
    out('block', k, nm(x.a), P.act(x.a).combos[c].name, d.toFixed(1) + ' h', JSON.stringify(x.u).slice(0, 40), '|', row.join(' | ')) })
}
