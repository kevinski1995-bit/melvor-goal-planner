/* honest opening times of the plots at 65/75/85: by the crops of the plan, idle plots with what gives the most experience; and how long the plan takes with them. ROUNDS=2 */
const XPH = { Garum: 9, Sourweed: 12, Mantalyme: 16, Lemontyle: 28, Oxilyme: 35, Poraxx: 48, Pigtayle: 69, Barrentoe: 92 }
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals), F = d.state.farm, X = T.xpt; WT.farm = F || null; WT.found = d.state.found || null
  const mk = () => { const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot || 1800; P.tags = {}; P.t0 = d.plan.begun || 0; P.slims = false; return P }
  const P = mk(), plan = (P, g) => { const l = g.map(x => WC.from(x)); P.sure = new WeakSet(l.filter(x => x.k === 'slots')); return P.plan(l) }; let p = plan(P, d.plan.genes); if (!P.repair(p, Infinity, 0, 0)) return out('does not play')
  const l = F.grow.map(g => ({ ...g, i: T.items.indexOf(g.item) })), when = P.risen(F, l), n0 = F.free.length, shape = M => (5 + 0.4 * M) * (M >= 99 ? 1.2 : 1), lv = x => { let L = 1; while (L < 99 && x >= X[L]) L++; return L }
  const times = (Q, q, f) => {      // f: opening times as the plan had them
    const iv = [], crop = []; for (let o = q.snap[q.genes.length][1].fm.o; o; o = o[0]) { const [, i, got, k, lo, hi] = o, nm = T.items[i].replace(/^.*:|_Herb$/g, ''), g = l.find(z => z.i === i), s = g ? g.ms / 1000 : 9000; for (let c = 0; c < k; c++) { const e = k > 1 ? lo + s + (hi - lo - s) * c / (k - 1) : hi; iv.push([e - s, e]); crop.push([e, got / k * XPH[nm]]) } }
    iv.sort((a, b) => a[0] - b[0]); crop.sort((a, b) => a[0] - b[0]); const h = l.map(g => ({ x: XPH[g.item.replace(/^.*:|_Herb$/g, '')] || 0, L: g.level || 1, s: g.ms / 1000, y: g.yield / shape(lv(g.mxp || 0)), m: g.mxp || 0 })), dt = 900
    let xp = Math.max(F.xp || 0, X[F.level - 1]), L = F.level, c = 0, idle = 0; const at = {}; for (let t = 0; t < 2e6 && L < 85; t += dt) {
      const N = n0 + (F.more || []).filter(z => z[0] > F.level && z[0] <= L).length; let b = 0; for (const [u, v] of iv) if (u <= t && v > t) b++; const w = Math.max(0, N - b); if (t < q.T) idle += w * dt; let best = null, v = 0; for (const z of h) if (z.L <= L) { const r = z.x * z.y * shape(lv(z.m)) / z.s; if (r > v) { v = r; best = z } }
      xp += (+F.rate || 0) * dt + w * v * dt * (+(process.env.IDLE ?? 1)); if (best) best.m += w * (10 + 2.4 * lv(best.m)) * dt * best.y * shape(lv(best.m)) / 6000; while (c < crop.length && crop[c][0] <= t) xp += crop[c++][1]; while (L < 99 && xp >= X[L]) at[++L] = t }
    return [at, idle] }
  out('plan', (p.T / H).toFixed(2), 'forecast', (F.more || []).map(z => z[0] + ': ' + (when(z[0]) / H).toFixed(1)).join(', '))
  for (let r = 0; r < +(process.env.ROUNDS || 2); r++) { const [at, idle] = times(P, p), Q = mk(), f = [...F.free, ...(F.more || []).filter(z => z[0] > F.level).map(z => at[z[0]] ?? 2e7)].map(x => Math.max(0, x)).sort((a, b) => a - b); Q.farm.start.f = f; if (Q.start_.fm) Q.start_.fm = { ...Q.start_.fm, f }
    const q = plan(Q, d.plan.genes), ok = Q.repair(q, Infinity, 0, 600); out('round', r + 1, 'by the crops and idle plots', (F.more || []).map(z => z[0] + ': ' + ((at[z[0]] ?? NaN) / H).toFixed(1)).join(', '), 'idle', (idle / H).toFixed(0), 'plot hours | plan with these', ok ? (q.T / H).toFixed(2) : 'does not play'); if (!ok) return; p = q }
}
