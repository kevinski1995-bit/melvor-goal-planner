'use strict'
/* what needs a place around the late purchase, before and after roomy: LIM one entry, W="180 190 200" hours; differences of the kinds counted */
module.exports = ({ P, p, T, out, nm, H }) => {
  globalThis.SH_ = 0; globalThis.EA_ = 0; P.leash = 0; P.occ = P.occ || 87
  const at = (q, h) => { let k = q.snap.findIndex(z => z[0] >= h * H); if (k < 0) k = q.genes.length - 1; while (k > 0 && q.genes[Math.min(k, q.genes.length - 1)].k !== "do") k--; return Math.min(k, q.genes.length - 1) }
  const kinds = (q, k) => { const R = P.room(q), l = new Map(); const A = q.kinds || P.lying; const st = q.snap[k][1], en = q.snap[k + 1][1]; for (const i of A) if (st.items[i] > 1e-6 || en.items[i] > 1e-6) l.set(i, [st.items[i], en.items[i]]); return [R[k], P.raw_[k], l] }
  const [e, s] = (process.env.LIM || '300:0.025').split(':').map(Number), q = P.roomy(p, 20, e, s, 1e6)
  const slots = z => z.genes.map((x, i) => x.k === 'slots' ? (z.snap[i][0] / H).toFixed(1) + 'h>' + x.n + (x.q ? 'q' : '') : '').filter(x => x).join(' ')
  out('before', (p.T / H).toFixed(2), slots(p)); out('after', (q.T / H).toFixed(2), slots(q))
  const RP = P.room(p).slice(), RQ = P.room(q).slice(); const line = (z, R) => { let m = 0, s = []; for (let k = 0; k < z.genes.length; k++) if (R[k] > m) { m = R[k]; s.push((z.snap[k][0] / H).toFixed(0) + 'h:' + m + '/' + P.slots(z.snap[k][1])) } return s.join(' ') }
  out('need before', line(p, RP)); out('need after ', line(q, RQ))
  for (const h of (process.env.W || '195').split(' ').map(Number)) { const [r1, w1, a] = kinds(p, at(p, h)), [r2, w2, b] = kinds(q, at(q, h)); out('at', h, 'need', r1, w1.toFixed(2), '->', r2, w2.toFixed(2), '| only before:', [...a.keys()].filter(i => !b.has(i)).map(i => nm(i) + ' ' + a.get(i).map(x => x.toFixed(1))).join(', '), '| only after:', [...b.keys()].filter(i => !a.has(i)).map(i => nm(i) + ' ' + b.get(i).map(x => x.toFixed(1))).join(', ')) }
}
