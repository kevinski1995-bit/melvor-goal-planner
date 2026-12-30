'use strict'
/* which combat states estimate() sees: parts of the key that differ */
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; const K = new Map(), f = P.wars.bind(P); P.wars = (st, eq) => { const lv = P.levels(st).map(l => l < 10 || l > 98 ? l : l - l % 5 + (l < 60 && l % 5 > 2 ? 3 : 0)); const k = [lv.join(), ...['Slash', 'Rapid', 'Magic', 'Block'].map(sid => { const r = P.fight(st, P.typical(sid, lv), lv, eq, eq.k, () => true); return typeof r === 'string' ? r : r.worn.join() })].join(' | '); K.set(k, (K.get(k) || 0) + 1); return f(st, eq) }
  let q = p; const t0 = Date.now(), end = t0 + 1000 * +(process.env.SECS || 24); while (Date.now() < end) q = P.strive(q, Math.min(8, (end - Date.now()) / 1000 + 0.5), 0) || q
  out('different', K.size, 'of', [...K.values()].reduce((a, b) => a + b, 0)); const parts = [new Set(), new Set(), new Set(), new Set(), new Set()]; for (const k of K.keys()) k.split(' | ').forEach((x, n) => parts[n].add(x)); out('levels', parts[0].size, 'Slash', parts[1].size, 'Rapid', parts[2].size, 'Magic', parts[3].size, 'Block', parts[4].size)
  out([...parts[0]].join('   ').slice(0, 1200)); out([...parts[1]].join('   ').slice(0, 600)); out([...parts[4]].join('   ').slice(0, 600))
}
