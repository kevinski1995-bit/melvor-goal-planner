/* playx240.js (238 with the right skill for every step): two (or more) plans one behind the other: does it help to give steps of the later ones back what they trained in their own plan, when what they were for is there already?
   FILES=a.json+b.json, both orders; POL=<s> of polishing each. PLAYB= any plan with the goals of both */
const fs = require('fs')
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null; const sh = s => String(s).replace(/melvor\w+:/g, '')
  const mk = G => { const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = 1800; P.reserve = +(E.RES || 1); P.estimate(); P.until = Infinity; return P }
  const F = E.FILES.split('+').map(f => JSON.parse(fs.readFileSync(f))), own = F.map(f => { const Q = mk(goalOf(f.goals)), q = Q.plan(f.plan.genes.map(x => WC.from(x))); if (!Q.repair(q, Infinity, 0, 500)) return null; return q.genes.map((x, k) => { const A = q.snap[k], B = q.snap[k + 1]; let s = -1, m = 0; if (x.k === 'do') for (let j = 0; j < WT.nS; j++) { const v = B[1].xp[j] - A[1].xp[j]; if (v > m) m = v, s = j } return [x, s, s < 0 ? 0 : B[1].xp[s], B[0] - A[0], A[1].xp.slice(), B[1].xp.slice()] }) })
  if (own.some(x => !x)) return out('J part does not play')
  const P = mk(G), pol = p => { const n = +(E.POL || 0.5); let q = P.excess(p, n); q = P.vend(q, n); if (P.forgo) q = P.forgo(q, n).p || q; return q }, name = F.map(f => f.goals.map(g => sh(g.skill || g.t)).join('+')), res = []
  const orders = own.length === 2 ? [[0, 1], [1, 0]] : own.map((_, k) => own.map((_, j) => (j + k) % own.length))
  for (const o of orders) {
    const M = new Map(), g = []; for (const j of o) for (const z of own[j]) { const y = { ...z[0] }; g.push(y); M.set(y, [...z, j]) }
    const p = P.plan(g.map(x => x)); if (!P.repair(p, Infinity, 0, 3000)) { res.push('-'); continue }
    const t0 = p.T, a = pol(p); let n = 0; const STYLE = ['Attack', 'Strength', 'Defence', 'Ranged', 'Magic'].map(n => WT.skills.indexOf('melvorD:' + n)), main = (x, z) => P.styleof(x) >= 0 ? STYLE.reduce((m, j) => z[5][j] - z[4][j] > (m < 0 ? 1 : z[5][m] - z[4][m]) ? j : m, -1) : P.act(x.a).skill
    /* what each step of the later plans trained in its own plan, and what is missing behind it now */
    const fixed = []; { const left = new Set(p.genes); p.genes.forEach((x, k) => { const z = M.get(x); let y = x; if (z && x.k === 'do' && x.a !== 'AGI' && z[6] !== o[0]) { const s = main(x, z), t = p.snap[k + 1][0] - p.snap[k][0]; if (s >= 0 && z[5][s] > z[4][s] + 1 && !(x.u && x.u[0] === 'xp' && x.u[1] === s) && t < 0.6 * z[3] && p.snap[k + 1][1].xp[s] < 0.9 * z[5][s]) { y = { ...x, u: ['xp', s, z[5][s]] }; n++ } } fixed.push(y) }) }
    let b = null, t1 = NaN; if (n) { const q = P.plan(fixed); if (P.repair(q, Infinity, 0, 3000)) { t1 = q.T; b = pol(q) } }
    res.push((t0 / H).toFixed(1) + ' -> ' + (a.T / H).toFixed(1) + (n ? ' / ' + n + ' given back ' + (t1 / H).toFixed(1) + ' -> ' + (b ? (b.T / H).toFixed(1) : '-') : ''))
  }
  out('J', E.NAME || '', name.join(' | '), 'sum', (own.reduce((s, l) => s + l.reduce((t, z) => t + z[3], 0), 0) / H).toFixed(1), 'best', (d.plan.seconds / H).toFixed(1), '::', res.join(' :: '))
}
