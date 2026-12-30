'use strict'
/* prototype: the same tablets for all long steps of a skill at once, then what became useless is taken out (excess, forgo) */
module.exports = ({ P, p, T, out, H }) => {
  P.leash = 0; const SM = P.SUM, short = i => T.items[i].replace(/^.*Familiar_/, ''), dur = (q, k) => q.snap[k + 1][0] - q.snap[k][0], mine = x => x.k === 'do' && x.u[0] === 'xp' && x.u[1] === SM, t00 = Date.now(), el = () => ((Date.now() - t00) / 1000).toFixed(1) + 's'
  const spent = q => q.genes.reduce((t, x, k) => mine(x) ? t + dur(q, k) : t, 0); out('on purpose', (spent(p) / H).toFixed(1))
  for (let turn = 0; turn < +(process.env.TURNS || 3); turn++) {
    const by = new Map(), least = Math.max(900, 0.002 * p.T); p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI' || mine(x) || !(P.outlay(p, k) >= least)) return; const a = P.act(x.a); if (a.kind === 'combat' || !(a.combos && a.combos.length > 1)) return; P.glance(p, k); const l = P.combos_(p, k), now = l.find(z => z[1] === (x.c || 0)), t0 = now ? now[0] : dur(p, k), best = new Map(); for (const [t, c] of l) { const tb = a.combos[c].tabs; if (!tb.length || a.combos[c].cons.length) continue; const n = tb.map(z => short(z[0])).join('+'); if (!best.has(n) || t < best.get(n)[0]) best.set(n, [t, c]) }
      for (const [n, [t, c]] of best) { if (c === (x.c || 0)) continue; const id = T.skills[a.skill].split(':').pop() + ' ' + n; let o = by.get(id); if (!o) by.set(id, o = { id, win: 0, l: [] }); if (t0 - t > -0.1 * t0) { o.win += t0 - t; o.l.push([k, c, t0 - t]) } } })
    const L = [...by.values()].filter(o => o.win > 600).sort((a, b) => b.win - a.win).slice(0, 10); out('turn', turn, el(), (p.T / H).toFixed(2), 'groups', L.map(o => `${o.id} ${(o.win / H).toFixed(1)}(${o.l.length})`).join(', ')); let best = null
    for (const o of L) { const t = Date.now(), h = p.genes.slice(); for (const [k, c] of o.l) h[k] = { ...h[k], c, e: undefined }; const q = P.clone(p); q.genes = h; P.bold = true; let ok; try { ok = P.repair(q, 1.2 * p.T, Math.min(...o.l.map(z => z[0])), 400) } finally { P.bold = false } const t1 = Date.now(); if (!ok) { out('  ', o.id, 'NO', JSON.stringify(q.why && [q.why.kind, q.why.k, T.items[q.why.what] || q.why.what]).slice(0, 100), t1 - t, 'ms'); continue }
      let y = P.excess(q, 0.6); y = P.forgo(y, 0.8, () => {}).p; out('  ', o.id, 'raw', (q.T / H).toFixed(2), 'after', (y.T / H).toFixed(2), 'genes', q.genes.length, y.genes.length, t1 - t, Date.now() - t1, 'ms', 'purpose', (spent(y) / H).toFixed(1)); if (P.score(y) < P.score(best || p) - 1) best = y }
    if (!best) break; p = best
  } out('end', el(), (p.T / H).toFixed(2))
}
