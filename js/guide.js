'use strict'
/* What should each block of a plan do instead? The search sees one change at a time, and a block with tablets looks bad as long as the tablets have to be made for it alone, or as long as nobody knows what their experience is worth.
   market: prices from the plan itself. What a unit of experience, money or goods costs in the blocks that still come is what it is worth now. Every action with every potion and tablets is judged by its time, by what it uses and by all it gives, and so is what the plan does there.
   guide: the same list from the linear program of the rest of the plan (flow.js), which balances everything at once.
   The block keeps its place and its target and only does something else, or it goes; the usual repair turns that into a plan. All changes of one kind at once first, then one half after the other. Every plan is played exactly, and only a shorter one stays. */
const hrs = t => (t / 3600).toFixed(2)
// what a block is for: gp, i<item>, x<skill>, m<mastery>, p<pool of a skill>
const keyOf = (P, x) => { const u = x.u; if (u[0] === 'gp' || x.h && (u[0] === 'sec' || u[0] === 'goal')) return 'gp'; const v = u[0] === 'sec' && u.length > 3 ? [u[3], u[4]] : u; return v[0] === 'have' ? 'i' + v[1] : v[0] === 'xp' ? 'x' + v[1] : v[0] === 'mxp' ? 'm' + v[1] : v[0] === 'pool' ? 'p' + v[1] : v[0] === 'marks' ? 'k' + v[1] : 'x' + (x.a === 'AGI' ? P.AGI : P.act(x.a).skill) }
const single = (P, x) => x.u[0] === 'marks' || x.u[0] === 'have' && x.u[2] <= 5 && (P.gearItem[x.u[1]] || P.eqItem[x.u[1]]) > 0      // a single piece, a mark: only this action has it
const able = (P, x) => x.k === 'do' && x.a !== 'AGI' && P.act(x.a).kind !== 'combat' && !single(P, x)

/* groups: lists of [block, new block or null, seconds it may bring]. Returns the best plan */
const apply = (P, p, groups, end, opt = {}) => {
  const T = P.T, log = opt.log || 0, stat = opt.stat, name = x => x ? (String(x.a).replace(/melvor..?:/g, '') + ' ' + (P.act(x.a).combos?.[x.c || 0]?.name || '') + (x.h ? ' h' : '')) : 'nothing'
  const test = (l, extra) => {
    if (Date.now() > end || !l.length) return false; const m = new Map(l.map(z => [z[0], z[1] && extra ? extra(z[1]) : z[1]])), q = P.clone(p), g = []; let k0 = -1; q.genes.forEach((x, k) => { if (!m.has(x)) return g.push(x); if (k0 < 0) k0 = k; const y = m.get(x); if (y) g.push(y) }); if (k0 < 0) return false
    q.genes = g; stat.tried++; const c0 = Date.now(), ok = P.repair(q, p.T * 1.002 + 300, k0, 40 + 12 * l.length); if (log > 1) console.log('   ', l.length, name(l[0][0]), '->', name(m.get(l[0][0])), ok ? hrs(q.T - p.T) + ' h' : 'no: ' + (q.why ? q.why.kind + ' ' + (q.why.kind === 'item' ? T.items[q.why.what] : q.why.what ?? '') : ''), Date.now() - c0, 'ms')
    if (!ok || !(P.score(q) < P.score(p) - 1e-3)) return false; stat.ok++; if (log) console.log('guide', l.length, name(l[0][0]), '->', name(m.get(l[0][0])), '-' + hrs(p.T - q.T), 'h of', hrs(l.reduce((s, z) => s + z[2], 0)) + ', now', hrs(q.T)); p = q; opt.found?.(p); return true
  }
  // tablets and potions only while there are any; the same tablets without a potion
  const spare = y => ({ ...y, e: 1 }), dry = y => { const a = P.act(y.a), z = a.combos?.[y.c || 0]; if (!z || !z.pot) return y; const t = z.tabs.map(q => q[0]).join(), c = a.combos.findIndex(q => !q.pot && q.gl === z.gl && q.tabs.map(q => q[0]).join() === t); return c < 0 ? y : { ...y, c } }
  const put = l => {
    l = l.filter(z => p.genes.includes(z[0])); if (Date.now() > end || !l.length) return; if (test(l)) return; if (l.some(z => z[1] && z[1].c) && test(l, spare)) return; if (l.length === 1) { if (l[0][1] && dry(l[0][1]) !== l[0][1]) test(l, dry); return } const h = l.length >> 1; put(l.slice(0, h)); put(l.slice(h))
  }
  for (const l of groups) put(l); return p
}
const grouped = (list, key) => { const by = new Map(); for (const z of list) { const s = key(z); if (!by.has(s)) by.set(s, []); by.get(s).push(z) } const sum = l => l.reduce((s, z) => s + z[2], 0); return [...by.values()].sort((a, b) => sum(b) - sum(a)) }

