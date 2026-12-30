'use strict'
/* the steps of one action (A=BOB_THE_FARMER) and the level of Summoning at their start; FIRST= none */
module.exports = ({ P, p, T, out, H }) => {
  const nm = s => String(s).replace(/melvor[A-Za-z]*:/g, ''), A = new RegExp(process.env.A || 'BOB'), SM = P.SUM; p.genes.forEach((x, k) => { if (x.k !== 'do' || !A.test(x.a)) return; const a = P.act(x.a), b0 = a.combos && a.kind !== 'combat' ? P.bare(p, k) : -1, c = a.combos ? a.combos[b0 >= 0 ? b0 : x.c || 0] : null, s = p.snap[k][1], d = (p.snap[k + 1][0] - p.snap[k][0]) / H; if (d < (+process.env.MIN || 0.2)) return
    out(String(k).padStart(4), (p.snap[k][0] / H).toFixed(1).padStart(6), d.toFixed(1).padStart(5), 'h', nm(x.a), c ? c.name || c.tabs.map(z => T.items[z[0]].replace(/.*Familiar_/, '')).join('+') : '', 'Summoning', P.level(s.xp[SM]), JSON.stringify(x.u).slice(0, 40), T.items[x.u[1]] && x.u[0] === 'have' ? T.items[x.u[1]] : '', 'GP', Math.round(s.gp), '->', Math.round(p.snap[k + 1][1].gp)) })
}
