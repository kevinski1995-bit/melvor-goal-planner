'use strict'
/* the sources of an item (ITEM=currency:SlayerCoins) at the time of a step (AT=1009): the price the search goes by, and the one that rec gives with the levels, tools and stock of that moment */
module.exports = ({ P, p, T, out, H }) => {
  const i = T.items.findIndex(x => x === process.env.ITEM || x.replace(/^.*:/, '') === process.env.ITEM), sh = s => String(s).replace(/melvor[A-Za-z]*:/g, '')
  for (const k of process.env.AT.split(',').map(Number)) {
    const st = p.snap[k][1]; P.look(p, k); const l = P.src(st, 'item', i).filter(z => z[2].every(r => P.has(st, r))).sort((a, b) => a[1] - b[1]); out('at', k, (p.snap[k][0] / H).toFixed(0) + 'h', l.length, 'sources')
    const live = z => { const a = P.tier(st, z[0].key) || z[0], c = z[3] || 0, r = a.kind === 'combat' ? P.fight(st, a, undefined, undefined, undefined, null, c) : P.rec(st, a, c, P.gearFor(st, a, c, ['have', i, st.items[i] + 1e5])); return r && typeof r !== 'string' ? P.item(r, i) : 0 }
    const L = l.slice(0, +(process.env.N || 14)).map(z => [z, live(z)]); for (const [z, v] of L) out('  ', sh(z[0].key) + '+' + (z[3] || 0), z[3] && P.vars[z[3]] ? sh(P.vars[z[3]].name).slice(0, 60) : '', 'reckoned', (3600 / z[1]).toFixed(0) + '/h', 'live', (3600 * v).toFixed(0) + '/h')
    let b = null; for (const z of l) { const v = live(z); if (!b || v > b[1]) b = [z, v] } if (b) out('   best live', sh(b[0][0].key) + '+' + (b[0][3] || 0), b[0][3] && P.vars[b[0][3]] ? sh(P.vars[b[0][3]].name).slice(0, 80) : '', 'reckoned', (3600 / b[0][1]).toFixed(0) + '/h', 'live', (3600 * b[1]).toFixed(0) + '/h')
  }
}
