'use strict'
/* where the hours of plan p go: money (steps for GP and pieces of a training that sell), by action; the rest by skill */
module.exports = ({ P, p, T, out, H }) => {
  const M = new Map(), S = new Map(), add = (m, k, t) => m.set(k, (m.get(k) || 0) + t); let pot = 0, gl = 0
  p.genes.forEach((x, j) => { if (!p.snap[j + 1]) return; const t = (p.snap[j + 1][0] - p.snap[j][0]) / H; if (!(t > 0)) return; if (x.k !== 'do') { add(S, x.k, t); return } if (x.a === 'AGI') { add(S, 'Agility', t); return } const a = P.act(x.a), m = P.earns(x.u) ? 'GP ' : x.h === 1 || x.s === 1 ? 'piece ' : '', c = a.combos && a.combos[x.c || 0], n = a.key.replace(/melvor.:/g, '').slice(0, 30), sk = a.kind === 'combat' ? 'fights' : T.skills[a.skill].replace(/melvor.:/, ''); if (m) { add(M, m + n, t); if (a.skill === P.brewer) pot += t; if (c && c.gl) gl += t } else add(S, sk, t) })
  const l = m => [...m].sort((a, b) => b[1] - a[1]).filter(z => z[1] > 0.3).slice(0, 16).map(z => z[0] + ' ' + z[1].toFixed(1)).join(', '), s = m => [...m.values()].reduce((a, b) => a + b, 0)
  out('T', (p.T / H).toFixed(1), 'money', s(M).toFixed(1), 'potions', pot.toFixed(1), 'with gloves', gl.toFixed(1), '|', l(M)); out('  the rest:', l(S))
}
