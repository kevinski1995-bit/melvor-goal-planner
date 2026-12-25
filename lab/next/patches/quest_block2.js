  /* Gear and upgrades that a long plan never gets, or late, though they would help its long blocks: also what comes from places that are closed today (a dungeon has to be cleared first, a boss asks for a ring). There is no price for those (unit, now: never), so no other kind of work sees them.
     What a piece saves is added up over all later blocks, what the way to it takes is worked out with the fights of that time (their experience is worth what the later training takes for it). The most promising ones are put in, one after the other, and stay when the plan gets shorter. Called again it goes on where it stopped. The best plan comes back */
  quest(p, secs) {
    const S = this.quest_ ||= { run: null, done: new Map(), stat: { rounds: 0, offers: 0, tried: 0, ok: 0 } }, end = Date.now() + 1000 * secs; S.p = p; S.until = end; do { S.run ||= this.quested(S); if (S.run.next().done) { S.run = null; if (!S.any) break } } while (Date.now() < end); return S.p
  }
  /* the pieces of quest: between two of them the prices are the ones from before. S.p: the best plan, which other kinds of work may have changed in between */
  *quested(S) {
    const T = this.T; S.any = false; S.stat.rounds++; S.p = this.bouts(S.p); let p = S.p, g = p.genes, W = this.credits(p); const N = g.length, by = new Map(), dur = k => p.snap[k + 1][0] - p.snap[k][0], grid = []
    const add = (id, z, k, v) => { let o = by.get(id); if (!o) by.set(id, o = { ...z, id, at: [], all: 0 }); o.at.push([k, v]); o.all += v }; for (const k of g.map((x, k) => k).filter(k => g[k].k === 'do' && dur(k) > 1.5e-4 * p.T).sort((a, b) => dur(b) - dur(a)).slice(0, 320)) { this.lacking(p, k, add); if (Date.now() > S.until) yield }
    for (const f of [0.012, 0.03, 0.055, 0.085, 0.12, 0.16, 0.21, 0.27, 0.34, 0.42, 0.52, 0.64, 0.78]) { const k = p.snap.findIndex(y => y[0] >= f * p.T); if (k > 0 && k < N && !grid.includes(k)) grid.push(k) } const l = [...by.values()].filter(o => o.all > Math.max(300, 1e-4 * p.T) && (S.done.get(o.id) || 0) < 2).sort((x, y) => y.all - x.all).slice(0, 150)
    for (const k of grid) {
      const st = p.snap[k][1]; this.during(st, () => { if (!this.byItem) this.sources(this.live(st), 'gp', 0); const memo = new Map(), gpc = Math.min(this.cg, this.costs(p, k).gp); for (const o of l) { let save = 0; for (const [j, v] of o.at) if (j >= k) save += v; if (!(save > Math.max(200, 5e-5 * p.T)) || o.best && save <= o.best[0]) continue; const w = o.o === undefined ? this.route(p, W, k, gpc, o.i, 1, memo) : this.uproute(p, W, k, gpc, o.o, memo); if (w && !(o.best && save - w.cost <= o.best[0])) o.best = [save - w.cost, k, w] } }); if (Date.now() > S.until) yield
    }
    const L = l.filter(o => o.best && o.best[0] > -0.001 * p.T).sort((x, y) => y.best[0] - x.best[0]).slice(0, 40); S.stat.offers = L.length; for (const o of L) { o.x = g[o.best[1]]; o.t = p.snap[o.best[1]][0] } p = g = W = null; by.clear()      // (its states take a lot of memory)
    for (const o of L) {
      const p = S.p, has = o.i === undefined ? st => st.own[o.o] : st => st.items[o.i] >= 1 - 1e-9; let k = p.genes.indexOf(o.x); if (k < 0) k = Math.max(0, Math.min(p.genes.length - 1, p.snap.findIndex(z => z[0] >= o.t))); if (has(p.snap[k][1])) continue
      S.stat.tried++; S.done.set(o.id, (S.done.get(o.id) || 0) + 1); const q = this.clone(p); q.genes.splice(k, 0, ...this.errands(o.best[2])); q.snap.length = Math.min(q.snap.length, k + 1); let y = this.repair(q, 1.03 * p.T, k, 300) ? q : null; const raw = y ? y.T : 0; if (y && y.T < 1.006 * p.T) y = this.excess(y, Math.min(20, Math.max(6, 3e-6 * p.T)))
      if (S.log) S.log(o, k, p, raw, y); if (y && this.score(y) < this.score(p) - 5) { S.p = y; S.any = true; S.stat.ok++; S.done.delete(o.id) } yield
    }
  }
  /* blocks that fight for a fixed time: until the experience they reach, or better gear would not make them any shorter */
  bouts(p) {
    const q = this.plan(p.genes.map((x, k) => {
      if (x.k !== 'do' || x.u[0] !== 'sec' || x.u[1] === 1 || x.a === 'AGI') return x; const a = this.act(x.a); if (a.kind !== 'combat') return x; const A = p.snap[k][1].xp, B = p.snap[k + 1][1].xp; let s = -1, m = 1000
      for (const [y] of this.T.styles[a.style].gain) if (y !== this.HP && B[y] - A[y] > m && this.gXp[y] > A[y]) { m = B[y] - A[y]; s = y } return s < 0 ? x : { ...x, u: ['xp', s, B[s] >= this.gXp[s] - 0.01 ? this.gXp[s] : B[s] * (1 - 1e-10)] }
    })); return q.genes.some((x, k) => x !== p.genes[k]) && this.repair(q, p.T + 60, 0, 30) && this.score(q) < this.score(p) + 30 ? q : p
  }
  /* seconds that each piece of gear and each upgrade that is not there would save in block k: add(id, { i } | { o }, k, seconds) */
  lacking(p, k, add) {
    const T = this.T, x = p.genes[k], st = p.snap[k][1], a = x.a === 'AGI' ? this.course : this.tier(st, x.a), D = p.snap[k + 1][0] - p.snap[k][0]; if (a.kind === 'combat') {
      const lv = this.levels(st).slice(), at = T.styles[a.style].at, eq = this.worn(st).slice(), has = new Set(eq), val = l => { const r = this.fight(st, a, lv, l, undefined, this.finite, x.c); return typeof r === 'string' ? 0 : this.worth(a, r, x.u) / (1 + Math.min(1, r.need ? r.need * this.cf : 0)) }, v = val(eq); if (!(v > 0)) return
      for (let n = 0; n < T.eq.length; n++) { const e = T.eq[n]; if (has.has(n) || st.items[e.i] >= 1 - 1e-9 || e.atype && e.atype !== at || e.reqs.some(([z, q]) => !(q <= (lv[this.cs.indexOf(z)] ?? 1)))) continue; const z = val([...eq, n].sort((x, y) => x - y)); if (z > v * 1.001) add('i' + e.i, { i: e.i }, k, D * (1 - v / z)) } return
    }
    if (x.a === 'AGI' && !this.lap(st)) return; const gear = this.gearFor(st, a, x.c || 0, x.u), b = { u: x.u, a, c: x.c || 0 }, s = this.copy(st), v = this.gain(b, s, gear), seen = new Set(), gl = a.combos && a.combos[b.c] && a.combos[b.c].gl; if (!(v > 0)) return
    for (const q of a.gear || []) { if (s.items[q[0]] >= 1 - 1e-9 || seen.has(q[0]) || gl && q[1] === 'Gloves' || !q[3].every(y => y[0] === 2 || this.has(st, y))) continue; seen.add(q[0]); const back = this.lend(s, { i: q[0] }), z = this.gain(b, s, [...gear.filter(y => y[1] !== q[1]), q]); back(); if (z > v * 1.0005) add('i' + q[0], { i: q[0] }, k, D * (1 - v / z)) }
    if (x.a !== 'AGI') for (const o of this.boostList(a)) { const y = T.boosts[o]; if (s.own[o] || s.bt[o] & 128 || !y.ok || this.noBuy[o] || y.kind === 'agility' || y.key.startsWith('astro:')) continue; const back = this.lend(s, { o }), z = this.gain(b, s, gear); back(); if (z > v * 1.0005) add('o' + o, { o }, k, D * (1 - v / z)) }      // (obstacles and constellations have moves of their own)
  }
  /* the skill a fight is there for, and what the training from block k on still takes for each of them: { X: experience, D: seconds }, low(k, i): so much of item i is there at block k and nobody needs it later */
  chiefly(a) { let s = -1, m = 0; for (const [y, w] of this.T.styles[a.style].gain) if (y !== this.HP && w > m) { m = w; s = y } return s }
  credits(p) {
    const N = p.genes.length, X = this.cs.map(() => new Float64Array(N + 1)), D = this.cs.map(() => new Float64Array(N + 1)); for (let k = N - 1; k >= 0; k--) { this.cs.forEach((s, n) => { X[n][k] = X[n][k + 1]; D[n][k] = D[n][k + 1] }); const x = p.genes[k]; if (x.k !== 'do' || x.a === 'AGI') continue; const a = this.act(x.a), n = a.kind === 'combat' ? this.cs.indexOf(this.chiefly(a)) : -1; if (n >= 0) { X[n][k] += p.snap[k + 1][1].xp[this.cs[n]] - p.snap[k][1].xp[this.cs[n]]; D[n][k] += p.snap[k + 1][0] - p.snap[k][0] } } const m = new Map(), low = (k, i) => { let l = m.get(i); if (!l) { m.set(i, l = new Float64Array(N + 1)); let v = Infinity; for (let j = N; j >= 0; j--) l[j] = v = Math.min(v, p.snap[j][1].items[i]) } return l[k] }; return { X, D, low }
  }
  /* what the requirements rq ask for at block k: { cost, steps, lv: levels that are trained first }, null: no way */
  askings(p, W, k, gpc, rq, memo, deep, seen) {
    const st = p.snap[k][1], steps = [], lv = []; let cost = 0; for (const q of rq) { if (this.has(st, q)) continue; if (q[0] === 2) { const w = this.route(p, W, k, gpc, q[1], q[2], memo, deep + 1, seen); if (!w) return null; cost += w.cost; steps.push(...w.steps); continue } const t = q[0] === 0 ? this.train_t(st, q[1], q[2]) * (this.gXp[q[1]] >= q[2] - 1 ? 0.3 : 1) : this.ulock(st, [q]); if (!(t < 1e15)) return null; cost += t; if (q[0] === 0) lv.push([q[1], q[2]]) } return { cost, steps, lv }
  }
  /* the quickest way to n pieces of item i at block k, also through what is closed at the moment: { cost: seconds, steps: [{ gene } | { a: fight, at: place, i, n, secs, net }] }, null: none */
  route(p, W, k, gpc, i, n, memo, deep = 0, seen = new Set()) {
    const st = p.snap[k][1], T = this.T; if (st.items[i] >= n - 1e-9) return { cost: 0, steps: [] }; if (deep > 7 || seen.has(i)) return null; const id = i + '|' + n; if (memo.has(id)) return memo.get(id); const S = new Set(seen).add(i), ask = rq => this.askings(p, W, k, gpc, rq, memo, deep, S); let best = null
    if (this.shop.has(i)) { const [, gp, q, rq, cost] = this.shop.get(i), m = Math.ceil(n / q), y = ask(rq); if (y) { let c = gp * gpc * m + 1 + y.cost; const steps = [...y.steps]; for (const [j, x] of cost) { const miss = x * m - W.low(k, j), u = this.unit(j); if (!(miss > 0)) continue; if (this.mat[j]) c += miss * this.mat[j] * gpc; else if (u < 1e15) c += miss * u; else { const w = this.route(p, W, k, gpc, j, x * m, memo, deep + 1, S); if (!w) { c = Infinity; break } c += w.cost; steps.push(...w.steps) } } if (c < 1e15) best = { cost: c, steps: [...steps, { gene: { k: 'item', i, ...(n > 1 ? { n } : {}) } }] } } }
    const u = this.unit(i); if (u < 1e15 && !(best && best.cost <= u * n)) { let b = null; for (const z of this.src(st, 'item', i)) if (z[0].kind !== 'combat' && (!b || z[1] < b[1])) b = z; if (b && b[1] * n < 1e15) best = { cost: b[1] * n + this.ulock(st, b[2]), steps: [{ gene: this.do(b, ['have', i, n]) }] } }
    for (const a of this.byItem.get(i) || []) {
      if (a.event) continue; const y = ask(a.reqs); if (!y) continue; const lv = this.levels(st).slice(); for (const [s, x] of y.lv) { const z = this.cs.indexOf(s); if (z >= 0) lv[z] = Math.max(lv[z], this.level(x)) } const eq = this.worn(st).slice(); for (const q of a.reqs) { const e = q[0] === 2 ? T.eq.findIndex(e => e.i === q[1]) : -1; if (e >= 0 && !eq.includes(e)) eq.push(e) } const r = this.fight(st, a, lv, eq.sort((x, y) => x - y), undefined, this.finite, 0), f = typeof r === 'string' ? 0 : this.item(r, i); if (!(f > 0)) continue
      const secs = n / f, s = this.chiefly(a), z = this.cs.indexOf(s), dx = z < 0 ? 0 : Math.min(W.X[z][k], this.xpr(a, r, s) * secs), net = Math.max(0.05 * secs, secs * (1 + (r.need || 0) * Math.min(this.cf, 0.05)) - Math.min(secs, dx > 0 ? dx * W.D[z][k] / W.X[z][k] : 0)); if (!best || net + y.cost < best.cost) best = { cost: net + y.cost, steps: [...y.steps, { a, at: a.key.slice(0, a.key.lastIndexOf(':')), i, n, secs, net }] }
    }
    if (best) {      // one place gives several things in the time that the rarest of them takes, and what two of the steps ask for is fetched once
      const o = [], top = new Map(); let c = best.cost; for (const z of best.steps) { if (z.a ? o.some(y => y.at === z.at && y.i === z.i) : o.some(y => y.gene && y.gene.i === z.gene.i && y.gene.g === z.gene.g)) { c -= z.net || 0; continue } o.push(z); if (z.a) { const y = top.get(z.at); if (y) c -= Math.min(y.net, z.net); if (!y || y.net < z.net) top.set(z.at, z) } } best = { cost: Math.max(0, c), steps: o }
    } if (!deep) memo.set(id, best); return best
  }
  /* the same for upgrade o */
  uproute(p, W, k, gpc, o, memo) {
    const st = p.snap[k][1], c = this.bill(st, o), y = this.askings(p, W, k, gpc, this.T.boosts[o].reqs, memo, 0, new Set()); if (!y) return null; let cost = 5 + c.gp * gpc + y.cost; for (const [i, n] of c.cost) cost += Math.max(0, n - W.low(k, i)) * (this.mat[i] ? this.mat[i] * gpc : this.unit(i)); return cost < 1e15 ? { cost, steps: [...y.steps, { gene: { k: 'buy', g: o } }] } : null
  }
  /* the blocks of such a way. Things from one place in a row: the quick ones first */
  errands(w) {
    const l = w.steps.map(z => z.gene ? { x: z.gene } : { x: { k: 'do', a: z.a.key, c: 0, u: ['have', z.i, z.n], p: 1 }, at: z.at, t: z.secs }), o = []; for (let n = 0; n < l.length;) { let m = n + 1; if (l[n].at !== undefined) while (m < l.length && l[m].at === l[n].at) m++; o.push(...l.slice(n, m).sort((x, y) => x.t - y.t)); n = m } return o.map(z => ({ ...z.x }))
  }
