/* playx272.js: `sow` with every try printed (name of the mix, keep / dry, ms, does it play, hours before and after excess + forgo). MOVE=<moves before it, separated by ;;>, SECS=<for one turn>, N=<turns>, SAVE=<file> */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); let p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out('PLAN does not play', p.why && p.why.kind)
  out('PLAN', (p.T / H).toFixed(2), 'h', p.genes.length, 'genes'); const s = +(E.SECS || 30)
  for (const m of (E.MOVE || '').split(';;').filter(x => x)) { const f = new Function('P', 'p', 's', 'H', 'return ' + m); let q = f(P, p, s, H); if (q && q.p) q = q.p; if (q && q.genes) p = q; out('MOVE', m.slice(0, 50), (p.T / H).toFixed(2), 'h', p.genes.length, 'genes') }
  let C = I.GS(); while (!Object.prototype.hasOwnProperty.call(C.prototype, 'sow')) C = Object.getPrototypeOf(C); const L = globalThis.SOWLOG = []; let src = C.prototype.sow.toString(); const r = (a, b) => { if (src.split(a).length !== 2) throw Error('not once: ' + a); src = src.replace(a, () => b) }
  r('if (!ok) continue', "const lg_ = [id, Date.now() - t, ok, q.T, q.why && q.why.kind, s.length]; globalThis.SOWLOG.push(lg_); if (!ok) continue"); if (src.includes('ripe.push')) { r('ripe.push([this.score(z), z])', 'ripe.push([this.score(z), z, lg_])'); r('for (const [c, q] of ripe.slice(0, 2)) {', 'for (const [c, q, lg_] of ripe.slice(0, 2)) { const t = Date.now();') }
  r('if (this.score(z) < this.score(best) - 1e-6) best = z', 'lg_.push(z.T, Date.now() - t); if (this.score(z) < this.score(best) - 1e-6) best = z')
  C.prototype.sow = (0, eval)('({' + src + '})').sow
  for (let n = 0; n < +(E.N || 1); n++) { L.length = 0; const t = Date.now(), q = P.sow(p, s); out('SOW', n, 'stolen', P.stolen(p).toFixed(3), (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2), ((Date.now() - t) / 1000).toFixed(1), 's'); for (const z of L) out('   ', z[0], z[1] + ' ms', z[2] ? 'ok' : 'no ' + (z[4] || ''), (z[3] / H).toFixed(1), 'seeds', z[5], z[6] ? '-> ' + (z[6] / H).toFixed(2) + ' ' + z[7] + ' ms' : ''); if (q === p && n > 1) break; p = q }
  if (E.SAVE) require('fs').writeFileSync(E.SAVE, JSON.stringify({ ...d, plan: { genes: p.genes.map(x => WC.to(x)), seconds: p.T, loot: P.loot === Infinity ? null : P.loot, begun: P.t0 } }))
}
