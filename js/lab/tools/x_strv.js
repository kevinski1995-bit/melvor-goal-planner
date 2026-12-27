'use strict'
/* strive from a stored plan, with and without the lines 'funded' (P.funds_ = false): env SECS, SEEDS=1,2,3 */
module.exports = ({ P, p, T, I, out, nm, H, f }) => { const WC = I.C();
  P.show = null; let best = null; const g0 = p.genes.map(x => ({ ...x })), secs = +(process.env.SECS || 12), R = [[], []], N = []
  for (const s of (process.env.SEEDS || '1,2').split(',').map(Number)) for (const on of [false, true]) {
    P.lines = null; P.unfunded = null; P.trod = null; P.funds_ = on; P.rng.s = s * 7919; const q = P.plan(g0.map(x => ({ ...x }))); if (!P.repair(q, 2 * p.T, 0, 60)) { out('start does not fit'); return }
    const r = P.strive(q, secs); R[+on].push(r.T / H); if (!best || r.T < best.T) best = r; if (on) N.push(...P.lines.side.filter(z => z.n === 'funded').map(z => (z.s / H).toFixed(1) + '/' + z.t.toFixed(0)))
  }
  if (process.env.SAVE && best) require('fs').writeFileSync(process.env.SAVE, JSON.stringify({ ...JSON.parse(require('fs').readFileSync(f, 'utf8')), genes: best.genes.map(x => WC.to(x)), seconds: best.T }))
  const m = l => l.reduce((a, b) => a + b, 0) / l.length; out(f.split('/').pop().padEnd(18), (p.T / H).toFixed(2), '| off', m(R[0]).toFixed(2), '(' + R[0].map(x => x.toFixed(1)).join(' ') + ') | on', m(R[1]).toFixed(2), '(' + R[1].map(x => x.toFixed(1)).join(' ') + ')', '| lines', N.join(' '))
}
