'use strict'
/* XP=/tmp/m17/x_herbs.js node -r ./cpuclock.js xp4.js <dist/> <js/> <plan> (see cmpsk4.sh): per potion hours, Herblore XP and herbs; per herb the pieces from the plots (harvests), from the bank and from thieving */
module.exports = ({ P, p, T, H, nm, I, f, d }) => {
  const HB = P.brewer, pot = new Map(), herb = new Map(), n = i => T.items[i].replace(/^.*:/, ''), add = (m, k, l) => { const z = m.get(k) || l.map(() => 0); l.forEach((x, j) => z[j] += x); m.set(k, z) }
  p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI') return; const a = P.act(x.a), [t0, s0] = p.snap[k], [t1, s1] = p.snap[k + 1]; if (a.kind === 'combat') return
    if (a.skill === HB) { const l = []; for (const z of a.inp) if (P.leaf[z[0]]) l.push(z[0]); const h = P.farm ? [...P.farm.of.keys()] : []; add(pot, a.name, [(t1 - t0) / H, s1.xp[HB] - s0.xp[HB], (t1 - t0) / 2]) }
    if (a.kind === 'thieving') for (const i of T.items.keys()) if (P.leaf[i] && s1.items[i] > s0.items[i] + 0.5) add(herb, n(i), [0, 0, s1.items[i] - s0.items[i], (t1 - t0) / H]) })
  const end = p.snap[p.genes.length][1], start = p.snap[0][1]; if (end.fm) for (let o = end.fm.o; o; o = o[0]) add(herb, n(o[1]), [o[2], o[3], 0, 0])
  console.log('T', (p.T / H).toFixed(1), 'plots', end.fm ? end.fm.f.length : 0, 'Herblore', P.level(end.xp[HB]))
  for (const [k, z] of [...pot].sort((a, b) => b[1][0] - a[1][0])) console.log('  brew', k.padEnd(26), z[0].toFixed(1).padStart(6), 'h', Math.round(z[1]).toString().padStart(9), 'XP', Math.round(z[1] / Math.max(z[0], 1e-9)).toString().padStart(7), 'XP/h')
  for (const [k, z] of [...herb].sort((a, b) => b[1][0] + b[1][2] - a[1][0] - a[1][2])) console.log('  herb', k.padEnd(18), 'plots', Math.round(z[0]).toString().padStart(7), 'in', Math.round(z[1]).toString().padStart(5), 'harvests; thieving', Math.round(z[2]).toString().padStart(7), 'in', z[3].toFixed(1), 'h')
}
