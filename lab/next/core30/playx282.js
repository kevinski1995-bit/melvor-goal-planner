/* playx282.js: harness with and without its way for long plans (`dress`: sixteen steps at a time, the two best offers each) on a plan: DRESS=1, SECS=5,15 (one after the other, going on), SAVE= */
module.exports = ({ d, I, WT, WC, H, goalOf, out, fs }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); let p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out('PLAN does not play', p.why && p.why.kind)
  if (E.DRESS) { let pr = Object.getPrototypeOf(P); while (!Object.prototype.hasOwnProperty.call(pr, 'harness')) pr = Object.getPrototypeOf(pr); const a = pr.harness.toString(), b = a.replace('const wear = long ? dress : p =>', 'const wear = true ? dress : p =>'); if (a === b) return out('no such text'); pr.harness = (0, eval)('({' + b + '})').harness }
  let n = 0; const rep = P.repair.bind(P); P.repair = (...a) => { n++; return rep(...a) }
  out('PLAN', (p.T / H).toFixed(2), 'h', p.genes.length); let t0 = Date.now(), last = 0; for (const s of (E.SECS || '5,10').split(',').map(Number)) { p = P.harness(p, Date.now() + 1000 * (s - last), 400); out('  after', s, 's', ((Date.now() - t0) / 1000).toFixed(1), (p.T / H).toFixed(2), 'h', p.genes.length, 'repairs', n); last = s }
  if (E.SAVE) fs.writeFileSync(E.SAVE, JSON.stringify({ ...d, plan: { ...d.plan, genes: p.genes.map(y => WC.to(y)), seconds: p.T } }))
}
