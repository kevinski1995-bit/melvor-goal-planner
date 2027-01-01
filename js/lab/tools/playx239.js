/* playx239.js: writes into a stored plan what each of its steps trains beside what it is for: [skill, 0, experience behind it, seconds] at index 8 (139). PLAYB=<plan> OUT=<the plan with the notes> */
const fs = require('fs')
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals), res = d.plan.genes.length > 300 ? [1, 1.4] : [1.4, 1]; let P, p, g
  for (const r of res) { WT.farm = d.state.farm || null; WT.found = d.state.found || null; P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.reserve = r; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity; g = d.plan.genes.map(x => WC.from(x)); p = P.plan(g); if (P.repair(p, Infinity, 0, 300)) break; p = null }
  if (!p) return out('N does not play', E.OUT)
  const at = new Map(p.genes.map((x, k) => [x, k])); const STYLE = ['Attack', 'Strength', 'Defence', 'Ranged', 'Magic'].map(n => WT.skills.indexOf('melvorD:' + n)); let n = 0, gone = 0; const genes = d.plan.genes.map((a, j) => {
    const x = g[j], k = at.get(x), b = a.slice(0, 8), pool = a[9]; const end = o => pool ? [...o, ...[0, '', '', 0, null].slice(o.length - 4), pool] : o; while (b.length > 4 && !b[b.length - 1] && !pool) b.pop(); if (x.k !== 'do' || x.a === 'AGI') return end(b); if (k === undefined) { gone++; return end(b) }
    const A = p.snap[k], B = p.snap[k + 1], f = P.styleof(x), s = f >= 0 ? STYLE.reduce((m, j) => B[1].xp[j] - A[1].xp[j] > (m < 0 ? 1 : B[1].xp[m] - A[1].xp[m]) ? j : m, -1) : P.act(x.a).skill; if (!(s >= 0) || !(B[1].xp[s] > A[1].xp[s] + 1) || x.u && x.u[0] === 'xp' && x.u[1] === s) return end(b); n++
    const o = b.slice(0, 8); while (o.length < 8) o.push([0, '', '', 0][o.length - 4]); o.push([WT.skills[s], 0, Math.round(B[1].xp[s]), Math.round(B[0] - A[0])]); if (pool) o.push(pool); return o })
  out('N', E.OUT, (d.plan.seconds / H).toFixed(2), '->', (p.T / H).toFixed(2), 'h', genes.length, 'genes', n, 'notes', gone, 'changed', JSON.stringify(d.plan.genes).length, '->', JSON.stringify(genes).length)
  if (E.OUT) fs.writeFileSync(E.OUT, JSON.stringify({ ...d, plan: { ...d.plan, genes } }))
}
