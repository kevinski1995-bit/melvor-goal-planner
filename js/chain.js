'use strict'
/* Plans for goals with many parts: one part after the other, each searched from the state that the parts before it have reached, then everything together.
   node chain.js goal [seconds per part] [seed] [seconds for the whole plan]      the result goes to runs/plans if it is better */
const fs = require('fs'), path = require('path'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js')
/* one part of a large goal: what it brings for the other parts (experience in their skills, money) counts at the price it has there */
class Part extends Search {
  credit(p) { const w = this.worth_, e = p.snap[p.genes.length]?.[1], b = this.start_; if (!w || !e) return 0; let c = 0; for (const [s, x, y] of w.xp) if (b.xp[s] < x) c += y * (Math.min(e.xp[s], x) - b.xp[s]); if (w.gp) c += w.gp * Math.max(0, this.funds(e) - this.f0); return Math.min(c, 0.5 * p.T) }      // never a reason to do more than the part needs
  score(p) { return p.T + this.block * p.genes.length - this.credit(p) }
  repair(p, limit = Infinity, from, fixes) { return super.repair(p, limit === Infinity ? limit : limit + 1.5 * Math.max(0, this.last_ || 0) + 0.2 * Math.abs(limit), from, fixes) }
  mutate(p) { this.last_ = this.credit(p); return super.mutate(p) }
}
class Chain {
  constructor(T, goal, seed) { this.T = T; this.goal = goal; this.seed = seed; this.S = new Search(T, goal, seed); this.log = 0; this.gear = new Uint8Array(T.items.length); for (const e of T.eq) this.gear[e.i] = 1; for (const i of T.gearitems || []) this.gear[i] = 1 }
  /* parts of the goal in steps of levels; a skill that needs others (or all fights) comes in any order: its own search trains what it lacks */
  parts(tiers) {
    const P = this.S, R = P.rng, l = []; let lo = 0
    for (const L of tiers) { const z = []; for (const [s, x] of this.goal.xp) { const y = Math.min(x, L >= 99 ? x : P.X(L) + 1e-6); if (y > lo) z.push([R.next() + this.late(s) * (R.next() < 0.85), s, y]) } z.sort((a, b) => a[0] - b[0]); l.push(...z.map(q => ({ xp: [[q[1], q[2]]] }))) } return l
  }
  late(s) { const P = this.S, n = this.T.skills[s].slice(8); return P.cs.includes(s) ? s === P.STR || s === P.ATT ? 2 : s === P.PRAY || s === P.SLAY || s === P.HP ? 4 : 3 : n === 'Summoning' ? 1.5 : n === 'Township' ? 9 : ['Astrology', 'Agility', 'Thieving'].includes(n) ? 0 : 0.5 }      // fights with what the other skills can make
  piece(st, part, secs, seed, from = null) {      // best plan for one part from state st: [genes, end state, seconds]
    const g = { xp: [], items: [], gp: 0, mxp: [], buy: this.goal.buy, lost: [], ...part }; const Q = new Part(this.T, g, seed, st); Q.t0 = this.now || 0; if (this.goal.mxp.length) Q.mgoal = this.goal.mxp; Q.f0 = Q.funds(st); if (this.prices) Q.worth_ = { xp: this.goal.xp.filter(z => !part.xp?.some(y => y[0] === z[0]) && this.prices[this.T.skills[z[0]]]).map(z => [z[0], z[1], 0.8 * this.prices[this.T.skills[z[0]]]]), gp: this.rest > 3 ? 0.5 * Math.min(Q.cg, 1e-2) : 0 }; if (Q.done(st)) return [[], st, 0]
    for (const [i, q] of this.goal.items) Q.keep[i] = Math.max(q, Q.keep[i]); let p = null; if (from) { p = Q.plan(from); if (!Q.repair(p, Infinity, 0, 60)) return null; Q.last_ = 0; p = Q.anneal(p, secs, Q.rng.of([0.003, 0.02, 0.06])) } else p = Q.race(secs, 1500, 12); if (!p) return null; const e = p.snap.at(-1)[1]
    const n = p.genes.length - 1, z = g.xp.find(z => p.snap[n][1].xp[z[0]] < z[1] - 1e-6) || g.xp[0], u = z ? ['xp', z[0], z[1]] : ['sec', 0, p.snap[n + 1][0] - p.snap[n][0]]; return [p.genes.map((x, k) => x.k === 'do' && (x.u[0] === 'goal' || k === n) ? { ...x, u } : x), Q.copy(e), p.T, Q.score(p)]      // the last block stops as soon as the part is done, whatever it was meant for
  }
  /* the cheapest next step first: every skill waits with its next level, the one that costs least time from here is done (costs only fall while others are done,
     so a price from earlier is a good guess and only the cheapest one has to be looked at again) */
  /* a goal with masteries: the plan for the same levels without them, then the masteries skill by skill */
  onto(genes, secs, noise = 0.3) {
    const P = this.S, G = P.goal; P.mgoal = G.mxp; P.goal = { ...G, mxp: [] }; let p; try { p = P.plan(genes); if (!P.repair(p, Infinity, 0, 300)) return null } finally { P.goal = G } return this.greedy(secs, [99], noise, p)
  }
  greedy(secs, tiers, noise = 0.3, base = null) {      // base: a plan that is continued
    const T = this.T, P = this.S, R = P.rng, N = [], look = secs / 3; const paid = {}; let st = base ? base.snap.at(-1)[1] : P.start_, genes = base ? base.genes.slice() : [], t = base ? base.snap.at(-1)[0] : 0, n = 0
    const next = (s, x) => { const L = tiers.find(L => (L >= 99 ? x : P.X(L) + 1e-6) > st.xp[s] + 1); return L === undefined ? null : { s, x, to: L >= 99 ? x : Math.min(x, P.X(L) + 1e-6), at: -1, cost: 0, f: Math.exp(noise * (R.next() * 2 - 1)) } }
    for (const [s, x] of this.goal.xp) { const z = next(s, x); if (z) N.push(z) }
    const M = new Map(); for (const [m, x] of this.goal.mxp) { const s = T.mskill[m]; if (!M.has(s)) M.set(s, []); M.get(s).push([m, x]) } const want = z => z.m ? { mxp: z.m } : { xp: [[z.s, z.to]] }, after = z => { const y = z.m ? null : next(z.s, z.x); if (y) N.push(y); else if (!z.m && M.has(z.s)) N.push({ s: z.s, m: M.get(z.s), at: -1, cost: 0, f: 1 }) }
    for (const s of M.keys()) if (!N.some(z => z.s === s)) N.push({ s, m: M.get(s), at: -1, cost: 0, f: 1 })      // the masteries of a skill come after its last level
    while (N.length) {
      this.rest = N.length; this.now = t; N.sort((a, b) => a.cost * (a.cost > 0 ? a.f : 1) - b.cost * (b.cost > 0 ? b.f : 1)); const z = N[0]; if (z.fail > 5) return null
      if (z.m ? z.m.every(([m, x]) => st.mxp[m] >= x - 1e-6) : st.xp[z.s] >= z.to - 1) { N.shift(); after(z); continue }
      if (z.at !== n) { const r = this.piece(st, want(z), look, this.seed * 1000 + R.int(999)); z.at = n; if (r) { z.cost = r[3]; z.r = r } else { z.cost = z.cost * 2 + 1e6; z.r = null; z.fail = (z.fail || 0) + 1 } continue }
      let r = this.piece(st, want(z), secs, this.seed * 1000 + R.int(999)); if (!r || z.r && z.r[3] < r[3]) r = z.r; if (!r) { z.at = -1; continue }
      if (this.log) console.log(`${(t / 3600).toFixed(1).padStart(8)} h  ${T.skills[z.s].slice(8)} ${z.m ? 'Masteries' : P.level(z.to)}  ${(r[2] / 3600).toFixed(2)} h  ${r[0].length} blocks`)
      if (genes.length) genes.push({ k: 'cut' }); if (!z.m && z.to >= z.x - 1) paid[T.skills[z.s]] = Math.min(1, r[2] / Math.max(1, z.to - st.xp[z.s])); genes.push(...r[0]); st = r[1]; t += r[2]; n++; N.shift(); after(z)
    } this.sum = t; this.paid = paid; return genes
  }
  /* a stretch of a finished plan, annealed alone: it has to end with at least the same experience, money and every item that is needed later, so the rest can go on as before */
  stretch(p, secs, log = 0) {
    const T_ = this.T, P = this.S, R = P.rng, G = p.genes, n = G.length, len = Math.min(n, R.of([8, 15, 25, 40, 60])); let k = P.byTime(p), i = Math.max(0, Math.min(n - len, k - R.int(len))), j = i + len; const st = p.snap[i][1], en = p.snap[j][1], T0 = p.snap[i][0], D = p.snap[j][0] - T0, later = P.later(G, j), end = j === n
    const goal = { xp: [], items: [], gp: 0, mxp: [], buy: this.goal.buy, lost: [] }; for (let s = 0; s < P.nS; s++) { const want = end ? P.gXp[s] || 0 : Math.min(en.xp[s], Math.max(P.gXp[s] || 0, P.X(99) + 1e-6)); if (want > st.xp[s] * (1 + 1e-9) + 1) goal.xp.push([s, want * (1 - 1e-9)]) } if (end) { goal.items = this.goal.items; goal.gp = this.goal.gp } else { for (let x = 0; x < P.nI; x++) if (later[x] && en.items[x] > 1e-6) goal.items.push([x, en.items[x] * (1 - 1e-6)]); else if (this.gear[x] && en.items[x] >= 1 && st.items[x] < 1) goal.items.push([x, 1]); goal.gp = P.funds(en) * 0.999 }
    for (const [m, x] of this.goal.mxp) { const y = end ? x : Math.min(x, en.mxp[m]); if (y > st.mxp[m] + 1) goal.mxp.push([m, y * (1 - 1e-9)]) }
    if (!goal.xp.length && !goal.items.length && !goal.mxp.length) return p; const Q = new Search(this.T, goal, R.int(1e9), P.copy(st)); Q.t0 = T0; if (this.goal.mxp.length) Q.mgoal = this.goal.mxp; let q = Q.plan(G.slice(i, j)); if (!Q.repair(q, Infinity, 0, 20)) return p
    const t1 = q.T; q = Q.anneal(q, secs, R.of([0.002, 0.01, 0.04])); if (!(q.T < Math.min(t1, D) - 1)) return p; const m = q.genes.length - 1; if (m < 0) return p
    const new_ = q.genes.map((x, y) => { if (x.k !== 'do' || y < m && x.u[0] !== 'goal') return x; const a = q.snap[y][1], z = goal.xp.find(z => a.xp[z[0]] < z[1] - 1e-6 && (x.u[0] === 'goal' || y === m) && Q.act(x.a).skill === z[0]); return { ...x, u: z ? ['xp', z[0], z[1]] : Q.earns(x.u) ? ['gp', 0, Q.funds(q.snap[y + 1][1]) * (1 - 1e-9)] : ['sec', 0, q.snap[y + 1][0] - q.snap[y][0]] } })
    const e2 = q.snap[m + 1][1]; if (!end) for (let b = 0; b < P.nB; b++) if (en.own[b] && !e2.own[b] && T_.boosts[b].kind !== 'auto' && (T_.boosts[b].kind !== 'agility' || !T_.boosts[b].group)) new_.push({ k: 'buy', g: b })      // what was bought stays bought
    const w = P.clone(p); w.genes.splice(i, len, ...new_); if (!P.repair(w, p.T - 1, i, 12)) { if (log > 1) console.log('    stretch', i, len, (D / 3600).toFixed(1), (q.T / 3600).toFixed(1), 'rest', w.why?.kind, this.T.items[w.why?.what] || ''); return p }
    if (log) console.log(`    stretch ${i}+${len} ${(D / 3600).toFixed(1)} -> ${(q.T / 3600).toFixed(1)} h   plan ${(w.T / 3600).toFixed(1)}`); if (P.score(w) < P.score(p)) { this.swap = [G.slice(i, j), new_]; return w } return p
  }
  /* single changes tried on the whole plan, only gains are kept: leave a block out, cut it short, or any move of the search. In long plans much is left over from earlier versions of the later parts. Returns [plan, changes made] */
  /* blocks that run for a fixed time but train a skill of the goal: until the experience they reach, so that they end sooner when it comes from elsewhere */
  aims(p) {
    const P = this.S, q = P.clone(p); let c = 0; p.genes.forEach((x, k) => { if (x.k !== 'do' || x.u[0] !== 'sec' || x.u[1] || x.a === 'AGI') return; const a = P.act(x.a), s = a.skill, y = p.snap[k + 1][1].xp[s]; if (a.kind !== 'combat' && P.gXp[s] > 0 && y > p.snap[k][1].xp[s] + 1) { q.genes[k] = { ...x, u: ['xp', s, y * (1 - 1e-9)] }; c++ } }); return c && P.repair(q, p.T + 60, 0, 15) ? q : p
  }
  /* what differs between two lists of blocks, as [[old part, new part]]; nothing if it is too long to be put into another plan */
  diff(A, B) { let i = 0, a = A.length, b = B.length; while (i < a && i < b && A[i] === B[i]) i++; while (a > i && b > i && A[a - 1] === B[b - 1]) { a--; b-- } if (i === a) { if (a < A.length) { a++; b++ } else if (i) i-- } return a - i < 60 ? [[A.slice(i, a), B.slice(i, b)]] : [] }
  whole(p, secs, share = 0.6, log = 0, near = 0.8) {
    const P = this.S, R = P.rng, t0 = Date.now(), done = []; let n = 0; if (R.next() < 0.7) p = this.aims(p)
    while (Date.now() - t0 < secs * 1000) {
      if (n % 40 === 0) P.look(p, near && R.next() < near ? (R.next() < 0.5 ? R.int(p.genes.length) : P.byTime(p)) : null)
      n++; let q, from, m = 'out'; if (R.next() < share) {
        const w = P.win, k = R.next() < 0.7 ? w ? Math.min(p.genes.length - 1, w[0] + R.int(w[1] - w[0])) : R.int(p.genes.length) : Math.max(0, P.byTime(p)), x = p.genes[k], D = p.snap[k + 1][0] - p.snap[k][0]; q = P.clone(p); from = k; if (x.k === 'do' && D > 1800 && R.next() < 0.4) { q.genes[k] = P.bit(x, D * R.of([0.3, 0.5, 0.8, 0.9])); m = 'short' } else q.genes.splice(k, 1)
      } else { const z = P.mutate(p); if (!z) continue; [m, q, from] = z }
      const A = p.genes, B = q.genes.slice(); if (!P.repair(q, p.T - 1, Math.min(from, q.snap.length - 1), m === 'ruin' || m === 'style' ? 40 : 15)) continue; const g = P.clean(q); if (g.length < q.genes.length) { const r = P.plan(g); if (P.repair(r, p.T - 1, 0, 5) && P.score(r) <= P.score(q)) q = r } if (!(P.score(q) < P.score(p) - 1e-6)) continue
      done.push(...this.diff(A, B))
      if (log) console.log(`   ${((Date.now() - t0) / 1000).toFixed(0)} s ${m} ${((p.T - q.T) / 3600).toFixed(2)} -> ${(q.T / 3600).toFixed(1)}`); p = q
    } P.look(p); this.S.tries += n; return [p, done]
  }
  /* many workers on one plan: whoever finds a better stretch stores the plan at once, the others put their own finds into it. read() -> genes if the stored plan has changed since the last read, write(plan) -> stored? (only if better and nothing has changed) */
  together(p, secs, read, write, slice = 1, mix = [0.2, 0.6]) {      // slice: shorter turns when there is little time; mix: share of single blocks tuned, share of single changes in the rest
    const P = this.S, t0 = Date.now(), key = g => JSON.stringify([g.k, g.a, g.c, g.g, g.i, g.n, g.u, g.m, g.x, g.l, g.e, g.f]); let mine = []
    for (; ;) {
      const l = read(); if (l) {
        let q = P.plan(l); if (P.repair(q, Infinity, 0, 60)) {
          for (const [a, b] of mine) { const A = a.map(key), Q = q.genes.map(key), i = Q.findIndex((_, i) => A.every((x, n) => Q[i + n] === x)); if (i < 0) continue; const w = P.clone(q); w.genes.splice(i, a.length, ...b); if (P.repair(w, q.T - 1, i, 15) && P.score(w) < P.score(q)) q = w }
          if (P.score(q) < P.score(p)) p = q
        }
      }
      if (mine.length && write(p)) mine = []; if (Date.now() - t0 > secs * 1000) return p
      if (P.rng.next() < mix[0]) { this.S.look(p); const t1 = Date.now(); while (Date.now() - t1 < 6000 * slice) { const k = P.byTime(p, g => g.k === 'do'), q = k < 0 ? null : P.tune(p, k, (a, b) => mine.push(...this.diff(a, b))); if (q) p = q } continue }
      if (P.rng.next() < mix[1]) { const [q, l] = this.whole(p, 6 * slice); p = q; mine.push(...l) } else { this.swap = null; const q = this.stretch(p, P.rng.of([2, 4, 8]) * slice); if (q !== p) { p = q; mine.push(this.swap) } }
    }
  }
  /* a finished plan, part by part: one to three neighbouring parts are searched again from the state they start in, the rest is played after them */
  improve(p, secs, log = 0) {
    const P = this.S, R = P.rng, t0 = Date.now(); let n = 0, ok = 0; this.rest = 9
    while (Date.now() - t0 < secs * 1000) {
      if (!this.pure || R.next() < 0.5) { p = this.stretch(p, 4, log); continue }
      const G = p.genes, C = [-1]; G.forEach((g, k) => { if (g.k === 'cut') C.push(k) }); C.push(G.length); const w = []; for (let k = 0; k + 1 < C.length; k++) w.push(p.snap[C[k + 1]][0] - p.snap[C[k] + 1][0] + 60)
      let r = R.next() * w.reduce((a, b) => a + b, 0), k = 0; while (k < w.length - 1 && (r -= w[k]) > 0) k++; const m = R.of([1, 1, 2, 3]), i = C[k] + 1, k1 = Math.min(C.length - 1, k + m), j = C[k1], T0 = p.snap[i][0], D = p.snap[j][0] - T0; n++
      const st = p.snap[i][1], en = p.snap[j][1], seg = G.slice(i, j).filter(g => g.k !== 'cut'), xp = new Map(); for (const g of G.slice(i, j)) if (g.k === 'do' && g.u[0] === 'xp') xp.set(g.u[1], Math.max(xp.get(g.u[1]) || 0, g.u[2])); let goals = [...xp].filter(z => st.xp[z[0]] < z[1]); if (!goals.length) continue
      const last = new Set(); for (let q = k; q < k1; q++) for (let y = C[q + 1] - 1; y > C[q]; y--) if (G[y].k === 'do' && G[y].u[0] === 'xp') { last.add(G[y].u[1]); break } goals = goals.filter(z => last.has(z[0])); if (!goals.length) continue      // what each part was for
      this.now = T0; const x = this.piece(P.copy(st), { xp: goals }, Math.min(12, 1.5 + D / 72000) * m, this.seed * 7919 + n, R.next() < 0.7 ? seg : null); const say = w => log > 1 && console.log('   ', w, goals.map(z => this.T.skills[z[0]].slice(8) + ' ' + P.level(z[1])).join(', '), (D / 3600).toFixed(1), x ? (x[2] / 3600).toFixed(1) : ''); if (!x || !x[0].length) { say('none'); continue }
      const q = P.clone(p); q.genes.splice(i, j - i, ...x[0]); if (!P.repair(q, p.T - 1, i, 25)) { say('rest ' + q.why?.kind + ' ' + (this.T.items[q.why?.what] || '') + ' at ' + (q.why?.k - i)); continue } if (P.score(q) < P.score(p) - 1e-6) { ok++; p = q }
      if (log) console.log(`   ${((Date.now() - t0) / 1000).toFixed(0)} s  ${(p.T / 3600).toFixed(1)} h  ${ok}/${n}  ${goals.map(z => this.T.skills[z[0]].slice(8) + ' ' + P.level(z[1])).join(', ')}  ${(D / 3600).toFixed(1)} -> ${(x[2] / 3600).toFixed(1)} h`)
    } return p
  }
  build(secs, tiers, order = this.parts(tiers)) {
    const T = this.T; let st = this.S.start_, genes = [], t = 0; const open = order.slice(); let n = 0
    while (open.length) { this.now = t;
      const part = open.shift(), r = this.piece(st, part, secs, this.seed * 1000 + n++); if (!r) { if ((part.tries = (part.tries || 0) + 1) > 3) return null; open.splice(Math.min(3, open.length), 0, part); continue }
      if (this.log && r[2] > 0) console.log(`${(t / 3600).toFixed(1).padStart(8)} h  ${part.xp ? T.skills[part.xp[0][0]].slice(8) + ' ' + this.S.level(part.xp[0][1]) : JSON.stringify(part)}  ${(r[2] / 3600).toFixed(2)} h  ${r[0].length} blocks`)
      if (genes.length && r[0].length) genes.push({ k: 'cut' }); genes.push(...r[0]); st = r[1]; t += r[2]
    } this.sum = t; return genes
  }
}
module.exports = { Chain }
if (require.main === module) {
  const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), g = process.argv[2], secs = +process.argv[3] || 4, seed = +process.argv[4] || 1, C = new Chain(T, T.goals[g], seed), V = new Conv(T), t0 = Date.now(); C.log = 1
  const tiers = (process.env.TIERS || '99').split(',').map(Number), pf = path.join(__dirname, '../runs/prices.json'); if (process.env.PRICES !== '0' && fs.existsSync(pf)) C.prices = JSON.parse(fs.readFileSync(pf))[g]?.paid; const stored = process.env.STORED && JSON.parse(fs.readFileSync(path.join(__dirname, '../runs/plans', g + '.json'))).genes.map(x => V.from(x)), genes = stored || (process.env.ORDER ? C.build(secs, tiers) : C.greedy(secs, tiers)); if (!genes) { console.log('no chain'); process.exit() }  console.log('chain', (C.sum / 3600).toFixed(1), 'h', genes.length, 'blocks', ((Date.now() - t0) / 1000).toFixed(0), 's')
  const P = C.S; let p = P.plan(genes); if (!P.repair(p, Infinity, 0, 3000)) { console.log('whole plan', P.why || p.why); process.exit() } console.log('whole', (p.T / 3600).toFixed(1), 'h', p.genes.length, 'blocks')
  if (+process.env.IMPROVE) p = C.improve(p, +process.env.IMPROVE, +process.env.LOG || 1); if (+process.argv[5]) p = P.anneal(p, +process.argv[5], 0.003, 20); const q = P.plan(p.genes); if (!P.repair(q, Infinity, 0, 60)) { console.log('check', q.why); process.exit() }
  const file = path.join(__dirname, '../runs/plans', g + '.json'); let old = null; try { old = JSON.parse(fs.readFileSync(file)) } catch { } console.log(g, (q.T / 3600).toFixed(1), 'h', q.genes.length, 'blocks, stored', old && (old.seconds / 3600).toFixed(1))
  if (!old || q.T < old.seconds - 1e-6) { fs.writeFileSync(file + '.tmp' + process.pid, JSON.stringify({ goal: g, seconds: q.T, genes: q.genes.map(x => V.to(x)), events: V.events(P, q), way: V.way(P, q), by: 'js', model: modelOf(T.goals[g]), time: new Date().toISOString() })); fs.renameSync(file + '.tmp' + process.pid, file); console.log('stored') }
}