/* what every block could do instead, by the prices of the plan. [block, new block, seconds] */
const offers = (P, p, opt = {}) => {
  const T = P.T, N = p.genes.length, F = Math.max(1, opt.parts || Math.min(12, Math.ceil(N / 40))), by = new Map(), out = [], secs = k => p.snap[k + 1][0] - p.snap[k][0]
  const amount = (w, A, B) => { const i = +w.slice(1); return w === 'gp' ? P.funds(B) - P.funds(A) : w[0] === 'i' ? B.items[i] - A.items[i] : w[0] === 'x' ? B.xp[i] - A.xp[i] : w[0] === 'm' ? B.mxp[i] - A.mxp[i] : w[0] === 'p' ? P.unmastered(A, i) - A.pool[i] - P.unmastered(B, i) + B.pool[i] : 0 }
  p.genes.forEach((x, k) => { if (x.k !== 'do' || secs(k) < 5) return; const w = keyOf(P, x), a = amount(w, p.snap[k][1], p.snap[k + 1][1]); if (a > 1e-9) { if (!by.has(w)) by.set(w, []); by.get(w).push([k, secs(k), a]) } })
  const ahead = (w, k) => { let d = 0, a = 0; for (const [j, D, A] of by.get(w) || []) if (j >= k) { d += D; a += A } return [a > 0 ? d / a : 0, a] }      // seconds per unit in the blocks that still come, and how much of it they make: more than that is worth nothing
  for (let f = 0, k0 = 0; f < F && k0 < N; f++) {
    let k1 = k0; const t1 = p.snap[0][0] + (p.T - p.snap[0][0]) * (f + 1) / F; while (k1 < N && (p.snap[k1][0] < t1 || f === F - 1)) k1++; const B = []; for (let k = k0; k < k1; k++) { const x = p.genes[k]; if (able(P, x) && secs(k) > 120) B.push(k) } if (!B.length) { k0 = k1; continue }
    const kp = B[0], st = p.snap[kp][1]; P.estimate(st); const val = new Float64Array(P.nI), xs = new Float64Array(P.nS), pool = new Float64Array(P.nS), mast = new Float64Array(P.nM); let money = 0, D = null
    const tie = k => { D = { i: new Float64Array(P.nI), x: new Float64Array(P.nS), m: new Float64Array(P.nM), p: new Float64Array(P.nS), gp: 0 }; for (const w of by.keys()) { const i = +w.slice(1), [v, n] = ahead(w, k); if (w === 'gp') { money = v; D.gp = n } else if (w[0] === 'i') { val[i] = v; D.i[i] = n } else if (w[0] === 'x') { xs[i] = v; D.x[i] = n } else if (w[0] === 'm') { mast[i] = v; D.m[i] = n } else if (w[0] === 'p') { pool[i] = v; D.p[i] = n } } }; tie(kp)
    const cost = i => Math.min(P.unit(i), P.mat[i] ? P.mat[i] * P.cg : Infinity)
    // seconds that it takes to make n seconds of the action happen, with what it uses, less what it gives on the side as far as the plan still needs that; w = what it is for, that does not count. n = 0: per second and without limits
    const net = (a, r, w, h, n) => {
      const t = n || 1, lim = (q, d) => n ? Math.min(q, d) : q; let c = t, gp = 0; for (let z = 0; z < r.n; z++) { const i = r.it[z], q = r.iq[z] * t; if (q < 0) c -= q * cost(i); else if ('i' + i !== w) { if (h) gp += q * P.sell[i]; else c -= lim(q, D.i[i]) * val[i] } } if (r.gp < 0) c -= r.gp * t * P.cg; else gp += r.gp * t; if (w !== 'gp') c -= lim(gp, D.gp) * money
      if (r.hurt > 0) c += (r.need || 0) * t * P.cf; if (r.xp > 0 && 'x' + a.skill !== w) c -= lim(r.xp * t, D.x[a.skill]) * xs[a.skill]; for (const [s, x] of r.xp2) if ('x' + s !== w) c -= lim(x * t, D.x[s]) * xs[s]
      if (a.m >= 0 && 'm' + a.m !== w) c -= lim(r.mxp * t, D.m[a.m]) * mast[a.m]; if ('p' + a.skill !== w) c -= lim((r.pool + r.mxp) * t, D.p[a.skill]) * pool[a.skill]; return c
    }
    const gives = (a, r, w) => w === 'gp' ? P.value(r) : w[0] === 'i' ? P.item(r, +w.slice(1)) + (a.perfect >= 0 && +w.slice(1) === a.out[0][0] ? P.item(r, a.perfect) : 0) : w[0] === 'x' ? P.xpr(a, r, +w.slice(1)) : w[0] === 'm' ? (a.m === +w.slice(1) ? r.mxp : 0) : w[0] === 'p' ? (a.skill === +w.slice(1) ? r.mxp + r.pool : 0) : 0
    const want = new Map(), TOP = 60; for (const k of B) want.set(keyOf(P, p.genes[k]), []); const L = []
    for (const key of P.keys) { const a = P.tier(st, key); if (a.kind === 'combat' || !a.combos || !a.reqs.every(q => P.has(st, q))) continue; for (let c = 0; c < a.combos.length; c++) { const z = a.combos[c]; if (z.use.length || !z.reqs.every(q => P.has(st, q)) || z.pot && !(P.unit(z.pot[0]) < 1e15) || !z.tabs.every(q => P.unit(q[0]) < 1e15)) continue; L.push([a, c]) } }
    for (const [a, c] of L) { let r = null; for (const [w, l] of want) { r ||= { ...P.at(P.ctx(st, a, c, []), st) }; const v = gives(a, r, w); if (!(v > 0)) continue; for (const h of w === 'gp' ? [1] : [0, 1]) { const y = net(a, r, w, h, 0) / v; if (y < 1e12) l.push([y, a, c, h, r, v]) } } }
    for (const [w, l] of want) want.set(w, l.sort((p, q) => p[0] - q[0]).slice(0, TOP))
    for (const k of B) {
      const x = p.genes[k], s = p.snap[k][1], w = keyOf(P, x), l = want.get(w), a = P.tier(s, x.a), r = P.at(P.ctx(s, a, x.c || 0, []), s), v = gives(a, r, w), am = amount(w, s, p.snap[k + 1][1]); if (!(v > 0) || !(am > 0) || !l.length) continue; tie(k + 1); const now = net(a, r, w, x.h || w === 'gp' ? 1 : 0, am / v), o = []
      for (const [, b, c, h, r2, v2] of l) { if (b.key === x.a && c === (x.c || 0) && !h === !x.h) continue; const g = now - net(b, r2, w, h, am / v2); if (g > Math.max(60, 0.03 * secs(k))) o.push([g, b, c, h]) } o.sort((a, b) => b[0] - a[0])
      for (const [g, b, c, h] of o.slice(0, opt.wide || 1)) { const z = { ...x, a: b.key, c }; delete z.sd; delete z.f; delete z.d; delete z.e; if (h) z.h = 1; else delete z.h; out.push([x, z, Math.min(g, 2 * secs(k))]) }
    } k0 = k1
  } return out
}
const market = (P, p, secs, opt = {}) => {
  const end = Date.now() + secs * 1000, stat = { tried: 0, ok: 0, from: p.T }, bad = new Set(), id = z => z[0].a + (z[0].c || 0) + z[0].u + '>' + z[1].a + z[1].c + (z[1].h || '')
  for (let r = 0; r < 6 && Date.now() < end; r++) {
    const c0 = Date.now(), l = offers(P, p, opt).filter(z => !bad.has(id(z))), t = p.T; if (!l.length) break; if (opt.log) console.log('round', r, l.length, 'offers,', hrs(l.reduce((s, z) => s + z[2], 0)), 'h,', Date.now() - c0, 'ms')
    for (const z of l) bad.add(id(z)); p = apply(P, p, grouped(l, z => z[0].a + (z[0].c || 0) + '>' + z[1].a + z[1].c + (z[1].h || '')), end, { ...opt, stat }); if (!(p.T < t - 30)) break
  } return { p, stat }
}

