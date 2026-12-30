'use strict'
/* unmask: steps that gather for GP with Summoning tablets on are training in disguise. All of them earn the money the fastest way instead, then tablets go into the long steps (harness), N calls of 6 s */
module.exports = ({ P, p, T, I, out, H }) => {
  P.under = true; const S = p.snap, W = new Map(); p.genes.forEach((x, k) => {
    if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'gp') return; const d = S[k + 1][0] - S[k][0]; if (d < 1800) return; const a = P.act(x.a); if (a.kind === 'combat' || T.skills[a.skill] === 'melvorD:Thieving') return
    const st = S[k][1], l = P.during(st, () => P.src(st, 'gp', 0).filter(z => z[1] > 0 && z[2].every(q => P.has(st, q))).sort((a, b) => a[1] - b[1]).slice(0, 4)); out('gp step', k, x.a, (d / H).toFixed(1), 'best', l.map(z => P.named(z[0]).replace(/melvor\w:/, '') + ' ' + (3600 / z[1] / 1000).toFixed(0) + 'k').join(' ')); if (l.length) W.set(x, { ...P.do(l[0], x.u) })
  })
  if (!W.size) return; const q = P.clone(p); q.genes = p.genes.map(x => W.get(x) || x); const t0 = Date.now(), k0 = p.genes.findIndex(x => W.has(x)); if (!P.repair(q, 1.3 * p.T, k0, 300)) { out('does not fit', JSON.stringify(q.why).slice(0, 200)); return }
  out('plain', (p.T / H).toFixed(1), '->', (q.T / H).toFixed(1), ((Date.now() - t0) / 1000).toFixed(1)); let y = P.forgo(P.excess(q, 0.6), 0.8, () => {}).p; out('tidied', (y.T / H).toFixed(1), ((Date.now() - t0) / 1000).toFixed(1), 'drilled', P.drilled(y).toFixed(2))
  for (let n = 0; n < +(process.env.N || 6); n++) { y = P.harness(y, Date.now() + 6000); out('call', n, (y.T / H).toFixed(1), ((Date.now() - t0) / 1000).toFixed(1), 'drilled', P.drilled(y).toFixed(2), 'hind', P.hind_ ? (P.hind_.q.T / H).toFixed(1) : '-') }
  require('/tmp/m17/save2.js')(I, y)
}
