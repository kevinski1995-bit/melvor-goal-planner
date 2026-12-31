'use strict'
/* prototype: herbs that nobody uses at the end of a plan go into potions right before the last long brewing step; the steps that fetch the herb of that step get shorter by what it saves */
module.exports = ({ P, p, out, H, I }) => {
  P.under = true; const T = P.T, HB = P.brewer, best0 = p; let best = p
  const once = p => {
    const g = p.genes, N = g.length, E = p.snap[N][1], dur = k => p.snap[k + 1][0] - p.snap[k][0]; P.glance(p, N - 1)
    let K = -1; g.forEach((x, k) => { if (x.k === 'do' && x.a !== 'AGI' && P.act(x.a).skill === HB && P.act(x.a).kind === 'artisan' && x.u[0] === 'xp' && dur(k) > 1800) K = k }); if (K < 0) return null
    const w = P.act(g[K].a), j = P.herbOf(w), rw = P.at(P.ctx(E, w, g[K].c || 0, []), E), xw = rw.xp / -P.item(rw, j), L = []
    for (let i = 0; i < P.nI; i++) if (P.leaf[i] && i !== j && E.items[i] > 300) for (const a of T.acts) {
      if (a.skill !== HB || a.kind !== 'artisan' || P.herbOf(a) !== i || !a.reqs.every(q => q[0] === 2 || P.has(p.snap[K][1], q)) || L.some(z => z.a.name === a.name && z.i === i)) continue
      const f = (process.env.PART ? process.env.PART.split(',').map(Number) : [0.97, 0.5]); for (const s of f) { const q = s * E.items[i], l = P.learns(E, a, 0, r => -P.item(r, i), q); if (!l) continue; let c = l.t; for (const [n, m] of l.use) if (n !== i) c += m * P.inbulk(E, n, m); const r = P.at(P.ctx(E, a, 0, []), E), x = q * r.xp / -P.item(r, i); L.push({ a, i, q, t: l.t, x, c }) }
    }
    const F = g.map((x, k) => k).filter(k => { const u = g[k].u; return g[k].k === 'do' && (u[0] === 'have' && u[1] === j || u[0] === 'sec' && u[3] === 'have' && u[4] === j) && dur(k) > 60 && k < K }), got = F.reduce((t, k) => t + p.snap[k + 1][1].items[j] - p.snap[k][1].items[j], 0), took = F.reduce((t, k) => t + dur(k), 0)
    const rate = got > 0 ? took / got : 0; L.sort((a, b) => (a.c - a.x / xw * rate) - (b.c - b.x / xw * rate)); out('last', w.name, (dur(K) / H).toFixed(1), 'h, fetched', got.toFixed(0), 'in', (took / H).toFixed(1), 'h in', F.length, 'steps'); let won = null
    for (const z of L.slice(0, +process.env.TRIES || 6)) {
      const save = z.x / xw; let left = Math.min(save, got); const h = g.slice(), drop = new Set(); for (const k of F.slice().reverse()) { if (!(left > 0)) break; const a0 = p.snap[k][1].items[j], y = p.snap[k + 1][1].items[j] - a0; if (!(y > 0)) continue; const d = Math.min(left, y); left -= d; const u = g[k].u; if (d > 0.99 * y) drop.add(k); else h[k] = { ...g[k], u: u[0] === 'have' ? ['have', j, u[2] - d] : [...u.slice(0, 2), u[2] * (1 - d / y), ...u.slice(3)] } }
      if (process.env.HOLD) { drop.clear(); for (const k of F) h[k] = g[k] }
      h.splice(K, 0, { k: 'do', a: z.a.key, c: 0, u: ['sec', 0, z.t, 'xp', HB] }); const q = P.clone(p), k0 = Math.min(K, ...drop, ...F.filter(k => h[k] !== g[k])); q.genes = h.filter((x, k) => !drop.has(k > K ? k - 1 : k) || k === K); P.bold = true; let ok; const t = Date.now(); try { ok = P.repair(q, 1.1 * p.T, k0, 300) } finally { P.bold = false }
      const y = ok ? P.excess(P.lessen(q) || q, 0.6) : null; out(' ', z.a.name, T.items[z.i].split(':')[1], z.q.toFixed(0), 'XP', Math.round(z.x), 'brew', (z.t / H).toFixed(1), 'with all', (z.c / H).toFixed(1), 'h, saves', (save * rate / H).toFixed(1), 'h of fetching:', (p.T / H).toFixed(2), '->', ok ? (q.T / H).toFixed(2) + ' > ' + (y.T / H).toFixed(2) : 'no ' + (q.why && q.why.kind), ((Date.now() - t) / 1000).toFixed(1) + ' s'); if (y && P.score(y) < P.score(won || p) - 1e-6) won = y
    }
    return won
  }
  for (let r = 0; r < (+process.env.ROUNDS || 2); r++) { const q = once(best); if (!q) break; best = q } out('all', (best0.T / H).toFixed(2), '->', (best.T / H).toFixed(2)); if (process.env.SAVE2) require('/tmp/m17/save2.js')(I, best)
}
