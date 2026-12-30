'use strict'
module.exports = ({ P, p, T, I, out, H }) => {
  const A = new Set(), B = new Set(), C = new Set(), D = new Set(); let n = 0; for (const [t, st] of p.snap) { const lvA = P.levels(st), eq = P.worn(st), k = eq.k ?? eq.join(), l = lvA.map(l => l < 10 || l > 98 ? l : l - l % 4).join(); n++; A.add(lvA.join() + '|' + k); B.add(l + '|' + k); C.add(l); D.add(k) } out('states', n, 'levels exact + gear', A.size, 'rounded + gear', B.size, 'levels rounded alone', C.size, 'gear alone', D.size, 'length of a key', [...D][D.size - 1].length)
  const R = P.keys.map(k => T.acts[T.tiers[k][0]]); out('combat keys', R.filter(a => a.kind === 'combat').length, 'of', R.length)
}
