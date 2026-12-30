'use strict'
/* the changes of parcels (material and gloves in rounds) on a stored plan, one by one; SECS: strive afterwards */
module.exports = ({ P, p, T, I, out, nm, H, f }) => {
  const WC = I.C(); P.show = null; const secs = +(process.env.SECS || 0); let best = p, t0 = Date.now(); const L = P.vends(p).filter(z => z[1][0] === 'r'); if (process.env.LIST) out('moves', L.length, 'ms', Date.now() - t0)
  for (const z of L) { t0 = Date.now(); const h = p.genes.slice(), a = z[2](h), q = P.clone(p); q.genes = h; const le = P.leash; P.leash = 0; const ok = P.repair(q, p.T * 1.05, a, 400); P.leash = le; out('  ', z[1].slice(0, 90), 'may save', (z[0] / H).toFixed(2), 'h:', ok ? (q.T / H).toFixed(2) : JSON.stringify(q.why && { k: q.why.kind, w: q.why.what, at: q.why.k, T: (q.T / H).toFixed(1) }), 'genes', p.genes.length, '->', q.genes.length, Date.now() - t0, 'ms'); if (ok && q.T < best.T) best = q }
  let r = []; if (secs) for (const s of (process.env.SEEDS || '1,2').split(',').map(Number)) for (const b of best === p ? [p] : [p, best]) { P.lines = null; P.unfunded = null; P.trod = null; P.rng.s = s * 7919; const q = P.plan(b.genes.map(x => ({ ...x }))); if (!P.repair(q, 2 * p.T, 0, 60)) { r.push('no'); continue } r.push((P.strive(q, secs).T / H).toFixed(2)) }
  out(f.split('/').pop(), (p.T / H).toFixed(2), '->', (best.T / H).toFixed(2), secs ? 'strive old/new ' + r.join(' ') : '')
  if (process.env.SAVE) require('fs').writeFileSync(process.env.SAVE, JSON.stringify({ ...JSON.parse(require('fs').readFileSync(f, 'utf8')), genes: best.genes.map(x => WC.to(x)), seconds: best.T }))
}
