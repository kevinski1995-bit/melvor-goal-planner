'use strict'
/* mastery experience and experience for a piece of the ingredient ITEM in the steps AT, for every variant (potion, tablets), with the gear of the search and with every single piece */
module.exports = ({ P, p, T, out, H, nm }) => {
  const i = T.items.findIndex(x => x.replace(/^.*:/, '') === process.env.ITEM), sh = s => String(s).replace(/melvor[A-Za-z]*:/g, '')
  for (const k of process.env.AT.split(',').map(Number)) { const st = p.snap[k][1], x = p.genes[k], a = P.tier(st, x.a); P.look(p, k); out('at', k, nm(x).slice(0, 80), 'fixed cost', P.fixed.cost[i], 'price', P.now(st, i, 100) / 100, 'mastery level', P.level(st.mxp[a.m]))
    const show = (c, g, t) => { const r = P.rec(st, a, c, g); if (!r) return; const q = -r.neg.reduce((s, z) => s + (r.it[z] === i ? r.iq[z] : 0), 0); out('  ', t.slice(0, 60).padEnd(60), 'mxp/h', (r.mxp * 3600).toFixed(0).padStart(9), 'pool/h', (r.pool * 3600).toFixed(0).padStart(8), 'xp/h', (r.xp * 3600).toFixed(0).padStart(8), 'per piece', q > 0 ? (r.mxp / q).toFixed(1) : '-', 'pieces/h', (q * 3600).toFixed(0)) }
    const c0 = x.c || 0, g0 = P.gearFor(st, a, c0, x.u); a.combos.forEach((c, n) => { if (c.pot || c.use.length || !n || n === c0) show(n, P.gearFor(st, a, n, x.u), '+' + n + ' ' + sh(c.name) + (n === c0 ? ' (as planned)' : '')) }); out('   gear', g0.map(g => sh(T.items[g[0]])).join(', '))
    for (const g of a.gear) if (st.items[g[0]] >= 1 && g[3].every(q => P.has(st, q))) show(c0, [g], 'only ' + sh(T.items[g[0]])); show(c0, [], 'nothing worn')
  }
}