const guide = (P, p, X, secs, opt = {}) => {
  const { KIND, isFixed } = require('./flow.js'), end = Date.now() + secs * 1000, stat = { tried: 0, ok: 0, from: p.T }, share = new Map(), news = Array.from({ length: X.K }, () => [])
  for (const u of X.used) if (u.kind === KIND.own) share.set(u.j, u.x / u.w); else if (u.kind <= KIND.G && u.s > 60) news[u.f].push({ ...u, m: new Map(u.flow) })
  const worth = (n, k) => k === 'gp' ? (n.m.get('gp') || 0) + (n.kind === KIND.G ? [...n.m].reduce((s, [i, v]) => i[0] === 'i' && v > 0 ? s + v * P.sell[+i.slice(1)] : s, 0) : 0) : n.m.get(k) || 0, list = []
  for (let f = 0; f < X.K; f++) for (let k = X.cuts[f]; k < X.cuts[f + 1]; k++) {
    const x = p.genes[k], t = p.snap[k + 1][0] - p.snap[k][0]; if (x.k !== 'do' || x.a === 'AGI' || isFixed(P, x) || t < 60 || !X.own.has(k)) continue; const lost = 1 - (share.get(k) || 0); if (lost < 0.25) continue
    const w = keyOf(P, x), b = [f, f - 1, f + 1].flatMap(g => (news[g] || []).map(n => [worth(n, w) * n.s * (g === f ? 1 : 0.3), n])).filter(z => z[0] > 0 && !(z[1].what === x.a && z[1].c === (x.c || 0) && !!x.h === (z[1].kind === KIND.G))).sort((a, b) => b[0] - a[0])[0]
    let y = null; if (b) { const n = b[1]; y = { ...x, a: n.what, c: n.c, ...(n.w ? { w: n.w } : {}) }; delete y.sd; delete y.f; delete y.d; delete y.e; if (n.kind === KIND.G) y.h = 1 } list.push([x, y, lost * t])
  }
  if (opt.log) console.log('to change', list.length, 'blocks', hrs(list.reduce((s, z) => s + z[2], 0)), 'h'); const some = grouped(list.filter(z => z[1]), z => P.act(z[0].a).skill), none = list.filter(z => !z[1]).sort((a, b) => b[2] - a[2]).map(z => [z])
  for (let r = 0; r < 2; r++) { const t = p.T; p = apply(P, p, [...some, ...none], end, { ...opt, stat }); if (!(p.T < t - 60)) break }
  return { p, stat }
}
module.exports = { guide, market, offers }

if (typeof process !== 'undefined' && process.argv && require.main === module) {      // node js/guide.js <plan> <solution.json, or - for the prices of the plan> <seconds> <out>
  const fs = require('fs'), path = require('path'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T), [, , file, sol, secs, out] = process.argv, d = JSON.parse(fs.readFileSync(file)), P = new Search(T, T.goals[d.goal], 1); let p = P.plan(d.genes.map(x => C.from(x))); P.start_ = P.root(); P.repair(p, Infinity, 0, 60)
  const T0 = p.T, opt = { log: +(process.env.LOG || 1), wide: +(process.env.WIDE || 1), found: q => { if (out) fs.writeFileSync(out, JSON.stringify({ goal: d.goal, seconds: q.T, genes: q.genes.map(x => C.to(x)), events: [], by: 'js', model: d.model, time: new Date().toISOString() })) } }; let r
  if (sol === '-') r = market(P, p, +secs, opt); else { const X = JSON.parse(fs.readFileSync(sol)); X.own = new Set(X.ownl); r = guide(P, p, X, +secs, opt) } console.log(hrs(T0), '->', hrs(r.p.T), 'h', r.stat.tried, 'tried', r.stat.ok, 'good')
}
