'use strict'
/* Local search over whole plans (simulated annealing). Every change is repaired by backward chaining, so all accepted plans run in the game. */
const { Planner } = require('./planner.js')
const { Short, BIG } = require('./core.js')
const MOVES = { drop: 18, move: 14, source: 14, amount: 16, split: 8, tool: 8, wear: 5, outfit: 3, train: 6, variant: 8, join: 5, trim: 3, style: 4, ruin: 4, pool: 3, arm: 5, tabs: 8, mix: 4, ord: 4, invest: 4, slots: 3, trade: 3, guard: 2, side: 2, look: 2, hoist: 8, shun: 8, drill: 6 }
const MIX = [0.1, 0.6, 0.04, 1]      // strive: share of the time for lines of their own at first, at most, more for each job without a gain; 1: every other job is annealing, with longer and longer turns
const SPARES = new Set(['guard', 'side', 'look', 'tool', 'wear', 'outfit', 'arm', 'tabs'])      // moves after which less food, ore or ammunition may be needed than earlier blocks have made
const NAMES = Object.keys(MOVES), TOTAL = NAMES.reduce((s, m) => s + MOVES[m], 0)
const NONE = []      // (nobody changes it)
const HERE = () => true      // everything at hand, but only what the player may use by now
const OPEN = Object.assign(() => true, { open: true })      // everything at hand, see fight
/* Several versions of a plan: V is the one that all of them started from, A and X are what became of it in two places. Steps are the same when they say the same (gist) */
const gist = g => JSON.stringify([g.k, g.a, g.c, g.g, g.i, g.n, g.u, g.m, g.x, g.l, g.e, g.f, g.h, g.s, g.q, g.d, g.sd, g.w, g.b])
const ids = (...L) => { const m = new Map(); return L.map(l => Int32Array.from(l, g => { const k = gist(g); let n = m.get(k); if (n === undefined) m.set(k, n = m.size); return n })) }
const pairs = (a, b) => {      // place in b of every element of a that both have in the same order, -1 = none
  const n = a.length, m = b.length, out = new Int32Array(n).fill(-1); let lo = 0, hi = 0; while (lo < n && lo < m && a[lo] === b[lo]) { out[lo] = lo; lo++ } while (hi < n - lo && hi < m - lo && a[n - 1 - hi] === b[m - 1 - hi]) { out[n - 1 - hi] = m - 1 - hi; hi++ }
  const N = n - lo - hi, M = m - lo - hi, W = M + 1, L = new Uint16Array((N + 1) * W); for (let i = N - 1; i >= 0; i--) for (let j = M - 1; j >= 0; j--) L[i * W + j] = a[lo + i] === b[lo + j] ? L[(i + 1) * W + j + 1] + 1 : Math.max(L[(i + 1) * W + j], L[i * W + j + 1])
  for (let i = 0, j = 0; i < N && j < M;) if (a[lo + i] === b[lo + j]) { out[lo + i] = lo + j; i++; j++ } else if (L[(i + 1) * W + j] >= L[i * W + j + 1]) i++; else j++; return out
}
const edits = (A, V, X) => {      // [name of the place, from, to, instead, the other one has changed it too]
  const [a, v, x] = ids(A, V, X), va = pairs(v, a), vx = pairs(v, x), out = [], N = V.length; let l = -1, bad = false
  for (let r = 0; r <= N; r++) {      // from one element that all three have to the next
    if (r < N && (va[r] < 0 || vx[r] < 0)) continue; const a0 = l < 0 ? 0 : va[l] + 1, a1 = r < N ? va[r] : A.length, x0 = l < 0 ? 0 : vx[l] + 1, x1 = r < N ? vx[r] : X.length, same = (p, p0, p1, q, q0, q1) => { if (p1 - p0 !== q1 - q0) return false; for (let k = 0; k < p1 - p0; k++) if (p[p0 + k] !== q[q0 + k]) return false; return true }
    if (!same(x, x0, x1, v, l + 1, r) && !same(x, x0, x1, a, a0, a1)) out.push([`${l}:${r}`, a0, a1, X.slice(x0, x1), !same(a, a0, a1, v, l + 1, r)]); l = r
  } return out
}
const MEEK = [2, 2, 2, 8, 6, 10, 6, 6, 8, 8, 10]      // the same wish of a variant (lam), but with little food
class Search extends Planner {
  weighted(l, w) { let s = 0; for (const x of w) s += x; let r = this.rng.next() * s; for (let n = 0; n < l.length; n++) { r -= w[n]; if (r <= 0) return l[n] } return l[l.length - 1] }
  /* estimates and choice of blocks from here on for the time around block k: what is quick then, not at the start; null = the whole plan again */
  look(p, k = null) {
    this.glanced_ = null; if (k === null || !p.snap[k]) { this.win = null; this.quote(); return } const t = p.snap[k][0], e = t + 0.08 * p.T; let j = k + 1; while (j < p.genes.length && (p.snap[j][0] < e || j < k + 12)) j++; this.win = [k, j]; this.quote(p.snap[k][1]); this.pr_ = null
  }
  /* coarser and quicker than look: one set of prices for a whole stretch of the plan */
  glance(p, k) { this.win = null; this.quote(p.snap[k][1], Infinity, 0.25); const t = this.tariffs_[0]; if (this.glanced_ !== t) { this.glanced_ = t; this.pr_ = null } }
  /* a plan made for a new character, for a state in the middle of a game. Blocks that train what is already there are not simply left out: later blocks may live on their masteries, marks and by-products.
     So they first run as long as in the old plan, which can hardly take longer than the old plan; then they go skill by skill where the plan gets shorter without them. Returns the best plan found, or null */
  /* a running game: what lies in the bank is eaten first, one kind per fight, the small amounts before the big ones. That saves cooking, and every kind that is used up leaves a place in the bank */
  pantry(p) {
    const S = this.start_, l = this.T.food.filter(([i]) => S.items[i] >= 1 && !this.gItem[i]).map(([i]) => [S.items[i] * this.foodHeal[i], i]).sort((a, b) => a[0] - b[0]), g = p.genes.slice(); let first = -1
    for (let k = 0; k < g.length && l.length; k++) {
      const x = g[k]; if (x.k !== 'do' || x.a === 'AGI' || x.f >= 0 || !/combat|thieving/.test(this.act(x.a).kind)) continue; const a = p.snap[k][1].items, b = p.snap[k + 1][1].items; let hp = 0; for (const [i] of this.T.food) if (a[i] > b[i]) hp += (a[i] - b[i]) * this.foodHeal[i]
      if (!(hp > 0)) continue; let z = l.length - 1; while (z > 0 && l[z][0] > hp) z--; g[k] = { ...x, f: l[z][1] }; if (first < 0) first = k; if ((l[z][0] -= hp) <= 0) l.splice(z, 1)
    } if (first < 0) return p; const q = this.clone(p); q.genes = g; return this.repair(q, p.T, first, 300, true) && this.score(q) < this.score(p) - 1e-3 ? q : p
  }
  /* Three ways: V is the plan that both started from, p (played) what became of it in one place, X what became of it in another. What X has changed since V is made in p too: all of it at once where that fits, otherwise the halves of it, down to
     single places. One look costs a second or two, so the finds of several searches (or computers) add up instead of all but one being lost. `end`: Date.now to stop at, `own`: X is a try of its own, all of it at once would only be X again */
  unite(p, V, X, end, stat = { n: 0, ok: 0 }, own = false) {
    const look = L => {      // what is left to do of these places in the plan as it is now
      const E = edits(p.genes, V, X).filter(e => L === null || L.has(e[0])); if (!E.length || Date.now() > end) return; const split = () => { const h = E.length >> 1; if (!h) return; const clean = E.filter(e => !e[4]), mixed = E.filter(e => e[4]), [a, b] = clean.length && mixed.length ? [clean, mixed] : [E.slice(0, h), E.slice(h)]; look(new Set(a.map(e => e[0]))); look(new Set(b.map(e => e[0]))) }; if (own && L === null) return split()
      const w = this.clone(p); for (let k = E.length - 1; k >= 0; k--) w.genes.splice(E[k][1], E[k][2] - E[k][1], ...E[k][3])
      stat.n++; this.beat = p.T; this.due = Math.min(end, Date.now() + 2000 + 60 * E.length); const ok = this.repair(w, p.T - 1, Math.max(0, E[0][1] - 1), 20 + E.length); this.due = 0; this.beat = Infinity; if (ok && this.score(w) < this.score(p) - 1e-6) { stat.ok += E.length; p = w } else split()
    }; look(null); this.united = stat; return p
  }
  adopt(genes, secs = 20, fixes = 2500, alt = null) {      // alt: another plan for the same goal; both are made to fit, and which of them gets the time is seen when the slots are in
    const t0 = Date.now(), left = () => secs - (Date.now() - t0) / 1000, show = this.show, temp = this.temp; const L = []; let p = null, q = null; this.show = null; this.guests = null; this.slotsBy = null; this.lease = 1000      // first as if there were slots enough in the bank: with the few of a full one every step of the way would have to be paid for anew
    this.estimate(); const tags = { kept: [[0, this.priced()]], far: 0.25, least: 3600 }, back = () => { this.tags = null; this.temp = temp; this.priced(tags.kept[0][1]) }      // prices of about the time where something is missing: far too cheap later prices bring in food and money that take many hours early on
    let others = [], T1 = 0, two = null, kept = null, near = false; try { p = this.suit(genes, 0.25 * secs, fixes, null, 2); let more = this.others; if (p && this.held_) { near = p.T < 1.02 * this.rest_; this.given_ = true; try { kept = this.strip(p) } finally { this.given_ = false } if (near) p = kept; else { p = this.suit(genes, 0.25 * secs, fixes) || kept; more = this.others } }      // kept: a game on the way of the plan goes on with the plan's own purchases of slots
       if (alt) { const w = this.suit(alt, 0.25 * secs, fixes); more = [...more, ...this.others].filter(x => x !== p && x !== w); if (w && p) two = w.T < p.T ? p : w; if (w && (!p || w.T < p.T)) p = w } if (p) { others = more; T1 = p.T; if (!near) p = this.strip(p); const s = Math.min(20, 0.2 * secs) * Math.min(1, 1.2e6 / p.T); if (s > 0.05 * secs && this.loot === Infinity) p = this.front(p, s); if (this.loot < Infinity) this.loot = this.patience(p, tags.kept); else this.guests = this.lodgers(p, Math.min(1800, 3e-4 * p.T), 172800) } } finally { this.lease = 0; this.show = show; back() } if (!p) return this.suit(genes, Math.max(5, left()), fixes)
    // then the slots it takes, bought where they are missing. Little is left to chance at first; how it comes out differs a lot, and what is good in one try is made in the best one, too (unite)
    // Two plans of the first step that are equally long can differ by a sixth then (what one of them had left over is sold for the slots now): the next best ones are tried as well, and most tries start from the one that turned out best
    const base = (p, bank = false) => { const on = p.genes.map(x => bank || x.k !== 'slots'), snap = p.snap.filter((_, k) => k === on.length || on[k]); return { V: p.genes.filter((_, k) => on[k]), snap, uses: p.uses.filter((_, k) => on[k]), funds: snap.map(x => this.funds(x[1])), T: Infinity, n: 0 } }
    const B = [...kept ? [base(kept, true)] : [], ...near ? [] : [base(p)], ...two ? [base(this.strip(two))] : [], ...others.filter((x, k) => Math.abs(x.T - T1) > 60 && Math.abs(x.T - p.T) > 60 && x.T < 1.04 * p.T && !others.slice(0, k).some(y => Math.abs(x.T - y.T) < 60)).sort((a, b) => a.T - b.T).slice(0, two ? 1 : 2).map(x => base(this.strip(x), near))]; let n = 0, took = 0; const once = () => {
      const o = B.find(z => !z.n) || (this.rng.next() < 0.85 ? B.reduce((a, b) => b.T < a.T ? b : a) : this.rng.of(B)), t = Date.now(), w = this.plan(o.V.map(x => ({ ...x }))); o.n++; w.from = { genes: w.genes.slice(), snap: o.snap, uses: o.uses, funds: o.funds }; this.due = q ? t + 1000 * Math.max(1, left() - 0.2 * secs, two && o === B[1] && o.n < 2 ? 2 * took : 0) : t + 1000 * secs; this.swell = 1.35 * w.genes.length + 200; this.fresh_ = true; this.whole_ = !!q || n < 2; this.tags = tags; this.temp = temp * [1, 2, 1, 1.5, 1, 0.5][n++ % 6]; let ok = false; try { ok = this.repair(w, q ? 1.03 * q.T + 14400 : n < 4 ? 2.5 * T1 + 72000 : Infinity, 0, fixes) } finally { this.due = this.swell = 0; this.fresh_ = this.whole_ = false; back() } took = (Date.now() - t) / 1000; if (!ok && !q && n > 1 && this.goal.loot === undefined && this.loot > 0 && this.loot < Infinity) this.loot *= 2; if (ok) { o.T = Math.min(o.T, w.T); of.set(w, o) } return ok ? w : null
    }, of = new Map(), join = (w, s) => { this.tags = tags; try { q = this.unite(q, w.o.V, w.genes, Date.now() + 1000 * s, undefined, true) } finally { back() } }
    while (!q && n < 5) q = once(); if (!q) return this.suit(genes, Math.max(5, left()), fixes); let own = of.get(q); while (n < 16 && left() > (two && !B[1].n ? 0.05 * secs : Math.max(0.52 * secs, 0.3 * secs + 1.2 * took))) {      // (the two plans can come out an eighth apart, either of them: both are tried)
       const w = once(); if (w) { const z = w.T < q.T ? q : w; L.push({ T: z.T, genes: z.genes, o: of.get(z) }); if (w.T < q.T) { q = w; own = of.get(w) } } }
    L.sort((a, b) => (a.o !== own) - (b.o !== own) || a.T - b.T).splice(3); while (L.length && L[L.length - 1].o !== own) L.pop(); L.forEach((w, k) => { const s = (left() - (this.loot < Infinity ? 0.35 : 0.27) * secs) / (L.length - k); if (s > 1) join(w, s) })
    if (this.loot < Infinity) q = this.unload(this.devour(q, 0.12 * left()), 0.2 * left())
    q = this.tooled(q, Math.max(3, 0.25 * left())); q = this.sift(q, Math.max(0.05 * secs, 0.6 * left()), 48, 60); q = this.tooled(q, Math.max(0.03 * secs, 0.4 * left())); q = this.lazy(this.neat(q, 48, 60), Math.max(0.05 * secs, left()))
    for (let m = 0; m < 6 && left() > 0.15 * secs + 1.5 * took; m++) { const w = once(), T = q.T; if (w) { if (of.get(w) === own) join({ T: w.T, genes: w.genes, o: own }, left() - 0.1 * secs); else if (w.T < q.T) { q = w; own = of.get(w) } if (q.T < T) q = this.lazy(this.neat(this.sift(q, 0.5 * left(), 48, 60), 48, 60), Math.max(0.05 * secs, left())) } }      // whatever time is left
    q = this.roomy(this.strip(q), Math.max(2, 0.12 * secs)); if (this.early_.bought.some(z => z[0] > 0.1)) q = this.tooled(q, Math.max(1, 0.05 * secs)); return this.strip(q)      // (the money for the first slots is made faster with better tools)
  }
  /* The next steps are what a player sees, and what is left of a plan for a new character stands there. From the first one on every block goes that the goal does not ask for, together with what cannot be done without it (or that is done in another way), when the plan gets no longer.
     `mite`: seconds that a step is worth that falls away. Each step that brings something new also takes a place in the bank */
  sift(p, secs, hours = 48, mite = 20) {
    const end = Date.now() + 1000 * secs, asked = this.asks(), part = x => x.u[0] === 'sec' && x.u.length > 3 && x.u[1] !== 1 && !/^m?xp$/.test(x.u[3]), stat = this.sifted = { tried: 0, ok: 0, from: p.T, n: p.genes.length }
    const better = (q, p) => q.T < p.T + mite * (p.genes.length - q.genes.length) - 1e-3, dur = (p, k) => p.snap[k + 1][0] - p.snap[k][0], waste = this.idle(p); const without = l => { const no = new Map(l), g = p.genes.flatMap(x => no.has(x) ? no.get(x) ? [no.get(x)] : [] : [x]), k = p.genes.findIndex(x => no.has(x)); if (k < 0) return true; const q = this.clone(p); q.genes = g; stat.tried++; if (this.repair(q, p.T + mite * l.length, k, 40) && better(q, p)) { p = q; stat.ok += l.length; return true } return false }
    const M = this.sifts ||= { one: new WeakSet(), sets: new WeakMap() }; const some = l => { if (!l.length || Date.now() > end) return; const x = l[0][0], w = M.sets.get(x) || new Set(); if (!w.has(l.length)) { if (without(l)) return; M.sets.set(x, w.add(l.length)) } if (l.length < 2) return; const h = l.length >> 1; some(l.slice(0, h)); some(l.slice(h)) }
    const near = Math.min(12, hours), short = (a, b) => some(p.genes.filter((x, k) => x.k === 'do' && p.snap[k][0] >= 3600 * a && p.snap[k][0] < 3600 * b && dur(p, k) > 1 && dur(p, k) < 900 && !part(x) && !asked(x)).map(x => [x, null]))      // the short ones, all at once if that works
    const comb = (a, b) => { for (let k = p.genes.findIndex((_, k) => p.snap[k][0] >= 3600 * a); k >= 0 && k < p.genes.length && p.snap[k][0] < 3600 * b && Date.now() < end;) {
      const x = p.genes[k]; if (x.k !== 'do' || part(x) || asked(x) || M.one.has(x) || !(dur(p, k) > 1)) { k++; continue } let best = null, all = false; const take = q => { if (better(q, best || p)) best = q }, gone = []; stat.tried++
      { const q = this.clone(p); q.genes.splice(k, 1); let e = k, ok = false; for (let n = 0; n < 9; n++) { try { this.simulate(q, e, p.T + mite * (n + 1)); ok = true; break } catch (z) { if (!(z instanceof Short)) throw z; const y = q.genes[z.k]; if (z.kind === 'goal') { ok = this.repair(q, p.T, e, 20); break } if (z.kind === 'late' || !y || y.k === 'do' && asked(y)) break; gone.push(y); q.genes.splice(z.k, 1); e = z.k } } if (all = ok) take(q) }
      if (!best && Date.now() < end) { const q = this.clone(p); q.genes.splice(k, 1); if (this.repair(q, p.T, k, 30)) take(q) }
      if (!best && gone.length && b <= near && dur(p, k) <= 900 && Date.now() < end) { const l = new Set([x]); for (const y of gone) { if (y.k === 'do' && dur(p, p.genes.indexOf(y)) > 900) break; l.add(y) } if (l.size > 1 && (!all || l.size <= gone.length)) { const q = this.clone(p); q.genes = p.genes.filter(z => !l.has(z)); stat.tried++; if (this.repair(q, p.T + mite * (l.size - 1), k, 30)) take(q) } }      // a short chain whose end a long block needs (two shrimps caught and cooked to be eaten in a fight): perhaps that can be had in a better way now
      if (best) { p = best; stat.ok++ } else { if (Date.now() < end) M.one.add(x); k++ }
    } }
    short(0, near); comb(0, near); some(waste.filter(z => p.genes.includes(z[0])).slice(0, 24)); short(near, hours); some(waste.filter(z => p.genes.includes(z[0])).slice(24)); comb(near, hours)      // (waste: what nothing ever uses)
    if (Date.now() < end) this.sifts = null; stat.to = p.T; stat.left = p.genes.length; return p
  }
  /* what the blocks i..j-1 of a plan are there for, as a goal of its own: what has been reached at their end, as far as the goal or a later block goes on with it. Everything if they are the last ones */
  leg(p, i, j) {
    const G = this.goal, T = this.T, st = p.snap[i][1], en = p.snap[j][1], end = j === p.genes.length, g = { label: 'leg', xp: [], items: [], gp: 0, mxp: [], buy: G.buy, lost: [], own: [], pools: G.pools }
    for (let s = 0; s < this.nS; s++) { const x = end ? this.gXp[s] || 0 : Math.min(en.xp[s], Math.max(this.gXp[s] || 0, this.X(99) + 1e-6)); if (x > st.xp[s] * (1 + 1e-9) + 1) g.xp.push([s, x * (1 - 1e-9)]) }
    if (end) { g.items = G.items; g.gp = G.gp } else {      // of every kind what the blocks behind draw from the stock, or one piece of what they only wear; tail: the same for the count of the slots (planner.js, drawn)
      this.room(p); const N = p.genes.length, hard = new Uint8Array(this.nI), used = new Uint8Array(this.nI), low = Float64Array.from(en.items), tail = g.tail = new Float64Array(this.nI); p.kinds.forEach((i, z) => { if (this.floor_[z] < 0) hard[i] = 1 })
      for (let k = j; k < N; k++) { const y = p.snap[k + 1][1].items; for (let i = 0; i < this.nI; i++) if (y[i] < low[i]) low[i] = y[i]; for (const i of p.uses[k]) used[i] = 1 }
      for (let i = 0; i < this.nI; i++) { const h = en.items[i]; if (!used[i] || !(h > 1e-6)) continue; const q = Math.max(h - low[i], hard[i] ? Math.min(h, 1) : 0); if (q > 1e-3) { g.items.push([i, q * (1 - 1e-6)]); if (!hard[i]) tail[i] = q } } g.gp = this.funds(en) * 0.999
    }
    for (const [m, x] of G.mxp) { const y = end ? x : Math.min(x, en.mxp[m]); if (y > st.mxp[m] + 1) g.mxp.push([m, y * (1 - 1e-9)]) } return g
  }
  /* The first hours of a plan searched again on their own: a hundred times as many tries as with the rest of the plan behind them. A step costs `mite` seconds here, so that small ones which bring little go, wait or become one */
  front(p, secs, hours = 48, mite = 30, late = 1200, tags = { kept: [[0, this.priced()]], far: 0.25, least: 3600 }) {
    const t0 = Date.now(), G = p.genes, stat = this.fronted = { from: p.T, tries: 0 }; let j = 0; while (j < G.length && p.snap[j][0] < 3600 * hours) j++; if (j < 2) return p; const goal = this.leg(p, 0, j), en = p.snap[j][1], D = p.snap[j][0]; if (!goal.xp.length && !goal.items.length && !goal.mxp.length) return p
    const make = goal => { const Q = new this.constructor(this.T, goal, this.rng.int(1e9), this.copy(p.snap[0][1])); Q.brim.set(this.brim); Q.t0 = this.t0; Q.occ = this.occ; Q.lease = this.lease; Q.enough = this.enough; Q.keep = this.keep.slice(); Q.tail = goal.tail; Q.guests = this.guests; Q.loot = this.loot; Q.cushion = this.cushion - 2; Q.slims = false; Q.block = mite; if (this.goal.mxp.length) Q.mgoal = this.goal.mxp; return Q }
    let Q = make(goal); { const q = Q.plan(G.slice(0, j)); Q.goal = { ...goal, gp: Infinity }; try { Q.simulate(q) } catch (e) { if (!(e instanceof Short)) throw e; if (q.snap.length <= j) { stat.why = e; return p } } const e = q.snap[j][1], low = (l, a) => l.map(([i, x]) => [i, Math.min(x, a[i] * (1 - 1e-6))]); goal.gp = Math.min(Q.funds(en), Q.funds(e)) * 0.999; goal.xp = low(goal.xp, e.xp); goal.items = low(goal.items, e.items).filter(z => z[1] > 1e-6); goal.mxp = low(goal.mxp, e.mxp) }      // (alone it may eat another kind of food first, for example: what it reaches this way is enough. A kind more or less does not change the purchases of slots here: the whole plan sees to the cushion)
    { const led = new Set(), a = p.snap[0][1], side = (l, key, v) => l.map(([i, x]) => led.has(key + i) ? [i, x] : [i, v[i] + 0.85 * Math.max(0, x - v[i])]); for (let k = 0; k < j; k++) { const x = G[k]; if (x.k !== 'do' || x.a === 'AGI') continue; const b = this.act(x.a); if (x.u[0] === 'have') led.add('i' + x.u[1]); else if (x.u[0] === 'xp') led.add('s' + x.u[1]); else if (x.u[0] !== 'gp' && x.u[1] !== 1) for (const s of b.kind === 'combat' ? this.T.cs : [b.skill]) led.add('s' + s) } goal.xp = side(goal.xp, 's', a.xp); goal.items = side(goal.items, 'i', a.items).filter(z => z[1] > 1e-6) }      // what only comes on the side of blocks for something else: a bit less of it will do, or nothing could change in these hours
    if (late > 0) {      // what takes only minutes here (things or first levels that something far behind needs) waits until it is asked for
      const time = new Map(), add = (key, t) => time.set(key, (time.get(key) || 0) + t); for (let k = 0; k < j; k++) { const x = G[k]; if (x.k !== 'do' || x.a === 'AGI') continue; const t = p.snap[k + 1][0] - p.snap[k][0], a = this.act(x.a); if (x.u[0] === 'have') add('i' + x.u[1], t); if (a.kind !== 'combat') add('s' + a.skill, t) }
      const minor = key => time.get(key) <= late; goal.items = goal.items.filter(z => !minor('i' + z[0])); goal.xp = goal.xp.filter(z => !minor('s' + z[0])); if (!goal.xp.length && !goal.items.length) return p
    } Q = make(goal)
    const left = () => secs - (Date.now() - t0) / 1000, ways = [], keep = q => { const c = Q.plan(Q.clean(q)); if (Q.repair(c, Infinity, 0, 40) && !(ways.length && Q.score(c) > Q.score(ways[0]) - 60)) ways.push(c) }; let q = Q.plan(G.slice(0, j)); if (!Q.repair(q, Infinity, 0, 100)) { stat.why = q.why; return p } stat.alone = [D, q.T, j]
    q = Q.sift(q, 0.2 * secs, 1e9, mite); { const f = Q.hoist(q, 0.15 * secs); if (Q.score(f) < Q.score(q)) q = f } keep(q); while (left() > 0.45 * secs) q = Q.anneal(q, Math.min(0.2 * secs, left() - 0.4 * secs), this.rng.of([0.005, 0.02, 0.05])); keep(q); stat.tries = Q.tries; stat.ways = ways.map(c => [c.T, c.genes.length]); if (!ways.length) return p      // first what is only tidied up: the less is different, the better it goes together with the rest
    const joint = q => {
      const m = q.genes.length - 1, e = q.snap[m + 1][1], g = q.genes.map((x, y) => { if (x.k !== 'do' || y < m && x.u[0] !== 'goal') return x; const a = q.snap[y][1], z = goal.xp.find(z => a.xp[z[0]] < z[1] - 1e-6 && Q.act(x.a).skill === z[0]); return { ...x, u: z ? ['xp', z[0], z[1]] : Q.earns(x.u) ? ['gp', 0, Q.funds(q.snap[y + 1][1]) * (1 - 1e-9)] : ['sec', 0, q.snap[y + 1][0] - q.snap[y][0]] } })
      for (let b = 0; b < this.nB; b++) if (en.own[b] && !e.own[b] && this.T.boosts[b].kind !== 'auto' && (this.T.boosts[b].kind !== 'agility' || !this.T.boosts[b].group)) g.push({ k: 'buy', g: b }); return g      // what was bought stays bought
    }
    let best = p; stat.to = []; const T0 = this.temp, tail = this.anchored(p, j), more = late > 0 ? 5e-4 * p.T : 0; for (const [n, temp] of [[0, 8], [1, 8], [0, 4], [1, 4]]) {      // what the rest lacks then: the best ways first, not any that is good. (it may get longer at first: purchases of slots are cut only at the end, slimmer)
      if (!ways[n] || stat.to.length && left() < 0) continue; const w = this.plan([...joint(ways[n]), ...tail]); this.temp = temp; this.fresh_ = true; this.tags = tags; let ok = false; try { ok = this.repair(w, p.T * 1.03 + 3600, 0, 200) } finally { this.temp = T0; this.fresh_ = false; this.tags = null; this.priced(tags.kept[0][1]) } stat.to.push(ok ? w.T : w.why && w.why.kind + '@' + w.why.k + '/' + w.genes.length)
      if (ok && w.T < (best === p ? p.T + more + mite * Math.max(0, p.genes.length - w.genes.length) : best.T)) best = w
    } stat.ok = best !== p; return best
  }
  /* What a state at block j of the plan p is worth for the rest of it, in seconds against the state that p has there: f(st). For what is short the price is that of the next block that works for the same thing, for what is more it is what the next such blocks take for it, as far as they go; upgrades and slots count as the money they cost.
     The rest of a long plan itself can not tell: whatever changes before it, the repairs and the purchases of slots in a thousand blocks fall out differently by an hour or two */
  gauge(p, j) {
    const T = this.T, N = p.genes.length, en = p.snap[j][1], X = new Map(), I = new Map(), M = new Map(), L = [], buys = new Set(), put = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v) }
    for (let k = j; k < N; k++) {
      const x = p.genes[k], d = p.snap[k + 1][0] - p.snap[k][0], a = p.snap[k][1], b = p.snap[k + 1][1], u = x.u; if (x.k === 'buy') { buys.add(x.g); for (const o of T.boosts[x.g].anc) buys.add(o) } if (x.k !== 'do' || !(d > 1)) continue
      const g = u[0] === 'xp' ? b.xp[u[1]] - a.xp[u[1]] : u[0] === 'mxp' ? b.mxp[u[1]] - a.mxp[u[1]] : u[0] === 'have' ? b.items[u[1]] - a.items[u[1]] : u[0] === 'gp' ? this.funds(b) - this.funds(a) : 0; if (!(g > 1e-9)) continue
      if (u[0] === 'xp') put(X, u[1], [a.xp[u[1]], b.xp[u[1]], d / g]); else if (u[0] === 'mxp') put(M, u[1], [a.mxp[u[1]], b.mxp[u[1]], d / g]); else if (u[0] === 'have') put(I, u[1], [g, d / g]); else L.push([g, d / g])
    }
    const was = this.priced(); this.quote(en); const need = this.leg(p, 0, j).items.map(([i, q]) => [i, Math.min(q, en.items[i]), I.has(i) ? I.get(i)[0][1] : Math.min(this.unit(i), 36000)]), coin = L.length ? L[0][1] : this.cg; this.priced(was)
    const rich = this.funds(en), left = this.slots(en) - en.bank, lead = (l, a, b) => { if (b < a) return (b - a) * l[0][2]; let v = 0; for (const [x, y, r] of l) v += Math.max(0, Math.min(b, y) - Math.max(a, x)) * r; return v }, stock = (l, q) => { let v = 0; for (const [g, r] of l) { const z = Math.min(q, g); v += z * r; q -= z; if (q <= 0) break } return v }, B = T.boosts
    return st => {
      let v = 0, gp = this.funds(st) - rich; for (const [s, l] of X) v += lead(l, en.xp[s], st.xp[s]); for (const [m, l] of M) v += lead(l, en.mxp[m], st.mxp[m]); for (const [i, q, r] of need) if (st.items[i] < q) v -= (q - st.items[i]) * r; for (const [i, l] of I) if (st.items[i] > en.items[i]) v += stock(l, st.items[i] - en.items[i])
      for (let o = 0; o < this.nB; o++) if (en.own[o] !== st.own[o] && B[o].kind !== 'auto') gp += en.own[o] ? -(B[o].gp || 0) : buys.has(o) ? B[o].gp || 0 : 0
      if (st.bank !== en.bank) gp += (this.slotp[st.bank] ?? 0) - (this.slotp[en.bank] ?? 0); return v + (gp < 0 ? gp * coin : stock(L, gp))
    }
  }
  /* The small steps of the first hours that gather something, all of them out at once; the rest is played on credit (loan) and repaired, so that what is really needed comes back where it is needed, in one go with what is made there anyway. A plan that was stored for a new character starts with a dozen of them (shrimps, ore,
     knives for a fight that gives meat ..). Each one hangs on the next, so single moves (defer) find nothing. The player sees these hours first: a step less may cost half of what a small step for much later counts (mess) */
  clearing(p, most = 0.5 * this.mess(p), gather = true) {
    const all = q => q.T + (this.loot < Infinity ? this.regain(q) : 0), stat = this.dusted = { from: p.T, steps: 0, folds: 0 }, plain = (x, k) => {      // a step for money that eats or uses something up would ask for such small steps again: one that needs nothing instead, when it takes hardly longer
      if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'gp' || !(p.snap[k][0] < 172800) || this.simple([this.tier(p.snap[k][1], x.a)]) && !(x.c > 0)) return x; const [t, s] = p.snap[k], [t1, e] = p.snap[k + 1], v = this.funds(e) - this.funds(s); let b = null; if (!(v > 0) || t1 - t > 3600) return x
      for (const y of this.src(s, 'gp', 0)) if (this.simple(y) && !(y[3] > 0) && !(b && b[1] <= y[1]) && y[2].every(q => this.has(s, q))) b = y; return b && b[1] * v < t1 - t + most ? this.do(b, x.u, x) : x
    }
    const sweep = (count, cut, set, change, odd = []) => {      // all of them out at once; the plan that comes of it, or the one before
      const from = Math.min(...cut, ...set.keys(), ...odd), over = this.fresh_, temp = this.temp, due = this.due, l = p.genes.map((x, k) => k < from ? x : set.has(k) ? { ...x, u: [x.u[0], x.u[1], set.get(k), ...x.u.slice(3)] } : change(x, k)).filter((_, k) => !cut.has(k)); let z = null; this.fresh_ = true; this.temp = 16; if (due) this.due = Math.max(due, Date.now() + 60000)      // (one long repair, or nothing)
      try { z = this.loan(l, 1500, p, from); if (z && !this.repair(z, 1.003 * p.T + 2 * most * cut.size + 7200, from, 30 + 6 * cut.size)) z = null } finally { this.fresh_ = over; this.temp = temp; this.due = due } const n = z ? cut.size + (odd.size || 0) - count(z) : 0; return n > 0 && all(z) < all(p) + most * n ? z : p
    }
    const f = this.folded(p), few = q => { const z = this.folded(q); return z.cut.size + z.odd.size }, small = q => this.specks(q).length; stat.folds = f.cut.size + f.odd.size; if (stat.folds) p = sweep(few, f.cut, f.set, (x, k) => f.odd.has(k) ? plain(x, k) : x, f.odd); const w = gather ? this.specks(p) : []; stat.steps = w.length; if (w.length > 3) p = sweep(small, new Set(w), new Map(), plain); stat.left = [few(p), small(p)]; stat.to = p.T; return p
  }
  /* how many small steps there are in the first hours that clearing could take out */
  grit(p) { const f = this.folded(p); return f.cut.size + f.odd.size + this.specks(p).length }
  /* The tiny steps of the first hours that another one can do as well (and parts of the course that are replaced at once): training (under `small` seconds) goes to the step of the same skill within two hours before it, which goes a little further then, or to the one right behind it if that is open already; what a small step for money earns, to one as good within twelve hours before it. cut: the blocks that fall away; set: how far others go instead; odd: small steps for money that eat or use something up and have none before them. What was made for a step for money that has another action by now falls away, too */
  folded(p, hours = 48, small = 120) {
    const S = p.snap, G = p.genes, cut = new Set(), odd = new Set(), set = new Map(), at = new Map(), cash = [], to = k => set.get(k) ?? G[k].u[2], mine = x => x.k === 'do' && x.a !== 'AGI' && !x.pin, own = x => mine(x) && x.u[0] === 'xp' && !x.h && this.act(x.a).kind !== 'combat', raised = k => G[k].k === 'buy' && this.obstSlot[G[k].g] >= 0 && !(S[k][1].bt[G[k].g] & 128) && (S[k + 1][1].bt[G[k].g] & 128) > 0
    for (let k = 0; k < G.length && S[k + 1] && S[k][0] < 3600 * hours; k++) {
      const x = G[k], [t, s] = S[k], d = S[k + 1][0] - t; if (raised(k) && !(this.goal.own || []).includes(x.g)) { let m = k + 1; while (m < G.length && S[m + 1] && S[m][0] - S[k + 1][0] < 900 && !(raised(m) && this.obstSlot[G[m].g] === this.obstSlot[x.g])) m++; if (m < G.length && S[m + 1] && S[m][0] - S[k + 1][0] < 900) cut.add(k); continue } if (!mine(x) || !(d > 0)) continue      // (a part of the course that another one replaces within a quarter of an hour: what it cost is saved)
      if (this.earns(x.u) && x.u[0] !== 'goal') {
        const gp = x.u[0] === 'gp', won = this.funds(S[k + 1][1]) - this.funds(s); if (!(won > 0)) continue; if (d < 2 * small) { let n = cash.length - 1; while (n >= 0 && cash[n][1] * d < 0.7 * won) n--; if (n >= 0 && t - S[cash[n][0] + 1][0] < 43200) { for (; n < cash.length; n++) set.set(cash[n][0], to(cash[n][0]) + won); cut.add(k); continue } if (gp && !(this.simple([this.tier(s, x.a)]) && !(x.c > 0))) odd.add(k) }
        if (gp) cash.push([k, won / d]); continue
      }
      if (x.u[0] === 'sec') { if (d < 0.25 * small) cut.add(k); continue }
      if (!own(x)) continue; const j = at.get(x.u[1]), near = m => S[m][0] - t < 7200; if (!(d < small)) { at.set(x.u[1], k); continue } if (j !== undefined && t - S[j + 1][0] < 7200) { set.set(j, Math.max(to(j), x.u[2])); cut.add(k); continue }
      let m = k + 1; while (m < G.length && S[m + 1] && near(m) && !(own(G[m]) && G[m].u[1] === x.u[1])) m++; if (m < G.length && S[m + 1] && near(m) && this.tier(s, G[m].a).reqs.every(q => this.has(s, q))) cut.add(k); else at.set(x.u[1], k)
    }
    for (let k = G.length - 1; k >= 0; k--) {      // made for a step for money that no longer uses it (it got another action): the first one after it is the one it was made for
      const x = G[k]; if (!S[k + 1] || S[k][0] >= 3600 * hours || !mine(x) || x.h !== 1 || x.u[0] !== 'have' || cut.has(k) || !(S[k + 1][0] - S[k][0] < 5 * small)) continue; const i = x.u[1]; if (this.isgear(i) || this.gItem[i]) continue; let used = false
      for (let m = k + 1; m < G.length && S[m + 1]; m++) { const y = G[m]; if (!this.apart(y) || cut.has(m)) continue; if (S[m + 1][1].items[i] < S[m][1].items[i] - 1e-6) { used = true; break } if (y.k === 'do' && this.earns(y.u)) break } if (!used) cut.add(k)
    } return { cut, set, odd }
  }
  /* The first hours of a long plan searched on their own, the state at their end valued by gauge: what the player sees and does next gets as many tries here as a short plan. The best ways are put before the rest of the plan, with a higher bound of the loot rule too (a kind more or less in the bank moves every purchase of slots behind it); regain counts then.
     A bank that is nearly full gets its slots within these hours (roomy, with an hour of waiting for them as dear as there): here a try takes some hundredths of a second, and the rest of the plan has no say in it. They may cost 0.6 % of the plan */
  outset(p, secs = 8, hours = 12, mite = 30) {
    const t0 = Date.now(), el = () => (Date.now() - t0) / 1000, stat = this.outs = { from: p.T, tries: 0 }; let G = p.genes, j = 0; while (j < G.length && p.snap[j][0] < 3600 * hours) j++; if (j < 1 || j > G.length - 2) return p; let i = j, light = 0; const m = this.T.step ? this.belated(p, this.bits(p, Math.max(hours, 48))) : null; if (m) { const out = new Set(m[1]); let c = j; while (c < G.length && (i = m[0].indexOf(G[c])) < 0) c++; if (i < 0) i = j; else { G = m[0]; while (i > 0 && out.has(G[i - 1])) i--; light = this.mess(p) * out.size } } stat.light = light; const way = this.T.step ? this.bettered(p) : new Map(), with_ = l => way.size ? l.map(x => way.get(x) || x) : l; stat.way = way.size; const st = p.snap[j][1], worth = this.gauge(p, j), end = q => q.snap[q.genes.length][1]
    const when = (q, n) => { const k = q.snap.findIndex(z => z[1].bank >= n); return k < 0 ? q.T : q.snap[k][0] }, wait = q => { let v = 0; if (Q.slotsBy) for (const [, n] of Q.slotsBy) v += when(q, n) / 3; return v }
    const make = () => {      // a search without a goal: a plan is done when its last block is
      const Q = new this.constructor(this.T, { label: 'outset', xp: [], items: [], gp: 0, mxp: [], buy: this.goal.buy, lost: [], own: [], pools: this.goal.pools }, this.rng.int(1e9), this.copy(p.snap[0][1])); Q.brim.set(this.brim); Q.t0 = this.t0; Q.enough = this.enough; Q.keep = this.keep.slice(); Q.guests = this.guests; Q.loot = this.loot; Q.cushion = this.cushion; Q.occ = this.occ; Q.fore = this.fore; Q.slims = false; Q.block = mite; Q.due = this.due; Q.part_ = true; if (this.slotsBy) Q.slotsBy = this.slotsBy.filter(z => z[0] <= p.snap[j][0])
      const play = Q.simulate; let cur = null; Q.simulate = function (pl, from, limit) { const was = cur; cur = pl; try { return play.call(this, pl, from, limit) } finally { cur = was } }; Q.done = s => !!cur && cur.snap.length > cur.genes.length && s === cur.snap[cur.genes.length][1]; Q.score = q => q.T + Q.fuss(q) - worth(end(q)) + wait(q); return Q
    }, Q = make(); let q = Q.plan(with_(G.slice(0, i))), cap = 0; Q.estimate(); if (!Q.repair(q, Infinity, 0, 60)) { stat.why = q.why; return p }
    if (!this.slotsBy && this.under && this.loot < Infinity) { const most = Math.min(0.04 * p.T, Math.max(9000, 0.006 * p.T)), each = this.each ?? most / 10, b0 = end(q).bank, r = Q.roomy(q, 0.25 * secs, each, 1, hours); if (Q.slotsBy) { q = r; cap = Math.min(most, each * Math.max(2, end(q).bank - b0)); stat.slots = Q.early_.bought; stat.cap = cap } }
    const s0 = Q.score(q), ways = []; { const w = Q.rungs(Q.tooled(q, 0.15 * secs, hours)); if (Q.score(w) < s0) q = w; stat.tools = [s0 - Q.score(q), Q.tools.list.length] } stat.alone = [p.snap[j][0], j, s0]; for (const heat of [0.05, 0.02]) { let w = q; const each = 0.25 * secs, t1 = Date.now(); for (let c = 0; c < 3 && Date.now() - t1 < 1000 * each; c++) w = Q.anneal(w, each / 3, [heat, 0.4 * heat, 0.2 * heat][c]); w = Q.rungs(w); if (heat < 0.03 && Q.score(q) < Q.score(w)) w = q; if (Q.score(w) < s0 - 2 * mite && !ways.some(z => Math.abs(Q.score(z) - Q.score(w)) < 1)) ways.push(w) }
    stat.tries = Q.tries; ways.sort((a, b) => Q.score(a) - Q.score(b)); if (!ways.length && (cap || light)) ways.push(q); cap += light; stat.cap = cap; stat.ways = ways.map(w => [w.T, w.genes.length, s0 - Q.score(w)]); if (!ways.length) return p
    const own = this.loot, all = w => w.T + (this.loot < Infinity ? this.regain(w) : 0), low = all(p), many = this.slotsBy; let best = null, top = Infinity, limit = own; stat.to = []; if (Q.slotsBy) this.slotsBy = Q.slotsBy.map(z => z[2] ? z : [when(ways[0], z[1]), z[1]])
    this.least_ = Math.min(low, this.least_ ?? low); const won = Math.min(s0 - Q.score(ways[0]) + cap, this.least_ + (this.leap_ || 0) + cap + 0.003 * p.T - low); for (const f of own < Infinity && this.goal.loot === undefined && this.T.loot > 0 ? [1, 1.25, 1.1] : [1]) for (const w of ways) {
      if (top < low || best && el() > secs && top < low + won || el() > 1.5 * secs) break; const e = end(w), g = w.genes.map(x => ({ ...x })); for (let b = 0; b < this.nB; b++) if (st.own[b] && !e.own[b] && this.T.boosts[b].kind !== 'auto' && (this.T.boosts[b].kind !== 'agility' || !this.T.boosts[b].group)) g.push({ k: 'buy', g: b })      // what was bought stays bought
      this.loot = own * f; const r = this.plan([...g, ...this.stale(with_(G.slice(i)), e)]), ok = this.repair(r, p.T + 3 * won + 7200, 0, 300), z = ok ? all(r) : Infinity; stat.to.push([f, ok ? r.T : r.why && r.why.kind, z - low]); if (z < top) { top = z; best = r; limit = own * f }
    } if (best && top < low + won) { this.loot = limit; stat.ok = true; this.leap_ = (this.leap_ || 0) + cap; if (this.slotsBy) this.slotsBy = this.slotsBy.map(z => z[2] ? z : [when(best, z[1]), z[1]]); return best } stat.near = { p: best || ways[0], loot: best ? limit : own, by: this.slotsBy && this.slotsBy.map(z => z[2] ? z : [when(best || ways[0], z[1]), z[1]]), whole: !!best }; this.loot = own; this.slotsBy = many; return p      // (the rest of p was made for its own beginning in many tries. What it gets longer by now, up to what the first hours gain, the search takes back later; in all never more than 0.3 % over the shortest plan so far, besides what the early slots may cost)
  }
  /* another bound of the loot rule for the same plan, higher and lower: fewer slots to buy, or less to collect again. Both count (regain) */
  bounded(p, secs = 6) {
    const end = Date.now() + 1000 * secs, own = this.loot, all = w => w.T + this.regain(w), slims = this.slims, tried = this.limits_ ||= new Map(); if (!(own < Infinity) || this.goal.loot !== undefined || !(this.T.loot > 0)) return p; let low = all(p), limit = own, best = p
    for (const f of this.rng.next() < 0.7 ? [1.35, 0.75, 1.8] : [0.75, 1.35, 1.8]) {
      const l = Math.max(this.T.loot, own * f), id = Math.round(20 * Math.log(l)); if (Date.now() > end || Math.abs(l - own) < 1 || tried.get(id) < 1.003 * p.T && tried.get(id) > 0.997 * p.T) continue; tried.set(id, p.T); this.loot = l; this.fresh_ = true; this.slims = true
      try { let q = this.plan(p.genes); if (!this.repair(q, p.T * 1.005 + 3600, 0, 200)) continue; const c = this.plan(this.clean(q)); if (this.repair(c, q.T + 1, 0, 30) && c.T <= q.T) q = c; const z = all(q); if (z < low - 60) { low = z; best = q; limit = l } } finally { this.fresh_ = false; this.slims = slims; this.loot = own }
    } this.loot = limit; return best
  }
  /* Gloves (and what else comes from the shop) that a step uses only a little of are bought for next to nothing: Mining Gloves for 75'000 GP and a single ore. The search looks at long blocks, so nobody notices. The step without
     them, and the purchase before it goes; whoever needs it later buys it then */
  waste(p, secs = 1) {
    const end = Date.now() + 1000 * secs, no = this.wasted_ ||= new WeakMap(), stat = this.waste_ ||= { tried: 0, ok: 0, s: 0 }
    for (let k = p.genes.length - 1; k >= 0 && Date.now() < end; k--) {
      const x = p.genes[k]; if (x.k !== 'do' || !x.c || x.a === 'AGI' || no.get(x) > 2) continue; const a0 = this.act(x.a); if (a0.kind === 'combat' || a0.kind === 'course' || !a0.combos) continue
      const S = p.snap, st = S[k][1], a = this.tier(st, x.a) || a0; if (!a.combos[x.c]) continue
      for (const i of this.supplies(a, x.c)) {
        if (!this.glove.has(i) && !this.shop.has(i)) continue; const used = st.items[i] - S[k + 1][1].items[i]; let j = k - 1; while (j >= 0 && !((p.genes[j].k === 'glove' || p.genes[j].k === 'item') && p.genes[j].i === i)) j--; if (j < 0) continue
        const got = S[j + 1][1].items[i] - S[j][1].items[i]; if (!(got > 0) || !(used < 0.25 * got)) continue; no.set(x, (no.get(x) || 0) + 1); const c = this.what(st, a, x.c, new Set([i]), x.u); if (c === x.c) continue; stat.tried++
        const q = this.clone(p); q.genes = p.genes.map((y, n) => n === k ? { ...x, c } : y); q.genes.splice(j, 1); const lax = Math.min(120, 2e-3 * p.T, (this.funds(S[j][1]) - this.funds(S[j + 1][1])) / 1000) - 1; if (this.repair(q, p.T + lax, j, 30) && this.score(q) < this.score(p) + lax) { stat.ok++; stat.s += p.T - q.T; p = q; k = Math.min(k + 1, p.genes.length); break }
      }
    }
    return p
  }
  /* One more set of equipment takes up to fourteen things out of the bank, for 10M GP. It gets into a plan that needs many more slots, and stays there when two slots for a tenth of the price would do: 8 of 12 stored plans were just as long
     without it. So the plan without it counts as soon as it is not noticeably longer (a thousandth: 10M GP are worth more than that). Looked at again when the plan has become 2 % shorter */
  setfree(p, secs = 1) {
    const own = new Set(this.goal.own || []), M = this.setfree_ ||= new WeakMap(), due = this.due; for (const z of this.goal.buy || []) own.add(Array.isArray(z) ? z[0] : z); if (!(p.snap.length > p.genes.length)) return p
    for (const x of p.genes.filter(x => x.k === 'buy' && this.more.includes(x.g) && this.T.boosts[x.g].gp > 0 && !own.has(x.g) && !(p.T > 0.98 * M.get(x)))) {
      const k = p.genes.indexOf(x), q = this.clone(p); q.genes = p.genes.filter(y => y !== x); this.due = Date.now() + 1000 * secs; let ok = false
      try { ok = this.repair(q, 1.001 * p.T, k, 60) && !q.genes.some(y => y.k === 'buy' && y.g === x.g) && this.score(q) < this.score(p) + 1e-3 * p.T } finally { this.due = due } if (ok) p = q; else M.set(x, p.T)
    } return p
  }
  /* What is bought although no step gets faster by it or asks for it: gloves that nobody wears afterwards, an axe after the last tree, an upgrade that changes nothing. In seconds it costs next to nothing, but a player asks what it is
     for. Every purchase is looked at once (this.useful_) */
  useless(p, secs = 1) {
    p = this.setfree(p, secs); const end = Date.now() + 1000 * secs, B = this.T.boosts, M = this.useful_ ||= new WeakSet(), N = p.genes.length, stat = this.useless_ ||= { tried: 0, ok: 0 }, slims = this.slims, own = new Set(this.goal.own || []); for (const z of this.goal.buy || []) own.add(Array.isArray(z) ? z[0] : z)
    const without = (l, fixes) => { const q = this.clone(p), no = new Set(l), k = p.genes.findIndex(x => no.has(x)); if (k < 0) return false; q.genes = p.genes.filter(x => !no.has(x)); stat.tried++; const slack = Math.max(0.5, Math.min(60, 2e-4 * p.T)); if (!this.repair(q, p.T + slack, k, fixes) || !(q.genes.length < p.genes.length || q.T < p.T - 1) || !(this.score(q) < this.score(p) + slack)) return false; p = q; stat.ok += l.length; return true }
    this.slims = false; try {
      const worn = new Set(), idle = []; for (let k = N - 1; k >= 0; k--) { const x = p.genes[k]; if (x.k === 'glove') { if (!worn.has(x.i)) idle.push(x) } else if (x.k === 'do') for (const i of p.uses[k] || []) if (this.glove.has(i)) worn.add(i) }
      if (idle.length && !without(idle, 3)) for (const x of idle) if (Date.now() < end && !M.has(x) && !without([x], 3)) M.add(x)
      // more gloves than the steps after them wear out, a skillcape or a trimmed helmet that nobody puts on, hides that are left at the end: all at once, or the halves of the list where that does not work out
      const g = p.genes, S = p.snap, last = new Map(), low = new Map(), over = [], extra = x => (x.k === 'glove' || x.k === 'item') && x.i !== undefined && !M.has(x) && !this.gItem[x.i] && !/^(pack|cleared|tasks|kills|pet|upgrade):/.test(this.T.items[x.i])
      for (const x of g) if (extra(x)) low.set(x.i, Infinity); if (low.size) { g.forEach((_, k) => { for (const i of p.uses[k] || []) last.set(i, k) }); for (let k = g.length - 1; k >= 0; k--) { const x = g[k], A = S[k + 1][1].items; for (const [i, v] of low) if (A[i] < v) low.set(i, A[i]); if (!extra(x)) continue; const i = x.i, got = A[i] - S[k][1].items[i]; if (got > 0 && low.get(i) < 0.999 * got || this.isgear(i) && S[k][1].items[i] < 0.5 && last.get(i) > k) continue; low.set(i, low.get(i) - Math.max(0, got)); over.push(x) } }
      const cut = l => { if (!l.length || Date.now() > end || without(l, 0)) return; if (l.length < 2) { if (!without(l, 3)) M.add(l[0]); return } const h = l.length >> 1; cut(l.slice(0, h)); cut(l.slice(h)) }; cut(over)
      const need = new Set(own); for (const g of own) if (B[g]) for (const a of B[g].anc) need.add(a); const l = []; for (let k = p.genes.length - 1; k >= 0; k--) { const x = p.genes[k]; if (x.k !== 'buy') continue; if (!need.has(x.g) && !M.has(x)) l.push(x); need.add(x.g); for (const a of B[x.g].anc) need.add(a); for (const r of B[x.g].reqs) if (r[0] === 4) need.add(r[1]) }
      // things that are made or fetched and that no later step uses (a carp cooked for nobody): from the end, so that what they were made of goes with them. All at once first, then one by one, what costs most first
      const used = new Set(this.goal.items.map(z => z[0])), vain = [], cost = new Map(l.map(x => [x, B[x.g].gp * (this.cg_ ?? this.cg)])); for (let k = p.genes.length - 1; k >= 0; k--) { const x = p.genes[k], t = p.snap[k + 1][0] - p.snap[k][0]; if (x.k === 'do' && x.u[0] === 'have' && !used.has(x.u[1]) && !M.has(x) && t < 1800) { vain.push(x); cost.set(x, t); continue } for (const i of p.uses[k] || []) used.add(i) }
      if (vain.length > 1 && Date.now() < end && without(vain, 0)) for (const x of vain) cost.delete(x)
      const Q = this.quickly_ ||= new WeakSet(), L = [...cost].sort((a, b) => b[1] - a[1]).map(z => z[0]), left = []; for (const x of L) { if (Date.now() > end) break; if (Q.has(x)) left.push(x); else if (!without([x], 0)) { Q.add(x); left.push(x) } }
      for (const x of left) { if (Date.now() > end) break; if (!without([x], 8)) M.add(x) }      // (with a few repairs, that takes ten times as long: something else may have relied on the experience)
      // food that nobody needs, because there is enough of another: the fish and its cooking at once
      const F = this.fares_ ||= (() => { const c = new Set(this.T.food.map(z => z[0])), r = new Set(c); for (const k of this.keys) for (const n of this.T.tiers[k]) { const a = this.T.acts[n]; if (a.kind !== 'combat' && (a.out || []).some(o => c.has(o[0]))) for (const [i] of a.inp || []) r.add(i) } return r })()
      const eat = p.genes.map((x, k) => [x, k]).filter(([x, k]) => x.k === 'do' && x.u[0] === 'have' && F.has(x.u[1]) && !M.has(x) && !this.goal.items.some(z => z[0] === x.u[1]) && p.snap[k + 1][0] - p.snap[k][0] < 1800); if (eat.length && Date.now() < end && !without(eat.map(z => z[0]), 0)) {
        const G = []; for (const [x, k] of eat) { const l = G[G.length - 1]; if (l && k - l.to < 3) { l.push(x); l.to = k } else { const n = [x]; n.to = k; G.push(n) } } for (const l of G) { if (Date.now() > end) break; if (!without(l, 0)) for (const x of l) M.add(x) }
      }
      // crumbs: a few seconds for the rest of something (one herring, four XP) that the step before or after it can do as well (not the ones that last no time: they make sure of something, secure)
      for (const x of p.genes.filter((x, k) => { const t = p.snap[k + 1][0] - p.snap[k][0]; return x.k === 'do' && t > 0.01 && t < 60 && !M.has(x) && !Q.has(x) })) { if (Date.now() > end) break; const k = p.genes.indexOf(x); if (k < 0) continue; const t = p.snap[k + 1][0] - p.snap[k][0]; if (t < 6 ? !without([x], 3) : !without([x], 0)) (t < 6 ? M : Q).add(x) }
    } finally { this.slims = slims } return p
  }
  /* A step until there is a part of a piece of gear (0.4 of a cape) goes on in the game until the whole piece is there. Such a step goes, or it asks for the whole piece */
  pieces(p, secs = 0.5) {
    const end = Date.now() + 1000 * secs, M = this.parts_ ||= new WeakSet()
    for (let k = 0; k < p.genes.length && Date.now() < end; k++) {
      const x = p.genes[k]; if (x.k !== 'do' || x.u[0] !== 'have' || !(x.u[2] < 0.999) || !(this.place[x.u[1]] >= 0) || this.stack[x.u[1]] || M.has(x)) continue; M.add(x); let best = null
      for (const y of [null, { ...x, u: [x.u[0], x.u[1], 1, ...x.u.slice(3)] }]) { const q = this.clone(p); q.genes = p.genes.flatMap(z => z !== x ? [z] : y ? [y] : []); if (this.repair(q, p.T + 120, k, 6) && this.score(q) < this.score(best || p) + (best ? -1 : 120)) best = q } if (best) { p = best; k = Math.max(-1, k - 1) }
    }
    // 1.03 capes are two capes in the game: the whole number below, for what takes a minute or more a piece
    for (let k = 0; k < p.genes.length && Date.now() < end; k++) {
      const x = p.genes[k]; if (x.k !== 'do' || x.u[0] !== 'have' || M.has(x)) continue; const n = Math.floor(x.u[2] + 1e-3), got = p.snap[k + 1][1].items[x.u[1]] - p.snap[k][1].items[x.u[1]], D = p.snap[k + 1][0] - p.snap[k][0]; if (n < 1 || x.u[2] - n < 2e-3 || !(got > 1e-6) || D / got < 60) continue; M.add(x)
      const q = this.clone(p); q.genes[k] = { ...x, u: [x.u[0], x.u[1], n, ...x.u.slice(3)] }; let ok = false; try { this.simulate(q, k, p.T + 1); ok = q.T <= p.T + 0.5 } catch (e) { if (!(e instanceof Short)) throw e } if (ok) p = q
    }
    return p
  }
  /* what can only be had with item b (the fish of the secret area with the message in a bottle), and the actions that need any of it */
  dependents(b) {
    const M = this.dependents_ ||= new Map(); let r = M.get(b); if (r) return r; const D = new Set([b]), keys = new Set()
    for (let more = true; more;) { more = false; for (const k of this.keys) { if (keys.has(k)) continue; const l = this.T.tiers[k].map(n => this.T.acts[n]); if (l.every(a => (a.reqs || []).some(q => q[0] === 2 && D.has(q[1])) || (a.inp || []).some(q => D.has(q[0])))) { keys.add(k); more = true; for (const a of l) for (const [o] of a.perfect >= 0 ? [...a.out, [a.perfect]] : a.out || []) if (o >= 0 && !D.has(o) && this.makers(o).every(z => keys.has(z.key))) D.add(o) } } }
    M.set(b, r = { D, keys }); return r
  }
  /* Hours for one rare piece the goal does not ask for (8 h of blowfish for the message in a bottle in a plan of 46 h): is the plan shorter without it and without all that can only be had with it? One step at a time cannot find that
     out, because every other step that uses it asks for it again. The longest first */
  dispense(p, secs = 2, share = 0.03) {
    const end = Date.now() + 1000 * secs, asked = new Set(this.goal.items.map(z => z[0])), M = this.dispensed_ ||= new Map(), was = [this.due, this.ban, this.part], seen = new Set(), stat = this.dispense_ ||= { tried: 0, ok: 0, s: 0 }
    const what = x => { if (x.k !== 'do') return -1; const u = x.u, sec = u[0] === 'sec' && u[3] === 'have', i = u[0] === 'have' ? u[1] : sec ? u[4] : -1; return i >= 0 && (sec ? u[5] : u[2]) < 3.01 && !asked.has(i) ? i : -1 }
    while (Date.now() < end) {
      const l = new Map(); p.genes.forEach((x, k) => { const i = what(x); if (i < 0 || seen.has(i)) return; const z = l.get(i) || [0, k]; z[0] += p.snap[k + 1][0] - p.snap[k][0]; l.set(i, z) })
      let b = -1, t = Math.max(900, share * p.T); for (const [i, z] of l) if (z[0] > t && !(p.T > 0.98 * (M.get(i) || Infinity))) { b = i; t = z[0] } if (b < 0) break
      seen.add(b); stat.tried++; const { D, keys } = this.dependents(b), T0 = p.T, k0 = l.get(b)[1], S = p.snap, left = []; let r = this.score(p) - 1, best = null
      p.genes.forEach((y, k) => { if (y.k !== 'do') { if (y.k !== 'item' || !D.has(y.i)) left.push(y); return } if (what(y) === b || keys.has(y.a) || y.u[0] === 'have' && D.has(y.u[1])) return
        const a = this.act(y.a); if (y.f >= 0 && D.has(y.f)) y = { ...y, f: -1 }; if (a.kind !== 'combat' && y.c) { const z = this.tier(S[k][1], y.a) || a; if (z.combos[y.c] && this.supplies(z, y.c).some(i => D.has(i))) y = { ...y, c: this.what(S[k][1], z, y.c, D, y.u) } } left.push(y) })
      this.due = Math.min(was[0] || Infinity, Math.max(end, Date.now() + 1500)); this.ban = new Set([...(was[1] || []), ...keys])
      this.part = (pl, e) => { const y = pl.genes[e.k]; return !!y && y.k !== 'slots' && e.kind !== 'goal' && (e.kind === 'item' && D.has(e.what) || y.k === 'do' && y.a.startsWith('combat:') && ((this.vars[y.c || 0] || {}).wear || []).some(i => D.has(i))) }
      try { const q = this.clone(p); q.genes = left; for (const x of [q, this.plan(left.slice())]) if (this.repair(x, x === q ? p.T : 1.06 * p.T + 3600, x === q ? k0 : 0, x === q ? 100 : 300) && this.score(x) < r) { best = x; r = this.score(x) } } finally { [this.due, this.ban, this.part] = was }
      if (best) { stat.ok++; stat.s += T0 - best.T; p = best } else M.set(b, p.T)
    } return p
  }
  /* An axe, a rod and a pickaxe as soon as there is money for them, also in the middle of a step, and the work goes on with the better tool (the player's rule; for a cheap tool it is a matter of seconds). Any other purchase (a star, an obstacle, a
     cooking fire) at the latest right before the first long step that it helps, together with the small steps that are only there for it. What did not go is tried again as soon as its place in the plan or the plan has changed */
  betimes(p, secs = 0.4) {
    const end = Date.now() + 1000 * secs, B = this.T.boosts, M = this.prompted_ ||= new WeakMap(), stat = this.betimes_ ||= { tried: 0, ok: 0, s: 0 }, slims = this.slims; if (!(p.snap.length > p.genes.length) || p.genes.length < 2) return p
    const of = this.tooled_ ||= B.map(b => { const m = b.kind === 'shop' && /_(Axe|Pickaxe|Fishing_Rod)$/.exec(b.key); return m ? this.T.skills.findIndex(z => z.endsWith(m[1] === 'Axe' ? ':Woodcutting' : m[1] === 'Pickaxe' ? ':Mining' : ':Fishing')) : -1 })
    this.slims = false; try {
      const one = k => {      // the purchase in block k: the first block that is different then, -1: it stays where it is
        const x = p.genes[k]; if (!x || x.k !== 'buy' || B[x.g].kind === 'auto' || p.snap[k][1].own[x.g] || p.snap[k][1].bt[x.g] & 128) return -1; const g = x.g, S = p.snap, b = B[g], cost = b.gp, R = b.reqs, s = of[g], long = j => S[j + 1][0] - S[j][0], works = y => { if (y.k !== 'do') return false; const a = this.act(y.a); return s >= 0 ? a.skill === s : !!a.boost && this.boostList(a).includes(g) }
        const on = st => st.own[g] || st.bt[g] & 128, may = st => !on(st) && (st.gp >= cost || this.funds(st) >= cost) && b.cost.every(([i, q]) => st.items[i] >= q) && R.every(q => this.has(st, q)) && b.anc.every(a => this.has(st, [4, a])); let m = k; while (m > 0 && may(S[m - 1][1])) m--
        const was = M.get(x); if (was && was[0] === p.genes[m] && was[1] === p.genes[k - 1] && Math.abs(was[2] - p.T) < 60) return -1; M.set(x, [p.genes[m], p.genes[k - 1], p.T]); const tries = [], y = m > 0 ? p.genes[m - 1] : null, less = (l, j) => { for (; j < k; j++) if (l[j].k === 'do' && l[j].u[0] === 'gp') l[j] = { ...l[j], u: ['gp', 0, Math.max(0, l[j].u[2] - cost), ...l[j].u.slice(3)] }; return l }, rest = p.genes.slice(); rest.splice(k, 1)
        const same = (y, i) => y.u[0] === 'sec' ? { ...y, u: ['xp', s, S[i + 1][1].xp[s]] } : y      // the rest of a step that lasts a number of seconds: as much experience as before, with the better tool that takes less time
        if (s >= 0 && y && works(y) && y.u[0] !== 'goal') {      // in the middle of the step before: at the price, or at the level it asks for
          const a = S[m - 1][1], c = S[m][1], lev = R.find(q => q[0] === 0 && q[1] === s && a.xp[s] < q[2]), f = lev ? (lev[2] - a.xp[s]) / Math.max(1, c.xp[s] - a.xp[s]) : 0; let split = null
          if (y.u[0] === 'gp') { const fa = this.funds(a), u = Math.max(1.0002 * cost, fa + 1.02 * f * (this.funds(c) - fa)); if (u < 0.97 * y.u[2] && u > fa) split = [{ ...y, u: ['gp', 0, u] }, x, { ...y, u: ['gp', 0, y.u[2] - cost] }] } else if (lev && f < 0.97 && this.funds(a) >= cost && !(y.u[0] === 'sec' && y.u[1] === 1)) split = [{ ...y, u: ['xp', s, lev[2] + 0.001] }, x, same(y, m - 1)]
          if (split) { const l = less(rest.slice(), m); l.splice(m - 1, 1, ...split); tries.push([l, m - 1]) }
        }
        let j = m; while (j < k && !(works(p.genes[j]) && long(j) > 5)) j++; const put = i => { const l = less(rest.slice(), i); l.splice(i, 0, x); tries.push([l, i]) }
        if (j < k) { let t = 0; for (let i = j; i < k; i++) if (works(p.genes[i])) t += long(i); if (s >= 0) put(m); if (t > (s >= 0 ? 5 : 60) && (s < 0 || j > m)) put(j) }
        else if (s < 0) {      // it could not be paid earlier: with what is there for it only (logs, a level), if that takes much less time than the purchase would have helped
          let i = 0; while (i < k && !(works(p.genes[i]) && long(i) > 60 && !on(S[i][1]))) i++; if (i < k) {
            let t = 0, own = 0; const near = new Set(); for (let n = k - 1; n > i; n--) { const z = p.genes[n], a = S[n][1]; if (z.k === 'buy' && b.anc.includes(z.g) || z.k === 'do' && (z.u[0] === 'have' && b.cost.some(([c, q]) => c === z.u[1] && a.items[c] < q) || z.u[0] === 'xp' && R.some(q => q[0] === 0 && q[1] === z.u[1] && a.xp[q[1]] < q[2] && z.u[2] < 1.02 * q[2] + 1))) { near.add(z); own += long(n) } else if (works(z)) t += long(n) } if (works(p.genes[i])) t += long(i)
            if (t > 60 && own < 0.1 * t && this.funds(S[i][1]) >= cost) { const l = p.genes.filter((z, n) => n < i || n !== k && !near.has(z)); l.splice(i, 0, ...p.genes.filter(z => near.has(z)), x); tries.push([l, i]) }
          }
        }
        if (s >= 0) { const O = []; let t = 0; for (let i = k - 1; i >= 0; i--) if (works(p.genes[i]) && long(i) > 60) {
            const a = S[i][1], u = p.genes[i].u, no = R.filter(q => !this.has(a, q)); if (!b.anc.every(z => this.has(a, [4, z]))) break
            if (no.length) { const q = no[0], f = (q[2] - a.xp[s]) / Math.max(1, S[i + 1][1].xp[s] - a.xp[s]); if (no.length < 2 && q[0] === 0 && q[1] === s && f < 0.95 && u[0] !== 'goal' && !(u[0] === 'sec' && u[1] === 1)) O.push([i, t += (1 - f) * long(i), q[2]]); break }      // its level is reached in the middle of this one
            O.push([i, t += long(i)]) } if (t > 300) for (const f of [1, 0.6, 0.3]) { const z = O.find(o => o[1] >= f * t - 1); if (z && z[0] < m && !tries.some(y => y[2] && y[1] === z[0])) {
              let i = z[0], low = Infinity; for (let n = k; n > z[0]; n--) { const f = this.funds(S[n][1]); if (f < low) { low = f; i = n } } const l = less(rest.slice(), i), y = p.genes[z[0]], split = !z[2] && y.u[0] === 'gp' && y.u[2] > 1.05 * cost && this.funds(S[z[0]][1]) < cost; if (z[2]) l.splice(z[0], 1, { ...y, u: ['xp', s, z[2] + 0.001] }, x, same(y, z[0])); else l.splice(z[0], split ? 1 : 0, ...(split ? [{ ...y, u: ['gp', 0, 1.0002 * cost] }, x, y] : [x])); tries.push([l, z[0], 15])      // (what is spent on something else in between has to be earned as before)
            } } }
        for (const [l, from, fixes] of tries) { const q = this.clone(p), T0 = p.T; if (fixes && Date.now() > end) break; q.genes = l; stat.tried++; if (this.repair(q, fixes ? p.T - 1 : p.T + 0.5, from, fixes || 3)) { p = q; stat.ok++; stat.s += T0 - q.T; return Math.max(0, from) } } return -1
      }
      for (let n = 0; n < 60 && Date.now() < end; n++) if (!this.toolsin(p, of).some(x => Date.now() < end && one(p.genes.indexOf(x)) >= 0)) break
      let k = Math.max(1, p.genes.indexOf(this.halted_)), c = p.genes.length; for (; c > 0 && Date.now() < end; c--) { if (k >= p.genes.length) k = 1; const j = one(k); if (j >= 0) c += k - j; k = j >= 0 ? j + 1 : k + 1 } this.halted_ = p.genes[k]
    } finally { this.slims = slims } return p
  }
  /* the tools that plan p buys (of: the skill of each), first the one with most work of its skill before it that it could have helped already */
  toolsin(p, of) {
    const S = p.snap, l = []; p.genes.forEach((x, k) => {
      const s = x.k === 'buy' ? of[x.g] : -1; if (!(s >= 0) || S[k][1].own[x.g]) return; const b = this.T.boosts[x.g]; let t = 0
      for (let i = k - 1; i >= 0; i--) { const y = p.genes[i], st = S[i][1]; if (!b.anc.every(a => this.has(st, [4, a]))) break; const w = y.k === 'do' && this.act(y.a).skill === s ? S[i + 1][0] - S[i][0] : 0, no = b.reqs.filter(q => !this.has(st, q)); if (no.length) { const q = no[0], c = S[i + 1][1].xp[s]; if (w && no.length < 2 && q[0] === 0 && q[1] === s && c > q[2]) t += w * (c - q[2]) / (c - st.xp[s]); break } t += w } if (t > 60) l.push([t, x])
    }); return l.sort((a, b) => b[0] - a[0]).map(z => z[1])
  }
  /* A step that ends with a thing that no later step uses (80 amulets of strength from mummies) is there for the experience, or it would be gone by now: it ends with that. It lasts exactly as long, only the words are others */
  purpose(p, secs = 0.3) {
    if (!(p.snap.length > p.genes.length)) return p; const end = Date.now() + 1000 * secs, M = this.purposed_ ||= new WeakSet(), T = this.T, used = new Set(this.goal.items.map(z => z[0])), l = []
    for (let k = p.genes.length - 1; k >= 0; k--) { const x = p.genes[k]; if (x.k === 'do' && x.u[0] === 'have' && !used.has(x.u[1]) && !M.has(x) && !T.items[x.u[1]].startsWith('cleared:') && p.snap[k + 1][0] - p.snap[k][0] > 5) l.push(k); for (const i of p.uses[k] || []) used.add(i) }
    for (const k of l) {
      if (Date.now() > end) break; const x = p.genes[k], a = this.act(x.a), s0 = p.snap[k][1].xp, s1 = p.snap[k + 1][1].xp, of = a.kind === 'combat' ? T.styles[a.style].gain.map(z => z[0]) : [a.skill], s = of.find(z => s1[z] > s0[z] + 1); M.add(x); if (s === undefined || p.snap.slice(k + 1).some((z, n) => n && z[1].items[x.u[1]] < p.snap[k + n][1].items[x.u[1]] - 1e-6)) continue
      const q = this.clone(p); q.genes[k] = { ...x, u: ['xp', s, s1[s]] }; let ok = false; try { this.simulate(q, k, p.T + 1); ok = q.T <= p.T + 0.5 } catch (e) { if (!(e instanceof Short)) throw e } if (ok) p = q
    }
    return p
  }
  /* A plan as the player sees it, before it is shown: nothing bought in vain, no step for a part of a piece, small steps right before what needs them, the same thing once and not three times. secs: for all of it; what was looked at
     once is not looked at again */
  groom(p, secs = 1, hours = 24) {
    if (!(p.snap.length > p.genes.length)) return p; const t0 = Date.now(), F = this.afresh_, anew = !F || secs >= 4 || t0 - F[0] > 20 * F[1]; if (anew) for (const n of ['groomed_', 'prompted_', 'purposed_', 'useful_', 'quickly_', 'parts_', 'stays_', 'inarow_', 'starred_', 'wasted_']) this[n] = undefined      // (what did not go in the plan of a minute ago may go in this one)
    const S = this.groomed_ ||= { lazes: new WeakMap(), twins: new WeakMap() }, was = [this.lazes, this.twins_, this.due], left = () => secs - (Date.now() - t0) / 1000
    this.due = 0; try {
      p = this.useless(p, 0.4 * secs); p = this.betimes(p, Math.min(0.2 * secs, left())); p = this.waste(p, Math.min(0.25 * secs, left())); p = this.pieces(p, Math.min(0.2 * secs, left())); p = this.purpose(p, Math.min(0.15 * secs, left())); this.twins_ = S.twins; if (left() > 0.1) p = this.gather(p, Math.min(0.3 * secs, left()), hours); this.lazes = S.lazes; if (left() > 0.1) p = this.lazy(p, left(), hours, 300); [this.lazes, this.twins_] = was; if (left() > 0.2 * secs) p = this.useless(p, left()); return this.starry(this.inarow(this.orderly(this.lastly(p), 0.4 * secs), 0.3 * secs))
    } finally { [this.lazes, this.twins_, this.due] = was; if (anew) this.afresh_ = [t0, Math.max(100, Date.now() - t0)] }
  }
  /* Stardust falls at the same rate in every constellation. So a step for it works where the most experience comes from, a long one changes over as soon as a better constellation is open, and with the skill at its highest level it works
     where the mastery is not at 99 yet (kko 27.12. 11:20 and 11:25 CET). A step that is there for the mastery of its constellation (a star needs it) stays. Never longer than before */
  starry(p, long = 900) {
    const T = this.T, A = T.skills.indexOf('melvorD:Astrology'), top = this.X(99) - 1e-6, no = this.starred_ ||= new WeakSet(); if (!(p.snap.length > p.genes.length) || A < 0 || !p.snap.length || !this.sky(p.snap[0][1])) return p; const L = this.stars_
    const tried = (k, l, gone = null) => { const q = this.clone(p); q.genes.splice(k, 1, ...l); if (gone) q.genes = q.genes.filter(x => x !== gone); try { this.simulate(q, k, p.T + 6); return q.T <= p.T + 5 ? q : null } catch (e) { if (!(e instanceof Short)) throw e; return null } }
    for (let k = 0; k < p.genes.length; k++) {
      const x = p.genes[k]; if (x.k !== 'do' || x.a === 'AGI' || x.h || x.u[0] === 'mxp' || no.has(x)) continue; const a = this.act(x.a); if (a.skill !== A || !L.includes(a)) continue; no.add(x); const st = p.snap[k][1], name = a.combos[x.c || 0].name, b = this.sky(st), as = (b, x) => { const c = b.combos.findIndex(z => z.name === name); return c < 0 ? null : { ...x, a: b.key, c } }; if (b && b.key !== x.a) { const y = as(b, x), q = y && tried(k, [y]); if (q) { no.add(y); p = q } else if (st.xp[A] < top && /^(have|sec)$/.test(x.u[0]) && p.snap[k + 1][0] - p.snap[k][0] > long) {      // it is there for the mastery that a star asks for: then it says so, and what goes beyond that moves to the better one
        const m = a.m, from = st.mxp[m], to = p.snap[k + 1][1].mxp[m]; let v = Infinity, by = null; for (let n = k + 1; n < p.genes.length; n++) { const z = p.genes[n], w = z.k === 'do' && z.u[0] === 'mxp' && z.u[1] === m ? z.u[2] : z.k === 'buy' ? Math.max(0, ...T.boosts[z.g].reqs.filter(r => r[0] === 1 && r[1] === m).map(r => r[2] + 1e-3)) : 0; if (w > from + 1 && w < v + 1e-6) { v = Math.min(v, w); if (z.k === 'do') by = z } }
        if (v < Infinity) { const D = p.snap[k + 1][0] - p.snap[k][0], z = { ...x, u: ['mxp', m, v] }, rest = v < to - 1 && y && (x.u[0] === 'sec' ? { ...y, u: ['sec', x.u[1], D * (to - v) / (to - from), ...x.u.slice(3)] } : y), r = tried(k, rest ? [z, rest] : [z], by); if (r) { p = r; continue } }
      } }
      const y = p.genes[k], t0 = p.snap[k][0], t1 = p.snap[k + 1][0], end = p.snap[k + 1][1].xp[A], n = L.filter(b => b.level > this.level(st.xp[A]) && this.X(b.level) < end).sort((b, c) => b.level - c.level)[0]; if (st.xp[A] >= top || !n || y.u[0] === 'xp' || y.u[0] === 'goal' || !(t1 - t0 > long)) continue
      const X = this.X(n.level) + 1e-3, s = (t1 - t0) * (X - st.xp[A]) / (end - st.xp[A]); if (t1 - t0 - s < long) continue; const e = { ...y, u: ['xp', A, X] }, z = as(n, y.u[0] === 'sec' ? { ...y, u: ['sec', y.u[1], y.u[2] - s, ...y.u.slice(3)] } : y), q = z && tried(k, [e, z]); if (q) { no.add(e); p = q }      // (the second part is looked at next)
    } return p
  }
  /* The same action several times in a row with nothing but purchases in between (Assistant Cook to level 54, gloves, to level 56, gloves, to level 57): all of it is bought before the first of them if the GP are there, and one step is
     left. Never longer than before */
  inarow(p, secs = 0.3) {
    const end = Date.now() + 1000 * secs, no = this.inarow_ ||= new WeakSet(), way = x => JSON.stringify([x.a, x.c || 0, x.p, x.w, x.f, x.d, x.sd, x.b]); if (!(p.snap.length > p.genes.length)) return p
    for (let j = 0; j + 1 < p.genes.length && Date.now() < end;) {
      const g = p.genes, x = g[j]; let m = j + 1; if (x.k !== 'do' || x.a === 'AGI' || x.h || no.has(x)) { j++; continue } while (m < g.length && (g[m].k === 'glove' || g[m].k === 'slots' || g[m].k === 'buy')) m++; const y = g[m]
      if (!y || y.k !== 'do' || y.a !== x.a || y.h || way(x) !== way(y) || p.snap[j + 1][0] - p.snap[j][0] < 1 || p.snap[m + 1][0] - p.snap[m][0] < 1) { j++; continue }
      const q = this.clone(p); q.genes = [...g.slice(0, j), ...g.slice(j + 1, m), x.e && !y.e ? { ...y, e: 1 } : { ...y }, ...g.slice(m + 1)]; let ok = false; try { this.simulate(q, j, p.T + 1); ok = q.T <= p.T + 0.5 } catch (e) { if (!(e instanceof Short)) throw e }
      if (ok) p = q; else { no.add(x); j++ }
    }
    return p
  }
  /* The last step ends with what the goal asks for. One that comes from another plan ended with a number of GP or XP that happens to be where the goal is met ("CHEF until 2'700'784 GP" for 200 Shark) */
  lastly(p) {
    const G = this.goal, N = p.genes.length, x = p.genes[N - 1]; if (!(p.snap.length > N) || !x || x.k !== 'do' || x.a === 'AGI' || x.h || x.u[0] === 'goal' || x.u[0] === 'gp' && G.gp > 0 || this.asks()(x)) return p
    const a = p.snap[N - 1][1], l = [...G.xp.filter(z => a.xp[z[0]] < z[1] - 1e-6).map(z => ['xp', z[0], z[1]]), ...G.items.filter(z => a.items[z[0]] < z[1] - 1e-9).map(z => ['have', z[0], z[1]]), ...G.mxp.filter(z => a.mxp[z[0]] < z[1] - 1e-6).map(z => ['mxp', z[0], z[1]])], plain = !(G.gp > 0) && !(G.fill || []).length && !(G.own || []).length
    for (const u of [...(plain && l.length === 1 ? l : []), ['goal']]) { const q = this.clone(p); q.genes = p.genes.slice(); q.genes[N - 1] = { ...x, u }; try { this.simulate(q, N - 1, p.T + 1); if (q.T <= p.T + 0.5) return q } catch (e) { if (!(e instanceof Short)) throw e } }
    return p
  }
  /* The same plan in an order that a player understands: what is bought in several goes with nothing in between that uses it is bought at once, and gloves are bought right before the step that wears them. A step that earns up to a
     number of GP in between has that much more in hand. It takes exactly as long; otherwise the plan stays as it is */
  orderly(p, secs = 0.6) {
    const end = Date.now() + 1000 * secs, no = this.stays_ ||= new WeakSet(); if (!(p.snap.length > p.genes.length) || !p.genes.some(x => x.k === 'glove')) return p
    const move = (p, only) => {      // the genes with the purchases of `only` (null: all) moved, and which ones these are
      const g = p.genes.slice(), N = g.length, idx = g.map((_, k) => k), moved = [], wears = (k, i) => { const l = p.uses[k]; if (l) for (const z of l) if (z === i) return true; return false }
      for (let n = N - 1; n >= 0; n--) {
        const x = g[n]; if (x.k !== 'glove' || only && !only.has(x) || no.has(x)) continue; let j = n + 1; while (j < N && !(g[j].k === 'glove' && g[j].i === x.i) && !(g[j].k === 'do' && wears(idx[j], x.i))) j++; if (j >= N || j === n + 1) continue
        const k = idx[n], paid = this.funds(p.snap[k][1]) - this.funds(p.snap[k + 1][1]); let ok = paid > 0; for (let m = n + 1; m < j && ok; m++) if (g[m].k === 'do' && (g[m].u[0] === 'goal' || g[m].u[0] === 'empty')) ok = false; if (!ok) continue
        for (let m = n + 1; m < j; m++) if (g[m].k === 'do' && g[m].u[0] === 'gp') g[m] = { ...g[m], u: g[m].u.map((v, z) => z === 2 ? v + paid : v) }
        g.splice(j - 1, 0, ...g.splice(n, 1)); idx.splice(j - 1, 0, ...idx.splice(n, 1)); moved.push(x)
      } return [g, moved]
    }
    const slims = this.slims; this.slims = false; try {
      const go = l => {      // all of them, or the halves of the list where that does not work out
        const [g, moved] = move(p, l); if (!moved.length) return; const q = this.plan(g); if (this.repair(q, p.T + 2, 0, 0) && Math.abs(q.T - p.T) < 2) { p = q; return } if (moved.length < 2) no.add(moved[0]); if (moved.length < 2 || Date.now() > end) return
        const m = moved.length >> 1; go(new Set(moved.slice(0, m))); if (Date.now() < end) go(new Set(moved.slice(m)))
      }; go(null)
    } finally { this.slims = slims } return p
  }
  /* blocks that the goal itself asks for */
  asks() { const G = this.goal; return x => x.k === 'do' && (x.u[0] === 'goal' || x.u[0] === 'mxp' && G.mxp.some(z => z[0] === x.u[1] && z[1] > x.u[2] - 1) || x.u[0] === 'have' && G.items.some(z => z[0] === x.u[1]) || x.u[0] === 'xp' && G.xp.some(z => z[0] === x.u[1] && z[1] <= x.u[2])) }
  /* blocks for things or money that make more than anything after them uses: [[gene, what is left of it (null: nothing), seconds that saves], ..], in the order of the plan */
  idle(p) {
    const N = p.genes.length, by = new Map(), out = [], F = [], last = new Map(); p.genes.forEach((x, k) => { if (x.k !== 'do' || x.u[0] !== 'have' && x.u[0] !== 'gp' && !(x.u[0] === 'sec' && x.u[1])) return; const i = x.u[0] !== 'have' ? -1 : x.u[1]; if (i >= 0 && (this.gItem[i] || /^(cleared|tasks|kills):/.test(this.T.items[i]))) return; if (!by.has(i)) by.set(i, []); by.get(i).push(k) })
    for (const [i, l] of by) {
      const one = i >= 0 && (this.eqItem[i] || this.gearItem[i]) && (this.goal.items.some(z => z[0] === i) || (last.size || p.uses.forEach((z, k) => { for (const y of z || []) last.set(y, k) }), last.get(i) > l[0])) ? 1 : 0      // (the first piece stays if anything after it wears it or is made of it)
      const val = k => { const s = p.snap[k][1]; return i < 0 ? F[k] ??= this.funds(s) : s.items[i] - Math.max(this.keep[i] < 1e17 ? this.keep[i] : 0, one) }; let j = N, low = Infinity
      for (let n = l.length - 1; n >= 0; n--) { const k = l[n]; for (; j > k; j--) { low = Math.min(low, val(j)); const y = p.genes[j - 1]; if (y.k === 'anew' && y.i === i) low = Infinity } if (!(low > 1e-6)) continue; const made = val(k + 1) - val(k), d = Math.min(low, made); if (!(d > 0) || d < 0.002 * made) continue; const x = p.genes[k], t = (p.snap[k + 1][0] - p.snap[k][0]) * d / made; low -= d; if (t > 5) out.push([k, x, d > made * 0.999 ? null : { ...x, u: x.u[0] === 'sec' ? ['sec', x.u[1], x.u[2] * (1 - d * 0.9999 / made), ...x.u.slice(3)] : [x.u[0], x.u[1], x.u[2] - d * 0.9999] }, t]) }
    }
    const lows = new Map(); for (const x of p.genes) if ((x.k === 'glove' || x.k === 'item') && x.i !== undefined && !/^(pack|cleared|tasks|kills|pet|upgrade):/.test(this.T.items[x.i]) && !this.isgear(x.i) && !this.gItem[x.i]) lows.set(x.i, Infinity)
    const next = [], cost = () => { let t = 0, v = 0; p.genes.forEach((x, k) => { if (x.k === 'do' && x.u[0] === 'gp') { t += p.snap[k + 1][0] - p.snap[k][0]; v += this.funds(p.snap[k + 1][1]) - this.funds(p.snap[k][1]) } }); return v > 0 ? t / v : 0 }; let each, dear = false; for (let k = N - 1; k >= 0; k--) {      // a part of the agility course that another one replaces within a quarter of an hour; gloves and material from the shop that are left over. Where no step for money comes after it, it costs nothing
      const x = p.genes[k], n = x.k === 'buy' ? this.obstSlot[x.g] : -1; if (x.k === 'do' && x.u[0] === 'gp' && p.snap[k + 1][0] - p.snap[k][0] > 1) dear = true; if (lows.size) { const B = p.snap[k + 1][1].items; for (const [i, v] of lows) if (B[i] < v) lows.set(i, B[i]) }
      if ((x.k === 'glove' || x.k === 'item') && lows.has(x.i)) { const i = x.i, got = p.snap[k + 1][1].items[i] - p.snap[k][1].items[i], d = Math.min(got, lows.get(i) - (this.keep[i] < 1e17 ? this.keep[i] : 0)), v = this.funds(p.snap[k][1]) - this.funds(p.snap[k + 1][1]); if (got > 0 && v > 0 && d > 0.05 * got && (x.k === 'item' || d > 0.999 * got)) { lows.set(i, lows.get(i) - d); if (dear) out.push([k, x, d > 0.999 * got ? null : { ...x, n: x.n - d * 0.9999 }, Math.max(6, v * d / got * (each ??= cost()))]) } continue }      // (gloves and material bought in vain)
      if (n < 0 || p.snap[k][1].bt[x.g] & 128 || !(p.snap[k + 1][1].bt[x.g] & 128)) continue; const m = next[n]; next[n] = k; if (m !== undefined && p.snap[m][0] - p.snap[k + 1][0] < 900 && dear && !(this.goal.own || []).includes(x.g)) out.push([k, x, null, Math.max(6, (this.funds(p.snap[k][1]) - this.funds(p.snap[k + 1][1])) * (each ??= cost()))])
    } return out.sort((a, b) => a[0] - b[0]).map(z => z.slice(1))
  }
  /* What is made anyway brings money, too: changes of plan p as [seconds it may save, name, change of a list of genes that returns the first block it touched].
     1. a block for experience whose goods nobody needs later works for money for a time (what it makes then may be sold);  2. a block for money gives way to an action whose experience is needed later;
     3. gloves with charges for the last part of a long block, paid with such goods, and less of what that part no longer uses up;  4. money is tied up for less long (thrifty) */
  vends(p) {
    const T = this.T, g = p.genes, N = g.length, S = p.snap, e = S[N][1], L = [], len = k => S[k + 1][0] - S[k][0], [rest, all] = this.goods(p), sure = p.T * 2e-5 + 5
    const M = [], trained = new Set(this.goal.mxp.map(z => T.mskill[z[0]])); g.forEach((x, k) => { if (x.k !== 'do' || !this.earns(x.u) || x.u[0] === 'goal' || !(len(k) > 1)) return; const w = this.meant(x.u)[0]; if (/^(mxp|pool|fill)$/.test(w) || w === 'xp' && trained.has(this.act(x.a).skill)) return; const v = this.funds(S[k + 1][1]) - this.funds(S[k][1]); if (!(v > 0)) return; let c = len(k); T.skills.forEach((_, z) => { const y = S[k + 1][1].xp[z] - S[k][1].xp[z]; if (y > 0) c -= this.eased(p, k, z, y) }); M.push([k, v, len(k), c]) })      // [block, GP, seconds, seconds without the training that it saves later on]
    const paid = M.slice(); if (this.goal.gp > 0) g.forEach((x, k) => { if (x.k !== 'do' || x.u[0] !== 'goal' || !this.earns(x.u) || !(len(k) > 60)) return; const v = this.funds(S[k + 1][1]) - this.funds(S[k][1]); let c = len(k); if (!(v > 0)) return; T.skills.forEach((_, z) => { const y = S[k + 1][1].xp[z] - S[k][1].xp[z]; if (y > 0) c -= this.eased(p, k, z, y) }); paid.push([k, v, len(k), c]) })      // the GP the goal asks for are earned in its last blocks
    const open = k => rest[k] > 0 && this.toils(g[k]), own = new Map(), made = i => { const y = own.get(i); return y ? 1.5 * y[0] / y[1] : BIG }; g.forEach((x, k) => { if (x.k !== 'do' || x.u[0] !== 'have') return; const i = x.u[1], n = S[k + 1][1].items[i] - S[k][1].items[i]; if (!(n > 0)) return; const y = own.get(i); if (y) { y[0] += len(k); y[1] += n } else own.set(i, [len(k), n]) })      // made: seconds a piece of item i takes in this plan (its own material counts as half of that). The prices of the start are far too high for what is made late
    const F = S.map(z => this.funds(z[1])), before = (k, q) => {      // blocks for money before block k that earn q GP less without leaving a purchase in between short: [seconds saved, GP, blocks]
      const l = [], F1 = F.slice(0, k + 1); let t = 0, sum = 0; for (const [m, v, d, c] of M.filter(z => z[0] < k && z[3] > 0).sort((a, b) => b[3] / b[1] - a[3] / a[1])) { let y = Math.min(q - sum, v); for (let j = m + 1; j <= k; j++) y = Math.min(y, F1[j]); if (!(y > 0.02 * v)) continue; for (let j = m + 1; j <= k; j++) F1[j] -= y; sum += y; t += y / v * c; l.push([g[m], y, v, d]); if (l.length > 3) break } return [t, sum, l]
    }
    const forSale = (h, k, most = Infinity) => h.splice(k, 1, ...this.forsale(h[k], len(k), Math.min(1, rest[k] / all[k], most / all[k])))
    for (let k = 0; k < N; k++) if (open(k) && len(k) > 10) { let q = rest[k], t = 0; const cut = [], use = Math.min(q, F[k] - F[k + 1]), pre = use > 2000 ? before(k, use - Math.min(0.02 * use, 3000)) : [0, 0, []]; t = pre[0]; q -= pre[1]; for (const [m, v, d, c] of paid) if (m > k && q > 0) { const y = Math.min(q, v); t += y / v * Math.max(0, c); q -= y; if (g[m].u[0] === 'sec') cut.push([g[m], y / v, d]) } if (t > sure) L.push([t, 'h' + g[k].a + rest[k].toPrecision(3), h => { for (const [x, f, d] of cut) { const n = h.indexOf(x); if (n < 0) continue; if (f > 0.995) h.splice(n, 1); else h[n] = this.bit(x, d * (1 - f)) } forSale(h, k); if (!pre[2].length) return k; const at = new Map(pre[2].map(z => [z[0], z])); let a = k, less = 0; const o = []; for (let n = 0; n < h.length; n++) { const x = h[n], z = n < k && at.get(x); if (z) { a = Math.min(a, n); less += z[1]; if (z[1] > 0.98 * z[2]) continue; o.push(x.u[0] === 'gp' ? { ...x, u: ['gp', x.u[1], Math.max(1, x.u[2] - less)] } : this.bit(x, z[3] * (1 - z[1] / z[2]))) } else o.push(n < k && less > 0 && x.k === 'do' && x.u[0] === 'gp' ? { ...x, u: ['gp', x.u[1], Math.max(1, x.u[2] - less)] } : x) } h.length = 0; for (const x of o) h.push(x); return a }]) }      // (a block with an amount as its end gets shorter by itself, one that runs for a time does not. pre: it pays for its own material, no block before it has to)

    for (const [m, v, d, was] of M) {
      if (d < Math.max(30, 1e-4 * p.T) || was < sure) continue; const s = S[m][1], x = g[m], l = [], seen = new Set(), saved = this.saves(p, m, s, v)
      for (const z of this.ready(s, this.src(s, 'gp'))) { const a = z[0], c = z[3] || 0; if (a.kind === 'combat' || a.key === x.a && c === (x.c || 0)) continue; const t = z[1] * v + this.ulock(s, z[2]); if (!(t < 4 * d)) continue; const net = t - saved(z); if (net < was - sure) l.push([was - net, z, a.key]) }
      for (const [t, z, key] of l.sort((a, b) => b[0] - a[0])) { if (seen.has(key)) continue; seen.add(key); if (seen.size > 4) break; L.push([t, 'm' + x.a + '>' + key + v.toPrecision(3), h => { h[m] = this.do(z, x.u[0] === 'sec' ? ['sec', 1, z[1] * v] : x.u, x); return m }]) }
    }
    for (let j = 0; j < N; j++) {
      const x = g[j]; if (x.k !== 'do' || x.a === 'AGI' || x.h || !['xp', 'mxp', 'goal', 'sec', 'have'].includes(x.u[0]) || !(len(j) > Math.max(120, 3e-4 * p.T))) continue; const s = S[j][1], a = this.tier(s, x.a), cs = a.combos; if (!cs || a.kind === 'combat') continue; const plain = c => c.name.split('+').filter(w => !/_Gloves$/.test(w)).join('+'), now = cs[x.c || 0], worn = !!(now && now.use && now.use.length), old = worn ? cs.find(c => !(c.use && c.use.length) && plain(c) === plain(now)) : now, c0 = cs.indexOf(old); if (!old) continue      // (worn: it has gloves, but not for all of its time)
      cs.forEach((c, n) => {
        if (!c.use || !c.use.length || worn && c !== now || plain(c) !== plain(old) || !c.reqs.every(q => q[0] === 2 && c.use.includes(q[1]) || this.has(s, q))) return; const i = c.use[0], [, , per] = this.glove.get(i), price = this.glovePrice(s, i), gr = this.gearFor(s, a, n, x.u), r0 = this.rec(s, a, c0, gr), r1 = this.rec(s, a, n, gr), w = this.worth(a, r1, x.u) / this.worth(a, r0, x.u), q = -this.item(r1, i); if (!(w > 1.01) || !(q > 0)) return; const d = len(j) - (worn ? Math.max(0, s.items[i] - S[j + 1][1].items[i]) / q : 0); if (!(d > Math.max(120, 3e-4 * p.T))) return
        const cost = this.costs(p, j); let work = 1; for (const z of r0.neg) if (z !== r0.fd) work -= r0.iq[z] * Math.min(this.price_(p, cost, r0.it[z], -r0.iq[z] * d), made(r0.it[z])); let pot = 0; const from = []; for (let k = N - 1; k >= 0; k--) if (k !== j && open(k)) { pot += rest[k]; if (k < j) from.push(k) }
        const t1 = per / q, most = Math.ceil(d / w / t1 - 1e-6), side = /^(xp|mxp|pool|goal)$/.test(x.u[0] === 'sec' ? this.meant(x.u)[0] : x.u[0]) ? null : this.xpr(a, r0, a.skill), lost = t => side === null ? 0 : trained.has(a.skill) ? 0.9 * t : this.eased(p, j, a.skill, side * t, true), gain = b => { const t = Math.min(d / w, b * t1) * (w - 1); return t * work - lost(t) - Math.max(0, b * price - pot) * cost.gp }, tries = new Set([1, 2, 3, 5, 8, 13, 21, 34, most, Math.floor(pot / price), Math.ceil(pot / price)].filter(b => b > 0 && b <= most && b < 300)), best = [...tries].map(b => [gain(b), b]).filter(z => z[0] > sure).sort((a, b) => b[0] - a[0]).slice(0, 3)
        for (const [t, b] of best) L.push([t, 'g' + x.a + '|' + n + '|' + b + '|' + (d / 60).toFixed(0), h => {
          const share = Math.min(1, b * t1 * w / d); let low = j; for (const [y] of a.inp || []) { let less = Math.max(0, S[j][1].items[y] - S[j + 1][1].items[y]) * share * d / len(j) * (1 - 1 / w); for (let k = j - 1; k >= 0 && less > 1e-6; k--) if (h[k].k === 'do' && h[k].u[0] === 'have' && h[k].u[1] === y) { const was = S[k][1].items[y], n = Math.max(was, h[k].u[2] - less); less -= h[k].u[2] - n; h[k] = { ...h[k], u: ['have', y, Math.max(1e-3, n)] }; low = k } }
          const packs = Array.from({ length: b }, () => ({ k: 'glove', i })), on = { ...x, c: n }; h.splice(j, 1, ...(worn ? [...packs, x.u[0] === 'sec' ? this.bit(x, len(j) - (w - 1) * Math.min(d / w, b * t1)) : x] : share > 0.98 ? [...packs, on] : [this.bit(x, 0.99 * d * (1 - share)), ...packs, this.bit(on, 0.995 * d * share / w), ...(x.u[0] === 'sec' ? [] : [x])])); let owe = b * price; for (const k of from) { if (owe <= 0) break; forSale(h, k, owe * 1.02); owe -= rest[k]; low = Math.min(low, k) } return low
        }])
      })
    } return L.concat(this.thrifty(p, M), this.parcels(p, M)).sort((a, b) => b[0] - a[0])
  }
  /* Material for a long block that comes back as goods (parcel, planner.js) needs no block for money of its own but a small start. So the blocks for money (M, as in vends) get as much shorter as is possible when all such material is paid little by little, all of them at once: one purchase alone is no use when the next one needs the same money again. Changes of plan p as in vends */
  parcels(p, M) {
    const g = p.genes, N = g.length, S = p.snap, F = S.map(z => this.funds(z[1])), price = new Map(), L = [], sure = p.T * 2e-5 + 5; M = M.filter(z => g[z[0]].u[0] === 'gp' && z[3] > 0.2 * sure)
    if (M.length) for (let k = 0; k < N; k++) {
      const x = g[k], c = F[k] - F[k + 1]; if (x.k === 'glove' ? !(c > 1e4) : x.k !== 'item' || !(x.n > 20) || !(c > 1e5) || this.gearItem[x.i] || this.eqItem[x.i]) continue; const i = x.i; let n = S[k + 1][1].items[i] - S[k][1].items[i], u = 0, R = 0; if (!(n > 20)) continue; const each = c / n
      for (let z = k + 1; z < N && u < 0.95 * n; z++) { const d = S[z][1].items[i] - S[z + 1][1].items[i]; if (!(d > 0)) { if (d < 0) { if (g[z].k !== x.k) break; n -= d } continue } if (g[z].k !== 'do') continue; u += d; R += Math.max(0, F[z + 1] - F[z]) } if (R > 0.4 * each * u) price.set(i, Math.max(price.get(i) || 0, each))
    }
    if (!price.size) return L
    const W = F.slice(), need = new Float64Array(N + 1), worn = new Float64Array(N + 1), spent = t => { let z = 0; while (z < N && S[z + 1][0] <= t) z++; return z >= N ? worn[N] : worn[z] + (worn[z + 1] - worn[z]) * (t - S[z][0]) / Math.max(1e-9, S[z + 1][0] - S[z][0]) }; let hands = false, stuff = false; W[N] -= this.goal.gp || 0      // W: money when the material that is used up later is not paid yet, less a share of it to start with
    for (const [i, c] of price) { const tied = new Float64Array(N + 1); let low = Infinity; for (let z = N; z >= 0; z--) { const q = S[z][1].items[i]; low = Math.min(low, q); tied[z] = (q - low) * c } for (let z = 0; z <= N; z++) if (tied[z] > 0) { let e = z, top = 0; while (e <= N && tied[e] > 0) top = Math.max(top, tied[e++]); for (; z < e; z++) { W[z] += tied[z]; if (!this.glove.has(i)) need[z] += top } } if (this.glove.has(i)) { hands = true; for (let z = 0; z < N; z++) if (g[z].k === 'do') worn[z + 1] += Math.max(0, S[z][1].items[i] - S[z + 1][1].items[i]) * c } else stuff = true }
    for (let z = 0; z < N; z++) worn[z + 1] += worn[z]      // worn: GP for the charges that are used up to then
    const drop = new Set(), eats = x => (this.act(x.a).inp || []).some(y => price.has(y[0])) || ((this.act(x.a).combos || [])[x.c || 0]?.use || []).some(i => price.has(i)), goes = x => x.u[0] === 'xp' ? x.u[1] : x.u[0] === 'sec' && x.u[3] === 'xp' ? x.u[4] : -1; let from = -1, was = null      // blocks that were cut into parts before are put together again: the repair cuts them anew
    g.forEach((x, k) => { if ((x.k === 'item' || x.k === 'glove') && price.has(x.i)) return; if (x.k !== 'do' || x.a === 'AGI' || goes(x) < 0 || !eats(x)) { was = null; return } if (!was || was.a !== x.a || (was.c || 0) !== (x.c || 0) || goes(was) !== goes(x)) from = k; else if (x.u[0] === 'xp') for (let z = from; z < k; z++) drop.add(g[z]); was = x })
    for (const [f, h] of [[0.08, 0.6], [0.25, 2], ...hands ? [[0.12, 1.1]] : [], ...hands && stuff ? [[1, 0.6]] : []]) {      // h: hours that gloves have to last to start with
      const W1 = W.map((w, z) => w - f * need[z] - (hands && z < N ? spent(S[z][0] + 3600 * h) - worn[z] : 0)), l = []; let t = 0; for (const [k, v, d, c] of M.slice().sort((a, b) => b[3] / b[1] - a[3] / a[1])) { let y = v; for (let z = k + 1; z <= N && y > 0; z++) y = Math.min(y, W1[z]); if (!(y > 0.02 * v) || !(y / v * c > 0.2 * sure)) continue; for (let z = k + 1; z <= N; z++) W1[z] -= y; l.push([k, y, v]); t += y / v * c }
      if (!(t > 2 * sure) || L.some(z => Math.abs(z[0] - t) < 0.02 * t)) continue; const cut = new Map(l.map(z => [g[z[0]], z])), at = new Map(g.map((x, k) => [x, k])); L.push([t, 'r' + f + '|' + l.map(z => g[z[0]].a.split(':').pop() + z[1].toPrecision(2)).join('|').slice(0, 80), h => {
        let a = -1, less = 0; const o = []; h.forEach((x, k) => { const z = cut.get(x); if (drop.has(x)) { if (a < 0) a = k; return } if (z) { less += z[1]; if (a < 0) a = k; if (z[1] > 0.98 * z[2]) return } o.push(less > 0 && x.k === 'do' && x.u[0] === 'gp' ? { ...x, u: ['gp', x.u[1], Math.max(1, x.u[2] - less)] } : x) }); h.length = 0; for (const x of o) h.push(x); return a
      }, 200])
    } return L
  }
  /* A big purchase has to be earned beforehand, in blocks for money, though much of it may come back with the goods that are made of it, and more money may come in by itself later on. So the material is bought in parts, each paid by the goods of the one before, or
     the purchase, with the block that uses it up, waits until there is money anyway. The blocks for money before it (M, as in vends) get that much shorter. Changes of plan p as in vends */
  thrifty(p, M) {
    const g = p.genes, N = g.length, S = p.snap, want = new Map(this.goal.mxp), L = [], same = new Map()      // same: how many moves cut the same blocks already
    M = M.map(([k, v, d]) => { const a = this.act(g[k].a), s = S[k][1], e = S[k + 1][1]; if (a.m >= 0 && s.mxp[a.m] < want.get(a.m)) return [k, v, d, 0]; let c = d; s.xp.forEach((x, z) => { if (e.xp[z] > x) c -= this.eased(p, k, z, e.xp[z] - x, true) }); return [k, v, d, c] })      // here the last number is what a block costs without the experience it brings, all of which has to be made up for
    const F = S.map(z => this.funds(z[1])), low = F.slice(), sure = p.T * 2e-5 + 5; for (let k = N - 1; k >= 0; k--) low[k] = Math.min(low[k], low[k + 1])
    const cuts = (k, q) => {      // which blocks for money before block k earn q GP less without leaving a purchase in between short: the few where that saves most, many small ones would change too much else: [seconds saved, GP, change]
      const l = [], F1 = F.slice(0, k + 1), gain = z => z[3] * Math.min(1, q / z[1]); let t = 0, sum = 0; for (const [m, v, d, c] of M.filter(z => z[0] < k && gain(z) > 0.5 * sure).sort((a, b) => gain(b) - gain(a))) { if (!(q - sum > 0.05 * q) || l.length > 2) break; let y = Math.min(q - sum, v); for (let j = m + 1; j <= k; j++) y = Math.min(y, F1[j]); if (!(y > 0.02 * v)) continue; for (let j = m + 1; j <= k; j++) F1[j] -= y; sum += y; t += y / v * c; l.push([g[m], y, v, d]) }
      const cut = h => { let a = N; for (const [x, y, v, d] of l) { const n = h.indexOf(x), f = y / v; if (n < 0) continue; a = Math.min(a, n); if (f > 0.98) h.splice(n, 1); else h[n] = x.u[0] === 'gp' ? { ...x, u: ['gp', x.u[1], x.u[2] - y] } : this.bit(x, d * (1 - f)) } return a }; cut.id = l.map(z => g.indexOf(z[0])).join(); return [t, sum, cut]
    }
    for (let k = 0; k < N; k++) {
      const x = g[k], c = F[k] - F[k + 1]; if (x.k !== 'item' && x.k !== 'buy' || !(c > 1e6)) continue; let j = -1, R = 0
      if (x.k === 'item') { const i = x.i, a = S[k][1].items[i], n = S[k + 1][1].items[i] - a; if (!(n > 1)) continue; for (let z = k + 1; z < N && S[z][1].items[i] > a + 0.05 * n; z++) if (S[z][1].items[i] - S[z + 1][1].items[i] > 0.5 * n) { j = z; break } if (j < 0 || g[j].k !== 'do' || !/^(sec|xp|mxp)$/.test(g[j].u[0]) || this.earns(g[j].u)) continue; R = Math.max(0, F[j + 1] - F[j])
        const d = S[j + 1][0] - S[j][0], u = S[j][1].items[i] - S[j + 1][1].items[i]; let last = 0; for (const m of [2, 3, 4, 6, 8]) { const w = Math.min(R * (m - 1) / m, low[j + 1]); if (w < 1.08 * last) break; last = w; const [t, q, cut] = cuts(k, w); if (t > sure && d / m > 600) L.push([t, 'p' + x.i + '|' + m + '|' + c.toPrecision(3), h => { const at = p.at ||= new Map(g.map((x, n) => [x, n])), y = h.indexOf(g[j]), z = h.indexOf(x), o = []; for (let e = 0; e < m; e++) { const part = e < m - 1 || g[j].u[0] === 'sec' ? this.bit(g[j], d / m) : g[j]; at.set(part, j); o.push({ ...x, n: e < m - 1 ? a + u / m : x.n - u * (m - 1) / m }, part) } h.splice(y, 1, ...o); h.splice(z, 1); return Math.min(z, cut(h)) }, 150]) } }
      let least = Infinity, top = 0; const best = []; for (let z = k + 1; z < N; z++) {      // moved behind block z
        least = Math.min(least, z <= j ? F[z + 1] + c : F[z + 1] + c - R); if (z <= j) continue; const q = Math.min(least, F[z + 1] - R, low[z + 1]); if (q > 1.15 * top + 1e6) { top = q; best.push([q, z]) } }
      for (const [q0, z] of best.slice(-3)) { const [t, q, cut] = cuts(k, q0); if (!(t > (x.k === 'buy' ? 5 : 1) * sure)) continue; const id = cut.id, y = same.get(id) || 0; if (y > 2) continue; same.set(id, y + 1); const e = g[z], mv = j < 0 ? [x] : [x, g[j]]; L.push([x.k === 'buy' ? 0.5 * t : t, 'l' + (x.k === 'buy' ? 'g' + x.g : x.i) + '|' + (g[z].a || g[z].k) + Math.round(S[z][0] / 36000) + '|' + c.toPrecision(3), h => { const a = h.indexOf(x); for (const o of mv) h.splice(h.indexOf(o), 1); h.splice(h.indexOf(e) + 1, 0, ...mv); return Math.min(a, cut(h)) }, 150]) }
    } return L
  }
  /* Without more room in the pool a level above some 80 to 94 costs more than what fits above its step, so only the running action gets help there, just before each of its levels. A mastery that is dear to train goes level by level then, and in between a quick action of the skill fills
     the pool: it pays all that fits each time. Changes of plan p as in vends */
  doles(p) {
    const g = p.genes, N = g.length, S = p.snap, L = [], sure = p.T * 2e-5 + 60; if (!this.mg.length) return L; this.goods(p)
    for (let k = 0; k < N; k++) {
      const x = g[k]; if (x.k !== 'do' || x.u[0] !== 'mxp' || x.a === 'AGI' || x.h) continue; const st = S[k][1], b = S[k + 1][1], a = this.tier(st, x.a), s = a.skill, m = x.u[1], y = st.mxp[m], l0 = this.level(y), l1 = this.level(b.mxp[m] + 1e-3); if (a.m !== m || a.kind === 'combat' || l1 < l0 + 2 || !this.cap[s]) continue
      const r = this.rec(st, a, x.c || 0, this.gearFor(st, a, x.c || 0, x.u)), full = this.cap[s] * Math.max(r && r.pcap || 1, this.brim[s]), top = full - 0.95 * this.cap[s]; if (!r || !(r.mxp > 0) || this.X(l1) - this.X(l1 - 1) <= top) continue
      const d = S[k + 1][0] - S[k][0]; let mat = 0; for (const j of p.uses[k] || []) { const q = st.items[j] - b.items[j]; if (q > 1e-9) { const c = this.costof(p, j), l = p.cost_.by.get(j); if (c < Infinity && l) mat += c * Math.min(q, l.reduce((s, n) => n < k && (g[n].k !== 'do' || g[n].u[0] === 'have' && g[n].u[1] === j) ? s + S[n + 1][1].items[j] - S[n][1].items[j] : s, 0)) } }
      let fill = null, tried = 0; for (const z of this.fill_ && this.fill_[s] || []) { if (tried > 8) break; if (this.trains(z[1], m) || z[1].kind === 'combat' || !z[2].every(q => this.has(st, q))) continue; tried++; const r = this.rec(st, z[1], 0, this.gearFor(st, z[1], 0, ['fill', s, full])); if (!r || !(r.pool > 0)) continue; let c = 1; for (const n of r.neg) c += Math.min(1e6, -r.iq[n] * this.costof(p, r.it[n])); if (!fill || c / r.pool < fill[0]) fill = [c / r.pool, z[1]] } if (!fill) continue; const was = this.helped(st, a, r, b.mxp[m]); if (!(was > 0)) continue
      let T = 0, F = 0, sum = 0, P = this.above(st, s), z = y; const steps = []; for (let l = l0; l < l1; l++) { const e = Math.min(b.mxp[m], this.X(l + 1) + 1e-6) - z, o = Math.max(0, e - top), t = o / r.mxp, need = Math.max(0, Math.min(top, e) - P - t * r.pool); steps.push([need > 0.02 * top || l === l0, Math.min(b.mxp[m], this.X(l + 1) + 1e-6)]); F += need; sum += Math.min(top, e); T += t; P = Math.max(0, P + need + t * r.pool - Math.min(top, e)); z += e }
      const f = Math.min(1, T / was), gain = (d + mat) * (1 - f) - Math.max(F, sum) * fill[0]; if (process.env.VEND) console.log('   dole?', k, x.a, (d / 3600).toFixed(1) + ' h', 'material', (mat / 3600).toFixed(1), 'share', f.toFixed(2), 'fill', (F * fill[0] / 3600).toFixed(1), 'gain', (gain / 3600).toFixed(1)); if (!(gain > sure)) continue
      L.push([gain, 'd' + x.a + y.toFixed(0), h => {
        const o = [{ k: 'ord', m, x: b.mxp[m], h: 1 }]; for (const [w, e] of steps) { if (w) o.push(this.do([fill[1], 0, 0, 0], ['fill', s, full * (1 - 1e-6)])); o.push({ ...x, u: ['mxp', m, e] }) } let low = k
        for (const [j] of a.inp || []) { let less = Math.max(0, st.items[j] - b.items[j]) * (1 - f) * 0.97; for (let n = k - 1; n >= 0 && less > 1e-6; n--) if (h[n].k === 'do' && h[n].u[0] === 'have' && h[n].u[1] === j) { const w = S[n][1].items[j], v = Math.max(w, h[n].u[2] - less); less -= h[n].u[2] - v; h[n] = { ...h[n], u: ['have', j, Math.max(1e-3, v)] }; low = n } }
        h.splice(k, 1, ...o); return low
      }])
    } return L.sort((a, b) => b[0] - a[0])
  }
  /* tries them for up to secs seconds, half of the time the most promising one, else one drawn by the seconds it promises: a try takes seconds in a long plan, and the first ones of the list may all fail */
  /* a plan whose money steps earn far less than they could (it was made before a rule changed what may be sold): every one of them at once gets the way that earns fastest at its time, and one repair for all; again as long as it helps. Returns the plan itself when nothing is won */
  regild(p, secs = 6, lim = 0.75) {
    const end = Date.now() + 1000 * secs, due = this.due; for (let r = 0; r < 4 && Date.now() < end; r++) {
      const g = p.genes.slice(); let n = 0; for (let k = 0; k < g.length && Date.now() < end; k++) {
        const x = g[k]; if (x.k !== 'do' || x.u[0] !== 'gp') continue; const st = p.snap[k][1], t = p.snap[k + 1][0] - p.snap[k][0], got = this.funds(p.snap[k + 1][1]) - this.funds(st); if (!(t > 120) || !(got > 0)) continue
        let b = null; for (const z of this.src(st, 'gp') || []) if (!(b && z[1] >= b[1]) && !(z[2] && z[2].some(q => !this.has(st, q)))) b = z; if (b && b[1] < lim * t / got && b[0].key !== x.a) { g[k] = this.do(b, x.u); n++ }
      } if (!n) break; const q = this.plan(g); this.due = Math.max(end, Date.now() + 1500); let ok = false; try { ok = this.repair(q, p.T, 0, 1500) } finally { this.due = due } if (!ok || !(this.score(q) < this.score(p))) break; p = q
    } return p
  }
  vend(p, secs = 3, stat = this.vended = { tried: 0, ok: 0 }, vain = new Set()) {
    const end = Date.now() + 1000 * secs, all = p => this.vends(p).concat(this.doles(p)).sort((a, b) => b[0] - a[0]); const kept = this.vending_ ||= new WeakMap(); let L = kept.get(p); if (!L) kept.set(p, L = all(p))
    const pick = () => { if (L.length < 3 || this.rng.next() < 0.5) return 0; let r = this.rng.next() * L.reduce((s, z) => s + z[0], 0), n = 0; while (n < L.length - 1 && (r -= L[n][0]) > 0) n++; return n }
    while (L.length && Date.now() < end) { const z = L.splice(pick(), 1)[0]; if (vain.has(z[1])) continue; vain.add(z[1]); const q = this.clone(p), h = p.genes.slice(), from = z[2](h); q.genes = h; stat.tried++; const w0 = Date.now(); if (!this.repair(q, p.T + 0.1 * Math.min(p.T, 10 * z[0]), from, 60)) { if (process.env.VEND) console.log('   vend', z[1], 'hoped', z[0].toFixed(0), 'failed', this.why && this.why.kind, q.why && q.why.kind, Date.now() - w0, 'ms'); continue } let b = q; if (this.score(b) > this.score(p) - 1e-6 || this.spilt(b) > 0.002 * b.T) { const y = this.excess(q, Math.max(0.05, Math.min(1, (end - Date.now()) / 1000))); if (this.score(y) < this.score(b)) b = y } if (process.env.VEND) console.log('   vend', z[1], 'hoped', z[0].toFixed(0), 'got', (this.score(p) - this.score(b)).toFixed(0)); if (this.score(b) < this.score(p) - 1e-6) { p = b; stat.ok++; kept.set(p, L = all(p)) } }
    stat.left = L.length; return p
  }
  /* Steps with the same action one after the other as one step, wherever the plan gets no longer by it: they are left over from the search and from repairs, which put in what is missing piece by piece. The first `fore` blocks come first, they are what the player sees; then the rest,
     each at once and in halves where that does not do. A block that only makes sure of something (pin) stays, and so does the end of a step that the next one does not go beyond */
  knit(p, secs = 2, fore = 150, mite = 1) {
    const end = Date.now() + 1000 * secs, no = new Set(), stat = this.knits = { from: p.genes.length, tried: 0, ok: 0 }, flag = x => ['e', 'f', 'd', 'sd'].map(i => String(x[i] ?? '')).join('|'), pairs = q => {
      const G = q.genes, l = []; for (let k = 1; k < G.length; k++) { const x = G[k - 1], y = G[k]; if (x.k !== 'do' || y.k !== 'do' || x.a !== y.a || x.a === 'AGI' || x.pin || y.pin || this.earns(x.u) !== this.earns(y.u) || flag(x) !== flag(y) || y.u[0] === 'pool' || x.u[0] === 'pool' || no.has(y)) continue; if (q.snap[k + 1][0] - q.snap[k][0] < 0.01 || y.u[0] === 'sec' && (x.u[0] !== 'sec' || x.u[1] !== y.u[1])) continue; l.push(k) } return l }
    const less = (L, way) => {      // the blocks L (those of them that are still there), each taken together with the one before it
      const m = new Set(L), G = p.genes, o = []; let f = -1; G.forEach((y, k) => { const x = o[o.length - 1]; if (!m.has(y) || !x || x.k !== 'do' || x.a !== y.a || (x.u[0] === 'sec') !== (y.u[0] === 'sec')) { o.push(y); return } if (f < 0) f = k - 1; o[o.length - 1] = { ...y, c: way ? x.c : y.c, p: x.p || y.p ? 1 : 0, ...(x.h && y.h ? { h: 1 } : { h: undefined }), ...(y.u[0] === 'sec' ? { u: [...y.u.slice(0, 2), x.u[2] + y.u[2], ...y.u.slice(3)] } : {}) } })
      if (f < 0) return true; const q = this.clone(p); q.genes = o; stat.tried++; if (!this.repair(q, p.T + mite * L.length + 1, f, 8) || !(this.score(q) <= this.score(p) + mite * L.length)) return false; p = q; stat.ok += L.length; return true }
    const work = (L, way) => { if (!L.length || Date.now() > end || less(L, way)) return; if (L.length === 1) { if (way) no.add(L[0]); else work(L, 1); return } const h = L.length >> 1; work(L.slice(0, h), way); work(L.slice(h), way) }
    for (const top of [fore, Infinity]) for (let r = 0; r < 3 && Date.now() < end; r++) { const G = p.genes, l = pairs(p).filter(k => k < top).map(k => G[k]); if (!l.length) break; const n = stat.ok; work(l, 0); if (stat.ok === n) break }
    stat.to = p.genes.length; return p
  }
  /* the seconds a plan spends on that */
  spilt(p) { return this.idle(p).reduce((v, z) => v + z[2], 0) }
  suit(genes, secs = 20, fixes = 2500, tags = null, slots = 0) {      // slots: 0 the purchases of slots go, they come in again where they are missing (adopt); 1 they stay; 2 they stay when the game has a tenth of the plan behind it (this.held_ says so)
    const t0 = Date.now(), left = () => Date.now() - t0 < 1000 * secs, S = this.start_, others = this.others = []; let best = null, mark = null, D = null; this.held_ = false      // others: every plan that came out, see adopt
    const go = (l, seed, fresh = true) => { const p = this.plan(l.map(x => ({ ...x }))); if (seed) this.rng.next(); this.due = t0 + 1000 * secs * (fresh ? 1 : 3); this.tags = tags; this.whole_ = fresh; try {
      if (this.repair(p, best ? best.T - 1 : Infinity, 0, fixes, fresh && !tags)) return p; const z = p.why; if (!fresh || best || Date.now() < this.due || !z || z.kind === 'late' || z.k < 0.3 * p.genes.length) return null      // out of time in the middle of the only try: it goes on from there, with prices for fewer times, instead of all over again
      this.due = t0 + 3000 * secs; return this.repair(p, Infinity, z.k, fixes, tags || { kept: [], far: 0.25, least: 3600 }) ? p : null } finally { this.due = 0; this.tags = null; this.whole_ = false } }, take = p => { if (p) others.push(p); if (p && (!best || p.T < best.T)) { best = p; return true } return false }
    const passed = l => { const m = new Map(); l.forEach((x, k) => { if (x.k === 'do' && x.a !== 'AGI' && D[k] > 1 && (x.u[0] === 'xp' && S.xp[x.u[1]] >= x.u[2] || x.u[0] === 'mxp' && S.mxp[x.u[1]] >= x.u[2])) { const s = this.act(x.a).skill; if (!m.has(s)) m.set(s, []); m.get(s).push(k) } }); return m }; let raw = null
    try { this.start_ = this.root(); let p = this.plan(genes.map(x => ({ ...x }))); if (this.plays(p) || this.repair(p = this.plan(genes.map(x => ({ ...x }))), Infinity, 0, 300)) { let l = this.lease && slots ? this.leftover(p, S) : null; if (this.lease && !(slots === 1 || l && this.gone_ >= 0.1)) { this.unslot(p); l = null } this.held_ = !!l; D = p.genes.map((_, k) => p.snap[k + 1][0] - p.snap[k][0]); raw = p.genes; genes = l || this.leftover(p, S); mark = passed(genes) } } finally { this.start_ = S; this.estimate() }
    const { slims } = this; if (this.held_) { this.given_ = true; this.slims = false } try {
    take(go(genes) || go(genes, 0, false)); if (raw && left() && raw.some((x, k) => x !== genes[k]) && take(go(raw))) { genes = raw; mark = passed(raw) } if (mark && mark.size) {      // prices of the time where something is missing give better plans, but take too long for a long plan in a rich state
      const gone = new Set(), list = () => genes.map((x, k) => { if (x.k !== 'do' || x.a === 'AGI') return x; const l = mark.get(this.act(x.a).skill); return l && l.includes(k) && !gone.has(this.act(x.a).skill) ? { ...x, u: ['sec', 0, D[k]] } : x })
      const old = best; best = null; const p = go(list()); if (p) { best = p; for (const s of [...mark.keys()].sort((a, b) => mark.get(b).reduce((t, k) => t + D[k], 0) - mark.get(a).reduce((t, k) => t + D[k], 0))) { if (!left()) break; gone.add(s); if (!take(go(list()))) gone.delete(s) } } take(old)
    }
    for (let n = 0; n < 3 && left() && !best; n++) take(go(genes, 1)); if (best) best = this.excess(this.pantry(best), Math.max(1, 0.25 * secs)); this.look(best || this.plan()); return best
    } finally { this.given_ = false; this.slims = slims }
  }
  /** Plays a stored plan for a new character as it is: with its own slots, and without asking what its loot takes. Nothing is mended, so nothing is left to chance. False when something is missing (slots are not: with another rule for loot than the plan was made with there can be too few of them) */
  plays(p) { const { lease, loot, under } = this; this.lease = 0; this.loot = Infinity; this.under = false; try { this.simulate(p); return true } catch (e) { if (!(e instanceof Short)) throw e; if (e.kind !== 'bank' || p.snap.length <= p.genes.length) return false; p.T = p.snap[p.genes.length][0]; return true } finally { this.lease = lease; this.loot = loot; this.under = under } }
  /** Takes the purchases of slots out of a plan that was played, and the snapshots with them. The slots come in again where they are missing (adopt) */
  unslot(p) { this.unlearn(p); const on = p.genes.map(x => x.k !== 'slots'); p.snap = p.snap.filter((_, k) => k === on.length || on[k]); p.uses = p.uses.filter((_, k) => on[k]); p.genes = p.genes.filter((_, k) => on[k]) }
  /* What a plan gathers for nothing (idle): goods and money that are still there at the end, because what used them up has been done already (a plan that is taken over in the middle of a game). First all of it at once; when that is no gain, one by one, the longest first */
  /* The GP of a goal come last: a block that earns them in the middle of a plan becomes one for money that makes only what is bought behind it, and what is still missing at the end is earned there (tried once for a plan of about this length) */
  goldlast(p, end) {
    const G = this.goal, N = p.genes.length, S = p.snap; if (!(G.gp > 0) || !(S.length > N)) return p; const F = S.map(z => this.funds(z[1])), no = this.lasts_ ||= new WeakMap()
    for (let k = 0; k < N - 1 && Date.now() < end; k++) {
      const x = p.genes[k]; if (x.k !== 'do' || x.u[0] !== 'goal' || !(S[k + 1][0] - S[k][0] > 60) || !(F[k] < G.gp - 1) || !(F[k + 1] > G.gp - 1) || no.get(x) < 1.03 * p.T) continue; let more = 0, low = Infinity; for (let j = k + 1; j < N; j++) { more += Math.max(0, F[j + 1] - F[j]); low = Math.min(low, F[j + 1]) } if (!(more > 1e3)) continue
      const need = F[k + 1] - Math.max(0, low - 1), q = this.clone(p); q.genes = [...p.genes.slice(0, k), ...(need > F[k] + 1 ? [{ ...x, u: ['gp', 0, need] }] : []), ...p.genes.slice(k + 1), { ...x }]; if (this.repair(q, 1.004 * p.T + 60, k, 200)) return q; no.set(x, p.T)
    } return p
  }
  excess(p, secs = 5) {      // all of them at once (that hardly ever works out in a plan of thousands of blocks), then the ones that save the most, one by one, the small ones in groups (and the halves of a group that does not do)
    const end = Date.now() + 1000 * secs, no = new Set(), stat = this.exceeded = { from: p.T, tried: 0, ok: 0 }; p = this.goldlast(this.setfree(p, Math.min(2, secs)), end); const less = L => {
      const m = new Map(L), f = p.genes.findIndex(x => m.has(x)); if (f < 0) return false; const q = this.clone(p); q.genes = p.genes.flatMap(x => m.has(x) ? m.get(x) ? [m.get(x)] : [] : [x]); stat.tried++; if (!this.repair(q, p.T - 1, f, 60) || !(q.T < p.T - 1)) return false; p = q; stat.ok++; return true }
    const work = L => { if (!L.length || Date.now() > end || less(L)) return; if (L.length === 1) { no.add(L[0][0]); return } const m = L.length >> 1; work(L.slice(0, m)); work(L.slice(m)) }
    for (let n = 0; n < 9 && Date.now() < end; n++) { const T0 = p.T, L0 = this.idle(p).filter(z => !no.has(z[0])).sort((a, b) => b[2] - a[2]), l = L0.filter(z => z[0].k === 'do'); if (!L0.length) break; if (l.length < L0.length) work(L0.filter(z => z[0].k !== 'do')); if (!l.length) { if (!(p.T < T0 - 30)) break; continue } if (p.genes.length > 1200 || !less(l)) for (let i = 0, c = 1; i < l.length && Date.now() < end; i += c, c = i < 6 ? 1 : 2 * c) work(l.slice(i, i + c)); if (!(p.T < T0 - 30)) break } stat.to = p.T; if (this.curbs_) return p; p = this.surfeit(p, Math.max(0.3, (end - Date.now()) / 1000)); return this.curb(p, Math.max(0.3, (end - Date.now()) / 1000))
  }
  /* The steps of p, played from the start, for a game that is at S, and of each one only what it still has to do (`left`: that share of it). What they gather and earn is reckoned back and forth: from the last one to the first how much less has to be there, because S has the steps behind it that would use it; then from the first one to the last what is there already, and so on */
  leftover(p, S) {
    const g = p.genes, N = g.length, G = this.nI, snap = p.snap, F = this.T.cs.filter(s => s !== this.HP), cut = { k: 'cut' }, left = new Float64Array(N).fill(1), what = new Int32Array(N).fill(-1), aim = new Float64Array(N), made = new Float64Array(N), over = new Uint8Array(N), D = [], cash = snap.map(z => this.funds(z[1])), tie = x => x * (1 + 1e-9) + 1e-9, main = (c, A, B) => c.kind === 'combat' ? F.reduce((b, s) => B.xp[s] - A.xp[s] > B.xp[b] - A.xp[b] ? s : b) : c.skill, part = (a, b, x) => tie(x) >= b ? 0 : b > a ? Math.min(1, (b - x) / (b - a)) : 1
    const place = q => this.T.boosts[q].kind !== 'agility' ? -1 : this.obstSlot[q] < 0 ? 99 : this.obstSlot[q], past = new Map(), times = new Map(); g.forEach((x, k) => { if (x.k !== 'buy' || !(place(x.g) >= 0 && S.bt[x.g] & 128)) return; const n = (times.get(x.g) || 0) + 1; times.set(x.g, n); if (n === 1 || n <= (S.bt[x.g] & 127) && tie(S.xp[this.AGI]) >= snap[k][1].xp[this.AGI]) past.set(place(x.g), k) })      // the course: up to the time when what stands there now was built
    for (let k = 0; k < N; k++) {
      const x = g[k], A = snap[k][1], B = snap[k + 1][1], u = x.u, d = [G, cash[k + 1] - cash[k]], a = A.items, b = B.items; for (let i = 0; i < G; i++) if (a[i] !== b[i]) d.push(i, b[i] - a[i]); D.push(d); if (x.k === 'item') { what[k] = x.i; aim[k] = x.n || 1 } else if (x.k === 'slots') { const f = this.slotp, z = A.bank, y = B.bank; left[k] = y > z ? (f[y] - f[Math.max(z, Math.min(y, S.bank))]) / (f[y] - f[z]) : 0 } else if (x.k === 'buy') left[k] = place(x.g) >= 0 ? k <= past.get(place(x.g)) ? 0 : 1 : S.own[x.g] > 0 ? 0 : 1; else if (x.k === 'do') {
        let t = u[0], w = u[1]; if (t === 'sec') { t = 'xp'; if (u[3] === 'mxp' || u[3] === 'have') { t = u[3]; w = u[4] } else if (u[1] === 1) t = 'gp'; else w = x.a === 'AGI' ? this.AGI : main(this.act(x.a), A, B) }
        if (t === 'mxp' && u[0] === 'sec' && !(B.mxp[w] > A.mxp[w] + 1)) { t = 'xp'; w = main(this.act(x.a), A, B) } if (t === 'xp' || t === 'mxp' || t === 'marks') left[k] = part(A[t][w], u[0] === t ? Math.min(B[t][w], u[2]) : B[t][w], S[t][w]); else if (t === 'pool') left[k] = part(A.xp[w], B.xp[w], S.xp[w]); else if (t === 'have') { what[k] = w; aim[k] = u[0] === 'have' ? u[2] : b[w] } else if (t === 'gp') { what[k] = G; aim[k] = u[0] === 'gp' ? u[2] : cash[k + 1] }
      } if (what[k] >= 0) { const s = x.k !== 'do' ? -1 : x.a === 'AGI' ? this.AGI : main(this.act(x.a), A, B); over[k] = s < 0 || tie(S.xp[s]) >= B.xp[s] ? 1 : 0; made[k] = what[k] === G ? cash[k + 1] - cash[k] : b[what[k]] - a[what[k]] }
    }
    // From the last one to the first: what the steps after it that are still to be done use of a thing, less what is made of it in between, has to be there after a step that gathers it. What the plan had left over anyway (own) stays, unless S needs the experience of that step no more. Then from the first one to the last what is there already. A few times over: who gathers less uses less for it
    const goal = aim.slice(), there = new Float64Array(G + 1), need = new Float64Array(G + 1), own = new Float64Array(N), plain = i => i === G || /^(melvor|currency)/.test(this.T.items[i]), base = i => i === G ? 0 : Math.max(this.keep[i] < 1e17 ? this.keep[i] : 0, this.eqItem[i] || this.gearItem[i] ? 1 : 0), back = f => {
      need.fill(0); for (let k = N - 1; k >= 0; k--) { if (g[k].k === 'anew') { need[g[k].i] = 0; continue } const i = what[k], d = D[k], w = left[k]; let m = 0; if (i >= 0) { f(k, i, need[i] + base(i)); m = Math.max(0, made[k] - aim[k] + goal[k]) } for (let j = 0; j < d.length; j += 2) { const q = d[j]; need[q] = Math.max(0, need[q] - (q === i ? m : w * d[j + 1])) } } }
    const all = left.slice(); left.fill(1); back((k, i, n) => own[k] = Math.max(0, aim[k] - n)); left.set(all); for (let r = 0; r < 6; r++) {
      back((k, i, n) => goal[k] = i < G && (this.gItem[i] || !plain(i)) ? aim[k] : Math.min(aim[k], n + (over[k] ? 0 : own[k])))
      there.set(S.items); there[G] = this.funds(S); for (let k = 0; k < N; k++) { if (g[k].k === 'anew') { there[g[k].i] = 0; continue } const i = what[k], d = D[k]; if (i >= 0) left[k] = made[k] > 1e-9 ? Math.max(0, Math.min(1, (goal[k] - there[i]) / made[k])) : 0; const w = left[k]; if (w) for (let j = 0; j < d.length; j += 2) there[d[j]] = Math.max(0, there[d[j]] + w * d[j + 1]) }
    }
    this.rest_ = g.reduce((t, _, k) => t + left[k] * (snap[k + 1][0] - snap[k][0]), 0); this.gone_ = 1 - this.rest_ / Math.max(1, snap[N][0] - snap[0][0])      // seconds of the plan that are still to be done, and the share of it that is behind S
    return g.map((x, k) => {
      const i = what[k], w = left[k], u = x.u; if (x.k === 'slots') return w ? x : cut; if (x.k === 'buy') return k < past.get(place(x.g)) ? cut : x; if (x.k === 'raze') return k < past.get(this.T.obst[x.q] ? x.q : 99) ? cut : x; if (x.k !== 'do' && x.k !== 'item') return x; if (x.k === 'do' && i === G && over[k]) return cut; if (u && u[0] === 'sec') return w < 0.001 ? cut : w > 0.999 ? x : { ...x, u: ['sec', u[1], u[2] * w, ...u.slice(3)] }
      return i < 0 || goal[k] >= aim[k] ? x : goal[k] < 1e-6 * aim[k] + 1e-9 ? cut : x.k === 'item' ? { ...x, n: goal[k] } : { ...x, u: [u[0], u[1], goal[k]] }
    })
  }
  /* Loot that takes places in the bank for good: a place costs up to hours of work, and some of the blocks that bring several new kinds of things take only minutes. Which blocks these are: [[seconds saved without them for every second
     they take, blocks, seconds saved], ..] */
  burdens(p) {
    const D = this.dues(p); if (D.groups) return D.groups; const M = new Map(), at = new Map(p.genes.map((x, k) => [x, k])); for (const z of D.kinds) { const pack = z[1][0].k === 'item' && this.packs.has(z[1][0].i) && z[1].every(y => y.k === 'item' && y.i === z[1][0].i); if (!pack && (z[1].length > 8 || z[1].some(y => y.k !== 'do'))) continue; const id = pack ? z[1][0].i : z[2] + ':' + z[1].length; if (!M.has(id)) M.set(id, []); M.get(id).push(z) }
    return D.groups = [...M.values()].map(l => { const ks = l[0][1].map(y => at.get(y)), t = ks.reduce((s, k) => s + p.snap[k + 1][0] - p.snap[k][0], 0), v = this.spared(D, l); return [v / (t + 900), ks, v] }).filter(z => z[0] > 0.01).sort((a, b) => b[0] - a[0])
  }
  /* p without the loot of the blocks ks: 0 they go, 1 they go with all that cannot be done without them, 2 they are done in a way that brings little that is new, 3 the first one comes later, when money comes in more quickly */
  evaded(p, ks, way) {
    const q = this.clone(p), h = q.genes, k = ks[0]; q.ban = new Set(ks.map(j => h[j].k === 'do' ? h[j].a : h[j].i)); if (h[k].k !== 'do') { if (way) return null; const i = h[k].i; q.genes = h.filter(x => x.k !== 'item' || x.i !== i); return q } if (way === 2) for (const j of ks) { const x = h[j], u = x.u, st = p.snap[j][1], t = u[0] === 'sec' && u.length > 4 ? u[3] : u[0], w = u[0] === 'sec' ? u[4] : u[1], l = t === 'have' ? this.src(st, 'item', w) : t === 'xp' || t === 'marks' ? this.src(st, t, w) : t === 'gp' ? this.src(st, 'gp') : null, amt = u[0] === 'xp' ? u[2] - st.xp[u[1]] : u[0] === 'sec' ? 1 : u[2], b = l && l.length ? this.choose(st, l, amt, x.a) : null; if (!b) return null; h[j] = this.do(b, u, x) }
    else if (way === 3) { const x = h[k], n = h.length; if (n - k < 3) return null; h.splice(k, 1); h.splice(k + 1 + Math.floor((n - k - 2) * this.rng.next() ** 2), 0, x) }
    else {
      const no = new Set(ks); q.genes = h.filter((_, j) => !no.has(j)); if (way) { const asked = this.asks(); let e = k; for (let n = 0; n < 6; n++) try { this.simulate(q, e, 1.02 * p.T); break } catch (z) { if (!(z instanceof Short)) throw z; const y = q.genes[z.k]; if (z.kind === 'goal' || z.kind === 'late' || !y || y.k === 'do' && asked(y)) break; q.genes.splice(z.k, 1); e = z.k } }
    } return q
  }
  /* one of them as a change for mutate: [name, plan, first block that is different] */
  evade(p) { const L = this.burdens(p); if (!L.length) return null; const ks = this.weighted(L.map(z => z[1]), L.map(z => z[0])), q = this.evaded(p, ks, this.rng.of([0, 0, 1, 1, 2, 2, 2, 3])); return q && ['shun', q, ks[0]] }
  /* all of them, the most hours for the least time first, then any of them once more in the time that is left */
  unload(p, secs, fixes = 40) {
    const end = Date.now() + 1000 * secs, done = this.weighed ||= new WeakSet(), stat = this.unloaded = { tried: 0, ok: 0, from: p.T, bank: p.snap[p.genes.length][1].bank }; for (; Date.now() < end;) {
      const z = this.burdens(p).find(z => !done.has(p.genes[z[1][0]])); if (!z) break; done.add(p.genes[z[1][0]]); let b = p; for (const way of [0, 1, 2]) { if (Date.now() > end) break; const q = this.evaded(p, z[1], way); if (!q) continue; if (way > 2) q.ban = null; stat.tried++; if (this.repair(q, b.T - 1, Math.min(z[1][0], q.snap.length - 1), fixes) && this.score(q) < this.score(b) - 1) b = q } if (b !== p) { stat.ok++; p = b }
    }
    while (Date.now() < end && this.burdens(p).length) { const z = this.evade(p); if (!z) continue; stat.more = (stat.more || 0) + 1; if (this.repair(z[1], p.T - 1, Math.min(z[2], z[1].snap.length - 1), fixes) && this.score(z[1]) < this.score(p) - 1) { p = z[1]; stat.ok++ } }
    stat.to = p.T; stat.left = p.snap[p.genes.length][1].bank; return p
  }
  /* Food that is left over takes a place for good, kind by kind: the next fights eat it instead, one kind in each, the small amounts first. That saves cooking, too */
  devour(p, secs = 20) {
    const end = Date.now() + 1000 * secs, D = this.dues(p), g = p.genes, N = g.length, S = p.snap, e = N && S[N][1].items, H = this.foodHeal, need = new Float64Array(N).fill(-1), set = new Map(), stat = this.devoured = { kinds: 0, ok: 0, from: p.T }; const eats = k => { if (need[k] < 0) { const x = g[k]; let t = 0; if (x.k === 'do' && x.a !== 'AGI' && !(x.f >= 0) && /combat|thieving/.test(this.act(x.a).kind)) { const a = S[k][1].items, b = S[k + 1][1].items; for (const [i] of this.T.food) if (a[i] > b[i]) t += (a[i] - b[i]) * H[i] } need[k] = t } return need[k] }
    const F = D.kinds.filter(z => H[z[0]] > 0 && !this.gItem[z[0]]).map(([i, , a]) => { let k = N - 1; while (k > a && !(S[k + 1][1].items[i] > S[k][1].items[i] + 1e-9)) k--; return [e[i] * H[i], i, k] }).sort((x, y) => x[0] - y[0]); for (const [h, i, a] of F) { let left = 1.02 * h; const l = []; for (let k = a + 1; k < N && left > 0; k++) if (!set.has(g[k]) && eats(k) > 0) { l.push(g[k]); left -= need[k] } if (left > 0.5 * h) continue; for (const x of l) set.set(x, i); stat.kinds++ }
    const look = l => {      // all kinds at once if that works, else the halves
      if (!l.length || Date.now() > end) return; const on = new Set(l), q = this.clone(p); let k0 = -1; q.genes = p.genes.map((x, k) => { if (!on.has(set.get(x))) return x; if (k0 < 0) k0 = k; return { ...x, f: set.get(x) } }); if (k0 < 0) return; if (this.repair(q, p.T + 4000 * l.length, k0, 60 + 5 * l.length) && this.score(q) < this.score(p) - 1) { p = q; stat.ok += l.length; return } if (l.length < 2) return; const h = l.length >> 1; look(l.slice(0, h)); look(l.slice(h))
    }; look([...new Set(set.values())]); stat.to = p.T; return p
  }
  /* the next kind of change: what has shortened the plan most per second of computing lately comes up to four times as often, what has not down to a third */
  roll() {
    const Y = this.yield_ ||= { t: 0, g: 0, m: {} }, G = Y.g / Math.max(Y.t, 1), w = NAMES.map(x => { const z = Y.m[x]; return MOVES[x] * (z && G > 0 ? Math.min(4, Math.max(0.33, (z[1] + G * 600) / (z[0] + 600) / G)) : 1) }); let r = this.rng.next() * w.reduce((s, x) => s + x, 0); for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return NAMES[i] } return NAMES[0]
  }
  /* ms of computing went into a change of the kind m, which made the best plan `gain` seconds shorter; older ones count less and less */
  credit(m, ms, gain) { const Y = this.yield_ ||= { t: 0, g: 0, m: {} }, f = 0.985; Y.t = Y.t * f + ms; Y.g = Y.g * f + gain; for (const x in Y.m) { Y.m[x][0] *= f; Y.m[x][1] *= f } const z = Y.m[m] ||= [0, 0]; z[0] += ms; z[1] += gain }
  mutate(p) {
    const R = this.rng, g = p.genes, n = g.length, T = this.T; if (!n) return null; const m = this.kind_ = this.just_ || this.roll();
    const dur = i => p.snap[i + 1][0] - p.snap[i][0]; let k = this.win ? Math.min(n - 1, this.win[0] + R.int(Math.max(1, this.win[1] - this.win[0]))) : R.int(n); if (R.next() < 0.6) { const j = this.byTime(p); if (j >= 0) k = j }
    const x = g[k], st = p.snap[k][1], q = this.clone(p), h = q.genes, ok = from => [m, q, from]
    const isDo = x.k === 'do', a = isDo ? this.act(x.a) : null, u = x.u
    switch (m) {
      case 'drop': h.splice(k, R.of([1, 1, 1, 2, 3, 6])); return ok(k)
      case 'move': { let j = R.next() < 0.5 ? R.int(n) : Math.max(0, Math.min(n - 1, k + R.of([-3, -2, -1, 1, 2, 3]))); if (j === k) return null; const b = h.splice(k, R.of([1, 1, 2, 3])); j = Math.min(j, h.length); h.splice(j, 0, ...b); return ok(Math.min(j, k)) }
      case 'source': {
        if (isDo && (u[0] === 'mxp' || u[0] === 'pool') && u[1] !== this.AGI && x.a !== 'AGI') {
          { const s = u[0] === 'pool' ? u[1] : a.skill, l = this.masteries(s), F = this.fill_ && this.fill_[s]; if (l && F && l.length < this.mOf[s].length && R.next() < 0.5) { const on = F.filter(z => z[2].every(q => this.has(st, q))), y = on.length ? this.do(R.of(on.slice(0, 4))[1], ['pool', s, 0], x) : x; if (y.a !== x.a || u[0] !== 'pool') { h[k] = y; return ok(k) } } }      // few masteries of the skill are asked for: another action fills the pool
          if (u[0] === 'mxp' && R.next() < 0.5) { const f = this.filler(st, u[1], u[2]); if (f && f[1].key !== x.a) { h[k] = this.do(f[1], u, x); return ok(k) } }      // out of the pool, filled by another action
          if (u[0] === 'pool' && !this.masteries(u[1])) return null; const m = u[0] === 'mxp' ? u[1] : R.of(this.masteries(u[1])).m, y = R.next() < 0.7 || u[0] === 'pool' ? { ...this.mast(m, 1), u } : { ...x, u: ['pool', a.skill, 0] }; if (y.a === x.a && y.u === u) return null; h[k] = y; return ok(k)
        }
        if (!isDo) return null; if (u[0] === 'fill') { const l = this.brimful(st, u[1], u[2]); if (!l || l[0].a === x.a) return null; h[k] = l[0]; return ok(k) } let l, amt; const gx = this.openXp(st)
        switch (u[0]) { case 'have': if (R.next() < 0.1) { let w; this.hasty = true; try { w = this.hard(st, u[1], u[2]) } finally { this.hasty = false } if (w) { h.splice(k, 1, ...w[0], this.do(w[1], u, x)); return ok(k) } } l = this.src(st, 'item', u[1]); amt = u[2]; break; case 'xp': l = this.src(st, 'xp', u[1]); amt = u[2] - st.xp[u[1]]; break; case 'marks': l = this.src(st, 'marks', u[1]); amt = u[2]; break; case 'gp': l = this.src(st, 'gp'); amt = u[2]; break; case 'goal': if (this.goal.gp) { l = this.src(st, 'gp'); amt = this.goal.gp } else if (gx) { l = this.src(st, 'xp', gx[0]); amt = gx[1] - st.xp[gx[0]] } else return null; break; default: return null }
        const b = this.choose(st, l, amt, x.a); if (!b) return null; h[k] = this.do(b, u, x); return ok(k)
      }
      case 'shun': return this.evade(p)
      case 'slots': {                              // a purchase of slots: as few as the rule allows (Planner.fits), or so many that the next one falls away, or none at this point; and the money for them again
        const l = []; g.forEach((y, i) => { if (y.k === 'slots' && !(y.q && !this.guests)) l.push(i) }); if (!l.length) return null; const j = R.of(l), need = this.room(p), b = p.snap[j][1].bank, z = g.findIndex((y, i) => i > j && y.k === 'slots'), e = z < 0 ? -1 : g.findIndex((y, i) => i > z && y.k === 'slots'), r = R.next(); let low = 0, top = 0
        for (let i = j + 1; i < (e < 0 ? n : e); i++) { if (!(need[i] > 0)) continue; const s = p.snap[i][1], a = need[i] - this.slots(s) + s.bank; if (!low && a > b) low = a + this.cushion; if (a > top) top = a }
        if (low && r < 0.35 && low < g[j].n) h[j] = { ...g[j], n: low }; else if (low && z > 0 && r < 0.7) { h[j] = { k: 'slots', n: Math.max(low, top) }; h.splice(z, 1) } else h.splice(j, 1)
        if (j && g[j - 1].k === 'do' && g[j - 1].u[0] === 'gp' && R.next() < 0.7) { h.splice(j - 1, 1); return ok(j - 1) } return ok(j)
      }
      case 'amount': {
        if (!isDo) return null; const f = R.of([.5, .8, .9, .97, 1.03, 1.1, 1.25, 1.5, 2]); let v
        if (u[0] === 'have' || u[0] === 'sec' || u[0] === 'gp') v = [u[0], u[1], u[2] * f]
        else if (u[0] === 'xp') { let L = this.level(u[2]) + R.of([-10, -5, -3, -2, -1, 1, 2, 3, 5, 10]); if (R.next() < 0.5) L = R.of(T.unlocks[u[1]]); L = Math.max(2, Math.min(99, L)); v = ['xp', u[1], this.X(L) + 1e-6]; if (v[2] <= st.xp[u[1]]) return null } else return null
        h[k] = { ...x, u: v }; return ok(k)
      }
      case 'split': {
        if (!isDo || u[0] === 'sec') return null; const d = dur(k); if (d < 20) return null
        if (u[0] === 'xp' || u[0] === 'goal' && this.goal.xp.length) {
          const s = u[0] === 'xp' ? u[1] : a.skill, L0 = this.level(st.xp[s]), L1 = this.level(p.snap[k + 1][1].xp[s]); if (L1 <= L0 + 1) return null; let L = L0 + 1 + R.int(L1 - L0); const l = T.unlocks[s].filter(z => z > L0 && z <= L1); if (l.length && R.next() < 0.7) L = R.of(l)
          const s2 = this.copy(st); s2.xp[s] = this.X(L); const b = this.choose(s2, this.src(s2, 'xp', s), 1e4, x.a); if (!b) return null; const y = this.do(b, u), cut = ['xp', s, this.X(L) + 1e-6]
          if (R.next() < 0.8) h.splice(k, 1, { ...x, u: cut }, y); else h.splice(k, 1, { ...y, u: cut }, x)
        } else h.splice(k, 1, this.bit(x, d * R.next()), x); return ok(k)
      }
      case 'tool': {
        const j = this.byTime(p, z => z.k === 'do' && this.act(z.a).kind !== 'combat'); if (j < 0) return null; const s = p.snap[j][1], b = this.act(g[j].a), c = []
        if (this.permit >= 0 && R.next() < 0.1) { const l = []; g.forEach((z, k) => { if (z.k === 'glove' && !(p.snap[k][1].items[this.permit] >= 1)) l.push(k) }); if (l.length > 2) { const k = l[Math.floor(l.length * R.next() ** 2)], q = this.src(p.snap[k][1], 'item', this.permit), o = q.length ? this.choose(p.snap[k][1], q, 1) : null; if (o) { h.splice(k, 0, this.do(o, ['have', this.permit, 1])); return ok(k) } } }      // cheaper gloves from here on
        for (const o of b.kind === 'course' ? this.agiB : this.boostList(b)) { const z = T.boosts[o]; if (s.own[o] || s.bt[o] & 128 || !z.ok || this.noBuy[o]) continue; c.push([1 + this.price(o, s) + this.ulock(s, z.reqs), o]) } if (!c.length) return null
        this.temp = 1; const o = this.pick(c)[1]; this.temp = 4; h.splice(j, 0, { k: 'buy', g: o }); return ok(j)
      }
      case 'outfit': {                             // a piece of equipment (or a whole set) for a skill
        const j = this.byTime(p, z => z.k === 'do' && this.act(z.a).gear?.length); if (j < 0) return null; const s = p.snap[j][1], b = this.act(g[j].a), cost = i => this.shop.has(i) ? this.recipe(s, i) : this.ci[i], c = []
        for (const q of b.gear) if (s.items[q[0]] < 1 && cost(q[0]) < 1e16) c.push([60 + cost(q[0]) + this.ulock(s, q[3].filter(z => z[0] === 0)), [q[0]]]); for (const [ids] of b.sets || []) { const l = ids.filter(i => s.items[i] < 1), t = l.reduce((x, i) => x + cost(i), 0); if (l.length > 1 && t < 1e16) c.push([60 + t, l]) } if (!c.length) return null
        this.temp = 1; const l = this.pick(c)[1], add = []; this.temp = 4; for (const i of l) { if (this.shop.has(i)) add.push({ k: 'item', i }); else { const q = this.src(s, 'item', i), o = q.length ? this.choose(s, q, 1) : null; if (!o) return null; add.push(this.do(o, ['have', i, 1])) } } h.splice(j, 0, ...add); return ok(j)
      }
      case 'wear': {
        const j = this.byTime(p, z => z.k === 'do' && this.act(z.a).kind === 'combat'); if (j < 0) return null; const s = p.snap[j][1], at = T.styles[this.act(g[j].a).style].at, lv = this.levels(s), c = []
        for (const e of T.eq) { const i = e.i; if (s.items[i] >= 1 || e.atype && e.atype !== at || !e.reqs.every(([z, q]) => q <= (lv[this.cs.indexOf(z)] ?? 1) + 5)) continue; if (this.shop.has(i)) c.push([30 + this.recipe(s, i), i]); else if (this.ci[i] < 1e16) c.push([30 + this.ci[i], i]) } if (!c.length) return null
        this.temp = 1; const i = this.pick(c)[1]; this.temp = 4; if (this.shop.has(i)) h.splice(j, 0, { k: 'item', i }); else { const l = this.src(s, 'item', i), b = l.length ? this.choose(s, l, 1) : null; if (!b) return null; h.splice(j, 0, this.do(b, ['have', i, 1])) } return ok(j)
      }
      case 'train': {
        const S = this.trainable ||= T.skills.map((_, s) => s).filter(s => T.unlocks[s].length > 1 && (this.src_.xp.has(s) || this.cs.includes(s))); const s = isDo && R.next() < 0.5 ? a.skill : R.of(S), L = this.level(st.xp[s]), l = T.unlocks[s].filter(z => z > L).slice(0, 4); if (!l.length) return null
        const z = this.trainer(st, s, this.X(R.of(l)) + 1e-6); if (!z) return null; h.splice(k, 0, ...z); return ok(k)
      }
      case 'variant': {
        if (a && a.kind === 'combat' || R.next() < 0.5) {      // prayers or potion of one fight or of all fights like it
          const j = a && a.kind === 'combat' ? k : this.byTime(p, z => z.k === 'do' && this.act(z.a).kind === 'combat'); if (j < 0) return null; const s = p.snap[j][1], v = this.vars[g[j].c], L = this.level(s.xp[this.PRAY]) + 5, at = T.styles[this.act(g[j].a).style].at; let pr = v.pr.slice(), pot = v.pot, task = v.task; const w = R.next(), extra = R.next() < 0.5 ? this.extras(p, j) : null
          let acc = v.acc; if (extra) ; else if (this.act(g[j].a).tasks !== undefined && R.next() < 0.3) acc = R.of([0, 0, -1, 1, 2, 3, 4, 5, -12, -15, -15, -20].filter(z => z !== acc)); else if (this.act(g[j].a).tasks === undefined && this.tierOf(T.mon[this.act(g[j].a).mon]) > 0 && R.next() < 0.3) task = 1 - task; else if (w < 0.55) { const l = T.prayers.map((_, z) => z).filter(z => T.prayers[z].level <= L && !pr.includes(z) && T.prayers[z].mods.some(([m]) => !/^(melee|ranged|magic)(MaxHit|Acc)/.test(m) || m.startsWith(at))); if (!l.length) return null; const z = R.of(l); if (pr.length > 1) pr[R.int(2)] = z; else pr.push(z) } else if (w < 0.7) { if (!pr.length) return null; pr.splice(R.int(pr.length), 1) }
          else if (pot >= 0 && w < 0.78) pot = -1; else { const l = T.cpots.map((_, z) => z).filter(z => z !== pot && this.unit(T.cpots[z].i) < 1e15 && !T.cpots[z].mods.every(([m]) => /^(melee|ranged|magic)(MaxHit|Acc|Str)/.test(m) && !m.startsWith(at))); if (!l.length) return null; pot = R.of(l) }
          const c = this.vary(v, extra || { pr, pot, task, acc }), o = g[j].c; if (c === o) return null; const one = R.next() < 0.4, sid = this.act(g[j].a).style; let f = -1; g.forEach((y, i) => { if (y.k !== 'do' || y.c !== o || this.act(y.a).kind !== 'combat' || (one ? i !== j : i < j || this.act(y.a).style !== sid || task && this.tierOf(T.mon[this.act(y.a).mon]) <= 0 || acc && this.act(y.a).tasks === undefined)) return; h[i] = { ...y, c, e: undefined }; if (f < 0) f = i }); return ok(f)
        }
        if (!isDo || !a.combos || a.combos.length < 2) return null; const c = R.next() < 0.6 ? this.combo(p, k) : R.int(a.combos.length); if (c === x.c || this.wasteful(p.snap[k][1], a, c, x.u)) return null; h[k] = { ...x, c, e: undefined }; return ok(k) }
      case 'tabs': {                               // potion and tablets for a long block, or for all blocks of the same kind
        const j = this.byTime(p, z => z.k === 'do' && this.act(z.a).combos?.length > 1 && this.act(z.a).kind !== 'combat'); if (j < 0) return null; const y = g[j], c = this.combo(p, j), f0 = R.next() < 0.4; if (c === y.c) return null; let f = n
        g.forEach((z, i) => { if (i === j || f0 && z.k === 'do' && z.a === y.a && z.c === y.c) { h[i] = { ...z, c, e: undefined }; f = Math.min(f, i) } }); return ok(f)
      }
      case 'join': {
        if (!isDo) return null; const l = []; g.forEach((y, i) => { if (i !== k && y.k === 'do' && y.a === x.a && y.c === x.c) l.push(i) }); if (!l.length) return null; const j = R.of(l), i0 = Math.min(j, k), i1 = Math.max(j, k), u0 = g[i0].u, u1 = g[i1].u, v = u0[0] === 'have' && u1[0] === 'have' && u0[1] === u1[1] ? ['have', u0[1], u0[2] + u1[2]] : u0[0] === 'gp' && u1[0] === 'gp' ? ['gp', 0, u0[2] + u1[2]] : u1
        if (R.next() < 0.5) { h[i0] = { ...x, u: v }; h.splice(i1, 1) } else { h[i1] = { ...x, u: v }; h.splice(i0, 1) } return ok(i0)
      }
      case 'style': {                              // another fighting style for one or all fights; what only served the old one goes
        const j = this.byTime(p, z => z.k === 'do' && this.act(z.a).kind === 'combat'); if (j < 0) return null; const old = this.act(g[j].a).style, sid = R.of(Object.keys(T.styles)), one = R.next() < 0.3; if (sid === old) return null; let f = -1
        g.forEach((y, i) => { if (y.k !== 'do' || this.act(y.a).kind !== 'combat' || one && i !== j) return; const [c, mod, mon, sy] = y.a.split(':'); if (sy !== old) return; const b = [c, mod, mon, sid].join(':'); if (!T.tiers[b]) return; const v = this.vars[y.c || 0]; h[i] = { ...y, a: b, c: this.vary(v, { ...T.styles[sid].at === 'magic' ? {} : T.styles[sid].at === 'melee' && v.wear.some(i => this.aug.has(i)) ? { spl: -1 } : { aur: -1, cur: -1, spl: -1 }, ...v.con >= 0 && T.ccons[v.con].at && T.ccons[v.con].at !== T.styles[sid].at ? { con: -1 } : {}, wear: v.wear.filter(i => { const e = T.eq.find(e => e.i === i); return !e.atype || e.atype === T.styles[sid].at }) }) }; if (f < 0) f = i }); if (f < 0) return null
        if (T.styles[sid].at !== T.styles[old].at) f = Math.min(f, this.prune(p, h, i => this.eqItem[i] || this.runes.has(i)))
        return ok(f)
      }
      case 'ruin': {                               // take out a stretch (or a random part) completely, repair builds it anew
        const w = 2 + R.int(Math.max(2, Math.min(25, n / 2))), i0 = Math.max(0, k - R.int(w)); if (R.next() < 0.5) { h.splice(i0, w); return ok(i0) } const pr = 0.3 + 0.7 * R.next(); let f = -1; for (let i = Math.min(n - 1, i0 + w); i >= i0; i--) if (R.next() < pr) { h.splice(i, 1); f = i } return f < 0 ? null : ok(f)
      }
      case 'ord': {                                // the pool of a skill goes to another mastery first, from some block on
        if (!this.mg.length) return null; const j = this.byTime(p, z => z.k === 'do' && z.u[0] === 'mxp'); if (j < 0) return null; const m = g[j].u[1], i = R.next() < 0.3 ? 0 : R.int(j + 1); h.splice(i, 0, { k: 'ord', m }); return ok(i)
      }
      case 'mix': {                                // part of a long block with another action of the skill, one that uses up what is left over or needs less
        const j = this.byTime(p, z => z.k === 'do' && z.a !== 'AGI' && (z.u[0] === 'xp' || z.u[0] === 'pool' || z.u[0] === 'goal') && this.act(z.a).combos); if (j < 0) return null; const l = this.mixes(p, j); if (!l.length) return null; const [, b, f, c] = this.lean(p, j, l.map(z => [z[0], z])), D = dur(j), y = { ...g[j], a: b, c }
        return ok(this.blend(p, h, j, y, f, D))
      }
      case 'pool': {                               // spend the mastery pool in one block or in all blocks of the skill, or stop doing so
        if (this.goal.mxp.length || !isDo || !(a.m >= 0)) return null; const v = x.p ? 0 : 1, one = R.next() < 0.5; let f = -1; g.forEach((y, i) => { if (one ? i !== k : y.k !== 'do' || y.a === 'AGI' || this.act(y.a).skill !== a.skill || !y.p === !v) return; h[i] = { ...y, p: v }; if (f < 0) f = i }); return f < 0 ? null : ok(f)
      }
      case 'arm': {                                // equipment that pays for itself: worn in this fight and in all later ones of the same kind
        const j = this.byTime(p, z => z.k === 'do' && this.act(z.a).kind === 'combat'); if (j < 0) return null; const G = this.geared ||= new Set(T.eq.map(e => e.i)), l = this.noRearm || R.next() < 0.6 ? [] : g.map((y, m) => [p.snap[Math.min(j, m + 1)][0] - p.snap[Math.min(j, m)][0] + 60, m, y.k === 'item' ? y.i : y.k === 'do' && y.u[0] === 'have' ? y.u[1] : -1]).filter(z => z[1] < j && G.has(z[2]))
        if (l.length) { let x = R.next() * l.reduce((t, z) => t + z[0], 0), b = l[0]; for (const z of l) if ((x -= z[0]) <= 0) { b = z; break } const w = this.arm(p, j, b[2]); if (!w) return null; h.splice(j, 1, ...w); h.splice(b[1], 1); return ok(b[1]) }      // another piece instead of one that the plan gets now: what took long to get stands in the way of what would have been quicker
        const w = this.arm(p, j); if (!w) return null; h.splice(j, 1, ...w); return ok(j)
      }
      case 'drill': { const j = this.byTime(p, z => z.k === 'do' && z.a !== 'AGI' && this.act(z.a).kind === 'combat'); if (j < 0) return null; const w = this.drill(p, j); if (!w) return null; h.splice(j, 0, ...w); return ok(j) }
      case 'trade': {                              // bundles for slayer coins that nothing asks for later, to be sold or used; or the change of equipment inside a dungeon
        const T = this.T, r = R.next(); if (r < 0.2) { const j = this.byTime(p, z => z.k === 'do' && z.a !== 'AGI' && this.act(z.a).dung !== undefined && !this.act(z.a).event && !this.act(z.a).swap); if (j < 0) return null; const i = this.swapOf(this.act(g[j].a)); if (i < 0 || p.snap[j][1].items[i] >= 1) return null; h.splice(j, 0, { k: 'item', i }); return ok(j) }
        const sale = r < 0.65 ? 1 : 0, j = this.byTime(p, z => z.k === 'do' && (!sale || z.u[0] === 'gp')); if (j < 0) return null; const s = p.snap[j][1]; let left = BIG; for (let n = j; n < p.snap.length; n++) left = Math.min(left, p.snap[n][1].items[T.coins])
        const l = this.wares.map(i => [i, Math.floor(left / this.shop.get(i)[4][0][1])]).filter(z => z[1] > 0 && this.shop.get(z[0])[3].every(q => this.has(s, q))); if (!l.length) return null; const [i, n] = R.of(l), v = this.packs.get(i).reduce((t, [o, q]) => t + q * this.sell[o], 0), m = Math.max(1, sale ? Math.min(n, Math.ceil((g[j].u[2] - this.funds(s)) / v)) : Math.ceil(n * R.next() ** 2))
        for (let k = j; k < h.length; k++) if (h[k].k === 'item' && h[k].i === i) h[k] = { ...h[k], n: (h[k].n || 1) + m }; h.splice(j, 0, { k: 'item', i, n: Math.round(s.items[i]) + m, ...(sale ? { s: 1 } : {}) }); return ok(j)
      }
      case 'side': { const j = this.byTime(p, z => z.k === 'do' && z.a !== 'AGI' && this.act(z.a).kind === 'cooking'); if (j < 0) return null; const { sd, ...x } = g[j], w = sd && R.next() < 0.2 ? { buy: [], sd: null } : this.aside(p, j); if (!w) return null; h.splice(j, 1, ...w.buy, w.sd ? { ...x, sd: w.sd } : x); return ok(j) }
      case 'look': {      // what the gear is chosen for (planner.js fit)
        const j = this.byTime(p, z => z.k === 'do' && z.a !== 'AGI' && this.act(z.a).kind !== 'combat' && this.act(z.a).gear.length > 0); if (j < 0) return null; const { w: now = 0, ...y } = g[j], s = p.snap[j][1], a = this.tier(s, y.a), id = w => { this.garb = w; const l = this.gearFor(s, a, y.c || 0, y.u).map(z => z[0]).join(); this.garb = 0; return l }, was = id(now)
        const l = [0, 1, 2, 3, 4].filter(w => w !== now && (w !== 2 || y.u[0] === 'xp' && a.m >= 0) && id(w) !== was); if (!l.length) return null; const w = R.of(l); h[j] = w ? { ...y, w } : y; return ok(j)
      }
      case 'guard': { const j = this.byTime(p, z => z.k === 'do' && z.a !== 'AGI' && this.act(z.a).hit > 0); if (j < 0) return null; const w = this.guard(p, j); if (!w) return null; h.splice(j, 1, ...w); return ok(j) }
      case 'hoist': {                              // a purchase goes in front of an earlier block that it helps, with the money for it
        if (this.noHoist) return null; const l = []; g.forEach((y, i) => { if (i && (y.k === 'buy' || y.k === 'item' || y.k === 'glove')) l.push(i) }); if (!l.length) return null; const j = R.of(l), y = g[j], c = []; for (let i = 0; i < j; i++) { const z = g[i]; if (z.k !== 'do' || dur(i) < 5) continue; const b = z.a === 'AGI' ? this.course : this.act(z.a); if (y.k === 'buy' ? z.a === 'AGI' ? this.agiB.includes(y.g) : b.kind === 'combat' ? T.boosts[y.g].cm.length : this.boostList(b).includes(y.g) : b.kind === 'combat' ? this.eqItem[y.i] : (b.gear || []).some(q => q[0] === y.i)) c.push(i) }
        if (!c.length) return null; const i = R.next() < 0.4 ? c[0] : R.of(c); q.genes = this.raise(p, j, i, R.next() < 0.6 ? 1 : 2)[0]; return ok(i)
      }
      case 'invest': { const j = this.byTime(p, z => z.k === 'do' && this.act(z.a).kind !== 'combat'); if (j < 0) return null; const w = this.invest(p, j); if (!w) return null; h.splice(j, 0, ...w); return ok(j) }
      case 'trim': { const e = p.snap[n][1]; for (let j = n - 1; j >= 0; j--) if (g[j].k === 'do' && g[j].u[0] === 'have' && !this.gItem[g[j].u[1]]) { const z = g[j].u, w = e.items[z[1]] - Math.min(1, this.keep[z[1]]); if (w > 1e-3 * z[2] && w > 1e-6) { h[j] = { ...g[j], u: ['have', z[1], Math.max(1e-3, z[2] - w)] }; return ok(j) } } return null }
    } return null
  }
  /* bonuses and equipment for the long blocks from block j on, one after the other, always what saves the most time there less what it costs with everything it asks for. Levels the goal asks for anyway cost little, only the order changes */
  invest(p, j, most = 1 + this.rng.int(5)) {
    const T = this.T, R = this.rng, g = p.genes, s = this.copy(p.snap[j][1]), hard = 0.2 + 1.1 * R.next(), B = [], gpc = Math.min(this.cg, this.costs(p, j).gp), long = []
    for (let k = j; k < g.length; k++) { const d = p.snap[k + 1][0] - p.snap[k][0]; if (g[k].k === 'do' && d > 0.004 * p.T && this.act(g[k].a).kind !== 'combat') long.push([d, k]) } long.sort((a, b) => b[0] - a[0])
    for (const [d, k] of long.slice(0, 7)) {
      const x = g[k], st = p.snap[k][1], a = x.a === 'AGI' ? this.course : this.tier(st, x.a); if (x.a === 'AGI' && !this.lap(st)) continue; const b = { d, u: x.u, a, c: x.c || 0, st: this.copy(st), gear: this.gearFor(st, a, x.c || 0, x.u), on: new Set(x.a === 'AGI' ? this.agiB : this.boostList(a)) }; b.v = this.gain(b, b.st, b.gear); if (b.v > 0) B.push(b)
    } if (!B.length) return null
    const lv = rq => rq.reduce((t, q) => t + (q[0] === 0 && this.gXp[q[1]] >= q[2] - 1 ? 0.15 : 1) * this.ulock(s, [q]), 0), cand = [], seen = new Set()
    for (const b of B) { for (const o of b.on) if (!seen.has(o)) { seen.add(o); if (!s.own[o] && !(s.bt[o] & 128) && T.boosts[o].ok && !this.noBuy[o]) cand.push({ o, all: [...T.boosts[o].anc, o] }) } for (const q of b.a.gear || []) if (!seen.has('i' + q[0])) { seen.add('i' + q[0]); if (s.items[q[0]] < 1 - 1e-9) cand.push({ q }) } }
    const cost = z => { if (z.q) { const i = z.q[0]; return 5 + (this.shop.has(i) ? this.recipe(s, i) : this.unit(i)) + lv(z.q[3].filter(y => y[0] !== 2)) } let t = 5; for (const o of z.all) if (!s.own[o]) { const b = T.boosts[o], c = this.bill(s, o); t += c.gp * gpc + c.cost.reduce((y, [i, n]) => y + Math.max(0, n - s.items[i]) * (this.mat[i] ? this.mat[i] * gpc : this.unit(i)), 0) + lv(b.reqs) } return t }
    const put = (z, st) => { if (z.q) { const o = st.items[z.q[0]]; st.items[z.q[0]] = 1; return () => { st.items[z.q[0]] = o } } const old = st.own.slice(), was = st.bt.slice(); if (T.boosts[z.o].kind === 'agility') this.build(st, z.o); else for (const o of z.all) st.own[o] = 1; this.sync(st); this.lapC = null; st.cm = undefined; st.ok = 0; return () => { st.own.set(old); st.bt.set(was); this.lapC = null; st.cm = undefined; st.ok = 0 } }
    const wear = (z, b) => { if (!z.q) return b.gear; if (!b.a.gear?.some(q => q[0] === z.q[0]) || b.a.combos[b.c].gl && z.q[1] === 'Gloves') return null; return [...b.gear.filter(q => q[1] !== z.q[1]), z.q] }, got = []; let l = cand
    for (let n = 0; n < most && l.length; n++) {
      let best = null, top = 0; const nx = []
      for (const z of l) { let save = 0; for (const b of B) { if (z.q ? !b.a.gear?.some(q => q[0] === z.q[0]) : !z.all.some(o => b.on.has(o))) continue; const gear = wear(z, b); if (!gear) continue; const back = put(z, b.st), v = this.gain(b, b.st, gear); back(); if (v > 0) save += b.d * (1 - b.v / v) } if (!(save > 1)) continue; nx.push(z); const c = cost(z); if (!(c < 1e15)) continue; const w = save * (0.6 + 0.8 * R.next()) - c * hard; if (w > top) { top = w; best = z } }
      if (!best) break; got.push(best); for (const b of B) { const gear = wear(best, b); put(best, b.st); if (gear) b.gear = gear; const v = this.gain(b, b.st, b.gear); if (v > 0) { b.d *= b.v / v; b.v = v } } put(best, s); for (const q of best.q ? best.q[3] : best.all.flatMap(o => T.boosts[o].reqs)) if (q[0] === 0) s.xp[q[1]] = Math.max(s.xp[q[1]], q[2]); l = nx.filter(z => z !== best)
    } if (!got.length) return null; const out = [], s0 = p.snap[j][1]
    for (const z of got) { if (z.o !== undefined) out.push({ k: 'buy', g: z.o }); else if (this.shop.has(z.q[0])) out.push({ k: 'item', i: z.q[0] }); else { const q = this.src(s0, 'item', z.q[0]), b = q.length ? this.choose(s0, q, 1) : null; if (b) out.push(this.do(b, ['have', z.q[0], 1])) } } return out.length ? out : null
  }
  /* blocks that run for a fixed time until what they have reached, so that they end sooner when something makes them quicker: experience where it is asked for, else the product that later blocks use */
  timed(p) {
    const g = p.genes.map((x, k) => {
      if (x.k !== 'do' || x.u[0] !== 'sec' || x.a === 'AGI') return x; const a = this.act(x.a), A = p.snap[k][1], B = p.snap[k + 1][1], own = x.u[1] === 1 && this.trappings(x), money = own && own.length || x.u[1] === 1 && x.u.length === 5 && !this.herbal(A, a) ? { h: 1 } : null; if (x.u[1] === 1 && !money) return this.funds(B) > this.funds(A) + 1 ? { ...x, u: ['gp', 0, this.funds(B)] } : x      // (a piece of training with tablets of its own stays one)
      if (x.u.length > 3 && x.u[3] !== 'sec') { const [t, w] = x.u.slice(3), v = t === 'xp' ? B.xp[w] : t === 'have' ? A.items[w] + this.fewer(a, w, B.items[w] - A.items[w]) : t === 'marks' ? B.marks[w] : t === 'mxp' ? B.mxp[w] : NaN; if (v > 0) return { ...x, ...money, u: [t, w, v * (1 - 1e-9)] } } if (money) return x
      const L = this.later(p.genes, k + 1), i = [...this.mains(x.a)].filter(i => L[i] && B.items[i] > A.items[i] + 1e-6)[0]; if (i !== undefined) return { ...x, u: ['have', i, (A.items[i] + this.fewer(a, i, B.items[i] - A.items[i])) * (1 - 1e-9)] }
      return a.kind !== 'combat' && B.xp[a.skill] > A.xp[a.skill] + 1 ? { ...x, u: ['xp', a.skill, B.xp[a.skill] * (1 - 1e-9)] } : x
    }); if (g.every((x, k) => x === p.genes[k])) return p; const q = this.plan(g); return this.repair(q, p.T * 1.001 + 5, 0, 20) ? q : p
  }
  /* The block in which a skill of the goal gets there ends with that and not after a fixed time: what is missing after a change somewhere before is trained in the same way, not by a new block at the end. Returns the steps of p, from block j on */
  anchored(p, j = 0) {
    const g = p.genes.slice(), G = this.goal.xp; for (const [s, x] of G) { let k = g.length - 1; while (k >= j && !(p.snap[k][1].xp[s] < x - 1e-6)) k--; if (k < j || g[k].k !== 'do' || g[k].u[0] !== 'sec' || g[k].a === 'AGI') continue; const b = p.snap[k + 1][1].xp[s]; if (b < x + 0.02 * (b - p.snap[k][1].xp[s])) g[k] = { ...g[k], u: ['xp', s, x] } } return g.slice(j)
  }
  /* the state st with a bonus (z.o) or a thing (z.i) more; returns how to take it back */
  lend(st, z) {
    if (z.o === undefined) { const o = st.items[z.i]; st.items[z.i] = Math.max(1, o); return () => { st.items[z.i] = o } } const old = st.own.slice(), was = st.bt.slice(); if (this.T.boosts[z.o].kind === 'agility') this.build(st, z.o); else for (const o of [...this.T.boosts[z.o].anc, z.o]) st.own[o] = 1
    this.sync(st); this.lapC = null; st.cm = undefined; st.ok = 0; return () => { st.own.set(old); st.bt.set(was); this.lapC = null; st.cm = undefined; st.ok = 0 }
  }
  /* what a second of the fight a in block x brings of what the block is there for; food, prayers and materials count as time */
  yields(s, a, lv, eq, x, u = x.u) { const r = this.fight(s, a, lv, eq, undefined, this.finite, x.c); return typeof r === 'string' ? 0 : this.worth(a, r, u) / (1 + (r.need ? r.need * this.cf : 0) + r.pp * this.cb + r.neg.reduce((t, n) => t - r.iq[n] * Math.min(this.unit(r.it[n]), this.mat[r.it[n]] ? this.mat[r.it[n]] * this.cg : BIG), 0)) }
  /* What is bought helps most when it comes early. What would every bonus save in the blocks where it is not there yet: { z, j: where the plan buys it (-1: never), at: [[block, seconds saved], ..], all }, the most first */
  tardy(p, few = 40, hours = 0, end = Infinity) {      // end: when to stop looking (Date.now), the longest blocks come first
    const T = this.T, g = p.genes, L = [], got = new Map(), by = new Map(); g.forEach((x, k) => { if (x.k === 'do') { const d = p.snap[k + 1][0] - p.snap[k][0]; if (hours ? d > 60 && p.snap[k][0] < 3600 * hours : d > Math.max(5, 5e-4 * p.T)) L.push([d, k]) } const n = x.k === 'buy' ? 'o' + x.g : x.k === 'item' || x.k === 'glove' ? 'i' + x.i : x.k === 'do' && x.u[0] === 'have' && (this.gearItem[x.u[1]] || this.eqItem[x.u[1]]) ? 'i' + x.u[1] : ''; if (n && !got.has(n)) got.set(n, k) })
    const add = (n, z, k, s) => { if (!(s > 1)) return; let e = by.get(n); if (!e) by.set(n, e = { z, n, j: got.has(n) ? got.get(n) : -1, at: [], all: 0 }); if (e.j >= 0 && k >= e.j) return; e.at.push([k, s]); e.all += s }
    L.sort((x, y) => y[0] - x[0]); L.length = Math.min(L.length, few); const cost = new Map(), sum = L.reduce((t, x) => t + x[0], 0), dear = (n, f) => { if (got.has(n)) return false; let c = cost.get(n); if (c === undefined) cost.set(n, c = f()); return c > sum }      // what costs more than all of these blocks together take is not looked at
    for (const [d, k] of L) {
      if (Date.now() > end) break; const x = g[k], s0 = p.snap[k][1], st = this.copy(s0), a = x.a === 'AGI' ? this.course : this.tier(st, x.a), miss = o => !st.own[o] && !(st.bt[o] & 128) && T.boosts[o].ok && !this.noBuy[o]
      if (a.kind === 'combat') {      // fights: what a second of them brings with and without
        const val = () => { const s = this.copy(st); s.cm = undefined; s.ok = 0; return this.yields(s, a, this.levels(s), this.worn(s), x) }, v0 = val(); if (!(v0 > 0)) continue
        const test = (n, z) => { const back = this.lend(st, z), v = val(); back(); if (v > v0) add(n, z, k, d * (1 - v0 / v)) }
        for (const o of this.cboosts) if (miss(o) && !dear('o' + o, () => this.price(o, s0) + this.ulock(s0, T.boosts[o].reqs))) test('o' + o, { o }); for (const [n, j] of got) if (n[0] === 'i' && j > k && this.eqItem[+n.slice(1)] && st.items[+n.slice(1)] < 1) test(n, { i: +n.slice(1) }); continue
      }
      if (x.a === 'AGI' && !this.lap(st)) continue; const b = { u: x.u, a, c: x.c || 0 }, gear = this.gearFor(st, a, b.c, x.u), v0 = this.gain(b, st, gear); if (!(v0 > 0)) continue
      for (const o of new Set(x.a === 'AGI' ? this.agiB : this.boostList(a))) if (miss(o) && !dear('o' + o, () => this.price(o, s0) + this.ulock(s0, T.boosts[o].reqs))) { const back = this.lend(st, { o }), v = this.gain(b, st, gear); back(); if (v > v0) add('o' + o, { o }, k, d * (1 - v0 / v)) }
      for (const q of a.gear || []) if (st.items[q[0]] < 1 - 1e-9 && !dear('i' + q[0], () => this.shop.has(q[0]) ? this.recipe(s0, q[0]) : this.unit(q[0])) && !(a.combos[b.c].gl && q[1] === 'Gloves') && q[3].every(y => y[0] === 2 ? y[1] === q[0] || this.has(st, y) : true)) { const z = { i: q[0] }, back = this.lend(st, z), v = this.gain(b, st, [...gear.filter(y => y[1] !== q[1]), q]); back(); if (v > v0) add('i' + q[0], z, k, d * (1 - v0 / v)) }
    } for (const e of by.values()) e.at.sort((x, y) => x[0] - y[0]); return [...by.values()].filter(e => e.all > 2).sort((x, y) => y.all - x.all)
  }
  /* gene j (a purchase) in front of block i: 1 = with the blocks for money right before it, 2 = without them, new ones are put in where money is missing */
  raise(p, j, i, how) { const g = p.genes.slice(); let a = j; while (a > i && g[a - 1].k === 'do' && this.apart(g[a - 1])) a--; const l = g.splice(a, j - a + 1); g.splice(i, 0, ...(how === 2 ? l.slice(-1) : l)); return [g, j - a] }
  /* what is dear and can be done without: a long block that gathers, earns or trains for something else goes, and whatever asks for it goes too, as long as the goal is still reached (an obstacle that is only built for its own mastery, which the pool pays for as well; a tool; a bonus that costs more than it saves) */
  forgo(p, secs, found = p => this.publish?.(p), share = 1e-4, vain = null) {
    const P = this, due = P.due, most = Date.now() + secs * 1000 + 3000, G = P.goal, stat = { tried: 0, ok: 0, from: p.T, list: [], rest: true }; let end = Date.now() + secs * 1000; const seen = new Set(), slow = []; let pass = 1; const key = x => x.a + '|' + x.u.slice(0, 2) + '|' + Math.round(x.u[2]), name = x => x.k === 'do' ? x.a + ' > ' + x.u[0] + ' ' + (x.u[0] === 'have' ? P.T.items[x.u[1]] : x.u[1]) : P.T.items[x.i] || x.k
    const asked = x => x.k === 'do' && (x.u[0] === 'goal' || x.u[0] === 'mxp' && G.mxp.some(z => z[0] === x.u[1] && z[1] > x.u[2] - 1) || x.u[0] === 'have' && G.items.some(z => z[0] === x.u[1]) || x.u[0] === 'xp' && G.xp.some(z => z[0] === x.u[1] && z[1] <= x.u[2]))
    { const g = P.clean(p); if (g.length < p.genes.length) { const r = P.plan(g); if (P.repair(r, p.T + 1, 0, 5) && P.score(r) < P.score(p) + 1e-3) p = r } }      // what does nothing (a stored plan in the middle of a game has a lot of that)
    try { while (true) {
      let b = null, t0 = 0, top0 = 0, id = ''; const by = new Map(), least = Math.max(60, share * p.T), look = (l, t, i) => { if (!(t > least) || seen.has(i)) return; const v = vain ? vain.get(i) : 0; if (Math.abs(Math.abs(v) / p.T - 1) < 0.02) { if (v < 0) { seen.add(i); slow.push(i) } return } const z = this.newest ? t * (0.15 + 0.85 * this.rng.next()) : t; if (z > top0) { b = l; t0 = t; top0 = z; id = i } }      // (newest: several processes on the same plan, each one begins somewhere else)
      p.genes.forEach((x, k) => { if (x.k !== 'do' || !['have', 'gp', 'xp', 'sec', 'marks', 'mxp'].includes(x.u[0]) || asked(x)) return; const t = p.snap[k + 1][0] - p.snap[k][0]; look([k], t, key(x)); if (!(t > 0) || x.u[0] !== 'xp' && x.u[0] !== 'sec') return; let s = x.u[1]; if (x.u[0] === 'sec') { const a = p.snap[k][1].xp, b = p.snap[k + 1][1].xp; s = 0; for (let i = 1; i < a.length; i++) if (b[i] - a[i] > b[s] - a[s]) s = i } by.has(s) ? by.get(s).push([k, t]) : by.set(s, [[k, t]]) })
      for (const [s, l] of by) for (let i = l.length - 2, t = l[l.length - 1][1]; i >= 0; i--) { t += l[i][1]; look(l.slice(i).map(z => z[0]), t, `${s}|${Math.round(p.genes[l[i][0]].u[2])}|${l.length - i}`) }
      if (!b) { if (slow.length && pass < 2) { for (const z of slow.splice(0)) { seen.delete(z); vain?.delete(z) } pass = 2; continue } if (vain && !stat.tried) vain.clear(); stat.rest = false; break }
      { const t = Date.now(); if (t >= end && !(pass < 2 && t0 > 0.03 * p.T && t < most)) { stat.rest = pass < 2 || t0 > 0.03 * p.T; break } }      // (what is long gets its first try even when the time is over: that is where nearly all is gained, and a cold program needs a second for a fight it has not seen yet)      // what took too long gets a second try when all others had theirs (rest: the time ended before that).
      // all training of a skill from some level on: one block of it alone only leaves its work to the next one
      const e = b[b.length - 1], x = p.genes[e], gone = []; let q = P.clone(p); seen.add(id); stat.tried++; const until = P.due = Math.min(due || Infinity, Date.now() + (pass > 1 ? 2500 : Math.max(250, 120 * secs))); let k = b[0], ok = false; const bare = q.genes = p.genes.filter((y, j) => !b.includes(j) && !(j > e && y.k === 'do' && y.u[0] === x.u[0] && y.u[1] === x.u[1] && y.u[2] > x.u[2] * 0.999 && y.u[2] < x.u[2] * 1.02 && p.snap[j + 1][0] - p.snap[j][0] < 0.05 * t0))      // (and a last bit of the same behind it, which would do all of it otherwise)
      q.genes = bare.slice(); const far = pass > 1 && t0 > 0.02 * p.T ? 40 : 9 + b.length; let hard = false; for (let n = 0; Date.now() < until; n++) { if (n >= far) { hard = true; break } try { P.simulate(q, k, p.T); ok = true; break } catch (e) { if (!e.kind) throw e; const y = q.genes[e.k]; if (e.kind === 'goal') { ok = P.repair(q, p.T, k, 20); break } if (e.kind === 'late' || !y || asked(y) && !(y.u[0] === 'mxp' && q.genes.some((z, j) => j > e.k && z.k === 'do' && z.u[0] === 'pool' && z.u[1] === P.T.mskill[y.u[1]]))) break; const h = p.genes.indexOf(y); if (h >= 0 && p.snap[h + 1][0] - p.snap[h][0] > t0) { hard = true; break } gone.push(name(y)); q.genes.splice(e.k, 1); k = e.k } }
      if (!ok && pass > 1 && (hard || b.length < 2) && t0 > 0.01 * p.T && Date.now() < end) { const y = P.clone(p); y.genes = bare; if (P.repair(y, p.T, b[0], 15)) { q = y; ok = true; gone.splice(0, 9, 'mended') } }      // only a little of it was needed further on, and that can be had elsewhere
      P.due = due; if (!ok || !(P.score(q) < P.score(p) - 1e-3)) { const again = !ok && pass < 2 && (Date.now() >= until || hard || b.length < 2 && t0 > 0.01 * p.T); if (again) slow.push(id); vain?.set(id, again ? -p.T : p.T); continue } if (q.T < 0.99 * p.T) end = Math.max(end, Math.min(most, Date.now() + 700 * secs))      // (as long as it brings a lot it goes on)
      stat.ok++; stat.list.push(`${name(x)} (${gone.join(', ')}) ${((p.T - q.T) / 3600).toFixed(2)} h`); if (process.env.LOG) console.log('without', stat.list[stat.list.length - 1]); p = q; found(q)
    } } finally { P.due = due } return { p, stat }
  }
  /* forgo with a second thought: a long block is taken out, and what fails then either gets what it lacks in another way, if that takes little of the time that was won, or goes as well (Planner.repair asks this.part). Finds what only one of many bonuses is asking for: a skill trained to 99 for its cape, food for a fight that something else can stand in for.
     vain (kept by the caller): what was tried for nothing, until the plan has become 3 % shorter, and the prices worked out on the way; stat.rest: not all of it was looked at yet.
     known(step, seconds): steps that are not in question now; then the longest of the others comes first (what a repair put into a stored plan because the bank is another one) */
  omit(p, secs, found = p => this.publish?.(p), vain = null, known = null) {
    const P = this, end = Date.now() + secs * 1000, G = P.goal, stat = { tried: 0, ok: 0, from: p.T, list: [], rest: true }, seen = new Set(), dull = x => { const t = vain && vain.get(key(x)); return t > 0 && p.T > 0.97 * t }, key = x => x.a + '|' + x.u.slice(0, 2) + '|' + Math.round(x.u[2]), name = x => x.k === 'do' ? x.a + ' > ' + x.u[0] + ' ' + (x.u[0] === 'have' ? P.T.items[x.u[1]] : x.u[1]) : P.T.items[x.i] || (x.k === 'buy' ? P.T.boosts[x.g].id || x.g : x.k), fresh = () => ({ kept: [[0, P.priced()]], far: 0.25, least: 7200 }), tags = P.tags || (vain ? vain.tags ||= fresh() : fresh())
    const own = new Set(G.own || []), asked = x => x.k === 'item' ? G.items.some(z => z[0] === x.i) : x.k === 'buy' ? own.has(x.g) : x.k === 'do' && (x.u[0] === 'goal' || x.u[0] === 'mxp' && G.mxp.some(z => z[0] === x.u[1] && z[1] > x.u[2] - 1) || x.u[0] === 'have' && G.items.some(z => z[0] === x.u[1]) || x.u[0] === 'xp' && G.xp.some(z => z[0] === x.u[1] && z[1] <= x.u[2]))
    while (Date.now() < end) {
      let b = -1, t0 = 0; p.genes.forEach((x, k) => { if (x.k !== 'do' || asked(x) || seen.has(key(x))) return; const t = p.snap[k + 1][0] - p.snap[k][0]; if (!(t > Math.max(600, 1e-3 * p.T)) || dull(x) || known && (x.u[0] === 'gp' || known(x, t))) return; const z = known ? t : t ** 0.7 * (0.15 + 0.85 * P.rng.next()); if (z > t0) { b = k; t0 = z } }); if (b < 0) { stat.rest = false; break }
      const x = p.genes[b], q = P.clone(p), gone = [], lost = new Map(), due = P.due; let left = 0.7 * (p.snap[b + 1][0] - p.snap[b][0]), ok = false; seen.add(key(x)); stat.tried++; q.genes.splice(b, 1); const again = vain && vain.get(key(x)) < 0, until = P.due = vain ? Math.max(end, Date.now() + (again ? 6000 : 2000)) : end      // (a try that was cut off gets more time the next time)
      const at = new Map(p.genes.map((y, j) => [y, j])); P.part = (pl, e, st) => { const y = pl.genes[e.k]; { let j = e.k, h; while (j < pl.genes.length && (h = at.get(pl.genes[j])) === undefined) j++; if (h !== undefined && pl.snap[Math.min(e.k, pl.snap.length - 1)][0] > p.snap[h][0]) { P.due = 1; return false } } if (!y || y.k === 'slots' || e.kind === 'goal' || e.kind === 'bank' || asked(y)) return false; if (e.kind === 'no') { const n = (lost.get(y) || 0) + 1; lost.set(y, n); if (n < 3) return false } else { const w = e.kind === 'item' ? P.rundry(pl, e.k, st, e.what, e.amt) : null, c = w ? w[1] : P.toget(st, e); if (c < (w ? 1 : 0.5) * left) { left -= c; return false } } gone.push(name(y)); return true }
      try { ok = P.repair(q, p.T, b, 300, tags) } finally { P.part = null; P.due = due }
      if (process.env.LOG > 1) console.log('  try', name(x), ((p.snap[b + 1][0] - p.snap[b][0]) / 3600).toFixed(1), 'h:', ok ? ((q.T - p.T) / 3600).toFixed(2) + ' h' : 'no ' + (q.why && q.why.kind), '| gone', gone.slice(0, 6).join(', ')); if (!ok || !(P.score(q) < P.score(p) - 1e-3)) { vain?.set(key(x), !ok && !again && Date.now() >= until ? -p.T : p.T); continue }
      stat.ok++; stat.list.push(`${name(x)} (${gone.join(', ')}) ${((p.T - q.T) / 3600).toFixed(2)} h`); if (process.env.LOG) console.log('without', stat.list[stat.list.length - 1].slice(0, 300)); p = q; found(p)
    } return { p, stat }
  }
  /* A piece of equipment that the plan collects for its bonus (a rare drop above all): is it still worth its time? With bad luck the whole time for it lies ahead again, although the plan was made when hardly anything of it was
     missing. All steps for one such piece go at once, and those that cannot do without it, the most expensive piece first; the plan stays without it when it gets shorter. omit takes single steps, and in a long plan its turn comes late */
  jilt(p, secs = 3) {
    const end = Date.now() + 1000 * secs, due = this.due, stat = this.jilted = { from: p.T, tried: 0, ok: 0 }, asked = new Set(this.goal.items.map(z => z[0])), seen = new Set(), what = x => { if (x.k !== 'do') return -1; const u = x.u, i = u[0] === 'have' ? u[1] : u[0] === 'sec' && u[3] === 'have' ? u[4] : -1; return i >= 0 && this.eqItem[i] && !asked.has(i) ? i : -1 }
    while (Date.now() < end) {
      const l = new Map(); p.genes.forEach((x, k) => { const i = what(x); if (i < 0 || seen.has(i)) return; const z = l.get(i) || [0, k]; z[0] += p.snap[k + 1][0] - p.snap[k][0]; l.set(i, z) })
      let b = -1, t = Math.max(600, 2e-3 * p.T); for (const [i, z] of l) if (z[0] > t) { b = i; t = z[0] } if (b < 0) break
      seen.add(b); stat.tried++; const q = this.clone(p); q.genes = p.genes.filter(x => what(x) !== b); this.due = Math.min(due || Infinity, Math.max(end, Date.now() + 1500)); let r = this.score(p) - 1e-3, best = null; this.part = (pl, e) => { const y = pl.genes[e.k]; return !!y && y.k !== 'slots' && e.kind !== 'goal' && (e.kind === 'item' && e.what === b || y.k === 'do' && y.a.startsWith('combat:') && ((this.vars[y.c || 0] || {}).wear || []).includes(b)) }; try { for (const x of [q, this.plan(q.genes.slice())]) if (this.repair(x, x === q ? p.T : 1.06 * p.T + 3600, x === q ? l.get(b)[1] : 0, x === q ? 60 : 200) && this.score(x) < r) { best = x; r = this.score(x) } } finally { this.due = due; this.part = null }      // (mended close to the old plan, or freely: that may take longer in between)
      if (best) { stat.ok++; p = best }
    } return p
  }
  /* long plans: the changed genes g (from block i on) only as far as gene x: seconds won there against p; -Infinity: they do not play, Infinity: not worth looking at a part, the whole plan tells */
  ahead(p, g, i, x, kept) {
    const n = g.indexOf(x), m = p.genes.indexOf(x), e = p.genes.length; if (n < 0 || m < 0 || e < 150 || m - i > 0.6 * (e - i)) return Infinity; const G = this.goal, q = this.clone(p); q.genes = g.slice(0, n + 1); this.goal = { ...G, xp: [], items: [], gp: 0, mxp: [], buy: [], lost: [] }
    try { return this.repair(q, p.snap[m + 1][0] + 60, i, 40, kept) ? p.snap[m + 1][0] - q.T : -Infinity } finally { this.goal = G }
  }
  /* Tools and other bonuses for the first hours: each one that saves more time there than its price takes to earn is bought right before the first block it helps, the one that brings most first (a purchase brings the ones before it along, so the cheap ones come on their own here) */
  tooled(p, secs = 8, hours = 48) {
    const end = Date.now() + 1000 * secs, dull = new Map(), stat = this.tools = { from: p.T, tried: 0, list: [] }, tags = { kept: [[0, this.priced()]], far: 0.25, least: 3600 }, temp = this.temp; let l = null
    while (Date.now() < end) {
      this.estimate(p.snap[0][1]); l ||= this.tardy(p, 60, hours, Date.now() + 500 * secs); let b = null; const paid = o => { let k = p.genes.findIndex(x => x.k === 'buy' && x.g === o), t = 0; if (k < 0 || p.snap[k][0] > 3600 * hours) return 0; while (--k >= 0 && (p.genes[k].k !== 'do' || p.genes[k].u[0] === 'gp')) if (p.genes[k].k === 'do') t += p.snap[k + 1][0] - p.snap[k][0]; return t }      // what it is worked for until now, when it comes later
      for (const e of l) { const o = e.z.o; if (o === undefined || dull.get(e.n) > 1 || this.T.boosts[o].kind === 'agility') continue; let all = e.all + paid(o); for (const [k, s] of e.at) { const st = p.snap[k][1], net = all - this.price(o, st) - this.ulock(st, this.T.boosts[o].reqs); if (net > 60 && (!b || net > b.net)) b = { e, k, net, o }; all -= s } }
      if (!b) break; dull.set(b.e.n, (dull.get(b.e.n) || 0) + 1); stat.tried++; const q = this.clone(p); const has = new Set([b.o, ...this.T.boosts[b.o].anc]), tail = p.genes.slice(b.k), rest = []; for (const x of tail) if (x.k === 'buy' && has.has(x.g)) { for (let i = rest.length; --i >= 0; ) { const y = rest[i]; if (y.k === 'do' && y.u[0] === 'gp') rest.splice(i, 1); else if (y.k !== 'ord' && !(y.k === 'buy' && !(this.T.boosts[y.g].gp > 0))) break } } else rest.push(x)      // (what was bought later until now goes, and the money for it with it)
      q.genes = [...p.genes.slice(0, b.k), { k: 'buy', g: b.o }, ...rest]; let ok = false; this.tags = tags; this.fresh_ = true; try { ok = this.repair(q, this.part_ ? p.T + 7200 : p.T * 1.002, b.k, 40) } finally { this.tags = null; this.fresh_ = false; this.temp = temp; this.priced(tags.kept[0][1]) }
      if (process.env.LOG) console.log('tool', this.T.boosts[b.o].key, 'before block', b.k, 'should save', (b.net / 60).toFixed(0), 'min', ok ? 'plan ' + ((q.T - p.T) / 60).toFixed(0) + ' min' : q.why && q.why.kind); if (ok && (this.part_ ? this.score(q) < this.score(p) - 1 : q.T < p.T + 1)) { p = q; l = null; stat.list.push(this.T.boosts[b.o].key) }      // (part_: only a part of a plan, see outset. What a purchase is worth for the rest is in its score)
    } stat.to = p.T; return p
  }
  /* A list of blocks that was made for another beginning (a new character, or a plan that bought its tools later): what it works for and then buys although it is there in st already goes. The steps for the money get shorter by the price, or go. swap: small money steps are done in the best way that is open at st (not in a running plan, whose steps stay as they are) */
  stale(genes, st, swap = true) {
    const B = this.T.boosts, p = this.slotp, out = [], well = x => swap ? this.abler(x, st) : x; let bank = 0; for (let k = 0; k < genes.length; k++) {
      const x = genes[k]; if (x.k === 'slots') bank = Math.max(bank, x.n); if (x.k !== 'do' || x.u[0] !== 'gp') { out.push(x); continue }
      let gone = 0, need = 0, b = bank; for (let j = k + 1; j < genes.length; j++) {
        const y = genes[j]; if (y.k === 'do') { if (y.u[0] === 'xp' && st.xp[y.u[1]] >= y.u[2] || y.u[0] === 'mxp' && st.mxp[y.u[1]] >= y.u[2]) continue; break } if (y.k === 'slots') { if (y.n <= b) continue; if (y.n <= st.bank) gone += p[y.n] - p[b]; else need += p[y.n] - p[Math.max(b, st.bank)]; b = y.n } else if (y.k === 'buy' && B[y.g].gp > 0) { if (st.own[y.g] && B[y.g].kind !== 'agility' && B[y.g].kind !== 'auto') gone += B[y.g].gp; else need += B[y.g].gp }
      }
      if (!(gone > 0)) out.push(well(x)); else if (need > 0) { const m = Math.max(need, x.u[2] - gone); out.push(well(m < x.u[2] ? { ...x, u: ['gp', x.u[1], m] } : x)) }
    } return out
  }

  /* A purchase that brings cheaper ones along (the Adamant rod: Iron, Steel, Black and Mithril) while money is earned for it: one after the other, each as soon as there is money for it, as far as the score gets better by that. The money for the last one gets less by what the others cost */
  rungs(p, hours = 48) {
    const B = this.T.boosts, seen = new Set()
    for (let k = 1; k < p.genes.length && p.snap[k][0] < 3600 * hours; k++) {
      const x = p.genes[k], st = p.snap[k][1], y = p.genes[k - 1]; if (x.k !== 'buy' || seen.has(x.g) || y.k !== 'do' || y.u[0] !== 'gp' || p.snap[k][0] - p.snap[k - 1][0] < 120) continue; seen.add(x.g)
      const L = B[x.g].anc.filter(a => !st.own[a] && !B[a].cost.length && B[a].reqs.every(r => this.has(p.snap[k - 1][1], r))).sort((a, b) => B[a].gp - B[b].gp); let best = null
      for (let n = 0; n < L.length; n++) {
        const l = L.slice(n), less = l.reduce((t, a) => t + B[a].gp, 0), q = this.clone(p); q.genes = [...p.genes.slice(0, k - 1), ...l.flatMap(g => [{ ...y, u: ['gp', 0, B[g].gp * 1.0001 + 1] }, { k: 'buy', g }]), { ...y, u: ['gp', 0, Math.max(1, y.u[2] - less)] }, ...p.genes.slice(k)]
        if (this.repair(q, p.T, k - 1, 20) && this.score(q) < this.score(best || p) - 1) best = q
      } if (best) { p = best; k = 0 }
    } return p
  }
  /* blocks that follow each other and do the same become one, as many as go without a longer plan: all at once, else in halves */
  joined(p, secs = 10) {
    const end = Date.now() + 1000 * secs, G = p.genes, L = G.filter((x, k) => k && this.join(G[k - 1], x)); let cur = p
    const go = l => {
      if (!l.length || Date.now() > end) return; const some = new Set(l), o = []; for (const x of cur.genes) { const y = o[o.length - 1], z = y && some.has(x) && this.join(y, x); if (z) o[o.length - 1] = z; else o.push(x) }
      if (o.length < cur.genes.length) { const q = this.plan(o); if (this.repair(q, cur.T + 1, 0, 0) && q.T <= cur.T + 0.5) { cur = q; return } } if (l.length > 1) { const h = l.length >> 1; go(l.slice(h)); go(l.slice(0, h)) } else l[0].apart = 1
    }; go(L); return cur
  }
  /* Fewer steps in the first hours: those with the same action and the same kind of end that follow each other become one (only the one that goes further is left), and what several purchases in a row cost is earned at once before the first of them.
     `mite`: seconds that a step is worth that falls away */
  neat(p, hours = 48, mite = 20) {
    const like = x => gist({ ...x, u: [...x.u.slice(0, 2), 0, ...x.u.slice(3)] }), twin = (x, y) => x.k === 'do' && y.k === 'do' && x.a === y.a && x.a !== 'AGI' && x.u[0] === y.u[0] && x.u[0] !== 'sec' && like(x) === like(y), money = x => x.k === 'do' && x.u[0] === 'gp'
    const go = (k, m, x) => { const q = this.clone(p); q.genes = p.genes.slice(); q.genes.splice(m, 1); q.genes[k] = x; if (!this.repair(q, p.T + mite, k, 4) || !(q.T < p.T + mite) || q.genes.length >= p.genes.length) return false; p = q; return true }
    for (let k = 0; k + 1 < p.genes.length && p.snap[k][0] < 3600 * hours; k++) {
      const x = p.genes[k], y = p.genes[k + 1]; if (twin(x, y)) { if (go(k, k + 1, x.u[2] > y.u[2] ? x : y)) k = Math.max(-1, k - 2); continue }
      if (!money(x)) continue; let m = k + 1; while (m < p.genes.length && ['buy', 'cut', 'ord'].includes(p.genes[m].k)) m++; const z = p.genes[m]; if (m === k + 1 && !(z && money(z)) || !z || !money(z) || !x.h !== !z.h) continue
      const need = z.u[2] + this.funds(p.snap[k + 1][1]) - this.funds(p.snap[m][1]), put = w => ({ ...w, u: [w.u[0], w.u[1], need, ...w.u.slice(3)] }); if (go(k, m, put(x)) || like(x) !== like(z) && go(k, m, put(z))) k = Math.max(-1, k - 2)
    } return p
  }
  /* The same thing done twice with something else in between becomes one step: the first one goes as far as the second one did. `mite`: seconds that a step is worth that falls away */
  gather(p, secs = 3, hours = 1e9, mite = this.T.step || 20) {
    const end = Date.now() + 1000 * secs, stat = this.gathered = { from: p.T, tried: 0, ok: 0 }, M = this.twins_ ||= new WeakMap(), mine = (x, y) => y.k === 'do' && y.a === x.a && y.u[0] === x.u[0] && y.u[1] === x.u[1]
    for (let k = 0; k < p.genes.length && p.snap[k][0] < 3600 * hours && Date.now() < end; k++) {
      const x = p.genes[k]; if (x.k !== 'do' || x.a === 'AGI' || !['have', 'xp', 'mxp'].includes(x.u[0])) continue; let from = p.snap[k + 1][1], add = 0
      for (let m = k + 1, n = 0; m < p.genes.length && n < 3 && Date.now() < end; m++) {
        const y = p.genes[m]; if (!mine(x, y) || M.get(x)?.has(y)) continue; n++; add += Math.max(0, x.u[0] === 'have' ? y.u[2] - p.snap[m][1].items[x.u[1]] : 0); if (m === k + 1) continue; const q = this.clone(p), u = x.u.slice(); u[2] = x.u[0] === 'have' ? from.items[x.u[1]] + add : Math.max(x.u[2], y.u[2]); q.genes[k] = { ...x, u }; q.genes = q.genes.filter(z => z !== y); stat.tried++
        const well = q => this.repair(q, p.T + 2 * mite, k, 8) && q.T + mite * q.genes.length < p.T + mite * p.genes.length - 1e-3; if (well(q)) { p = q; stat.ok++; k--; break }
        const z = this.clone(p); z.genes = p.genes.filter(z => z !== x); stat.tried++; if (well(z)) { p = z; stat.ok++; stat.late = (stat.late || 0) + 1; k--; break } M.set(x, (M.get(x) || new WeakSet()).add(y))
      }
    } if (Date.now() < end) this.twins_ = null; stat.to = p.T; return p
  }
  /* Small steps at the start (shorter than `small` seconds, within the first `hours`) wait until a block asks for what they bring: until then it would only lie in the bank. One that nothing asks for goes. From the last one to the first: what a step needs itself then follows it */
  /* A fight eats what there is most of, so small rests of many kinds of food lie in the bank for weeks, each in a place of its own ("Alle Skills 99": 31 kinds at a time, and the last 37 slots take 40 h of GP). Every block that eats
     gets the list of the kinds that it can finish and that nothing needs later, the smallest rest first. Then slots are left over (slimmer, banks) */
  plates(p, secs = 4, rounds = 2) {
    const end = Date.now() + 1000 * secs, seen = this.plated_ ||= new WeakMap(), F = this.T.food, H = this.foodHeal, stat = this.plated = { from: p.T, kinds: 0, blocks: 0 }; if (this.loot === Infinity || !(p.snap.length > p.genes.length)) return p; let best = p
    for (let n = 0; n < rounds && Date.now() < end && !seen.has(best.genes); n++) {
      const g = best.genes, S = best.snap, N = g.length, late = this.dished_(best), less = new Map(), q = this.clone(best); seen.set(g, 1); let first = -1
      q.genes = g.map((x, k) => {
        if (!this.eater(x)) return x; const a = S[k][1].items, b = S[k + 1][1].items, ate = []; let E = 0; for (const [i, h] of F) { const u = a[i] - b[i]; if (u > 1e-9) { E += u * h; ate.push([i, u * h]) } } if (!(E > 0)) return x
        const room = 0.98 * (E - (x.f >= 0 && a[x.f] >= 0.5 && b[x.f] < 0.5 ? a[x.f] * H[x.f] : 0)), l = []; for (const [i, h] of F) { const u = a[i] - (less.get(i) || 0); if (u >= 0.5 && !(late.get(i) > k) && i !== x.f && !this.gItem[i]) l.push([u * h, i, u]) } l.sort((u, v) => u[0] - v[0]); const up = []; let sum = 0
        for (const [h, i, u] of l) { if (sum + h > room) break; up.push(i); sum += h; less.set(i, (less.get(i) || 0) + u) } let rest = sum; for (const [i, h] of ate) { if (!(rest > 0)) break; const y = Math.min(rest, h); less.set(i, (less.get(i) || 0) - y / H[i]); rest -= y }      // (what it leaves of the others)
        const own = x.up || []; if (up.length === own.length && up.every((i, z) => i === own[z]) || !own.length && up.length === 1 && ate.length === 1 && ate[0][0] === up[0]) return x; if (first < 0) first = k; stat.kinds += up.length; stat.blocks++; const { up: _, ...y } = x; return up.length ? { ...y, up } : y
      })
      if (first < 0 || !this.repair(q, best.T + 3600, first, 200, true)) break; this.slimmer(q, 2); const z = q.genes.some(x => x.k === 'slots') && Date.now() < end ? this.banks(q, Math.min(3, (end - Date.now()) / 1000), new Map()) : q; if (!(this.score(z) < this.score(best) - 1)) break; best = z
    } stat.to = best.T; return best
  }
  /* The purchases of slots of a long plan: one that takes in the next one, one that is as small as the cushion allows, one that comes with the next block that asks. At the end of a plan ten slots cost hours, and every change
     moves what is needed when. vain: what found nothing, by the place in the plan */
  banks(p, secs = 8, vain = this.banked_ ||= new Map()) {
    const end = Date.now() + 1000 * secs, stat = this.banked = { from: p.T, tried: 0, ok: 0 }, key = (q, k, n, m) => `${Math.round(q.snap[k][0] / 1800)}|${q.snap[k][1].bank}|${n}|${m}`
    for (let on = true; on && Date.now() < end;) {
      on = false; const g = p.genes, N = g.length, need = this.room(p), at = [], tries = [], most = (a, b) => { let m = 0; for (let i = a; i < b; i++) if (need[i] > 0) { const s = p.snap[i][1]; m = Math.max(m, need[i] - this.slots(s) + s.bank) } return m }; for (let k = 0; k < N; k++) if (g[k].k === 'slots' && p.snap[k + 1][1].bank > p.snap[k][1].bank) at.push(k)
      at.forEach((j, n) => {
        const z = at[n + 1] ?? N, y = at[n + 2] ?? N, now = p.snap[j + 1][1].bank, b = p.snap[j][1].bank, top = most(j + 1, z); if (z < N) { const m = most(j + 1, y); if (m > now && m - now < 25) tries.push([m - now - 12 * (y === N), j, m, z]) }      // (the last one first: its cushion is lost for good)
        if (top < now && b < top) { let low = 0; for (let i = j + 1; i < z && !low; i++) if (need[i] > 0) { const s = p.snap[i][1], a = need[i] - this.slots(s) + s.bank; if (a > b) low = a + this.cushion } if (low && low < now) tries.push([5, j, Math.max(low, 0), -1]) } if (!(top > b)) tries.push([-20, j, 0, -1])
      })
      for (const [, j, n, z] of tries.sort((a, b) => a[0] - b[0])) {
        if (Date.now() > end) break; const id = key(p, j, n, z < 0 ? 0 : 1); if (vain.has(id)) continue; vain.set(id, 1); if (vain.size > 400) vain.delete(vain.keys().next().value); stat.tried++
        const h = g.slice(), money = k => k > 0 && h[k - 1].k === 'do' && h[k - 1].u[0] === 'gp'; let from = j; if (z >= 0) h.splice(money(z) ? z - 1 : z, money(z) ? 2 : 1); if (n) h[j] = { ...h[j], n }; else h.splice(j, 1); if (n < g[j].n && money(j)) { h.splice(j - 1, 1); from-- }
        const q = this.clone(p); q.genes = h; if (this.repair(q, p.T + 60, from, 40) && this.score(q) < this.score(p) - 1) { p = q; stat.ok++; on = true; break }
      }
    } stat.to = p.T; return p
  }
  /* Kinds that only lie in the bank until a block much later uses them, and what it takes to collect them there instead: [[item, first block, block that uses it, seconds, part of a place in each of these blocks], ..]. Only what may be sold when a place is needed
     (kko, 23.12. 23:58 CET: what can be collected again quickly), never gear, the last piece of a bonus item or what is needed without being used up */
  carried(p, most = this.loot) {
    const R = this.room(p), A = p.kinds, F = this.floor_, G = p.genes, N = G.length, S = p.snap, old = this.start_.old || this.start_.items, again = this.T.again || [], out = [], firm = this.firms()
    for (let z = 0; z < A.length; z++) {
      const i = A[z]; if (!(F[z] >= 0) || this.place[i] >= 0 && !this.stack[i] || this.prize[i] || !(again[i] > 0) || firm.has(i) || this.farm !== null && this.leaf[i] || old[i] > 1e-9 && (this.enough[i] > 0 || this.keep[i] > 0) && !this.small(i, old[i])) continue
      let u = -1, low = S[N][1].items[i], min = 0; for (let k = N - 1; k >= 0; k--) {      // u: the next block that uses it or fills up to an amount of it; low: the least there is from here on; min: the least after u
        const x = G[k], a = S[k][1].items[i]; if (x.k === 'anew' && x.i === i) { u = -1; low = Infinity; continue }
        const own = x.k === 'do' && x.u[0] === 'have' && x.u[1] === i || x.k === 'item' && x.i === i, stop = own || p.uses[k].includes(i)
        if ((stop || k === 0) && u > 0) { let b = k + (stop ? 1 : 0); while (b < u && !(S[b + 1][1].items[i] > 1e-9)) b++; const h = S[u][1].items[i], o = G[u], n = o.k === 'do' && o.u[0] === 'have' && o.u[1] === i || min === Infinity ? h : h - min; if (b < u && n > 1e-9 && h > 1e-9 && Math.max(n, Math.min(h, this.enough[i])) * again[i] <= 0.8 * most) { const w = new Float64Array(u - b); for (let m = b; m < u; m++) w[m - b] = Math.min(1, Math.max(S[m][1].items[i], S[m + 1][1].items[i])); if (w[u - b - 1] > 0.2) out.push([i, b, u, Math.min(n, h) * again[i], w]) } u = -1 }
        if (stop) { u = k; min = low } low = Math.min(low, a)
      }
    } return out
  }
  /* places in the bank that are there for them after all: they stay (their gene 'anew' goes) */
  unshed(p) {
    const G = p.genes, S = p.snap, N = G.length, at = G.flatMap((x, k) => x.k === 'anew' ? [k] : []); if (!at.length) return p; const R = this.room(p), room = Float64Array.from(R, (r, k) => r > 0 ? this.slots(S[k][1]) - r : 1e9), out = new Set()
    for (const a of at) { const i = G[a].i; if (!(S[a][1].items[i] > 1e-9)) { out.add(G[a]); continue } const part = m => Math.min(1, Math.max(S[m][1].items[i], S[m + 1][1].items[i])); let e = a - 1, ok = true; for (; e >= 0 && !p.uses[e].includes(i) && !(G[e].k === 'anew' && G[e].i === i); e--) if (room[e] < part(e) - 1e-6) { ok = false; break } if (!ok) continue; for (let m = e + 1; m < a; m++) if (room[m] < 1e8) room[m] -= part(m); out.add(G[a]) }
    if (!out.size) return p; const go = l => { const q = this.clone(p); q.genes = p.genes.filter(x => !l.has(x)); return this.repair(q, p.T + 1, G.findIndex(x => l.has(x)), 40) && this.score(q) <= this.score(p) + 1e-6 ? q : null }; const q = go(out); if (q) { this.sheds.back = out.size; return q } return p
  }
  /* The cheapest kinds with which no block from `from` to `to` asks for more slots than cap[k]: they are added to l, o (which ones) and c (places they save per block). false: there are not enough */
  cover(need, L, cap, from, to, c, o, l, mite) {
    const sum = this.sum_ && this.sum_.length > need.length ? this.sum_ : this.sum_ = new Float64Array(need.length + 1), A = []; for (let x = 0; x < L.length; x++) if (!o[x] && L[x][1] < to && L[x][2] > from) A.push(x)
    for (let k = from; k < to; k++) while (need[k] - c[k] > cap[k] + 1e-6) {
      sum[k] = 0; for (let m = k; m < to; m++) sum[m + 1] = sum[m] + (need[m] - c[m] > cap[m] + 1e-6 ? 1 : 0); let b = -1, best = Infinity; for (const x of A) { if (o[x]) continue; const z = L[x]; if (z[1] > k || z[2] <= k || !(z[4][k - z[1]] > 0.05)) continue; const w = (z[3] + mite) / (sum[Math.min(z[2], to)] * z[4][k - z[1]]); if (w < best) { best = w; b = x } } if (b < 0) return false
      o[b] = 1; l.push(b); const [, f, t, , w] = L[b]; for (let m = f; m < t; m++) c[m] += w[m - f]
    } return true
  }
  /* What is worth collecting again instead of buying slots (D: dues, L: carried): for every purchase what must go so that it is smaller, comes with a later one or not at all, and what that is worth. Later on money comes faster as a rule,
     so it pays to put a purchase off as well, but fewer slots in the end are the safer gain (sure): the best of these first. One that costs less than `each` seconds for a slot stays as it is: slots are to be there early (kko, 24.12. 11:34 CET) */
  offload(D, L, mite = 60, each = 900) {
    const need = D.need, N = need.length, B = this.bills(D), cap = new Float64Array(N), out = [], cost = l => l.reduce((t, x) => t + x[3], 0), last = B[B.length - 1], ids = new Set(); for (let j = 0; j < B.length; j++) {
      const [from, base, got, dear] = B[j], all = cost(B.slice(j)); if (!(dear > each * (got - base))) continue; for (const e of [1, 2, 3, 5, 1e9]) {
        const to = j + e < B.length ? B[j + e][0] : N, c = new Float64Array(N), o = new Uint8Array(L.length), l = []; let high = 0, most = 0, paid = 0, n = 0, w = null; for (let k = from; k < to; k++) high = Math.max(high, need[k]); for (let i = j; i < B.length && B[i][0] < to; i++) most += B[i][3]
        for (let goal = high - 1; goal >= base; goal--) { cap.fill(goal, from, to); if (!this.cover(need, L, cap, from, to, c, o, l, mite)) break; for (; n < l.length; n++) paid += L[l[n]][3] + mite; if (paid > most) break; const gain = all - cost(this.bills(D, c, from, base)); if (gain - paid > (w ? w.net : mite)) w = { net: gain - paid, gain, from, to, base, goal, l: l.slice(), c: c.slice() } }
        if (w) { for (const x of w.l.slice().sort((x, y) => L[y][3] - L[x][3])) { const [, f, t, , z] = L[x]; let spare = true; for (let m = Math.max(f, from); m < Math.min(t, to) && spare; m++) if (need[m] - w.c[m] + z[m - f] > w.goal + 1e-6) spare = false; if (spare) { w.l.splice(w.l.indexOf(x), 1); for (let m = f; m < t; m++) w.c[m] -= z[m - f] } } w.gain = all - cost(this.bills(D, w.c, from, base)); w.net = w.gain - w.l.reduce((t, x) => t + L[x][3] + mite, 0); const z = this.bills(D, w.c, from, base), top = z.length ? z[z.length - 1][2] : base; w.sure = w.net * (0.5 + 0.5 * Math.min(1, (this.slotp[last[2]] - this.slotp[top]) / D.rate[last[0]] / Math.max(1, w.gain))); const id = w.l.slice().sort((x, y) => x - y).join(); if (w.net > mite && !ids.has(id)) { ids.add(id); out.push(w) } }      // (the last ones chosen may do without some of the first)
        if (to === N) break
      }
    } return out.sort((a, b) => b.sure - a.sure)
  }
  /* q with the purchases of slots from block `at` on as its blocks ask for them, and with the money made where it comes fastest (rebuy), if that works within `top` seconds: first the money of the last blocks goes, then that of the
     slowest ones, and once more when something that came along with the money before took long to collect. T0: what the times in `info` are counted from */
  minted(q, at, top, mite = 60, T0 = q.T, info = []) {
    const dear = new Map(), key = g => g.map(x => x.k === 'slots' ? x.n : x.k === 'do' && x.u[0] === 'gp' ? Math.round(x.u[2]) : 0).join(); let z = null, last = at < q.genes.length ? '' : key(q.genes); for (let r = 0, on = true; r < 4 && on; r++) {
      const [g, first] = this.rebuy(q, at, dear, r === 0), now = key(g); on = r === 0; if (now === last) continue; last = now; const had = new Set(g), y = Object.assign(this.clone(q), { genes: g }), ok = this.repair(y, z ? Math.min(top, z.T - mite) : top, first, 80); info.push(ok ? y.T - T0 : [y.why && y.why.kind, y.why && y.why.what, y.why && y.why.k]); if (ok) z = y
      y.genes.forEach((x, k) => { if (had.has(x) || x.k !== 'do' || x.u[0] !== 'have' || !y.snap[k + 1]) return; const i = x.u[1], t = y.snap[k + 1][0] - y.snap[k][0], n = y.snap[k + 1][1].items[i] - y.snap[k][1].items[i]; if (t > 900 && n > 1e-9 && !(dear.get(i) > 0.8 * t / n)) { dear.set(i, t / n); on = true } })
    } return z
  }
  /* The purchases of slots from block `from` on as the blocks ask for them now (buyings) in place of those that p has. The blocks for money make as much less, wherever they stand, as these do without. The money for one that
     comes much later is made then, if that is faster by then. Returns [genes, the first block that changes] */
  rebuy(p, from, dear, back) {
    if (from < 0) return [p.genes, 0]; const D = this.dues(p), G = p.genes, S = p.snap, N = G.length, pr = this.slotp, g = G.slice(), F = Float64Array.from(S, z => this.funds(z[1])), more = new Float64Array(N + 1), asks = new Float64Array(N + 1), own = [], stay = new Map(), put = new Map(), M = []; let first = N
    G.forEach((x, k) => { if (k >= from && x.k === 'slots' && !x.q && S[k + 1][1].bank > S[k][1].bank) { own.push(k); more[k + 1] += F[k] - F[k + 1]; g[k] = null; first = Math.min(first, k) } const t = S[k + 1][0] - S[k][0], got = F[k + 1] - F[k]; if (x.k === 'do' && x.u[0] === 'gp') M.push({ k, t, got, rate: t > 5 ? got / t : 0, d: 0, side: 0 }) })
    // net: what a block brings for the time that goes with it. What came on the side, is needed later and was dear to collect in another way (dear: seconds for each) counts for it
    for (const m of M) m.net = m.rate; for (const [i, c] of dear) { let low = Infinity, z = M.length - 1; for (let k = N; k > 0 && z >= 0; k--) { low = Math.min(low, S[k][1].items[i]); if (M[z].k === k - 1) { const got = S[k][1].items[i] - S[k - 1][1].items[i]; if (got > low + 1e-9) M[z].side += (got - low) * c; z-- } } } for (const m of M) if (m.side > 0) m.net = m.side > 0.9 * m.t ? Infinity : m.got / (m.t - m.side)
    for (const [k, a, b] of this.bills(D, null, from, S[from][1].bank)) { let j = -1; for (const o of own) if (o < k && !stay.has(o)) j = o; if (j >= 0 && S[k][0] - S[j][0] < 7200) stay.set(j, b); else { j = k; put.set(k, b) } first = Math.min(first, j); more[j + 1] -= asks[j] = pr[b] - pr[a] }
    for (let k = 1; k <= N; k++) more[k] += more[k - 1]; const left = Float64Array.from(F, (x, k) => x + more[k] - asks[k]), end = new Float64Array(N + 1), add = (m, x) => { m.d += x; for (let k = m.k + 1; k <= N; k++) left[k] += x }; left[N] -= this.goal.gp || 0      // left: what is there before each block and not needed for it
    for (let k = 1; k <= N; k++) if (left[k] < -1) { const x = -left[k], b = M.reduce((b, m) => m.k < k && m.rate > (b ? b.rate : 0) ? m : b, null), next = M.find(m => m.k >= k && m.rate > 0); if (b && !(next && next.rate > b.rate)) add(b, x); else { end[k] = x; for (let j = k; j <= N; j++) left[j] += x } }      // too little: more of the best block for money before it, or it is made there (by the repair) when money comes faster by then
    for (const m of back ? M.slice().reverse() : M.slice().sort((a, b) => a.net - b.net)) for (let n = 0; n < 6 && m.got + m.d > 1; n++) {      // too much: less where it comes slowest, and what is only needed after a faster block is made there
      let x = 0, to = null, most = 0, low = m.got + m.d, z = M.indexOf(m) + 1; for (let k = m.k + 1; k <= N && low > 1; k++) { low = Math.min(low, left[k]); for (; z < M.length && M[z].k <= k; z++) { const s = M[z], w = !back && m.net > 0 && s.rate > 1.15 * m.net && low > 1 ? low * (1 / m.net - 1 / s.rate) : 0; if (w > most) { most = w; to = s; x = low } } }
      if (low > 1 && low >= most * m.net) { x = low; to = null } if (!(x > 1)) break; add(m, -x); if (to) add(to, x)
    }
    let sum = 0, at = 0; for (const m of M) { for (; at <= m.k; at++) sum += end[at]; sum += m.d; const x = G[m.k], d = more[m.k + 1] + sum; if (Math.abs(d) > 1) { g[m.k] = m.got + m.d > 1 ? { ...x, u: ['gp', x.u[1], x.u[2] + d] } : null; first = Math.min(first, m.k) } }
    return [g.flatMap((x, k) => put.has(k) ? [{ k: 'slots', n: put.get(k) }, ...x ? [x] : []] : stay.has(k) ? [{ ...G[k], n: stay.get(k) }] : x ? [x] : []), Math.max(0, first - 1)]
  }
  /* p with the kinds of w (see offload) sold and collected again; null: that is not shorter */
  madeof(i) { const M = this.madeof_ ||= new Map(); let s = M.get(i); if (s) return s; M.set(i, s = new Set()); const go = i => { const m = this.makers(i); if (!m.length) return; const n = a => (a.inp || []).length, a = m.reduce((a, b) => n(b) < n(a) ? b : a); for (const [j] of a.inp || []) if (!s.has(j) && s.size < 12) { s.add(j); go(j) } }; go(i); return s }
  unship(p, L, D, w, mite, stat) {
    const slims = this.slims, beat = this.beat, info = [w.from, w.to, w.goal, w.l.length, w.gain, w.net], cost = l => l.reduce((t, x) => t + x[3], 0), v0 = p.T + cost(this.bills(D)), top = p.T + 3600; (stat.tries ||= []).push(info)
    const again = this.T.again || [], firm = this.firms(), old = this.start_.old || this.start_.items, may = (q, i) => this.floor_[q.kinds.indexOf(i)] >= 0 && !(this.place[i] >= 0 && !this.stack[i]) && !this.prize[i] && again[i] > 0 && !firm.has(i) && !(this.farm !== null && this.leaf[i]) && !(old[i] > 1e-9 && (this.enough[i] > 0 || this.keep[i] > 0) && !this.small(i, old[i]))
    const drop = (q, L, l, limit) => {      // (what they are made of goes with them when nothing else needs it any more: it would lie there in their place)
      const at = new Map(); for (const x of l) { const [i, , u] = L[x]; if (!at.has(u)) at.set(u, []); at.get(u).push({ k: 'anew', i }); for (const j of this.madeof(i)) { const h = q.snap[u][1].items[j]; if (!(h > 1e-9) || at.get(u).some(x => x.i === j) || !may(q, j) || this.stays(j, h)) continue; let k = u; while (k < q.genes.length && !q.uses[k].includes(j) && !(q.genes[k].k === 'anew' && q.genes[k].i === j)) k++; if (k === q.genes.length || !q.uses[k].includes(j)) at.get(u).unshift({ k: 'anew', i: j }) } } q = Object.assign(this.clone(q), { genes: q.genes.flatMap((x, k) => at.has(k) ? [...at.get(k), x] : [x]) }); if (this.repair(q, limit, Math.min(...at.keys()), 60 + 12 * l.length)) return q; info.push(q.why && [q.why.kind, q.why.what, q.why.k]); return null }
    this.slims = false; this.beat = Infinity; this.given_ = true; try {      // the purchases are taken as they are until the end
      let q = drop(p, L, w.l, p.T + w.gain - mite); if (!q) return null; let v = q.T + cost(this.bills(this.dues(q))); info.push(v0 - v)      // (what it takes with the slots that are asked for now: the money for those that are bought is in both)
      const cap = new Map(), B = this.bills(D, w.c, w.from, w.base); for (let k = 0, j = 0, b = w.base; k < p.genes.length; k++) { while (j < B.length && B[j][0] <= k) b = B[j++][2]; cap.set(p.genes[k], k < w.from ? p.snap[k + 1][1].bank : b) }
      // what is collected again may need something else that was only left over until now, or stands in the way of the next purchase: more kinds go, those that keep to the slots that were expected, or else those that spare most. One kind too many costs a whole purchase, so what counts is also by how many there are too many
      const caps = q => { const M = q.genes.length, lim = new Float64Array(M); for (let k = 0, b = D.bank; k < M; k++) lim[k] = b = cap.get(q.genes[k]) ?? b; return lim }, beyond = q => { const n = this.dues(q).need, lim = caps(q); let e = 0; for (let k = 0; k < n.length; k++) e = Math.max(e, n[k] - lim[k]); return e }
      const over = (q, L, r) => { const M = q.genes.length, l = [], lim = caps(q), n = this.dues(q).need; for (let k = 0; k < M; k++) if (n[k] > lim[k]) lim[k] -= r + 2; this.cover(n, L, lim, 0, M, new Float64Array(M), new Uint8Array(L.length), l, mite); return { l, gain: v - q.T } }
      const best = (q, L) => this.offload(this.dues(q), L, mite).find(x => q.genes[x.from] === p.genes[w.from] || x.from > w.from); let e = beyond(q)
      for (let r = 0, on = true; r < 6 && on; r++) { on = false; const L = this.carried(q); for (const f of e > 0 ? [over, best] : [best]) { const z = f(q, L, r); if (!z || !z.l.length) continue; const o = drop(q, L, z.l, q.T + z.gain - mite); if (!o) continue; const n = o.T + cost(this.bills(this.dues(o))), x = beyond(o); info.push(v0 - n, x); if (n > v - mite && !(x < e && n < v + 900)) continue; q = o; v = n; e = x; on = true; break } }
      if (v > v0 - mite) return null; let z = this.minted(q, q.genes.findIndex((x, k) => x.k === 'slots' && !x.q && q.snap[k + 1][1].bank > w.base), top, mite, p.T, info); if (!z) return null
      z = this.tighten(z, 2); for (let r = 0; r < 3; r++) {      // a block for money that is shorter now changes what is left over: a few kinds more would ask for another purchase
        const d = this.placed(z), M = z.genes.length, lim = Float64Array.from(d, (x, k) => z.snap[k][1].bank), l = [], L = d.some((x, k) => x > lim[k]) ? this.carried(z) : []; if (!L.length) break; for (let k = 0; k < M; k++) if (d[k] > lim[k]) lim[k] -= r; this.cover(d, L, lim, 0, M, new Float64Array(M), new Uint8Array(L.length), l, mite); if (!l.length) break; const o = drop(z, L, l, top); if (!o) return null; z = o
      }
      const much = z.genes.filter((x, k) => x.k === 'anew' && Math.min(z.snap[k][1].items[x.i], this.enough[x.i]) * this.T.again[x.i] > this.loot); if (much.length) z = Object.assign(this.clone(z), { genes: z.genes.filter(x => !much.includes(x)) })      // (more has been gathered than may be sold)
      this.given_ = false; if (!this.repair(z, top, 0, 80)) { info.push('fit', z.why && [z.why.kind, z.why.what, z.why.k]); return null } info.push(z.T - p.T); z = this.tighten(z, 1); this.slimmer(z, 2); info.push(z.T - p.T); return this.score(z) < this.score(p) - 1 ? z : null
    } finally { this.slims = slims; this.beat = beat; this.given_ = false }
  }
  /* a plan with the steps of l at the place where what they gather is used first: [its blocks, the ones that moved], null when there is none to move. From the last one to the first, so that what a moved step needs moves with it */
  belated(p, l, gap = 7200) {
    const dur = (S, k) => S[k + 1][0] - S[k][0]
    const S = p.snap, at = new Map(p.genes.map((x, k) => [x, k])), time = new Map(p.genes.map((x, k) => [x, S[k][0]])), g = p.genes.slice(), n = []
    for (const x of l.slice().reverse()) {
      const a = g.indexOf(x), i = x.u[1], idle = new Set([x]); let b = a + 1, own = false; if (a < 0) continue; for (; b < g.length; b++) {
        const y = g[b], k = at.get(y), have = y.k === 'do' && y.u[0] === 'have' && y.u[1] === i; if (own = y.k === 'anew' && y.i === i || have && y.u[2] > x.u[2] + 1e-6) break; if (p.uses[k].includes(i) || have && dur(S, k) > 1) { own = have && y.u[2] > x.u[2] - 1e-6; break } if (have) idle.add(y)
      }
      if (b >= g.length || time.get(g[b]) - time.get(x) < gap) continue; if (!own) { g.splice(b, 0, x); time.set(x, time.get(g[b + 1])) } n.push(x); let first = !own; for (let k = g.length - 1; k >= a; k--) if (idle.has(g[k])) { if (g[k] === x && first) first = false; else g.splice(k, 1) }
    } return n.length ? [g, n.reverse()] : null
  }

  /* the small steps of the first hours that gather something (no equipment) */
  bits(p, hours = 48, small = 1800) { const S = p.snap, asked = this.asks(); return p.genes.filter((x, k) => x.k === 'do' && x.u[0] === 'have' && !x.h && !x.pin && S[k][0] < 3600 * hours && S[k + 1][0] - S[k][0] > 1 && S[k + 1][0] - S[k][0] < small && !this.isgear(x.u[1]) && !asked(x)) }

  /* money steps of the first hours that an earlier one of the same skill beats in money and in experience: [step -> the same step done in that way]. They come from a plan for a new character, who can not do better there */
  bettered(p, hours = 48) {
    const S = p.snap, top = new Map(), out = new Map(); p.genes.forEach((x, k) => {
      if (x.k !== 'do' || x.u[0] !== 'gp' || x.h || !S[k + 1] || S[k][0] >= 3600 * hours) return; const a = this.act(x.a), dt = S[k + 1][0] - S[k][0]; if (!a || a.kind === 'combat' || !(a.skill >= 0) || (a.inp || []).length || dt < 30) return
      const g = (this.funds(S[k + 1][1]) - this.funds(S[k][1])) / dt, e = (S[k + 1][1].xp[a.skill] - S[k][1].xp[a.skill]) / dt, b = top.get(a.skill); if (b && b[0] > 1.2 * g && b[1] > e) out.set(x, { ...b[2], u: x.u, note: undefined }); else if (!b || g > b[0]) top.set(a.skill, [g, e, x])
    }); return out
  }

  /* the list a plan was made from, with its small early steps for much later moved in the same way */
  belate(genes, p, hours = 48) {
    const m = this.belated(p, this.bits(p, hours)) || [[], []], way = this.bettered(p, hours); if (!m[1].length && !way.size) return genes; const key = x => JSON.stringify([x.k, x.a, x.u, x.g, x.n, x.i]), at = new Map(), put = new Map(), gone = new Set(); genes.forEach((x, k) => { const c = key(x); if (!at.has(c)) at.set(c, k) })
    for (const x of m[1]) { const k = at.get(key(x)); if (k === undefined) continue; let i = m[0].indexOf(x); if (i < 0) { gone.add(k); continue } while (++i < m[0].length && !(at.get(key(m[0][i])) > k)) ; if (i < m[0].length) { const t = at.get(key(m[0][i])); gone.add(k); if (!put.has(t)) put.set(t, []); put.get(t).push(genes[k]) } }
    const other = new Map([...way].map(([x, y]) => [at.get(key(x)), y])); return genes.flatMap((x, k) => { const y = other.has(k) ? { ...other.get(k), u: x.u } : x; return gone.has(k) ? put.get(k) || [] : put.has(k) ? [...put.get(k), y] : [y] })
  }

  /* Small steps of the first hours that only collect something for much later (a stored plan for a new character catches its shrimps at once, because they bring XP there) go to the step that uses it first: there it is quicker to get, and
     until then it takes no place in the bank. (Equipment stays: a bonus is had as early as possible.) All of them in one go, which costs one repair, by halves when that does not work. hours: how far it looks, small: the longest step (s), gap: how much later the use has to be (s) */
  defer(p, secs = 6, hours = 48, small = 1800, gap = 7200) {
    const end = Date.now() + 1000 * secs, stat = this.deferred = { from: p.T, tried: 0, ok: 0 }
    const make = l => this.belated(p, l, gap)
    let whole = null; const run = (l, top) => {
      if (!l.length || stat.tried && Date.now() > end) return; const m = make(l), n = m ? m[1].length : 0; if (!n) return; l = m[1]; const q = this.clone(p); q.genes = m[0]; let k = 0; while (q.genes[k] === p.genes[k]) k++; stat.tried++; if (this.repair(q, p.T + this.mess(p) * n, k, 60) && this.score(q) < this.score(p)) { if (!top || n < 2 || q.T < p.T + 0.2 * this.mess(p) * n) { p = q; stat.ok += n; return } whole = q }      // (the rest of a long plan comes out a bit different after every change: when all at once costs some time, the halves may do better)
      if (n > 1) { const h = n >> 1; run(l.slice(0, h)); run(l.slice(h)) }
    }
    run(this.bits(p, hours, small), true); if (whole && this.score(whole) < this.score(p)) p = whole; stat.to = p.T; return p
  }
  /* p without places in the bank for small things that only lie there until much later: they are sold and collected again where they are used (offload, unship). New tries for `secs` seconds, the one that runs then may take a
     while longer; one that was cut short gets a second chance. Only in the game (T.step) or with SHED in the environment, because older versions cannot read the gene `anew` that it leaves */
  shed(p, secs = 10, mite = 60) {
    const stat = this.sheds = { from: p.T, kinds: 0, tried: 0, ok: 0 }, end = Date.now() + 1000 * secs, due = this.due; if (this.loot === Infinity || !(p.snap.length > p.genes.length) || !(this.T.step || process.env.SHED)) return p; p = this.unshed(p); const last = this.due = Math.min(due || Infinity, end + Math.max(600 * secs, 15000))
    try { for (let on = true; on && Date.now() < end;) {
      on = false; if (!p.genes.some(x => x.k === 'slots')) break; const L = this.carried(p), D = this.dues(p); if (!L.length || !D.need) break; const W = this.offload(D, L, mite), S = p.snap; let work = 0; p.genes.forEach((x, k) => { if (x.k === 'do' && x.u[0] === 'gp') work += S[k + 1][0] - S[k][0] }); if (!this.shunned_ || this.shunned_.T !== p.T) this.shunned_ = { T: p.T, no: new Set(), cut: new Set() }; const { no, cut } = this.shunned_; stat.kinds = L.length; stat.left = W.length
      for (const w of W) { const key = w.from + '|' + w.to; if (no.has(key)) continue; if (Date.now() > end) break; stat.tried++; w.gain = Math.min(w.gain, work); const q = w.gain > mite ? this.unship(p, L, D, w, mite, stat) : null; if (q) { p = q; on = true; stat.ok++; break } if (Date.now() < last || cut.has(key)) no.add(key); else cut.add(key) }
    } } finally { this.due = due } stat.to = p.T; return p
  }
  /* The small steps of the whole plan once more, before it is shown: lazy with a memory of its own (what did not go is not tried again) */
  herd(p, secs = 1, small = 1800) {
    if (!(p.snap.length > p.genes.length)) return p; const was = [this.lazes, this.waited], S = this.herded_ ||= new WeakMap(); this.lazes = S; try { return this.lazy(p, secs, 1e9, small) } finally { this.herds_ = this.waited; [this.lazes, this.waited] = was }
  }
  lazy(p, secs = 5, hours = 48, small = 1800) {
    const end = Date.now() + 1000 * secs, asked = this.asks(), stat = this.waited = { from: p.T, tried: 0, moved: 0, gone: 0 }, l = p.genes.filter((x, k) => p.snap[k][0] < 3600 * hours && x.k === 'do' && x.a !== 'AGI' && !x.h && ['have', 'xp', 'mxp', 'gp'].includes(x.u[0]) && !asked(x) && p.snap[k + 1][0] - p.snap[k][0] < small)
    const M = this.lazes ||= new WeakMap(), T0 = p.T; let all = true; for (const x of l.reverse()) {
      if (M.has(x)) continue; let by = null; if (Date.now() > end) { all = false; break } const k = p.genes.indexOf(x), u = x.u, q = this.clone(p), own = e => u[0] === 'have' ? e.kind === 'item' && e.what === u[1] : e.kind === u[0] && e.what === u[1]; if (k < 0) continue; q.genes = p.genes.filter(y => y !== x); let at = -1, ok = false, i = k; stat.tried++
      for (let n = 0; n < 3; n++) { try { this.simulate(q, i, p.T + 60); ok = true } catch (e) { if (!(e instanceof Short)) throw e; by ||= q.genes[e.k] || null; if (at < 0 && own(e)) { if (e.k === k) break; q.genes.splice(at = e.k, 0, x); i = e.k; continue } if (e.kind === 'goal' && at < 0) break; ok = this.repair(q, p.T + 60, e.k, 6) } break }
      if (ok && q.T < p.T + 5 && q.T < Math.max(p.T + 0.5, T0 + 5) && q.genes.length <= p.genes.length) { p = q; if (at < 0) stat.gone++; else stat.moved++; for (const y of l) if (M.get(y) === x) M.delete(y) } else M.set(x, by)      // (by: the step that needs it there)
    } if (all) this.lazes = null; stat.to = p.T; return p
  }
  /* What the search leaves behind in a short plan: small steps that bring next to nothing, the same thing done twice, things made long before they are needed. A few percent shorter in seconds, where changes by chance take minutes */
  tidy(p, secs = 3, hours = 1e9) {
    const t0 = Date.now(), mite = this.T.step || 20, left = () => secs - (Date.now() - t0) / 1000, stat = this.tidied = { from: p.T, n: p.genes.length }; let q = this.sift(p, 0.6 * secs, hours, mite); if (left() > 0) q = this.gather(q, 0.5 * left(), hours, mite); if (left() > 0) q = this.neat(q, hours, mite); if (left() > 0) q = this.lazy(q, left(), hours)
    stat.to = q.T; stat.left = q.genes.length; return this.score(q) < this.score(p) + 1 ? q : p
  }
  /* A running game gets its slots early (kko, 23.12. 12:52 and 21:08, 24.12. 11:34 CET). Where fewer than LOW will be free within the next `hours`, counted as the player sees them with everything that lies around, slots are bought as soon as the
     money is there: so many that the cushion is free again, and with what the hours after that bring on top if that is cheap. What is quick to collect again is sold for a place only where slots cost too much: more than `each` seconds of the
     plan for a slot (in very long plans 0.4 % of them), or `share` of the plan in all. The purchases stay from then on (this.slotsBy, see fits); called again, it looks at everything anew. this.occ: the slots that are taken now, as the game counts them. keep: those that the plan has stay, and it only looks for what is missing behind them (a plan that is played already, or when the time was over: early_.open). Returns the plan */
  roomy(p, secs = 5, each = 900, share = 0.04, hours = 48, keep = false) {
    const LOW = 5, end = Date.now() + 1000 * secs, pr = this.slotp, near = 3600 * hours, by = [], stat = this.early_ = { from: p.T, to: p.T, tried: 0, bought: [], open: false }, fore = this.fore || null; this.slotsBy = fore ? [fore] : null; if (fore) by.push(fore); if (!this.under || this.loot === Infinity || this.lease || !(p.snap.length > p.genes.length)) return p
    if (this.occ > 0) { this.sure ||= new WeakSet(); for (const x of p.genes) if (x.k === 'slots') this.sure.add(x) }      // what the plan buys later on is enough as long as every block fits: with early slots another block is the first to ask, and a cushion on top of what that one needs would be new slots at the highest price
    if (!keep && p.genes.some(x => x.k === 'slots' && x.q)) {      // those of the last time go first, with the money that was made for them: what they cost is counted from the plan without any
      const g = p.genes.slice(), mine = x => x.k === 'slots' && x.q && !(fore && x.n <= fore[1]); for (let j = g.length - 1; j >= 0; j--) if (mine(g[j])) { const d = pr[p.snap[j + 1][1].bank] - pr[p.snap[j][1].bank]; g.splice(j, 1); let i = j - 1; while (i >= 0 && g[i].k !== 'do') i--; if (i < 0 || g[i].u[0] !== 'gp' || !(d > 0)) continue; const n = g[i].u[2] - d; if (n > p.snap[i][1].gp + 1) g[i] = { ...g[i], u: ['gp', g[i].u[1], n] }; else g.splice(i, 1) }
      let q = null; for (const l of [g, p.genes.filter(x => !mine(x))]) { const z = this.plan(l); if (this.repair(z, q ? q.T : p.T + 60, 0, 60)) q = z } if (q) p = q.genes.length > 300 ? q : this.forgo(q, 0.2 * secs, () => {}).p
    }
    let cost = keep ? this.roomed ?? -1 : 0; if (cost < 0) {      // a plan that runs already: what its purchases cost follows from the blocks that earn the money for them
      cost = 0; let r = 0; p.genes.forEach((x, k) => { const a = p.snap[k], b = p.snap[k + 1]; if (x.k === 'do' && x.u[0] === 'gp') { const f = this.funds(b[1]) - this.funds(a[1]); if (f > 0) r = (b[0] - a[0]) / f } else if (x.k === 'slots' && b[1].bank > a[1].bank) { if (x.q) cost += r * (pr[b[1].bank] - pr[a[1].bank]); r = 0 } })
    } const T0 = p.T - Math.min(cost, share * p.T), off = Math.max(0, (this.occ || 0) - this.filled(this.start_)); let of_ = null, keep_ = null; const full = k => { if (of_ !== p) { of_ = p; keep_ = this.keeping(p) } return keep_[k] + off }, money = k => this.funds(p.snap[k][1])
    /* The bank of the game is full now (kko, 29.12. 11:55 CET, "mein inventar ist voll"): slots come first, in parts that can be paid soon. rush: slots bought in all, seconds of the plan that each of them may cost: what about 45 minutes bring (at least one), then until LOW are free, then the cushion */
    const now = p.snap[0][1], bare = this.occ > 0 ? this.slots(now) - full(0) : LOW, rush = []; let dues = 0, base = T0; if (bare < LOW) {
      let top = 0, m = 1; for (const z of this.src(now, 'gp')) if (z[1] > 0 && 1 / z[1] > top && z[2].every(q => this.has(now, q))) top = 1 / z[1]; while (m < LOW - bare && pr[now.bank + m + 1] - pr[now.bank] - money(0) <= 2700 * top) m++
      for (const [n, c] of [[m, 3600], [Math.ceil(LOW - bare), 3600], [Math.ceil(this.cushion - bare), 1800]]) if (now.bank + n < pr.length && !(rush.length && now.bank + n <= rush[rush.length - 1][0])) rush.push([now.bank + n, c]) }
    const put = (j, n, more) => { const q = this.clone(p), e = new Short(j, 'bank'), stuck = this.stuck_, back = this.back_; e.list = [[j, n, -1, true]]; q.genes = p.genes.slice(); stat.tried++; let k; this.again_ = 0; this.stuck_ = new Map(); this.back_ = new Set(); try { k = this.mend(q, e) } finally { this.stuck_ = stuck; this.back_ = back } if (k !== null) this.relieve(p, q); if (k === null || !this.repair(q, p.T + more, k, 120)) return null; const s = q.genes.findIndex((x, i) => x.k === 'slots' && q.snap[i + 1][1].bank >= n); return s < 0 ? null : [q, q.snap[s][0], n, s, j] }
    for (let turn = 0, k = 0; turn < (hours > 48 ? 60 : 5) && Date.now() < end; turn++) {
      const g = p.genes, N = g.length; if (rush.length) while (k < N && g[k].k !== 'do') k++; else { if (dues > 0) { base = p.T; dues = 0 } for (; k < N && p.snap[k][0] < near; k++) {
        const st = p.snap[k][1]; if (g[k].k === 'do' && this.slots(st) - Math.max(full(k), full(k + 1)) < LOW) break
        if (g[k].k === 'slots' && p.snap[k + 1][1].bank > st.bank && this.slots(st) - Math.max(full(k), full(Math.min(N, k + 2))) < LOW) { by.push([p.snap[k][0], Math.min(p.snap[k + 1][1].bank, Math.ceil(full(k)) + this.cushion - this.slots(st) + st.bank)]); this.slotsBy = by.slice() }      // one that the plan has there anyhow
      } } if (k >= N || !(p.snap[k][0] < near)) break
      const [t, st] = p.snap[k], fix = this.slots(st) - st.bank, sizes = []; let top = full(k + 1), j = k; for (const h of [0, 1, 3, 6, 12, 24]) { while (j <= N && p.snap[j][0] <= t + 3600 * h) top = Math.max(top, full(j++)); const n = Math.ceil(top - 1e-6) + this.cushion - fix; if (n > st.bank && n < pr.length && !(n <= sizes[sizes.length - 1] + 1)) sizes.push(n) }
      const c = n => pr[n] - pr[st.bank], late = (n, i) => { for (; i < N && p.snap[i][0] < near; i++) if (g[i].k === 'do' && money(i) >= c(n)) return i; return -1 }, first = n => { let i = k; while (i > 0 && money(k) >= c(n) && g[i - 1].k !== 'do' && g[i - 1].k !== 'slots' && money(i - 1) >= c(n)) i--; return i }
      if (rush.length) {      // the sooner the better: an hour of waiting counts as much as half an hour of the plan
        const [n, each] = rush.shift(), m = n - st.bank; if (!(m > 0)) continue; const most = Math.min(0.03 * T0, dues + each * m + 0.004 * T0) - (p.T - T0), L = [k, ...[1, 2, 4, 8].map(h => p.snap.findIndex((z, i) => i < N && g[i].k === 'do' && z[0] >= t + 3600 * h))].filter((y, i, a) => y >= k && a.indexOf(y) === i); let b = null, v = Infinity
        for (const y of L) { const w = (p.snap[y][0] - t) / 2; if (w > v || Date.now() > end) break; const z = put(y === k ? first(n) : y, n, Math.min(most, v - w)), x = z ? z[0].T - p.T + (z[1] - t) / 2 : Infinity; if (x < v) { v = x; b = z } }
        if (!b) { if (Date.now() >= end) { stat.open = true; break } if (m > 1 && this.slots(st) - full(k) < LOW) rush.unshift([st.bank + (m >> 1), each]); continue } dues += each * m; p = b[0]; by.push([b[1], n]); this.slotsBy = by.slice(); stat.bought.push([+(b[1] / 3600).toFixed(2), n, +((p.T - T0) / 60).toFixed(1)]); k = b[3] + 1; continue
      }
      const fin = p.snap[N][1].bank; let quick = 0; for (let i = 0; i < N; i++) if (g[i].k === 'do' && g[i].u[0] === 'gp') { const d = p.snap[i + 1][0] - p.snap[i][0], f = money(i + 1) - money(i); if (d > 60 && f > 0 && (!quick || d / f < quick)) quick = d / f }      // quick: seconds for a GP where the plan makes money fastest: slots that it does not buy anyway take at least that
      const get = (n, last, f = 1) => {      // when: right away, or some hours later where the money is made faster (an hour of waiting counts as much as 20 minutes of the plan), or when it is there anyway
        const l = late(n, k), most = f * Math.min(share * T0, Math.max(each * (n - st.bank), 0.004 * T0)) - (p.T - base), dear = last ? last[0].T - p.T + 120 * (n - last[2]) : 0; if (n > fin && (pr[n] - pr[fin] - money(N)) * quick > 1.5 * most) return null; if (last) { const z = put(l === k ? first(n) : last[4], n, Math.min(most, dear)); return z && !(z[1] > last[1] + 7200) ? z : null } if (l === k) return put(first(n), n, most)
        const L = [k, ...[2, 4, 8, 16, 32, 64, 128].filter(h => h < hours / 2).map(h => p.snap.findIndex((z, i) => i < N && g[i].k === 'do' && z[0] >= t + 3600 * h)), l].filter((y, i, a) => y >= k && a.indexOf(y) === i && p.snap[y][1].bank < n).sort((a, b) => a - b); let b = null, v = Infinity
        for (const y of L) { const w = (p.snap[y][0] - t) / 3; if (w > v || Date.now() > end) break; const z = put(y, n, Math.min(most, v - w)), x = z ? z[0].T - p.T + (z[1] - t) / 3 : Infinity; if (x < v) { v = x; b = z } } return b
      }
      const worth = z => z ? z[0].T - p.T + (z[1] - t) / 3 : Infinity; let best = get(sizes[0]), v = worth(best); if (v < 5400) for (const n of sizes.slice(1)) { const z = Date.now() < end ? get(n, best, 0.33) : null; if (!z) break; best = z }      // more than the cushion only as long as that is cheap: two minutes for a slot (some hours later the money comes far more quickly)
      else if (!turn) for (const n of [Math.ceil(full(k) - 1e-6) + LOW - fix, st.bank + 1 + pr.slice(st.bank + 2).findIndex(x => x - pr[st.bank] > money(k))]) if (n > st.bank && n < sizes[0]) { const z = get(n); if (worth(z) < v) { best = z; break } }      // where all of them come late or not at all: fewer now, or what the money of now is enough for (the rest is looked for once more behind that)
      if (!best) { stat.open = Date.now() >= end; break } const [q, a, n, s] = best; p = q; by.push([a, n]); this.slotsBy = by.slice(); stat.bought.push([+(a / 3600).toFixed(2), n, +((q.T - T0) / 60).toFixed(1)]); k = s + 1; if (Date.now() >= end) stat.open = true
    } stat.to = p.T; this.roomed = p.T - T0; return p
  }
  /* Steps for money in the first hours, which the player sees next: the action that has the money there soonest, as long as the whole plan takes no more than `more` seconds longer with it, or no more than what the step saves (all of them together 0.3 % of the plan: the rest is laid out for the old step, and the search goes on from here). The search often keeps a slower one, since a few minutes
     do not show in a plan of weeks. The likely ones by their prices, each is played */
  /* The goals of the player one after another (kko 31.12. 19:31 CET), as far as that costs no time: the steps of the goal that is reached first come first, then what the next one needs besides, and so on. What is moved is played with the whole plan, and it stays only
     when that takes no longer. So a step for a later goal comes early only where it saves time: a tool, a bonus, material or money for both */
  serial(p, secs = 2) {
    const G = this.finals, M = G ? G.length : 0, N0 = p.genes.length; if (M < 2 || N0 < 3 || !(p.snap.length > N0)) return p
    const t0 = Date.now(), end = t0 + 1000 * secs, lim = p.T + 0.5, X = this.series_ ||= { asks: new Map(), firm: new WeakMap() }, firm = X.firm, was = [this.temp, this.due, this.slims], fund = new WeakMap(), F = s => { let v = fund.get(s); if (v === undefined) fund.set(s, v = this.funds(s)); return v }
    const lo = this.fore ? this.fore[0] : 0, stat = this.serial_ = { from: p.T, to: p.T, plays: 0, moves: 0, firm: 0, mends: 0, ms: 0, open: false }, own = this.gItem, R = (x, y) => Array.from({ length: Math.max(0, y - x) }, (_, k) => x + k); let S = this.lineage(p), L = new Array(N0).fill(Infinity), full = 0; const at = new Array(M).fill(Infinity); let n = 0
    // the steps in the order idx (their old numbers). A step that ends at a stock or at an amount of GP makes as much as before: its end moves with what is there at its start. null: something would run out
    const shifted = (idx, from) => {
      const g = p.genes, Q = p.snap, N = g.length, out = g.slice(0, from), I = new Map(); let to = N, gp = false; while (to > from && idx[to - 1] === to - 1) to--
      for (let m = from; m < to; m++) { const x = g[idx[m]]; if (x.k !== 'do' || x.h || x.s) continue; if (x.u[0] === 'have') { if (!own[x.u[1]]) I.set(x.u[1], Q[from][1].items[x.u[1]]) } else if (x.u[0] === 'gp') gp = true }
      let f = gp ? F(Q[from][1]) : 0; for (let m = from; m < to; m++) {
        const k = idx[m], a = Q[k][1], b = Q[k + 1][1]; let x = g[k]; if (x.k === 'do' && !x.h && !x.s) {
          const i = x.u[1]; if (x.u[0] === 'have' && I.has(i)) { const h = I.get(i), v = h + b.items[i] - a.items[i]; if (h < -1 || v < 0.5 && x.u[2] >= 1) return null; if (Math.abs(v - x.u[2]) > 1e-4 * Math.max(1, x.u[2]) && Math.abs(h - a.items[i]) > 1e-4) x = { ...x, u: ['have', i, Math.max(1e-6, v), ...x.u.slice(3)] } }
          else if (x.u[0] === 'gp') { const d = f - F(a); if (Math.abs(d) > 1) x = { ...x, u: ['gp', i, Math.max(1, x.u[2] + d), ...x.u.slice(3)] } }
        } if (x !== g[k] && firm.has(g[k])) firm.set(x, firm.get(g[k])); out.push(x); for (const [i, v] of I) { const d = b.items[i] - a.items[i]; if (d !== 0) I.set(i, v + d) } if (gp) f += F(b) - F(a)
      } for (let m = to; m < N; m++) out.push(g[m]); return out
    }
    const made = i => { let v = 0; for (let k = 0; k < p.genes.length; k++) { const d = p.snap[k + 1][1].items[i] - p.snap[k][1].items[i]; if (d > 0) v += d } return v }
    const play = (idx, mend) => {
      let from = 0; while (from < idx.length && idx[from] === from) from++; if (from === idx.length) return p; const g = shifted(idx, from); if (!g) return null; let q = this.clone(p); q.genes = g.slice(); stat.plays++
      try { this.simulate(q, from, lim); return q.snap.length > q.genes.length && q.T <= lim ? q : null } catch (e) { if (!(e instanceof Short)) throw e; if (!mend || stat.mends >= 12 || e.kind !== 'item' || !(e.amt < 3 || e.amt < 0.003 * made(e.what))) return null }
      stat.mends++; q = this.clone(p); q.genes = g; return this.repair(q, lim, from, 8) && q.genes.length <= p.genes.length && q.T <= lim ? q : null      // (very little is missing: a step before it makes that much more. No new steps)
    }
    let seen = p; const mark = () => { if (seen !== p) { S = this.lineage(p); seen = p } L = p.genes.map((x, k) => { const f = firm.get(x); let v = f === undefined ? Infinity : at[f]; for (const j of S[k]) if (at[j] < v) v = at[j]; return v }) }, take = q => { p = q; stat.moves++; mark() }
    // the steps of goal n in one piece: from the back, one group after another moves in front of what serves only later goals. The step it cannot do without (or the plan would take longer) is found by halving; it counts as a step of that goal from then on
    const gather = (n, j) => {
      let e = L.lastIndexOf(n); while (e > lo && Date.now() < end) {
        let s = e; while (s > lo && L[s - 1] <= n) s--; let a = s; while (a > lo && L[a - 1] > n) a--; if (a === s) break
        const g = p.genes, N = g.length, swap = c => [...R(0, c), ...R(s, e + 1), ...R(c, s), ...R(e + 1, N)]; let q = play(swap(a), true), c = a
        if (!q) { let x = a, y = s; while (y - x > 1 && Date.now() < end) { const m = (x + y) >> 1, r = play(swap(m), true); if (r) { y = m; q = r } else x = m } c = y; firm.set(g[y - 1], j); stat.firm++ }
        if (q) { const l = e - s; take(q); e = Math.min(c + l, p.genes.length - 1); while (e > lo && L[e] > n) e-- } else L[c - 1] = n      // (a repair may have dropped steps)
      }
    }
    /* what only prepares something (a little training, material) stands right in front of the step that needs it first, together with what it needs itself: all of it in one go, else one group after another, the farthest first, and by halves */
    const late = () => {
      const X = this.series_, dull = X.dull ||= new WeakMap(); stat.late = 0; for (let turn = 0; turn < 4 && Date.now() < end; turn++) {
        if (X.last !== p.genes) S = this.lineage(p); const g = p.genes, Q = p.snap, N = g.length, to = X.to, at_ = new Int32Array(N), few = k => { const x = g[k]; return k >= lo && (x.k === 'do' ? x.a !== 'AGI' && !x.h && !x.s && ['have', 'xp', 'mxp'].includes(x.u[0]) && Q[k + 1][0] - Q[k][0] < 1800 : x.k === 'buy' && Q[k + 1][1].items !== Q[k][1].items) }, groups = new Map()
        for (let k = N - 1; k >= 0; k--) { let m = N; for (const q of to[k]) if (at_[q] < m) m = at_[q]; at_[k] = k; if (m < N && m > k + 1 && Q[m][0] - Q[k + 1][0] > 900 && dull.get(g[k]) !== g[m] && few(k)) { at_[k] = m; if (!groups.has(m)) groups.set(m, []); groups.get(m).push(k) } }
        for (const [m, l] of groups) { l.reverse(); let w = 0; for (const k of l) if (g[k].k === 'do') w = Math.max(w, Q[m][0] - Q[k][0]); if (!w) groups.delete(m); else l.w = w }      // (a purchase alone stays)
        if (!groups.size) break; const put = sets => { const to_ = new Map(); for (const [m, l] of sets) for (const k of l) to_.set(k, m); const idx = R(0, N).sort((a, b) => (to_.get(a) ?? a) - (to_.get(b) ?? b) || (to_.has(a) ? 0 : 1) - (to_.has(b) ? 0 : 1) || a - b); return play(idx, false) }
        let any = false; const all = [...groups].sort((a, b) => b[1].w - a[1].w), q = all.length > 1 ? put(all) : null; if (q) { stat.late += all.length; take(q); any = true } else for (const [m, l] of all) {
          if (Date.now() > end) break; let z = put([[m, l]]), n = l.length; if (!z && n > 1) { let i = n >> 1; while (i > 0 && !z && Date.now() < end) { z = put([[m, l.slice(n - i)]]); if (z) break; i >>= 1 } if (z) for (const k of l.slice(0, n - i)) dull.set(g[k], g[m]) }      // (the last ones of a group need the others, not the other way round)
          if (z) { stat.late++; take(z); any = true; break } for (const k of l) dull.set(g[k], g[m])
        } if (!any) break
      }
    }
    this.temp = 16; this.due = Math.min(was[1] || Infinity, end + 500); this.slims = false; try {
      const left = new Set(G.keys()); while (left.size && Date.now() < end) {
        // next is the goal that is reached first anyway, unless one that needs less can be done right away: then all its steps come at once
        const N = p.genes.length, Q = p.snap, done = this.attained(p), more = new Map(); let c = 0; while (c < N && (L[c] < Infinity || c < lo)) c++; for (const j of left) { let t = 0; for (let k = c; k < N; k++) if (L[k] === Infinity && S[k].has(j)) t += Q[k + 1][0] - Q[k][0]; more.set(j, t) }
        const l = [...left].sort((a, b) => done[a] - done[b] || more.get(a) - more.get(b)), ease = (a, b) => more.get(a) - more.get(b), own_ = j => !(this.finalOf && this.finalOf[j].length > 1), first = l[0], mine = l.filter(own_); let next = -1      // own_: a goal of its own, not one skill of "all skills"
        const rush = l.slice(1).filter(j => more.get(j) < more.get(first) && (own_(j) || !mine.length || more.get(j) < 1)).sort(ease).slice(0, 4); if (!own_(first)) for (const j of mine.sort(ease).slice(0, 3)) if (!rush.includes(j)) rush.push(j)
        const nay = this.series_.nay ||= new WeakMap(), mark_ = p.genes[c] && (nay.get(p.genes[c]) || nay.set(p.genes[c], new Set()).get(p.genes[c])), T_ = N + '|' + Math.round(p.T) + '|'      // nay: what did not go at this place in a plan like this one
        for (const j of rush) { if (mark_ && mark_.has(T_ + j)) continue; const A = [], B = []; for (let k = c; k < N; k++) (L[k] < Infinity || S[k].has(j) ? A : B).push(k); const q = play([...R(0, c), ...A, ...B], false); if (q) { left.delete(j); at[j] = n++; next = j; if (q !== p) take(q); else mark(); break } if (Date.now() > end) break; if (mark_) mark_.add(T_ + j) }
        if (next >= 0) continue; left.delete(first); at[first] = n++; mark(); const idx = R(0, p.genes.length).sort((a, b) => (a < lo ? -1 : Math.min(L[a], 1e9)) - (b < lo ? -1 : Math.min(L[b], 1e9)) || a - b), q = play(idx, false); if (q) { if (q !== p) take(q) } else gather(n - 1, first)
      } stat.open = left.size > 0; if (!stat.open) late()
    } finally { [this.temp, this.due, this.slims] = was } stat.to = p.T; stat.ms = Date.now() - t0; return p
  }
  /* Which goals of the player (finals) each step of plan p serves, one set of their numbers per step: it brings the goal itself nearer; a later step that serves it uses what this one brings (first in, first out), wears it or asks for the level, mastery, marks or
     upgrade; a step for money serves the purchases up to the next one, and a purchase that nothing names the step behind it */
  lineage(p) {
    const Q = p.snap, g = p.genes, N = g.length, G = this.finals, nI = this.nI, E = 1e-6, serve = g.map(() => new Set()), to = g.map(() => new Set()), X = this.series_ ||= { asks: new Map(), firm: new WeakMap() }, first = Q[0][1].items, stock = new Map(), W = this.links_ = this.tell_ ? g.map(() => []) : null      // links: [step, kind as in need() (5: GP), what, how much]

    const asks = g.map((x, k) => { const id = [x.k, x.a, x.c, x.g, x.i, x.f, x.d, x.w].join(); let l = X.asks.get(id); if (l) return l; X.asks.set(id, l = []); this.hear_ = l; try { this.play(this.copy(Q[k][1]), Q[k][0], x, k, Infinity, null) } catch (e) { if (!(e instanceof Short)) throw e } finally { this.hear_ = undefined } return l })
    for (let i = 0; i < nI; i++) if (first[i] > 0) stock.set(i, [[-1, first[i]]])
    for (let k = 0; k < N; k++) {
      const a = Q[k][1].items, b = Q[k + 1][1].items; if (a !== b) for (let i = 0; i < nI; i++) {
        const d = b[i] - a[i]; if (d === 0) continue; let l = stock.get(i); if (d > 0) { if (!l) stock.set(i, l = []); l.push([k, d]); continue } if (!l) continue
        let r = -d; while (r > E && l.length) { const z = l[0], m = Math.min(z[1], r); if (z[0] >= 0 && z[0] !== k && m > E) { to[z[0]].add(k); if (W) W[z[0]].push([k, 2, i, m]) } z[1] -= m; r -= m; if (z[1] <= E) l.shift() }
      } for (const i of p.uses[k] || []) if (a[i] - b[i] < E && !(first[i] >= 1)) { const l = stock.get(i); if (l && l.length && l[0][0] >= 0 && l[0][0] !== k) { to[l[0][0]].add(k); if (W) W[l[0][0]].push([k, 2, i, 0.5]) } }      // (worn: from the first ones)
    }
    for (let q = 0; q < N; q++) for (const [t, i, x] of asks[q]) { const f = t === 0 ? 'xp' : t === 1 ? 'mxp' : t === 3 ? 'marks' : null; if (f) { for (let k = q - 1; k >= 0; k--) { const a = Q[k][1][f][i], b = Q[k + 1][1][f][i]; if (a < x - E && b > a + E) { to[k].add(q); if (W) W[k].push([q, t, i, x]) } } } else if (t === 4) for (let k = q - 1; k >= 0; k--) if (Q[k + 1][1].own[i] > 0 && !(Q[k][1].own[i] > 0)) { to[k].add(q); if (W) W[k].push([q, 4, i, 1]); break } }
    G.forEach((G, j) => {
      const up = (f, i, x) => { let e = N; while (e > 0 && Q[e][1][f][i] >= x - 1e-3) e--; for (let k = 0; k <= Math.min(e, N - 1); k++) { const a = Q[k][1][f][i]; if (a < x - 1e-3 && Q[k + 1][1][f][i] > a + E) serve[k].add(j) } }      // all that brings it, until there is enough for good
      for (const [s, x] of G.xp) up('xp', s, x); for (const [i, q] of G.items) up('items', i, q); for (const [m, x] of G.mxp) up('mxp', m, x); for (const [s, x] of G.fill || []) up('pool', s, x); for (const o of G.own || []) for (let k = 0; k < N; k++) if (!(Q[k][1].own[o] > 0) && Q[k + 1][1].own[o] > 0) serve[k].add(j)
    })
    const buys = x => x.k !== 'do' && x.k !== 'loan', pays = x => x.k === 'do' && (x.u[0] === 'gp' || x.u[0] === 'sec' && x.u[1] === 1); for (let k = 0; k < N; k++) if (pays(g[k])) { let any = false; for (let q = k + 1; q < N; q++) if (buys(g[q])) { to[k].add(q); if (W) W[k].push([q, 5, 0, Q[q][1].gp - Q[q + 1][1].gp]); any = true } else if (any && pays(g[q])) break; if (!any) G.forEach((G, j) => { if (G.gp > 0) serve[k].add(j) }) }
    X.to = to; X.last = g      // (as bits: with every skill as a goal of its own the sets of a plan of 3'000 steps took half a second)
    const M = G.length, w = (M + 31) >> 5, bits = new Uint32Array(N * w), seen = new Map(); for (let k = N - 1; k >= 0; k--) {
      const o = k * w; for (const j of serve[k]) bits[o + (j >> 5)] |= 1 << (j & 31); for (const q of to[k]) for (let i = 0; i < w; i++) bits[o + i] |= bits[q * w + i]; let any = 0, id = ''; for (let i = 0; i < w; i++) any |= bits[o + i]; if (!any) for (let i = 0; i < w; i++) bits[o + i] = k + 1 < N ? bits[o + w + i] : 0xffffffff
      for (let i = 0; i < w; i++) id += bits[o + i] + ','; let l = seen.get(id); if (!l) { l = new Set(); for (let j = 0; j < M; j++) if (bits[o + (j >> 5)] >>> (j & 31) & 1) l.add(j); seen.set(id, l) } serve[k] = l
    }
    return serve
  }
  /* seconds after which each goal of the player (finals) is reached for good */
  attained(p) {
    const N = p.genes.length, Q = p.snap; return this.finals.map(G => { const is = s => G.xp.every(([i, x]) => s.xp[i] + 1e-3 >= x) && G.items.every(([i, q]) => s.items[i] + 1e-3 >= q) && G.mxp.every(([m, x]) => s.mxp[m] + 1e-3 >= x) && (G.fill || []).every(([i, x]) => s.pool[i] + 0.1 >= x) && (G.own || []).every(o => s.own[o] > 0) && !(G.gp > 0 && this.funds(s) + 1 < G.gp); let k = N; if (!is(Q[N][1])) return p.T; while (k > 0 && is(Q[k - 1][1])) k--; return Q[k][0] })
  }
  quickpay(p, secs = 1, hours = 24, more = 60) {
    const end = Date.now() + 1000 * secs, D = this.swift_ ||= new WeakMap(), top = 1.003 * p.T, from = this.fore ? this.fore[0] - 1 : 0, stat = this.paying_ = { from: p.T, to: p.T, n: 0, tried: 0 }; if (this.lease || !(p.snap.length > p.genes.length)) return p; const due = this.due; this.due = Math.min(due || Infinity, end + 1000); try { p = this.gloveless(p, 0.15 * secs)
    for (let k = 0; k < p.genes.length && Date.now() < end; k++) {
      const x = p.genes[k], [t, st] = p.snap[k], d = p.snap[k + 1][0] - t; if (t > 3600 * hours) break; const timed = x.k === 'do' && x.u[0] === 'sec' && x.u[1] === 1; if (x.k !== 'do' || x.u[0] !== 'gp' && !timed || d < 300 || t < from) continue; let u = x.u; if (timed) { this.prices(st); u = ['gp', 0, this.funds(p.snap[k + 1][1])]; if (!(u[2] - this.funds(st) > 1000)) continue }      // (a step for money that is given in seconds: whatever else it brings, the repair makes up for, or it stays)
      let o = D.get(x); if (o && (Math.abs(o.t - t) > 1800 || Math.abs(o.d - d) > 0.15 * d)) o = null; if (!o) D.set(x, o = { t, d, seen: new Set(), n: 0, end: false }); if (o.end) continue
      // the ways that are open now, by how long this very step takes with them, with all that is learned on the way
      const seen = o.seen, l = o.l ||= this.during(st, () => { const m = new Set([this.named(this.act(x.a)) + (x.c || 0)]), c = []; for (const z of this.src(st, 'gp', 0).filter(z => z[1] > 0 && z[2].every(q => this.has(st, q))).sort((a, b) => a[1] - b[1])) { const w = this.named(z[0]); if (m.has(w) || m.has(w + (z[3] || 0))) continue; m.add(w); c.push(z); if (c.length > 11) break } return c.map(z => { const y = this.do(z, u); return [this.stint(st, t, y, k) ?? d * z[1] / Math.max(1e-12, c[0][1]), y] }) }).filter(z => z[0] < (timed ? 0.7 : 1.03) * d).sort((a, b) => a[0] - b[0]).slice(0, 5)
      let low = d, T = p.T, best = null; o.end = true; const less = this.unsold(p, k); for (const [e0, y0] of l) {
        if (seen.has(y0)) continue; if (Date.now() > end) { o.end = false; break } seen.add(y0); let y, q = null; for (const M of less.size ? [less, null] : [null]) { y = { ...y0 }; q = this.clone(p); q.genes = p.genes.map(g => g === x ? y : M && M.has(g) ? M.get(g) : g).filter(g => g); stat.tried++; if (this.repair(q, Math.max(p.T + more, Math.min(top, p.T + 1.5 * (d - e0))), k, 40)) break; q = null } if (!q) { if (Date.now() > end) { seen.delete(y0); o.end = false; break } continue }
        const i = q.genes.indexOf(y); if (i < 0) continue; const e = q.snap[i + 1][0] - t; if (e < 0.97 * low || e < 1.03 * low && q.T < T) { low = e; T = q.T; best = [q, y, i] }
      } if (best) { p = best[0]; o.t = p.snap[best[2]][0]; o.d = low; D.set(best[1], o); k = best[2]; stat.n++ }
    } } finally { this.due = due } stat.to = p.T; return p
  }
  /* No step for money wears gloves with charges that cost more than they bring (a million and a half GP for fifteen pairs of Thieving Gloves, to earn 1'186'000 GP with them): it goes without, and the pairs are not bought nor the GP for them earned.
     The same is tried with every other step that has such gloves, and kept when the plan gets shorter: four hours of Marauder for sixteen pairs, to have a rare find of Golbin Chief two hours sooner. The usual moves change the gloves or the money, never both */
  gloveless(p, secs = 0.4) {
    const end = Date.now() + 1000 * secs, D = this.worn_out ||= new WeakSet(), stat = this.gloveless_ ||= { n: 0, s: 0, tried: 0 }; if (!(p.snap.length > p.genes.length)) return p
    const plain = (p, k) => { const x = p.genes[k]; if (x.k !== 'do' || x.a === 'AGI' || !x.c || D.has(x)) return null; const a = this.tier(p.snap[k][1], x.a); if (a.kind === 'combat' || a.kind === 'course' || !a.combos[x.c].gl) return null; const z = a.combos[x.c], i = z.use.find(j => this.glove.has(j)), c = this.ungloved(a, x.c); return c >= 0 ? [k, i, c, this.earns(x.u) ? this.wasteful(p.snap[k][1], a, x.c, x.u, x.e) ? 1 : 2 : 0] : null }
    const less = (p, l, may) => {      // plan p with the steps l like that
      const S = p.snap, g = p.genes, M = new Map(), cut = new Map(); let from = Infinity; for (const [k, i, c] of l) {
        const x = g[k]; M.set(x, { ...x, c, e: c ? x.e : undefined }); from = Math.min(from, k); let packs = Math.round((S[k][1].items[i] - S[k + 1][1].items[i]) / this.glove.get(i)[2]); for (let m = k - 1; m >= 0 && packs > 0; m--) {
          const y = g[m]; if (y.k !== 'glove' || y.i !== i || M.has(y)) continue; M.set(y, null); packs--; from = Math.min(from, m); let v = this.funds(S[m][1]) - this.funds(S[m + 1][1]); for (let j = m - 1; j >= 0 && v > 1; j--) { const w = g[j]; if (w.k !== 'do' || w.u[0] !== 'gp') continue; const f = w.u[2] - this.funds(S[j][1]) - (cut.get(w) || 0), t = Math.min(v, f); if (t > 0) { cut.set(w, (cut.get(w) || 0) + t); v -= t; from = Math.min(from, j) } } } }
      for (const [w, v] of cut) { const x = M.get(w) || w; M.set(w, w.u[2] - v > this.funds(S[g.indexOf(w)][1]) + 1 ? { ...x, u: ['gp', w.u[1], w.u[2] - v, ...w.u.slice(3)] } : null) }
      const q = this.clone(p); q.genes = g.map(x => M.has(x) ? M.get(x) : x).filter(x => x); stat.tried++; if (!this.repair(q, p.T + may, from, 40)) return null; stat.n++; stat.s += p.T - q.T; return q
    }
    const all = () => p.genes.map((x, k) => plain(p, k)).filter(z => z), L = (a, b) => p.snap[b[0] + 1][0] - p.snap[b[0]][0] - p.snap[a[0] + 1][0] + p.snap[a[0]][0]; let B = all().filter(z => z[3] === 1), q = null
    if (B.length) {      // (60 s and what the charges are worth that they use up)
      const may = l => 60 + Math.min(900, l.reduce((s, [k, i]) => s + Math.max(0, p.snap[k][1].items[i] - p.snap[k + 1][1].items[i]) * this.glovePrice(p.snap[k][1], i) / this.glove.get(i)[2] * this.cg, 0)); for (const [k] of B) D.add(p.genes[k]); q = less(p, B, may(B)); if (!q && B.length > 1) for (const z of B.sort(L).slice(0, 3)) if (q = less(p, [z], may([z]))) break; if (q) p = q }
    while (Date.now() < end) { B = all().filter(z => !z[3]).sort(L); if (!B.length) break; D.add(p.genes[B[0][0]]); q = less(p, [B[0]], -1); if (q) p = q } return p
  }
  /* What step k for money brings is sold only when the money is needed: until then a step that asks for some of the same (5'878 Raw Fanfish) counts it, too. With another way to money it needs that much less, or three hours of fish were caught for
     nobody. Step -> the smaller one, null: none */
  unsold(p, k) {
    const M = new Map(), S = p.snap, a = S[k][1], b = S[k + 1][1]; for (const [i] of this.brings(this.act(p.genes[k].a))) { const q = Math.min(b.items[i] - a.items[i], b.free[i] - a.free[i]); if (!(q > 1)) continue; for (let m = k + 1; m < p.genes.length && S[m][1].free[i] > 0.5 * q; m++) { const g = p.genes[m]; if (g.k !== 'do' || g.u[0] !== 'have' || g.u[1] !== i) continue; const n = g.u[2] - Math.min(q, S[m][1].free[i]); M.set(g, n > 1e-3 ? { ...g, u: ['have', i, n, ...g.u.slice(3)] } : null) } } return M
  }
  /* seconds that block y takes from state st at time t when it is played alone, null: something is missing for it */
  stint(st, t, y, k) { const s = this.copy(st), pre = this.pre_; this.pre_ = null; try { return this.play(s, t, { ...y }, k, Infinity, null) - t } catch (e) { if (!(e instanceof Short)) throw e; return null } finally { this.pre_ = pre } }
  /* The quickest way to the money for slots until n are bought: a goal of its own from the start, with a purchase as soon as there is enough for the next one (not more often than every ten minutes). { genes, at: which of them are the purchases,
     by: [[seconds, slots], ..] } */
  foremoney(n, secs = 1.5) {
    const s0 = this.start_, pr = this.slotp, b0 = s0.bank, M = this.fores_ ||= new Map(), old = M.get(n); if (old && old.s0 === s0 && old.loot === this.loot) return old.w
    const none = { xp: [], items: [], mxp: [], fill: [], own: [], buy: [] }, Q = new this.constructor(this.T, { ...this.goal, ...none, gp: pr[n] - pr[b0], label: 'fore' }, this.rng.int(1e9), this.copy(s0)); Q.brim.set(this.brim); Q.t0 = this.t0; Q.enough = this.enough; Q.keep = this.keep.slice(); Q.loot = this.loot; Q.cushion = this.cushion; Q.lease = 400; Q.slims = false; Q.estimate()
    Q.due = Date.now() + 3000 * secs; let p = null; try { p = Q.launch(0.6 * secs, 400, []); if (p) p = Q.strive(p, 0.4 * secs) } catch (e) { if (!(e instanceof Short)) throw e } let w = null; if (p) {
      const g = [], at = [], by = []; let m = b0; w = { genes: g, at, by, T: p.T }
      for (let k = 0; k < p.genes.length; k++) {
        const x = p.genes[k], [a, A] = p.snap[k], [b, B] = p.snap[k + 1], f0 = Q.funds(A), f1 = Q.funds(B), when = j => f1 > f0 ? a + (b - a) * Math.max(0, pr[j] - pr[b0] - f0) / (f1 - f0) : a; if (x.k !== 'do') { g.push(x); continue } let last = a
        while (m < n && f1 >= pr[m + 1] - pr[b0] - 1) { let j = m + 1; while (j < n && f1 >= pr[j + 1] - pr[b0] - 1 && when(j + 1) - last < 600) j++; const t = when(j); if (t > last + 1e-6) g.push({ ...x, u: ['gp', 0, pr[j] - pr[m]] }); at.push(g.length); g.push({ k: 'slots', n: j, q: 1 }); by.push([t, j]); m = j; last = t }
        if (m < n && b - last > 1) g.push(x.u[0] === 'sec' ? { ...x, u: ['sec', x.u[1], b - last, ...x.u.slice(3)] } : x.u[0] === 'gp' ? { ...x, u: ['gp', 0, f1 - pr[m] + pr[b0]] } : { ...x })
      } if (!by.length) w = null
    } M.set(n, { s0, loot: this.loot, w }); return w
  }
  /* "Ich moechte sicherstellen dass anfangs immer die effizienteste geldmachmethode verwendet wird um 10 inventarplaetze an platz zu schaffen" (kko, 29.12. 14:51 CET). A running game with fewer places free than the cushion, once what may go is gone:
     the quickest way to money stands before everything else in the plan until that many are free (what it brings along and what has to stay counts, too), every slot is bought as soon as there is enough for it. It takes at most `share` of the plan (in a
     short one fewer slots), nothing at all under two hours. this.fore: [time, slots, 1], from then on no change of the plan may put these purchases off (tardySlots). Costs next to nothing for a plan that begins like that */
  upfront(p, secs = 3, share = 0.1) { const slims = this.slims; if (p.genes.length > 700) this.slims = false; try { return this.upfront_(p, secs, share) } finally { this.slims = slims } }
  upfront_(p, secs, share) {
    const C = this.cushion, G = this.goal, pr = this.slotp, stat = this.fronts = { from: p.T, to: p.T, n: 0, free: 0, why: '' }, no = why => { stat.why = why; this.fore = null; return p }, some = l => !!l && l.length > 0
    if (!this.under || !(this.loot < Infinity) || this.lease || this.given_ || !(p.snap.length > p.genes.length) || !(C > 0)) return no('new'); if (!(p.T > 7200)) return no('short'); if (!['xp', 'items', 'mxp', 'own', 'fill', 'buy'].some(k => some(G[k]))) return no('money')
    const b0 = p.snap[0][1].bank, off = Math.max(0, (this.occ || 0) - this.filled(this.start_)), free = (q, k) => this.slots(q.snap[k][1]) - this.keeping(q)[k] - off, when = (q, n) => q.snap.findIndex(z => z[1].bank >= n), most = share * p.T, was = this.slotsBy
    stat.free = free(p, 0); if (!(stat.free < C - 1e-6)) return no('free'); let n = b0 + Math.ceil(C - stat.free - 1e-6), q = p
    /* the plan without its own purchases of these slots, and without the money that was made for them */
    const rest = (q, m) => { const g = q.genes, out = new Set(), to = new Map(); for (let j = 0; j < g.length; j++) { if (g[j].k !== 'slots') continue; const a = q.snap[j][1].bank, b = q.snap[j + 1][1].bank; if (g[j].n <= m) out.add(j); if (!(a < m) || !(b > a)) continue; const d = pr[Math.min(b, m)] - pr[a]; let i = j - 1; while (i >= 0 && g[i].k !== 'do') i--; if (i < 0 || g[i].u[0] !== 'gp' || out.has(i)) continue; const u = (to.get(i) ?? g[i].u[2]) - d; if (u > q.snap[i][1].gp + 1) to.set(i, u); else out.add(i) }
      return g.map((x, j) => to.has(j) ? { ...x, u: ['gp', x.u[1], to.get(j)] } : x).filter((_, j) => !out.has(j)) }
    for (let turn = 0; turn < 4; turn++) {
      const w = this.foremoney(Math.min(n, pr.length - 1), secs / 3); if (!w) return no('no way'); let h = w.by.length - 1; while (h >= 0 && w.by[h][0] > most) h--; if (h < 0) return no('dear'); const [t, m] = w.by[h], k = when(q, m)
      this.fore = [t, m, 1]; this.slotsBy = [this.fore, ...(was || []).filter(z => z[1] > m && !z[2])]
      if (!(k >= 0 && q.snap[k][0] <= t + Math.max(300, 0.05 * t))) {
        const l = rest(q, m), lead = () => w.genes.slice(0, w.at[h] + 1).map(x => ({ ...x })); let r = this.plan([...lead(), ...l]), ok = this.repair(r, Infinity, 0, 300); if (!ok && this.slotsBy.length > 1) { this.slotsBy = [this.fore]; r = this.plan([...lead(), ...l]); ok = this.repair(r, Infinity, 0, 300) }
        if (!ok) { stat.why = r.why; this.slotsBy = was; return no(r.why || 'none') } const top = q.T + 1.3 * t + 0.01 * q.T, over = this.fresh_; if (r.T > top) { stat.astray = [r.T]; for (const [g, f] of [[q.genes.filter(x => !(x.k === 'slots' && x.n <= m)), over], [l, true], [q.genes.filter(x => !(x.k === 'slots' && x.n <= m)), true]]) { if (!(r.T > top)) break; this.fresh_ = f; try { const y = this.plan([...lead(), ...g]); if (this.repair(y, r.T, 0, 300) && y.T < r.T) r = y; stat.astray.push(y.T) } finally { this.fresh_ = over } } } q = r.genes.length > 700 ? r : r.genes.length > 300 ? this.excess(r, 0.2 * secs) : this.forgo(r, 0.2 * secs, () => {}).p
      } const j = when(q, m), f = free(q, j); stat.n = m - b0; stat.free = f; stat.to = q.T; stat.time = q.snap[j][0]; if (h < w.by.length - 1 || f >= C - 1e-6 || !(m + 1 < pr.length)) break; n = m + Math.ceil(C - f - 1e-6)
    } return q
  }
  /* Plan q is plan p with slots that are bought earlier: the next purchase of slots behind them costs that much less, and the block for money right before it earns that much less. (Without that the money lay there to the end: 4 of the 7 hours that five early slots cost) */
  relieve(p, q) {
    const g = q.genes, old = new Set(p.genes), i = g.findIndex(x => x.k === 'slots' && !old.has(x)); if (i < 0) return; const h = g.findIndex((x, n) => n > i && x.k === 'slots'), y = g[h - 1]; if (h < 0 || !y || y.k !== 'do' || y.u[0] !== 'gp') return
    const n = p.genes.indexOf(y), was = p.genes.slice(0, n < 0 ? 0 : n).reduce((m, x) => x.k === 'slots' ? Math.max(m, x.n) : m, this.start_.bank), d = this.slotp[Math.min(g[i].n, g[h].n)] - this.slotp[was]; if (n >= 0 && d > 0 && y.u[2] - d > p.snap[n][1].gp + 1) g[h - 1] = { ...y, u: ['gp', y.u[1], y.u[2] - d, ...y.u.slice(3)] }
  }
  /* the prices of the start, worked out once */
  prime() { const z = this.prime_; if (!z || z[0] !== this.start_ || z[2] !== this.loot) { this.estimate(); this.prime_ = [this.start_, this.priced(), this.loot] } else if (this.src_ !== z[3]) this.priced(z[1]); this.prime_[3] = this.src_ }
  /* What helps and asks for a level that the plan reaches by the way (the Ring of Wealth of the Court Jester: Thieving 81) comes as soon as that level is there: in front of the next step that it helps, or in the middle of the step that reaches it. hoist tries places without
     looking at the level: too early the plan has to train for it, and right behind the level it often began a few seconds behind. Called again it goes on; what did not go is tried again when the plan has changed */
  seize(p, secs = 1.5) {
    const T = this.T, end = Date.now() + 1000 * secs, M = this.seized_ ||= new WeakMap(), stat = this.seizes_ ||= { tried: 0, ok: 0, s: 0, log: null }; if (!(p.snap.length > p.genes.length)) return p
    for (let turn = 0; turn < 20 && Date.now() < end; turn++) {
      let any = false; for (const e of this.tardy(p, 40, 0, Date.now() + Math.max(200, 0.3 * (end - Date.now())))) {
        if (Date.now() > end) break; if (e.j < 1 || !(e.all > 120)) continue; const S = p.snap, G = p.genes, x = G[e.j], was = M.get(x); if (was && Math.abs(was / p.T - 1) < 0.01) continue
        const a = x.k === 'do' ? this.act(x.a) : null, need = (x.k === 'buy' ? [...T.boosts[x.g].reqs, ...T.boosts[x.g].anc.flatMap(o => T.boosts[o].reqs)] : a ? [...a.reqs, ...a.combos?.[x.c || 0]?.reqs || []] : this.shop.get(x.i)?.[3] || []).filter(q => q[0] === 0), met = st => need.every(q => st.xp[q[1]] >= q[2])
        let k = e.j; while (k > 0 && met(S[k - 1][1])) k--; const y = k > 0 ? G[k - 1] : null, tries = [], rest = G.filter((z, n) => n !== e.j), next = e.at.find(z => z[0] >= k); if (next) tries.push([next[0], null])
        if (y && y.k === 'do' && y.a !== 'AGI' && y.u[0] !== 'goal' && S[k][0] - S[k - 1][0] > 900 && e.at.some(z => z[0] === k - 1)) { const A = S[k - 1][1], B = S[k][1], q = need.filter(q => A.xp[q[1]] < q[2]).reduce((b, q) => { const f = (q[2] - A.xp[q[1]]) / Math.max(1, B.xp[q[1]] - A.xp[q[1]]); return !b || f > b[0] ? [f, q] : b }, null); if (q && q[0] < 0.95) tries.unshift([k - 1, q]) }      // the step that reaches it: up to the level, then what helps, then the rest
        let best = null; for (const [i, q] of tries) {
          if (Date.now() > end) break; const g = rest.slice(), z = this.clone(p); let ok = false, D = 0; if (q) { D = S[i + 1][0] - S[i][0]; const t = y.u[0] === 'sec' ? { ...y, u: [...y.u.slice(0, 2), D * (1 - q[0]), ...y.u.slice(3)] } : { ...y }; g.splice(i, 1, { ...y, u: ['xp', q[1][1], q[1][2] + 0.001] }, x, t) } else g.splice(i, 0, x)
          z.genes = g; stat.tried++; ok = this.repair(z, p.T + Math.min(3600, Math.max(60, e.all)), i, 40); if (!ok) { stat.log && stat.log(e, i, q, 'no ' + (z.why && z.why.kind)); continue } let w = this.tighten(z, 1); if (this.score(w) > this.score(z)) w = z; const v = this.excess(w, 0.25); if (this.score(v) < this.score(w)) w = v; stat.log && stat.log(e, i, q, z.T, w.T); if (this.score(w) < this.score(best || p) - 1e-3) best = w }
        if (best) { stat.ok++; stat.s += p.T - best.T; p = best; any = true; break } M.set(x, p.T)
      } if (!any) break
    } return p
  }
  hoist(p, secs = 2) {
    const end = Date.now() + 1000 * secs, T = this.T, dull = new Map(), out = { late: 0, more: 0, join: 0, tried: 0, from: p.T }, stop = () => Date.now() > end, kept = { kept: [], far: 0.5, least: 0.04 * p.T }; this.prime(); kept.kept.push([0, this.priced()]); const long = p.genes.length > 150
    const go = (g, i, n = 40, x = null) => { out.tried++; if (x && !(this.ahead(p, g, i, x, kept) > 1)) { out.part = (out.part || 0) + 1; return null } const q = this.clone(p); q.genes = g; if (!this.repair(q, p.T + 60, i, n, kept)) return null; const w = this.tighten(q, 1), r = this.score(w) < this.score(q) ? w : q; return this.score(r) < this.score(p) - 1e-3 ? r : null }
    const join = () => { for (let k = 0; k + 1 < p.genes.length && !stop(); k++) { const x = p.genes[k], y = p.genes[k + 1]; if (x.k !== 'do' || y.k !== 'do' || x.a !== y.a || x.a === 'AGI') continue; const g = p.genes.slice(); g.splice(k, 1); const q = go(g, k, 40, p.genes[Math.min(p.genes.length - 1, k + 12)]); if (q) { p = q; out.join++; k = Math.max(-1, k - 2) } } }      // what is left of a block that was cut in two: one of them is enough
    if (!long) join(); p = this.timed(p)
    for (let turn = 0; turn < 12 && !stop(); turn++) {
      const l = this.tardy(p, 40, 0, Date.now() + Math.max(300, 0.4 * (end - Date.now()))).filter(e => (dull.get(e.n) || 0) < 2).slice(0, 40); let any = false; for (const e of l) { e.x = e.j >= 0 ? p.genes[e.j] : null; e.b = e.at.map(y => p.genes[y[0]]) }
      for (const e of l) {
        if (stop()) break; const pos = e.b.map(x => p.genes.indexOf(x)).filter(i => i >= 0), j = e.x ? p.genes.indexOf(e.x) : -1, N = pos.length; if (!N || e.x && j < 0) continue; let best = null; const take = q => { if (q && (!best || this.score(q) < this.score(best))) best = q }
        for (const i of new Set([0, N >> 2, N >> 1, N - 1].map(n => pos[n]))) {
          if (stop()) break; if (j >= 0) { if (i >= j) continue; for (const how of [1, 2]) { const [g, m] = this.raise(p, j, i, how); if (how === 2 && !m) break; take(go(g, i, 40, p.genes[j + 1])) } continue }
          const s = p.snap[i][1], { o, i: w } = e.z, c = o !== undefined ? this.price(o, s) + this.ulock(s, T.boosts[o].reqs) : this.now(s, w, 1); if (!(c < 3 * e.all)) continue; let y = null; if (o !== undefined) y = { k: 'buy', g: o }; else if (this.shop.has(w)) y = { k: 'item', i: w }; else if (this.glove.has(w)) y = { k: 'glove', i: w }; else { const l = this.src(s, 'item', w), b = l.length ? this.choose(s, l, 1) : null; if (b) y = this.do(b, ['have', w, 1]) }
          if (y) { const g = p.genes.slice(); g.splice(i, 0, y); take(go(g, i, 40, e.b.at(-1))) }
        } if (best) { if (j >= 0) out.late++; else out.more++; p = best; any = true; dull.delete(e.n) } else dull.set(e.n, (dull.get(e.n) || 0) + 1)
      } if (!any) break
    } if (long) join(); this.priced(kept.kept[0][1]); this.hoisted = out; return p
  }
  /* what a block gets per second of all work in it: its own time and that of its materials */
  gain(b, st, gear) { const r = b.a.kind === 'course' ? this.lap(st, b.c, gear) : this.at(this.ctx(st, b.a, b.c, gear), st); if (!r) return 0; let w = 1 + (r.need > 0 ? r.need * this.cf : 0); for (const z of r.neg) { if (z === r.fd) continue; const i = r.it[z]; w -= r.iq[z] * Math.min(this.unit(i), this.mat[i] ? this.mat[i] * this.cg : BIG) } return w < 1e12 ? this.worth(b.a, r, b.u) / w : 0 }
  /* a thief who is caught eats less with armour in the places that are free, and with a potion for fights: pieces that save more time than they cost in this and the later blocks of a thief */
  /* dishes for the other places of the kitchen while block j cooks: worth their hitpoints as food, or what they would cost if a later block needs them */
  /* f() with the prices of about the time of state s (from a state with nearly the same experience, if they were worked out lately), and then those from before again */
  during(s, f) {
    const was = this.priced(); this.quote(s, Infinity)
    try { return f() } finally { this.priced(was) }
  }
  aside(p, j) { return this.during(p.snap[j][1], () => this.aside_(p, j)) }
  aside_(p, j) {
    const T = this.T, x = p.genes[j], s = this.copy(p.snap[j][1]), a = this.act(x.a), D = p.snap[j + 1][0] - p.snap[j][0], best = new Map(), later = this.later(p.genes, j + 1), gear = this.gearFor(s, a, x.c || 0, x.u)
    for (const n of this.dishes) {
      const b = T.acts[n], no = b.reqs.filter(q => !this.has(s, q)); if (b.cat === a.cat || no.some(q => q[0] !== 4 || !T.boosts[q[1]].ok || this.noBuy[q[1]])) continue; const z = this.beside(s, b, a.combos[x.c || 0].name, gear), f = z.aps / 5 * D, o = b.out[0], heal = this.foodHeal[o[0]] || 0
      let v = f * o[1] * Math.max(heal * this.cf, later[o[0]] || this.gItem[o[0]] > s.items[o[0]] ? this.unit(o[0]) : 0); for (const [i, q] of z.cin) v -= this.mat[i] ? f * q * this.mat[i] * this.cg : s.items[i] > 0.1 * f * q ? Math.min(f * q, s.items[i]) * (later[i] ? this.unit(i) : 1.2 * this.sell[i] * this.cg) : 1e15
      for (const q of no) v -= this.price(q[1], s) + this.ulock(s, T.boosts[q[1]].reqs); v *= 0.6 + 0.8 * this.rng.next(); if (v > (best.get(b.cat)?.[0] ?? 20)) best.set(b.cat, [v, n, no.map(q => q[1])])
    } const sd = [...best.values()].map(z => z[1]).sort((y, z) => y - z), old = x.sd || []; if (sd.join() === old.join()) return null; return { buy: [...new Set([...best.values()].flatMap(z => z[2]))].map(g => ({ k: 'buy', g })), sd: sd.length ? sd : null }
  }
  guard(p, j) { return this.during(p.snap[j][1], () => this.guard_(p, j)) }
  guard_(p, j, dur = i => p.snap[i + 1][0] - p.snap[i][0]) {
    const T = this.T, g = p.genes, x = g[j], s = this.copy(p.snap[j][1]), a = this.tier(s, x.a), ci = x.c || 0; let D = 0; for (let i = j; i < g.length; i++) if (g[i].k === 'do' && g[i].a !== 'AGI' && this.act(g[i].a).hit > 0) D += dur(i) * (i === j ? 1 : 0.5)
    const gear = this.gearFor(s, a, ci, x.u), on = new Set(gear.map(q => q[1])), lv = this.levels(s), w0 = this.ward, L = T.eq.filter(e => !e.only && !(s.items[e.i] >= 1) && /^(Helmet|Platebody|Platelegs|Shield|Boots|Gloves|Cape|Amulet|Ring)$/.test(e.slot) && !on.has(e.slot) && ((e.stats.damageReduction || 0) > 0 || e.mods.some(m => m[0] === 'flatResistance' || m[0] === 'flatHPRegen' || m[0] === 'hitpointRegeneration')) && e.reqs.every(([z, q]) => q <= (lv[this.cs.indexOf(z)] ?? 1))), price = new Map(L.map(e => [e, this.shop.has(e.i) ? this.recipe(s, e.i) : this.unit(e.i)]))
    const eat = () => { const r = this.at(this.ctx(s, a, ci, gear), s); return r.need > 0 ? r.need * this.cf + (r.iq[r.wd] < 0 ? -r.iq[r.wd] * this.unit(r.it[r.wd]) : 0) : 0 }; let d = x.d ?? -1, get = []
    try {
      this.ward = d; let c = eat(); if (!(c * D > 60)) return null
      for (let n = 0; n < 9; n++) { let b = null, top = 30; for (const e of L) { if (s.items[e.i] >= 1 || !(price.get(e) < c * D)) continue; s.items[e.i] = 1; const q = eat(), v = (c - q) * D * (0.7 + 0.6 * this.rng.next()) - price.get(e); s.items[e.i] = 0; if (v > top) { top = v; b = [e, q] } } if (!b) break; s.items[b[0].i] = 1; get.push(b[0].i); c = b[1] }
      let m = Infinity; for (const i of [-1, ...this.wards.keys()]) { if (i >= 0 && !(this.unit(i) < 1e5)) continue; this.ward = i; const q = eat() * dur(j) + (i >= 0 ? this.now(s, i, 1) : 0); if (q < m - 5) { m = q; d = i } }
    } finally { this.ward = w0 } if (!get.length && d === (x.d ?? -1)) return null; const out = [], s0 = p.snap[j][1]
    for (const i of get) if (this.shop.has(i)) out.push({ k: 'item', i }); else { const q = this.src(s0, 'item', i), b = q.length ? this.choose(s0, q, 1) : null; if (b) out.push(this.do(b, ['have', i, 1])) }
    const y = { ...x }; if (d >= 0) y.d = d; else delete y.d; return [...out, y]
  }
  /* pieces for the fight of block j, one after the other, always the one that saves the most time: seconds saved in this and later fights of the same kind less the seconds to get it */
  arm(p, j, not = -1) {
    const T = this.T, R = this.rng, g = p.genes, x = g[j], a0 = this.act(x.a), s = p.snap[j][1], lv = this.levels(s), at = T.styles[a0.style].at, free = this.forloot(x) && R.next() < 0.4 ? this.guises(x.a).filter(y => T.styles[this.act(y).style].at === at) : NONE, ka = free.length ? this.pick_(free) : x.a, a = this.act(ka), dur = i => p.snap[i + 1][0] - p.snap[i][0]; let D = 0; for (let i = j; i < g.length; i++) if (g[i].k === 'do') { const b = this.act(g[i].a); if (b.kind === 'combat' && T.styles[b.style].at === at) D += dur(i) }
    const all = this.worn(s).slice(), eq = not < 0 ? all : all.filter(n => T.eq[n].i !== not), has = new Set(all), hard = R.next() < 0.3 ? 1 : R.next() * 1.5, val = l => this.yields(s, a, lv, l, x)
    // loot of a fight that trains the same skill: only the experience missed counts, and what else drops there comes with it
    let v = val(eq); if (ka !== x.a) v = Math.max(v, this.yields(s, a0, lv, eq, x)); const by = new Map(), spent = new Map(), same = R.next() < 0.7, loot = i => {
      let b = null; for (const z of this.prey(s, i, z => T.styles[z.style].at === at && (!same || z.style === a.style))) { const t = z[1] + this.ulock(s, z[2]); if (t < 1e15 && (!b || t < b[1])) b = [z, t] } if (!b) return null
      const k = b[0][0].key; if (!by.has(k)) { const r = this.fight(s, b[0][0], lv, eq, undefined, this.finite, x.c); by.set(k, typeof r === 'string' || !(v > 0) ? 0 : Math.min(0.97, this.worth(b[0][0], r, x.u) / v)) } return [b[1], k, by.get(k), b[0]]
    }, price = z => z[3] ? Math.max(0, z[3][0] - (spent.get(z[3][1]) || 0)) * (1 - z[3][2]) : z[1]
    const cand = [], stop = Date.now() + 400, n0 = Math.floor(R.next() * T.eq.length); for (let m = 0; m < T.eq.length && !(m % 8 === 0 && Date.now() > stop + 300); m++) { const n = (n0 + m) % T.eq.length, e = T.eq[n]; if (has.has(n) || e.atype && e.atype !== at || !e.reqs.every(([z, q]) => q <= (lv[this.cs.indexOf(z)] ?? 1)) ) continue; const buy = this.shop.has(e.i); let c = buy ? this.recipe(s, e.i) : this.unit(e.i); if (buy && c * hard >= D || !(val([...eq, n].sort((x, y) => x - y)) > v * (1 + 1e-6))) continue; let w = buy || Date.now() > stop ? null : loot(e.i); if (w && w[0] * (1 - w[2]) < c) c = w[0] * (1 - w[2]); else w = null; if (c * hard < D) cand.push([n, c, 0, w]) } if (!cand.length) return null
    let get = [], l = cand; const way = new Map(); for (let k = 0; k < 12 && l.length && (!k || Date.now() < stop + 600); k++) {
      let b = null, o = 0; const nx = []; for (const y of l) { const n = y[0], c = price(y), z = val([...eq, n].sort((x, y) => x - y)), save = D * (1 - v / Math.max(z, 1e-12)) - c * hard; if (z > v * (1 + 1e-6)) nx.push(y); if (save > o) { o = save; b = [n, c, z, y[3]] } } if (!b) break
      eq.push(b[0]); eq.sort((x, y) => x - y); D *= v > 0 ? v / b[2] : 1; v = b[2]; get.push(T.eq[b[0]].i); if (b[3]) { way.set(T.eq[b[0]].i, b[3][3]); spent.set(b[3][1], Math.max(spent.get(b[3][1]) || 0, b[3][0])) } l = nx.filter(z => z[0] !== b[0])
    } if (!get.length) return null
    const out = [], s2 = this.copy(s); for (const i of get) { s2.items[i] = Math.max(1, s2.items[i]); if (this.shop.has(i)) out.push({ k: 'item', i }); else if (way.has(i)) out.push(this.do(way.get(i), ['have', i, 1])); else { const q = this.src(s, 'item', i), b = q.length ? this.choose(s, q, 1) : null; if (b) out.push(this.do(b, ['have', i, 1])) } } if (!out.length) return null
    let y = ka === x.a ? x : this.restance(x, ka); if (x.u[0] === 'xp' && R.next() < 0.7) { const b = this.choose(s2, this.src(s2, 'xp', x.u[1]), x.u[2] - s.xp[x.u[1]]); if (b) y = this.do(b, x.u) } return [...out, y]
  }
  /* levels that pay for themselves in the fight of block j and the later ones with the same kind of weapon: trained on the same enemy in another style, so that the loot goes on coming, or where it goes fastest. Returns the blocks to put in front */
  drill(p, j) {
    const T = this.T, R = this.rng, g = p.genes, x = g[j], a = this.act(x.a), s = p.snap[j][1], lv = this.levels(s), eq = this.worn(s), at = T.styles[a.style].at, key = x.a.split(':'); let D = 0; for (let i = j; i < g.length; i++) if (g[i].k === 'do' && g[i].a !== 'AGI') { const b = this.act(g[i].a); if (b.kind === 'combat' && T.styles[b.style].at === at) D += p.snap[i + 1][0] - p.snap[i][0] }
    const val = (b, l, u) => { const r = this.fight(s, b, l, eq, undefined, this.finite, x.c); return typeof r === 'string' ? null : [this.worth(b, r, u), 1 + (r.need ? r.need * this.cf : 0) + r.pp * this.cb + r.neg.reduce((t, n) => t - r.iq[n] * Math.min(this.unit(r.it[n]), this.mat[r.it[n]] ? this.mat[r.it[n]] * this.cg : BIG), 0)] }
    const o = val(a, lv, x.u); if (!o || !(o[0] > 0)) return null; const v = o[0] / o[1], own = new Set(T.styles[a.style].gain.map(z => z[0])), ways = key.length === 4 ? Object.keys(T.styles).filter(y => y !== a.style && T.styles[y].at === at && T.tiers[[...key.slice(0, 3), y].join(':')]).map(y => this.act([...key.slice(0, 3), y].join(':'))) : [], l = []
    for (const k of at === 'melee' ? [this.ATT, this.STR, this.DEF] : [at === 'magic' ? this.MAG : this.RNG, this.DEF]) {
      const n = this.cs.indexOf(k), L = lv[n]; let near = null; for (const b of ways) { if (own.has(k) || !T.styles[b.style].gain.some(z => z[0] === k)) continue; const e = val(b, lv, ['xp', k, 0]), q = e && val(b, lv, x.u); if (!e || !(e[0] > 0)) continue; const c = (e[1] - q[0] / v) / e[0]; if (!near || c < near[0]) near = [c, b.key] }      // seconds lost per point of experience
      let far = null; for (const z of this.ready(s, this.src(s, 'xp', k))) { const u = this.ulock(s, z[2]); if (u < 1e15 && z[1] < 1e9) (far ||= []).push([z[1], u, z]) }
      for (const d of [R.of([1, 2, 3]), R.of([4, 5, 7]), R.of([9, 12, 16])]) {
        if (L + d > 99) break; const m = lv.slice(); m[n] = L + d; const q = val(a, m, x.u); if (!q || !(q[0] / q[1] > v * 1.0005)) continue; const save = D * o[1] * (1 - v * q[1] / q[0]), X = this.X(L + d) + 1e-6, dx = X - s.xp[k]; if (near) l.push([save - Math.max(0, near[0]) * dx, [{ ...x, a: near[1], u: ['xp', k, X] }]])
        if (far) { let b = null; for (const y of far) { const c = y[0] * dx + y[1]; if (!b || c < b[0]) b = [c, y[2]] } if (b[0] < save) l.push([save - b[0], [this.do(b[1], ['xp', k, X])]]) }
      }
    } const good = l.filter(z => z[0] > 0); if (!good.length) return null; const top = Math.max(...good.map(z => z[0])); return this.pick(good.map(z => [top - z[0] + 0.02 * D + 1, z[1]]))[1]
  }
  /* what things cost at block k of the plan: seconds per GP (best earner so far; next to nothing as far as the plan never gets below that much money again: what is left over at the end was earned in vain), per tablet, per XP of each skill. Summoning XP costs what the longest block that trains it needs per XP, or what it takes through tablets */
  costs(p, k) {
    if (this.pr_?.p !== p.genes) { const gp = [], l = new Map(), own = []; let b = 0; p.genes.forEach((x, n) => { if (x.k === 'do' && x.a !== 'AGI') { const st = p.snap[n][1], a = this.act(x.a), d = p.snap[n + 1][0] - p.snap[n][0], s = x.u[0] === 'xp' ? x.u[1] : a.skill; if (x.u[0] === 'xp' && d > 0) own.push([n, s, p.snap[n + 1][1].xp[s] - st.xp[s]]); if (a.kind !== 'combat' && d > 0) { b = Math.max(b, (this.funds(p.snap[n + 1][1]) - this.funds(st)) / d); if ((this.gXp[s] > 0 || s !== a.skill) && (x.u[0] === 'xp' || x.u[0] === 'goal' || x.u[0] === 'mxp') && (!l.has(s) || l.get(s)[0] < d)) l.set(s, [d, n]) } } gp.push(b) }); const N = p.genes.length, low = new Float64Array(N + 2); low[N + 1] = Infinity; for (let n = N; n >= 0; n--) low[n] = p.snap[n] ? Math.min(low[n + 1], this.funds(p.snap[n][1])) : low[n + 1]; this.pr_ = { p: p.genes, gp, l, own, m: new Map(), low } }
    const c = this.pr_; if (c.m.has(k)) return c.m.get(k); const g0 = Math.min(this.cg, c.gp[k] > 0 ? 1 / c.gp[k] : BIG), over = p.snap[k + 1] ? c.low[k + 1] - (this.goal.gp || 0) : 0, g = over > 0 && over < Infinity ? g0 * Math.max(0.05, 1 - over * g0 / Math.max(60, p.snap[k + 1][0] - p.snap[k][0])) : g0, st = p.snap[k][1], room = new Map(), o = { gp: g, full: g0, over: over > 0 && over < Infinity ? over : 0, room, xp: new Map(), tab: new Map(this.T.gloves.map(([i, , n]) => [i, this.glovePrice(st, i) / n * g])), st }; c.m.set(k, o); for (const [n, s, x] of c.own) if (n > k) room.set(s, (room.get(s) || 0) + x)
    const item = i => Math.min(this.unit(i), this.mat[i] ? this.mat[i] * g : this.unit(i) < 1e15 && this.sell[i] ? 2 * this.sell[i] * g : BIG), work = (a, r) => { let w = 1; for (const z of r.neg) w -= r.iq[z] * item(r.it[z]); return w }
    for (const [s, [d, n]] of c.l) { const x = p.genes[n], y = p.snap[n + 1][1].xp[s] - p.snap[n][1].xp[s]; if (x.a !== 'AGI' && this.act(x.a).skill !== s) { if (y > 0) o.xp.set(s, 1.25 * d / y); continue } const z = p.snap[n][1], a = this.tier(z, x.a), r = this.at(this.ctx(z, a, x.c || 0, this.gearFor(z, a, x.c || 0, x.u)), z), v = this.xpr(a, r, s); if (v > 0) o.xp.set(s, work(a, r) / v) }
    const sx = o.xp.get(this.SUM) || 0; for (const a of this.T.acts) if (a.skill === this.SUM && a.out.length) { const r = this.at(this.ctx(st, a, 0, []), st), i = a.out[0][0], q = this.item(r, i); if (q > 0) o.tab.set(i, Math.min(o.tab.get(i) ?? BIG, Math.max(0, work(a, r) - r.xp * sx) / q)) } return o
  }
  /* Experience on the side (Summoning by tablets that are used up in another skill): what record r brings of it in t seconds, without skill own, and what that is worth in seconds. It counts as far as later steps train for it on purpose (cost.room),
     beyond what the block brings of it now (had) */
  sides(r, t, own) { const m = new Map(); for (const [q, y] of r.xp2) if (q !== own) m.set(q, (m.get(q) || 0) + y * t); return m }
  gainBy(cost, price, m, had) { let w = 0; for (const [q, y] of m) w += (price.get(q) || 0) * (this.worth_ ? y : Math.min(y, (had.get(q) || 0) + (cost.room.get(q) || 0))); return w }
  /* seconds a piece of item i costs when n are needed; what the plan has left over at its end only costs what it would have been sold for */
  price_(p, cost, i, n) {
    const c = Math.min(this.unit(i), cost.tab.get(i) ?? BIG, this.mat[i] ? this.mat[i] * cost.gp : BIG), e = p.snap[p.genes.length]; if (!e) return c; if (e[1].items[i] > 0.7 * n) return Math.min(c, 1.2 * this.sell[i] * cost.gp); const u = this.shop.get(i); return u && !u[1] && u[4].length === 1 && e[1].items[u[4][0][0]] > 0.7 * n * u[4][0][1] && u[3].every(q => this.has(cost.st, q)) ? Math.min(c, u[4][0][1] * this.price_(p, cost, u[4][0][0], n * u[4][0][1])) : c      // or made of what is left over
  }
  /* potion, tablets, gloves and consumable for block k: what the whole block costs with each choice (time, materials, unlocking), less what its by-products are worth to other parts */
  combo(p, k) { const l = this.combos_(p, k); return l.length ? this.lean(p, k, l) : p.genes[k].c }
  /* puts y in the place of the last share f of block j, and the blocks before it make less of what is no longer used; returns the first block changed */
  blend(p, h, j, y, f, D) {
    const x = h[j], s0 = p.snap[j][1], s1 = p.snap[j + 1][1]; let k0 = j; for (const [i] of this.act(x.a).inp) { let less = Math.max(0, s0.items[i] - s1.items[i]) * f; for (let k = j - 1; k >= 0 && less > 1e-6; k--) if (h[k].k === 'do' && h[k].u[0] === 'have' && h[k].u[1] === i) { const was = p.snap[k][1].items[i], n = Math.max(was, h[k].u[2] - less); less -= h[k].u[2] - n; h[k] = { ...h[k], u: ['have', i, Math.max(1e-3, n)] }; k0 = k } }
    if (f >= 1) h[j] = y; else h.splice(j, 1, this.bit(x, D * (1 - f)), y); return k0
  }
  /* [seconds for the whole block, action, share of the block, combo] for the other actions of the skill */
  mixes(p, j) {
    const T = this.T, x = p.genes[j], a = this.tier(p.snap[j][1], x.a), s = p.snap[j][1], D = p.snap[j + 1][0] - p.snap[j][0], e = p.snap[p.genes.length][1], cost = this.costs(p, j), l = [], u = x.u[0] === 'goal' ? ['xp', a.skill, 0] : x.u
    const un = new Map(), unit = i => { if (!un.has(i)) un.set(i, this.mat[i] ? BIG : this.now(s, i, 1e4) / 1e4); return un.get(i) }, price = this.worth_ ? new Map(this.worth_.xp.map(z => [z[0], z[2]])) : cost.xp, one = (b, c, f) => { const r = this.at(this.ctx(s, b, c, this.gearFor(s, b, c, u)), s), v = this.worth(b, r, u); if (!(v > 0)) return null; let w = 1 + (r.need > 0 ? r.need * this.cf : 0); for (const z of r.neg) { if (z === r.fd) continue; const i = r.it[z], n = -r.iq[z] * D * f, free = Math.max(0, e.items[i] - this.keep[i]), q = Math.min(unit(i), cost.tab.get(i) ?? BIG, this.mat[i] ? this.mat[i] * cost.gp : BIG); w += -r.iq[z] * (free >= n ? 1.2 * this.sell[i] * cost.gp : q) } for (const [q, y] of r.xp2) w -= y * (price.get(q) || 0); w -= r.gp * cost.gp; for (let z = 0; z < r.n; z++) if (r.iq[z] > 0) w -= r.iq[z] * this.sell[r.it[z]] * cost.gp; return [v, w] }
    const z0 = one(a, x.c || 0, 1); if (!z0) return l; const seen = new Set()
    for (const b of T.acts) { if (b.skill !== a.skill || !T.tiers[b.key] || !b.combos || b.kind !== a.kind || seen.has(b.key)) continue; seen.add(b.key); const q = this.tier(s, b.key); if (q === a || !q.reqs.every(z => z[0] === 2 || this.has(s, z))) continue
      const cs = [0]; const same = q.combos.findIndex(c => c.name === a.combos[x.c || 0].name); if (same > 0) cs.push(same)
      for (const c of cs) for (const f of [0.25, 0.5, 0.75, 1]) { const z = one(q, c, f); if (z) { const t = D * (1 - f) * z0[1] + D * f * z0[0] / z[0] * z[1] + this.ulock(s, q.reqs.filter(y => y[0] === 2)); if (t < D * z0[1] * 1.05 && t < 1e16) l.push([Math.max(1, t), b.key, f, c]) } }
    } return l
  }
  /* one of the choices [seconds, choice], the better ones more often */
  lean(p, k, l) { const D = p.snap[k + 1][0] - p.snap[k][0], m = Math.min(...l.map(z => z[0])); return this.pick(l.map(z => [z[0] - m + 0.02 * D + 1, z[1]]))[1] }
  combos_(p, k) {
    const x = p.genes[k], s = p.snap[k][1], a = x.a === 'AGI' ? this.course : this.tier(s, x.a), D = p.snap[k + 1][0] - p.snap[k][0], l = []; if (x.a === 'AGI' && !this.lap(s)) return l; const cost = this.costs(p, k), price = this.worth_ ? new Map(this.worth_.xp.map(z => [z[0], z[2]])) : cost.xp, gr = this.gearFor(s, a, 0, x.u), own = x.u[0] === 'xp' ? x.u[1] : -1, r0 = this.rec(s, a, x.c || 0, gr), had = this.sides(r0, D, own), room = cost.room.get(this.SUM) || 0; let v0 = this.worth(a, r0, x.u), v1 = 0
    a.combos.forEach((c, n) => { if (c.gl && this.wasteful(s, a, n, x.u)) return; const r = this.rec(s, a, n, gr), v = this.worth(a, r, x.u); if (!n) { v1 = v; if (!(v0 > 0)) v0 = v } if (!(v > 0) || !(v1 > 0)) return; const D1 = D * v0 / v; let w = 1 + (r.need > 0 ? r.need * this.cf : 0); for (const z of r.neg) if (z !== r.fd) w += -r.iq[z] * this.price_(p, cost, r.it[z], -r.iq[z] * D1); const lv = Math.max(0, ...c.tabs.map(z => this.X(z[2]))) - s.xp[this.SUM] - room, t = D1 * w - this.gainBy(cost, price, this.sides(r, D1, own), had) + this.ulock(s, c.reqs) + (lv > 0 ? 0.5 * lv * (price.get(this.SUM) || 0) : 0); if (t < 1e16) l.push([t, n]) }); return l
  }
  /* familiars, or aurora, curse and spell, or a consumable, or a piece that has to be worn, for the fight of block j: like combo, by what the whole block costs with each choice. The result are changes for vary */
  extras(p, j) { const l = this.extras_(p, j); return l.length ? this.lean(p, j, l) : null }
  extras_(p, j, all = false) {      // all: every choice; 'fam': only the familiars
    const T = this.T, x = p.genes[j], a = this.act(x.a), s = p.snap[j][1], D = p.snap[j + 1][0] - p.snap[j][0], at = T.styles[a.style].at, v = this.vars[x.c || 0], lv = this.levels(s), cost = this.costs(p, j), eq = this.worn(s), ek = eq.join(','), l = [], c = [], own = x.u[0] === 'xp' ? x.u[1] : -1, only = all === 'fam', room = cost.room.get(this.SUM) || 0; if (only) all = false
    const w0 = only ? 0.4 : this.rng.next(); if (all || w0 < 0.3) for (let q = -1; q < T.ccons.length; q++) c.push({ con: q })
    if (at === 'magic' && (all || w0 > 0.65)) { for (let q = -1; q < T.auras.length; q++) c.push({ aur: q }); for (let q = -1; q < T.curses.length; q++) c.push({ cur: q }); c.push({ spl: -1 }); T.spells.forEach((z, n) => { if (!z.id.endsWith('~') && z.level <= lv[this.cs.indexOf(this.MAG)]) c.push({ spl: n, ...z.book ? { cur: -1 } : {} }) }) }
    if (at === 'melee' && (all || w0 > 0.85)) for (const i of this.aug) if (s.items[i] >= 1) { const on = v.wear.includes(i), wear = on ? v.wear : [...v.wear.filter(j => T.eq.find(z => z.i === j).slot !== 'Weapon'), i]; for (let q = -1; q < T.auras.length; q++) c.push({ wear, aur: q }); if (on) for (let q = -1; q < T.curses.length; q++) c.push({ cur: q }) }      // aurora and curse with a melee weapon that allows them
    if (all || w0 > 0.5 && w0 < 0.65) { c.push({ wear: [] }); for (const lam of own === this.SLAY ? [0, 1, 2, 3, 8] : own >= 0 ? [0, 1, 2, 5, 10] : [0, 3, 4, 6, 7, 8]) if (lam !== v.lam) c.push({ lam }); for (const e of T.eq) if (!v.wear.includes(e.i) && (s.items[e.i] >= 1 && !e.slot.startsWith('Enh') && e.slot !== 'Key' && e.slot !== 'Summon1' && !(e.slot === 'Quiver' && !e.thrown && (at !== 'ranged' || v.wear.some(i => this.eqItem[i] && T.eq.find(z => z.i === i).thrown))) && (all || this.rng.next() < 0.2) || (e.only || e.mods.some(m => m[0] === 'signet' || m[0] === 'gpOwn')) && this.unit(e.i) < 1e15) && (!e.atype || e.atype === at) && e.reqs.every(([z, q]) => q <= (lv[this.cs.indexOf(z)] ?? 1))) c.push({ wear: [...v.wear.filter(i => T.eq.find(z => z.i === i).slot !== e.slot), e.i] }) }
    if (!c.length || all) { c.push({ fam: [] }); T.cfam.forEach((_, n) => c.push({ fam: [n] })); for (const y of T.csyn) c.push({ fam: [y.a, y.b] }) }
    let v0 = 0, had; const one = [], now = this.fight(s, a, lv, eq, ek, OPEN, x.c || 0); if (typeof now !== 'string') { v0 = this.worth(a, now, x.u); had = this.sides(now, D, own) } if (!(v0 > 0)) return l
    const go = z => {
      if (z.wear && at !== 'magic' && (v.aur >= 0 || v.cur >= 0) && !z.wear.some(i => this.aug.has(i))) { z.aur = -1; z.cur = -1 }
      const n = this.vary(v, z), r = this.fight(s, a, lv, eq, ek, OPEN, n); if (typeof r === 'string') return; const y = this.worth(a, r, x.u); if (!(y > 0)) return
      let w = 1 + (r.need ? r.need * this.cf : 0) + r.pp * this.cb - (x.u[0] === 'gp' ? 0 : r.gp * cost.gp); const D1 = D * v0 / y; for (const q of r.neg) if (q !== r.fd) w += -r.iq[q] * this.price_(p, cost, r.it[q], -r.iq[q] * D1)
      const t = D1 * w - this.gainBy(cost, cost.xp, this.sides(r, D1, own), had) + this.ulock(s, [...this.vars[n].reqs, ...(z.fam || []).flatMap(f => [[0, this.SUM, this.X(T.cfam[f].level) - room], [3, T.cfam[f].mark, 1]])]); if (t < 1e16) { l.push([t, z]); if (z.fam && z.fam.length === 1) one.push([t, z.fam[0]]) }
    }; c.forEach(go); if (one.length > 1) { const L = one.sort((a, b) => a[0] - b[0]).slice(0, 6).map(z => z[1]).sort((a, b) => a - b); L.forEach((a, n) => { for (const b of L.slice(n + 1)) if (this.unlinked(s, [a, b])) go({ fam: [a, b], apart: 1 }) }) }      // two without the marks for their synergy work side by side as well, and bring twice the experience: the best ones of those alone
    return l
  }
  /* block k with what comes out best by the estimate, tried on the whole plan one after the other; then the same for all blocks like it. null = nothing better */
  tune(p, k, found = () => 0) {
    const g = p.genes[k]; if (g.k !== 'do') return null; const fight = this.act(g.a).kind === 'combat'; if (!fight && !(this.act(g.a).combos?.length > 1)) return null
    const v = this.vars[g.c || 0], l = (fight ? this.extras_(p, k, true).map(([t, z]) => [t, this.vary(v, z)]) : this.combos_(p, k)).sort((a, b) => a[0] - b[0]), now = l.find(z => z[1] === (g.c || 0))
    const put = (q, i, c) => { const w = this.clone(q); w.genes[i] = { ...w.genes[i], c }; return this.repair(w, q.T - 1, i, 15) && this.score(w) < this.score(q) ? (found(q.genes, w.genes), w) : null }
    for (const [t, c] of l.slice(0, 4)) {
      if (c === (g.c || 0) || now && t >= now[0]) continue; let q = put(p, k, c); if (!q) continue; const same = q.genes.filter(y => y.k === 'do' && y.a === g.a && (y.c || 0) === (g.c || 0)); for (const y of same) { const i = q.genes.indexOf(y); if (i < 0) continue; q = put(q, i, c) || q } return q
    } return null
  }
  /* removes from h the blocks that only make items with f(item), and then the blocks that only served those; returns the first index */
  prune(p, h, f) {
    let first = h.length; const bad = new Set(); for (let i = h.length - 1; i >= 0; i--) { const x = h[i]; if (x.k !== 'do' || x.u[0] !== 'have' || this.gItem[x.u[1]] || this.act(x.a).kind === 'combat') continue; if (f(x.u[1])) { this.act(x.a).inp.forEach(z => bad.add(z[0])); h.splice(i, 1); first = Math.min(first, i) } else if (bad.has(x.u[1])) { this.act(x.a).inp.forEach(z => bad.add(z[0])); h.splice(i, 1); first = Math.min(first, i) } }
    return Math.min(first, Math.max(0, h.length))
  }
  openXp(st) { const l = this.goal.xp.filter(([s, x]) => st.xp[s] < x); return l.length ? this.rng.of(l) : null }
  byTime(p, f) { const l = [], w = []; p.genes.forEach((g, i) => { if ((!f || f(g)) && !(this.win && (i < this.win[0] || i >= this.win[1]))) { l.push(i); w.push(p.snap[i + 1][0] - p.snap[i][0] + p.T / 500 + 1) } }); return l.length ? this.weighted(l, w) : -1 }
  boostList(a) { if (!this.boostsOf.has(a.key)) this.boostsOf.set(a.key, a.boost.map(b => b[0])); return this.boostsOf.get(a.key) }
  /* Blocks for things and money make as much as the plan needed when they were put in. After a bigger change much of it may be left over at the end: all of them at once make that much less, the last ones first */
  tighten(p, rounds = 3) {
    for (let r = 0; r < rounds; r++) {
      const N = p.genes.length, by = new Map(), g = p.genes.slice(); let k0 = N, gain = 0; p.genes.forEach((x, k) => { if (x.k !== 'do' || x.u[0] !== 'have' && x.u[0] !== 'gp') return; const i = x.u[0] === 'gp' ? -1 : x.u[1]; if (i >= 0 && (this.gItem[i] || /^(cleared|tasks|kills):/.test(this.T.items[i]))) return; if (!by.has(i)) by.set(i, []); by.get(i).push(k) })
      for (const [i, l] of by) {
        const val = k => { const s = p.snap[k][1]; return i < 0 ? s.gp : s.items[i] - Math.max(this.keep[i] < 1e17 ? this.keep[i] : 0, this.eqItem[i] || this.gearItem[i] ? 1 : 0) }; let j = N, low = Infinity
        for (let n = l.length - 1; n >= 0; n--) {
          const k = l[n]; for (; j > k; j--) { low = Math.min(low, val(j)); const y = p.genes[j - 1]; if (y.k === 'anew' && y.i === i) low = Infinity } if (!(low > 1e-6)) continue; const made = val(k + 1) - val(k), d = Math.min(low, made); if (!(d > 0) || d < 0.002 * made) continue; const x = p.genes[k], t = (p.snap[k + 1][0] - p.snap[k][0]) * d / made; if (t < 5) { low -= d; continue }
          g[k] = d > made * 0.999 ? null : { ...x, u: [x.u[0], x.u[1], x.u[2] - d * 0.9999] }; low -= d; k0 = Math.min(k0, k); gain += t
        }
      } if (k0 === N || gain < 60) break; const q = this.clone(p); q.genes = g.filter(x => x); if (!this.repair(q, p.T, k0, 150) || !(this.score(q) < this.score(p) - 1e-3)) break; p = q
    } return p
  }
  /* annealing from pl for secs seconds; T0 = accepted worsening at the start (share of the plan's time) */
  /* a repair is given up when it takes far longer than those that worked out lately: such changes hardly ever bring anything, and took a third of the time */
  swiftly(f) {
    const u = this.usual_ ||= [0, 0], t0 = Date.now(), due = this.due; if (u[1] > 9) this.due = Math.min(due || Infinity, t0 + Math.max(80, 9 * u[0] / u[1])); try { const ok = f(); if (ok) { if (u[1] > 60) { u[0] *= 0.5; u[1] *= 0.5 } u[0] += Date.now() - t0; u[1]++ } return ok } finally { this.due = due }
  }
  anneal(pl, secs, T0 = 0.02, log = 0) {
    let best = pl, cur = pl, kind = null, begun = 0, was = 0; const t0 = Date.now(); let last = t0, n = 0
    for (; ;) {
      const f = (Date.now() - t0) / (secs * 1000); if (f >= 1) break; n++; if (kind) this.credit(kind, performance.now() - begun, Math.max(0, was - this.score(best))); was = this.score(best); begun = performance.now(); this.kind_ = null; const Tm = Math.max(1e-5, T0 * (1 - f) ** 2) * this.score(cur), z = this.mutate(cur); kind = this.kind_; if (!z) continue
      let [m, q, k] = z; const c = this.stat_[m] ||= [0, 0, 0]; c[0]++; const lim = this.score(cur) - Tm * Math.log(Math.max(this.rng.next(), 1e-12)), more = SPARES.has(m) ? 0.002 * this.score(cur) + 60 : 0; const top = lim + more - Math.max(0, this.fuss(q) - 5 * (this.T.step || this.block)); if (!this.swiftly(() => this.repair(q, top, Math.min(k, q.snap.length - 1), m === 'ruin' || m === 'style' || m === 'shun' ? 60 : 25))) continue
      c[1]++; if (more) { const r = this.tighten(q, 1); if (this.score(r) < this.score(q)) q = r } const g = this.clean(q); if (g.length < q.genes.length) { const r = this.plan(g); if (this.repair(r, lim, 0, 5) && this.score(r) <= this.score(q)) q = r }
      const s = this.score(q); if (s < lim) { if (s < this.score(cur) - 1e-6) c[2]++; cur = q; if (s < this.score(best) - 1e-6) best = q }
      if (log && Date.now() - last > log * 1000) { last = Date.now(); console.log(`    ${((last - t0) / 1000).toFixed(0)}s  ${(best.T / 3600).toFixed(4)} h  ${best.genes.length} blocks  now ${(cur.T / 3600).toFixed(4)}  tries ${n}`) }
    } this.tries += n; return best
  }
  /* what usually shortens a first plan the most (gear, levels, tools, another way, ..), one after the other for its longest blocks, as long as it helps */
  press(p, secs, few = 3, least = 0.03, known = null) {
    const end = Date.now() + 1000 * secs, F = ['arm', 'wear', 'drill', 'variant', 'style', 'drop'], O = ['tool', 'invest', 'train', 'look', 'source', 'drop'], win = this.win; for (let idle = 0; idle < 2 && Date.now() < end;) {
      const was = this.score(p), top = p.genes.map((x, i) => [p.snap[i + 1][0] - p.snap[i][0], x]).filter(z => z[1].k === 'do' && z[1].a !== 'AGI' && z[0] > least * p.T && !(known && known.has(z[1]))).sort((x, y) => y[0] - x[0]).slice(0, few); if (!top.length) break
      for (const [d, x] of top) { for (const m of this.act(x.a).kind === 'combat' ? F : O) {
        const k = p.genes.indexOf(x); if (k < 0 || Date.now() > end) break; this.just_ = m; this.win = [k, k + 1]; const z = this.mutate(p); this.just_ = null; this.win = win; if (!z) continue; const [n, q, from] = z, more = SPARES.has(n) ? 0.002 * p.T + 60 : 0
        if (!this.repair(q, p.T - 1 + more, Math.min(from, q.snap.length - 1), 40)) continue; let r = more ? this.tighten(q, 1) : q; const g = this.clean(r); if (g.length < r.genes.length) { const o = this.plan(g); if (this.repair(o, r.T, 0, 5) && this.score(o) <= this.score(r)) r = o } if (this.score(r) < this.score(p) - 1e-6) p = r
      } if (known && Date.now() < end) known.add(x) } idle = known || this.score(p) < was * 0.99 ? 0 : idle + 1
    } return p
  }
  /* A first plan is full of blocks that were put in before something else made them unnecessary: the longest ones first are left out or cut short, whatever makes the plan shortest */
  cutback(p, secs, least = 0.01, tried = new Set()) {
    const end = Date.now() + 1000 * secs; while (Date.now() < end) {
      let k = -1, d = least * p.T; p.genes.forEach((x, i) => { if (x.k !== 'do' || tried.has(x)) return; const z = p.snap[i + 1][0] - p.snap[i][0]; if (z > d) { d = z; k = i } }); if (k < 0) break; const x = p.genes[k]; let b = p; tried.add(x)
      for (const f of [0, 0.1, 0.35, 0.7]) { const q = this.clone(p); if (f) q.genes[k] = this.bit(x, d * f); else q.genes.splice(k, 1); if (this.repair(q, b.T - 1, k, 15) && this.score(q) < this.score(b)) b = q } p = b
    } return p
  }
  /* single changes tried on the whole plan, only gains are kept: leave a block out, cut it short, or any move of the search. In long plans much is left over from earlier versions of the later parts. Returns [plan, changes made] */
  /* blocks that run for a fixed time but train a skill of the goal: until the experience they reach, so that they end sooner when it comes from elsewhere */
  aims(p) {
    const P = this, q = P.clone(p); let c = 0; p.genes.forEach((x, k) => { if (x.k !== 'do' || x.u[0] !== 'sec' || x.u[1] || x.a === 'AGI') return; const a = P.act(x.a), s = a.skill, y = p.snap[k + 1][1].xp[s]; if (a.kind !== 'combat' && P.gXp[s] > 0 && y > p.snap[k][1].xp[s] + 1) { q.genes[k] = { ...x, u: ['xp', s, y * (1 - 1e-9)] }; c++ } }); return c && P.repair(q, p.T + 60, 0, 15) ? q : p
  }
  /* what differs between two lists of blocks, as [[old part, new part]]; nothing if it is too long to be put into another plan */
  diff(A, B) { let i = 0, a = A.length, b = B.length; while (i < a && i < b && A[i] === B[i]) i++; while (a > i && b > i && A[a - 1] === B[b - 1]) { a--; b-- } if (i === a) { if (a < A.length) { a++; b++ } else if (i) i-- } return a - i < 60 ? [[A.slice(i, a), B.slice(i, b)]] : [] }
  whole(p, secs, share = 0.6, log = 0, near = 0.8) {
    const P = this, R = P.rng, t0 = Date.now(), done = []; let n = 0; if (R.next() < 0.7) p = this.aims(p)
    while (Date.now() - t0 < secs * 1000) {
      if (n % 40 === 0) P.look(p, near && R.next() < near ? (R.next() < 0.5 ? R.int(p.genes.length) : P.byTime(p)) : null)
      n++; let q, from, m = 'out'; const z = P.loot < Infinity && R.next() < 0.15 ? P.evade(p) : null; if (z) [m, q, from] = z; else if (R.next() < share) {
        const w = P.win, k = R.next() < 0.7 ? w ? Math.min(p.genes.length - 1, w[0] + R.int(w[1] - w[0])) : R.int(p.genes.length) : Math.max(0, P.byTime(p)), x = p.genes[k], D = p.snap[k + 1][0] - p.snap[k][0]; q = P.clone(p); from = k; if (x.k === 'do' && D > 1800 && R.next() < 0.4) { q.genes[k] = P.bit(x, D * R.of([0.3, 0.5, 0.8, 0.9])); m = 'short' } else q.genes.splice(k, 1)
      } else { const z = P.mutate(p); if (!z) continue; [m, q, from] = z }
      const A = p.genes, B = q.genes.slice(), top = p.T - 1 + 2 * (P.T.step || 0); if (!P.swiftly(() => P.repair(q, top, Math.min(from, q.snap.length - 1), m === 'ruin' || m === 'style' || m === 'shun' ? 40 : 15))) continue; const g = P.clean(q); if (g.length < q.genes.length) { const r = P.plan(g); if (P.repair(r, top, 0, 5) && P.score(r) <= P.score(q)) q = r } if (!(P.score(q) < P.score(p) - 1e-6)) continue
      done.push(...this.diff(A, B))
      if (log) console.log(`   ${((Date.now() - t0) / 1000).toFixed(0)} s ${m} ${((p.T - q.T) / 3600).toFixed(2)} -> ${(q.T / 3600).toFixed(1)}`); p = q
    } P.look(p); this.tries += n; return [p, done]
  }
  /* a plan that has just been changed a lot: what it no longer needs goes, then its longest blocks get what they lack */
  brush(p, secs) {
    const due = this.due; this.due = Math.min(due || Infinity, Date.now() + 1500 * secs); try {
      p = this.tidy(this.cutback(p, secs * 0.15, 0.03), secs * 0.15); let d = 0; p.genes.forEach((x, i) => { if (x.k === 'do' && ['have', 'gp', 'xp'].includes(x.u[0])) d = Math.max(d, p.snap[i + 1][0] - p.snap[i][0]) })      // one block is most of the plan: a better way for it is worth more than anything else
      return this.vend(this.anneal(this.press(d > 0.5 * p.T ? this.relay(p, secs) : secs > 1 ? this.relay(p, secs * 0.2) : p, secs * 0.25), secs * 0.25, 0.03), secs * 0.2)
    } finally { this.due = due }
  }
  /* A long block is not the best way all the time it runs: the junk of a fish gets rare with its mastery, a better target opens its door meanwhile. The longest blocks are cut at a few places (by what they bring, not by time), and where the estimate says that another way is quicker for the
     rest from there on, that is tried. The rest is looked at again, as long as it helps */
  relay(p, secs) {
    const end = Date.now() + 1000 * secs - (this.dear_ || 0), tried = new Set(); while (Date.now() < end) {
      let k = -1, d = Math.max(300, 0.04 * p.T); p.genes.forEach((x, i) => { if (x.k !== 'do' || x.a === 'AGI' || tried.has(x) || !['have', 'gp', 'xp'].includes(x.u[0])) return; const z = p.snap[i + 1][0] - p.snap[i][0]; if (z > d) { d = z; k = i } }); if (k < 0) break; const x = p.genes[k], u = x.u, a0 = this.held(p.snap[k][1], u, x.h); let b = p; tried.add(x); if (!(u[2] > a0)) continue
      if (u[0] === 'have' && d > 3600) { const g = this.stages(p, k); if (g) { const c = this.clone(p); c.genes.splice(k, 1, ...g); if (this.repair(c, p.T - 1, k, 40) && this.score(c) < this.score(p) - 1e-6) { for (const y of g) tried.add(y); p = c; continue } } }
      for (const f of [0, 0.2, 0.5, 0.8]) {
        if (Date.now() > end) break; let q = p, j = k; if (f) { q = this.clone(p); j = k + 1; q.genes.splice(k, 1, { ...x, u: [...u.slice(0, 2), a0 + f * (u[2] - a0), ...u.slice(3)] }, { ...x }); if (!this.repair(q, 1.02 * p.T + 60, k, 5) || !(q.snap.length > j + 1)) continue } const s = q.snap[j][1], rest = q.snap[j + 1][0] - q.snap[j][0], n = u[2] - this.held(s, u, x.h); if (!(rest > 60 && n > 0)) continue
        for (const z of this.rivals(s, u, n, x, 1.1 * rest, 3)) { if (Date.now() > end) break; const c = this.clone(q), y = this.do(z, u); if (x.h) y.h = 1; c.genes[j] = y; if (this.repair(c, b.T - 1, j, 25) && this.score(c) < this.score(b) - 1e-6) b = c }
      } p = b
    } return p
  }
  /* how much of what a block runs for is there */
  held(st, u, h = 0) { return u[0] === 'have' ? st.items[u[1]] - (h ? this.heldof(st, u[1]) : 0) : u[0] === 'gp' ? this.funds(st) : st.xp[u[1]] }
  /* other ways for n more of the same, with the prices of state s, quickest first: one variant of each, none that takes longer than most seconds */
  rivals(s, u, n, x, most, max) {
    const seen = new Set(), out = []; for (const [, z] of this.during(s, () => this.src(s, u[0] === 'have' ? 'item' : u[0], u[1]).map(z => [z[1] * (u[0] === 'have' ? this.finds(z[0], u[1], n) : n) + this.ulock(s, z[2]), z]).filter(z => z[0] < most && (z[1][0].key !== x.a || (z[1][3] || 0) !== (x.c || 0))).sort((a, b) => a[0] - b[0]))) { const a = this.named(z[0]); if (seen.has(a)) continue; seen.add(a); out.push(z); if (out.length >= max) break } return out
  }
  /* Block k collects something whose source runs dry (junk of a fish: less and less with its mastery): the same amount from several sources in turn, each until it brings clearly less than at its best. null where the yield does not fall */
  stages(p, k) {
    const x = p.genes[k], u = x.u, D = p.snap[k + 1][0] - p.snap[k][0], out = [], used = new Set(), q = this.clone(p); q.genes = p.genes.slice(0, k); q.snap = p.snap.slice(0, k + 1); if (p.uses) q.uses = p.uses.slice(0, k); if (p.logs) q.logs = p.logs.slice(0, k)
    const run = (y, long) => {      // [best rate on average, how long it holds, what is there then]
      const c = this.clone(q), at = q.genes.length, [t0, s0] = q.snap[at], a = this.held(s0, u, x.h); let was = 0; const cuts = [...Array(9).keys()].map(i => long * 2 ** (i - 6)); for (const t of cuts) { c.genes.push(this.bit(y, t - was)); was = t } try { this.simulate(c, at) } catch (e) { if (!(e instanceof Short)) throw e }
      let b = null, top = 0; const l = []; for (let n = at + 1; n < c.snap.length; n++) { const [t, s] = c.snap[n], h = this.held(s, u, x.h) - a; if (t - t0 < 1) continue; l.push([h / (t - t0), t - t0, h + a]); top = Math.max(top, h / (t - t0)) } for (const z of l) if (z[0] >= 0.75 * top) b = z; return b && b[0] > 0 ? [top, b[1], b[2]] : null
    }
    for (let step = 0; step < 24; step++) {
      const at = q.genes.length, s = q.snap[at][1], n = u[2] - this.held(s, u, x.h); if (!(n > 1e-6)) break; if (this.due && Date.now() > this.due) return null; let b = null; const see = y => { const r = run(y, Math.max(300, Math.min(D, b ? n / b[0] : 7200))); if (!r) used.add(this.named(this.act(y.a))); else if (!b || r[0] > b[0]) b = [...r, y]; return r }; if (!step) { const r = see({ ...x }); if (r && !(r[1] < 0.5 * D && r[2] < u[2] - 1e-6)) return null }
      for (const y of this.rivals(s, u, n, { a: '' }, D, 40).filter(z => !used.has(this.named(z[0])) && z[2].every(r => this.has(s, r))).slice(0, 6).map(z => { const y = this.do(z, u); if (x.h) y.h = 1; return y })) see(y)
      if (!b) return null; const y = { ...b[3], u: [u[0], u[1], Math.min(u[2], b[2])] }; used.add(this.named(this.act(y.a))); q.genes.push(y); try { this.simulate(q, at) } catch (e) { if (!(e instanceof Short)) throw e } if (!(q.snap.length > at + 1)) return null; out.push(y)      // (a plan that ends here does not reach the goal: that error does not count)
    } return out.length > 1 && !(this.held(q.snap[q.genes.length][1], u, x.h) < u[2] - 1e-6) ? out : null
  }
  /* what the plan spends its time on, one of the three longest things: [item, -1 for GP, -2 - skill, or -1000 - skill for its mastery pool, how much of it, seconds, its longest block] */
  mainly(p) {
    const D = new Map(); p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI' || !['have', 'gp', 'xp', 'fill'].includes(x.u[0])) return; const i = x.u[0] === 'gp' ? -1 : x.u[0] === 'xp' ? -2 - x.u[1] : x.u[0] === 'fill' ? -1000 - x.u[1] : x.u[1], d = p.snap[k + 1][0] - p.snap[k][0], y = D.get(i) || [i, 0, 0, k, 0, new Map()], z = y[5].get(x.a) || [0, k, 0]; z[0] += d; if (d > z[2]) { z[2] = d; z[1] = k } y[5].set(x.a, z); y[2] += d; y[1] = Math.max(y[1], x.u[2]); if (d > y[4]) { y[4] = d; y[3] = k } D.set(i, y) })
    const l = [...D.values()].filter(y => y[2] > 0.08 * p.T).sort((a, b) => b[2] - a[2]).slice(0, 3); if (!l.length) return null; const y = this.rng.next() < 0.6 ? l[0] : this.rng.of(l); let r = this.rng.next() * y[2]; for (const z of y[5].values()) if ((r -= z[0]) <= 0) { y[3] = z[1]; break } return y      // (the longest block of one of the actions that do it)
  }
  /* plan p with what block k does (and the other blocks that do the same for the same thing) done by way w (see roads), with the levels and the gear that a fight needs; null if that cannot be done */
  graft(p, k, w) {
    const x = p.genes[k], st = p.snap[k][1], u = x.u, i = u[0] === 'have' ? u[1] : -1, g = []; let prep = [], y; this.look(p, k)
    if (w[2]) { this.hasty = this.rng.next() < 0.8; try { const z = this.stronger(st, w[2], this.T.killw?.[i], [i, Math.max(1, u[2] - st.items[i])]); if (!z) return null; prep = z[0]; y = this.do(z[1], u) } finally { this.hasty = false } } else y = this.do(w[1], u)
    let from = -1; p.genes.forEach((z, j) => { if (z !== x && !(z.k === 'do' && z.a === x.a && z.u[0] === u[0] && (i < 0 && u[0] === 'gp' || z.u[1] === u[1]))) return void g.push(z); if (from < 0) from = j; if (z === x) g.push(...prep); const n = { ...y, u: z.u }; if (z.h) n.h = 1; g.push(n) })
    const q = this.clone(p); q.genes = g; return this.repair(q, 20 * p.T, Math.min(from, q.snap.length - 1), 200) ? u[0] === 'fill' ? this.excess(q, 1) : q : null      // (fill: what the old action was fed with is of no use any more)
  }
  /* A line of its own beside the best plan: another way for what the plan spends its time on (every monster, target and recipe once, the likely ones first), a new start, or the best plan changed a lot at once */
  branch(best, raw = false) {
    const R = this.rng, S = this.offer(), z = raw ? 0 : S.hope > 1.6 ? 0.15 + 0.85 * R.next() : R.next(); if (z < 0.15) { let t = Date.now(); const due = this.due; S.begun++; this.temp = R.of([4, 2, 8]); this.due = Math.min(due || Infinity, Date.now() + 2500); let p = this.fitted([], 6 * best.T); const ok = !!p; this.due = due; this.temp = 4; if (!ok) S.hope = Math.max(S.hope || 0, 2); t = (Date.now() - t) / 1000; const secs = this.racy || 0; if (ok && t < 0.12 * secs) { p = this.race(secs, 400) || p; t += secs } return ok ? [p, 'start', t] : null }      // (where nothing that starts from zero comes near, no more of them: S.hope)
    if (z < 0.3) { let c = best, n = 4 + R.int(12); const lim = best.T * (1.05 + 0.15 * R.next()); for (let t = 0; n > 0 && t < 60; t++) { const m = this.mutate(c); if (m && this.repair(m[1], lim, Math.min(m[2], m[1].snap.length - 1), 25)) { c = m[1]; n-- } } return [c, 'shove'] }
    if (S.paid !== best.genes && this.funds_ !== false) { if (R.next() < 0.5) { const q = this.funding(best); if (q) return [q, 'funded']; S.paid = best.genes } }
    const M = this.mainly(best); if (!M) return null; const [i, n, , k] = M, st = best.snap[k][1], had = (this.trod ||= new Map()), W = this.roads(st, i, Math.max(1, n - (i <= -1000 ? st.pool[-1000 - i] : i < -1 ? st.xp[-2 - i] : i < 0 ? st.gp : st.items[i]))), l = [...W].filter(([a]) => i > -1000 || a !== best.genes[k].a).map(([a, w]) => [w[0] * 4 ** (had.get(i + a) || 0) * Math.exp(R.next()), a, w]).sort((a, b) => a[0] - b[0]); if (!l.length) return null
    const b = l[0][0] < 1e16 && R.next() < 0.7 ? l[0] : R.of(l); had.set(i + b[1], (had.get(i + b[1]) || 0) + 1); const q = this.graft(best, k, b[2]); this.look(best); return q ? [q, b[1]] : null
  }
  /* the beginning of one plan and the rest of another, cut at some place: what the rest wants and the beginning has already goes. Two plans that found different good things give one with both. Returns the best one, p where none is shorter */
  cross(p, others, secs) {
    const end = Date.now() + 1000 * secs, R = this.rng; if (!others.length) return p; for (let n = 0; Date.now() < end; n++) {
      const o = R.of(others), [a, b] = R.next() < 0.5 ? [o, p] : [p, o], at = R.next() * a.T; let j = 1; while (j < a.genes.length - 1 && a.snap[j][0] < at) j++; const st = a.snap[j][1], had = x => x.k === 'do' ? x.a !== 'AGI' && ['have', 'xp', 'mxp', 'marks'].includes(x.u[0]) && this.reached(st, x.u) : x.k === 'buy' ? st.own[x.g] : x.k === 'item' ? st.items[x.i] >= 1 && !this.stack[x.i] : false
      let i = 0; while (i < b.genes.length && (had(b.genes[i]) || b.genes[i].k === 'do' && b.genes[i].u[0] === 'sec')) i++; const q = this.clone(a); q.genes = [...a.genes.slice(0, j), ...b.genes.slice(i).filter(x => !had(x))]; if (!this.repair(q, this.score(p) * 1.02, Math.min(j, q.snap.length - 1), 25)) continue
      const c = this.plan(this.clean(q)), w = this.repair(c, q.T * 1.001 + 1, 0, 10) && this.score(c) <= this.score(q) ? c : q; if (this.score(w) < this.score(p) - 1e-6) p = w
    } return p
  }
  /* tools, upgrades and constellations as early as they pay: each purchase is tried at some places from where its levels are reached on, what is missing for it is earned right before. In pieces: goes on where it stopped (this.queue_) */
  sooner(p, secs) {
    const T = this.T, end = Date.now() + secs * 1000, when = p => { const m = new Map(); p.logs.forEach((l, k) => { for (const z of l) if (z[0] === 'buy' && !m.has(z[1])) m.set(z[1], k) }); return m }; let at = when(p)
    if (!this.queue_ || !this.queue_.length) this.queue_ = [...[...at.keys()].sort((a, b) => T.boosts[b].gp - T.boosts[a].gp), ...T.boosts.map((b, g) => g).filter(g => T.boosts[g].ok && T.boosts[g].kind === 'shop' && !T.boosts[g].give && !at.has(g))]
    while (this.queue_.length && Date.now() < end) {
      const g = this.queue_.shift(), b = T.boosts[g], last = at.has(g) ? at.get(g) : p.genes.length, ks = [], near = (s, q) => q[0] > 1 || this.has(s, q); if (this.start_.own[g] || !b.ok || b.kind === 'auto' || b.kind === 'pet' || this.obstSlot && this.obstSlot[g] >= 0 && !at.has(g)) continue
      for (let k = 0; k < last; k++) { const s = p.snap[k][1]; if (p.genes[k].k === 'do' && b.reqs.every(q => near(s, q)) && b.anc.every(x => s.own[x] || T.boosts[x].reqs.every(q => near(s, q)))) ks.push(k) }
      for (const k of new Set(ks.length > 6 ? [0, 1, 2, 4, 7, 11].map(n => ks[Math.floor(n * (ks.length - 1) / 11)]) : ks)) {
        if (Date.now() > end) break; const q = this.clone(p); q.genes.splice(k, 0, { k: 'buy', g }); if (!this.repair(q, p.T, k, 25) || !(this.score(q) < this.score(p) - 1e-3)) continue
        const c = this.plan(this.clean(q)); p = this.repair(c, q.T * 1.001 + 1, 0, 20) && this.score(c) <= this.score(q) ? c : q; at = when(p); break
      }
    } return p
  }
  /* what the search keeps between its turns (see strive). seeds: lists of blocks from plans made for something like this, they are tried one after another */
  offer(seeds = []) { const S = this.lines ||= { jobs: new Map(), side: [], past: [], open: [], wait: [], todo: ['left', 'tools', 'capes', 'forgo', 'cut', 'tidy', 'press', 'hoist', 'relay', 'omit', 'sooner'], turn: 1, dry: 0, begun: 0, count: {}, vain: new Map() }; for (const l of seeds) { const g = this.stale(l, this.start_); S.open.push({ g, p: this.plan(g.map(x => ({ ...x }))), k: 0, t: 0 }) } return S }
  /* The simplest plans for an amount of GP: one thing that can be done right away, from the first to the last minute. For small amounts hardly anything is better, and the random first plans can miss it */
  solo(max = 2) {
    const st = this.start_, seen = new Set(), l = []; let cap = Infinity
    for (const z of this.src(st, 'gp', 0).filter(z => z[1] > 0 && z[1] < 1e6 && z[2].every(q => this.has(st, q))).sort((a, b) => a[1] - b[1])) {
      const k = z[0].key; if (seen.has(k) || seen.size >= 14) continue; seen.add(k); const p = this.plan([this.do(z, ['goal'])]); if (!this.repair(p, cap, 0, 60)) continue; l.push(p); l.sort((a, b) => a.T - b.T); if (l.length >= max) cap = 2 * l[0].T
    } return l.slice(0, max)
  }
  /* The same with what has to be learned first: the best source of each skill, whatever it asks for. The repair does the training. For a line of its own beside the search, see afresh */
  solos(max = 1, secs = 2, not = undefined) {
    const st = this.start_, seen = new Set([not]), l = [], end = Date.now() + 1000 * secs; let cap = Infinity
    for (const z of this.src(st, 'gp', 0).filter(z => z[1] > 0 && z[1] < 1e6).sort((a, b) => a[1] - b[1])) {
      const s = z[0].kind === 'combat' ? 'fight' : z[0].skill; if (seen.has(s) || Date.now() > end) continue; seen.add(s); const p = this.plan([this.do(z, ['goal'])]); if (!this.repair(p, cap, 0, 600)) continue; l.push(p); l.sort((a, b) => a.T - b.T); if (l.length >= max) cap = 1.2 * l[max - 1].T
    } return l.slice(0, max)
  }
  /* Several things at once: from the moment on when only one of them is missing, the rest is a goal of its own, and the action that has brought them all is seldom the best one for it. Bob the Farmer has every seed, but a Magic Tree
     Seed comes twice as fast from the Master Farmer in combat. The plan is cut there, and what is left is planned like a running game. seeds: (kind, what, amount) => lists of blocks to begin with */
  lonely(p, secs = 4, seeds = null) {
    const G = this.goal, S = p.snap, N = p.genes.length, stat = this.lonely_ = { from: p.T, why: '' }; if (!(S.length > N) || G.gp > 0 || (G.fill || []).length || (G.own || []).length || (G.buy || []).length) return p
    const when = (get, n) => { let k = N; while (k >= 0 && get(S[k][1]) >= n - 1e-6) k--; if (k < 0) return [0, -1]; if (k >= N) return [p.T, N - 1]; const a = get(S[k][1]), b = get(S[k + 1][1]); return [S[k][0] + (S[k + 1][0] - S[k][0]) * (b > a ? Math.min(1, (n - a) / (b - a)) : 1), k] }
    const l = [...G.items.map(([i, n]) => [...when(s => s.items[i], n), 'have', i, n]), ...G.xp.map(([s, x]) => [...when(z => z.xp[s], x), 'xp', s, x]), ...G.mxp.map(([m, x]) => [...when(z => z.mxp[m], x), 'mxp', m, x])].sort((a, b) => b[0] - a[0]); if (l.length < 2) return p
    const [t, k, ...u] = l[1], left = p.T - t; Object.assign(stat, { at: t, left, what: l[0].slice(2) }); if (l[0][2] !== 'have' || k < 0 || !(left > Math.max(1800, 0.02 * p.T))) { stat.why = 'short'; return p }
    { const [, , , i] = l[0], m = new Map(); let b = null; for (let j = k; j < N; j++) { const x = p.genes[j]; if (x.k !== 'do') continue; const t0 = Math.max(t, S[j][0]), d = (S[j + 1][1].items[i] - S[j][1].items[i]) * (S[j + 1][0] - t0) / Math.max(1e-9, S[j + 1][0] - S[j][0]); if (d > 0) { m.set(x.a, (m.get(x.a) || 0) + d); if (b === null || m.get(x.a) > m.get(b)) b = x.a } } if (b !== p.genes[k].a) { stat.why = 'own'; return p } }      // it comes from something of its own already
    const g = p.genes[k], B = this.plan([...p.genes.slice(0, k), g.k === 'do' && g.a !== 'AGI' ? { ...g, u } : g]); try { this.simulate(B, 0) } catch (e) { if (!(e instanceof Short) || e.kind !== 'goal') { if (!(e instanceof Short)) throw e; stat.why = 'cut ' + e.kind; return p } }
    const Q = new this.constructor(this.T, { ...G, label: 'lonely' }, this.rng.int(1e9), this.copy(B.snap[B.genes.length][1])); Q.brim.set(this.brim); Q.t0 = this.t0; Q.enough = this.enough; Q.keep = this.keep.slice(); Q.loot = this.loot; Q.cushion = this.cushion; Q.occ = this.occ; Q.slims = false; Q.estimate()
    /* only ways that get it from something else than the block that is cut: that one is known, and at first it always looks better than a fight nobody has trained for */
    const [kind, what] = l[0].slice(2), src = Q.src; Q.src = function (st, t, w) { const r = src.call(this, st, t, w); if (t !== 'item' || w !== what) return r; const o = r.filter(z => z[0].key !== g.a); o.of = r.of; return o }
    Q.due = Date.now() + 2000 * secs; const w = Q.launch(secs, 400, seeds ? seeds(...l[0].slice(2)) : []); stat.new = w ? w.T : 0; if (!w || !(w.T < left - 60)) { stat.why = w ? 'longer' : 'none'; return p }
    const q = this.plan([...B.genes.map(x => ({ ...x })), ...w.genes]); if (!this.repair(q, p.T - 1, 0, 300)) { stat.why = 'mended ' + (q.why && q.why.kind); return p } stat.to = q.T; return q
  }
  /* One of several goals on its own: a mastery pool, a level, a mastery. The repair serves it with what is quickest at the moment (Normal Logs for 185 hours fill the pool of Firemaking), a plan that was made for it alone knows better ways (Yew Logs to Firemaking 99
     first, where the pool gets twice as much). The steps that are only there for it are taken out, the rest is made lean, and the goal is planned from there like in a running game: that plan is short, so the search in it is many times faster as well. What takes the
     most time first, each goal again when the plan has changed or another round begins. seeds: (kind, what, amount) => lists of blocks to begin with; without any, a goal is left alone */
  chapter(p, secs = 8, seeds = null, kinds = ['fill', 'mxp', 'xp']) {
    const G = this.goal, S = p.snap, g = p.genes, N = g.length, stat = this.chapter_ ||= { round: 0, done: new Map(), best: new Map(), log: [] }; if (!seeds || !(S.length > N) || G.gp > 0) return p
    const parts = []; for (const kind of kinds) for (const z of G[kind] || []) {
      const mine = x => { if (x.k !== 'do' || x.a === 'AGI') return false; const [k, w] = x.u[0] === 'sec' ? [x.u[3], x.u[4]] : x.u, a = kind === 'fill' && this.act(x.a); return k === kind && w === z[0] || !!a && a.kind !== 'combat' && a.skill === z[0] && (k === 'fill' || k === 'xp' && w === z[0]) }
      let t = 0; g.forEach((x, k) => { if (mine(x)) t += S[k + 1][0] - S[k][0] }); const id = kind + z[0]; if (t > Math.max(3600, 0.04 * p.T)) parts.push({ kind, z, id, t, mine, n: stat.done.get(id) || 0 })
    }
    const rest = q => G.items.length + G.xp.length + G.mxp.length + (G.fill || []).length + (G.own || []).length + (G.buy || []).length > 1, c = parts.filter(rest).sort((a, b) => a.n - b.n || (b.kind === 'fill') - (a.kind === 'fill') || b.t - a.t)[0]; if (!c) return p
    const l = [...(stat.best.has(c.id) ? [stat.best.get(c.id)] : []), ...seeds(c.kind, c.z[0], c.z[1])].filter(x => x && x.length); stat.done.set(c.id, c.n + 1); const say = w => { stat.log.push([c.id, +(p.T / 3600).toFixed(2), +(c.t / 3600).toFixed(1), ...w]); return p }; if (!l.length) return say(['no plan'])
    const t0 = Date.now(), left = () => secs - (Date.now() - t0) / 1000, due = this.due, make = (goal, st) => { const Q = new this.constructor(this.T, { ...goal, label: 'chapter' }, this.rng.int(1e9), this.copy(st)); Q.brim.set(this.brim); Q.t0 = this.t0; Q.enough = this.enough; Q.keep = this.keep.slice(); Q.loot = this.loot; Q.cushion = this.cushion; Q.occ = this.occ; Q.slims = false; Q.estimate(); return Q }
    const none = { xp: [], items: [], mxp: [], fill: [], own: [], buy: [] }, less = { ...G, [c.kind]: G[c.kind].filter(z => z !== c.z) }, Q = make(less, this.start_); const by = this.slotsBy; if (by) Q.slotsBy = by; if (this.sure) Q.sure = this.sure
    /* early slots that the rest gets a little later: once more without the rule for them (this.slotsBy null: they are worked out anew for the result) */
    const fit = (P, genes, lim) => { let q = P.plan(genes.map(x => ({ ...x }))); if (P.repair(q, lim, 0, 300)) return q; const why = q.why; if (!P.slotsBy || !why || why.kind !== 'late') { this.why_ = why; return null } P.slotsBy = null; q = P.plan(genes.map(x => ({ ...x }))); if (P.repair(q, lim, 0, 300)) return q; this.why_ = q.why; return null }
    Q.due = Date.now() + 700 * secs; let a = fit(Q, g.filter(x => !c.mine(x)), p.T); if (!a) return say(['rest ' + (this.why_ && this.why_.kind)]); a = Q.excess(a, 0.1 * secs); a = Q.forgo(a, 0.25 * secs, () => { }).p; if (!(a.T < p.T - 1800)) return say(['rest', +(a.T / 3600).toFixed(2)])
    const W = make({ ...G, ...none, [c.kind]: [c.z] }, a.snap[a.genes.length][1]); W.due = Date.now() + 1000 * Math.max(4, 1.5 * left()); let w = W.launch(Math.max(1, 0.45 * left()), 400, l.map(x => x.map(y => ({ ...y })))); if (!w) return say(['alone', 'none'])
    const w0 = w.T; for (let was = Infinity; left() > 1 && w.T < 0.997 * was; ) { was = w.T; W.due = Date.now() + 1500 * left() + 1000; w = W.strive(w, Math.min(3, left())) } stat.best.set(c.id, w.genes.map(x => ({ ...x })))
    const q = fit(this, [...a.genes, ...w.genes], p.T - 1); if (!q) { this.slotsBy = by; return say(['rest', +(a.T / 3600).toFixed(2), 'alone', +(w0 / 3600).toFixed(2), +(w.T / 3600).toFixed(2), 'together ' + (this.why_ && this.why_.kind)]) }
    say(['rest', +(a.T / 3600).toFixed(2), 'alone', +(w0 / 3600).toFixed(2), +(w.T / 3600).toFixed(2), 'together', +(q.T / 3600).toFixed(2)]); this.due = due; if (this.score(q) < this.score(p)) return q; this.slotsBy = by; return p
  }
  /* A plan in parts: what follows one another for fights, or for one skill. Short blocks and purchases belong to the long block after them, for which they are mostly made. [[first block, last block, kind], ..] */
  parted(p, long = 600) {
    const g = p.genes, S = p.snap, out = []; let a = 0; g.forEach((x, k) => { if (x.k !== 'do' || S[k + 1][0] - S[k][0] < long) return; const d = this.act(x.a), kind = x.a === 'AGI' ? 'AGI' : d.kind === 'combat' ? 'fight' : d.skill, z = out[out.length - 1]; if (z && z[2] === kind) z[1] = k; else out.push([a, k, kind]); a = k + 1 })
    if (out.length) out[out.length - 1][1] = g.length - 1; return out
  }
  /* The best way to money is often what has to be done later anyway: ten hours of theft for the gloves of a thief, and after that twelve hours against the Master Farmer for the seeds, whose loot nobody needs. The long steps for GP and what could
     take their place: [block of the step, first block of the later part, its main block, name], those with the most to gain first. No single change finds this */
  payers(p) {
    const g = p.genes, S = p.snap, l = []; if (!(S.length > g.length)) return l; const dt = k => S[k + 1][0] - S[k][0], parts = this.parted(p); if (parts.length < 2) return l
    const pay = g.map((x, k) => k).filter(k => g[k].k === 'do' && g[k].u[0] === 'gp' && dt(k) > Math.max(900, 0.01 * p.T)).sort((a, b) => dt(b) - dt(a)).slice(0, 6)
    for (const m of pay) for (const [a, b] of parts) { if (a <= m) continue; let c = -1; for (let k = a; k <= b; k++) if (g[k].k === 'do' && g[k].a !== 'AGI' && g[k].a !== g[m].a && !this.earns(g[k].u) && dt(k) > 900 && (c < 0 || dt(k) > dt(c))) c = k; if (c < 0) continue; const n = g.findIndex((x, k) => k >= a && x.k === 'do' && x.a === g[c].a && dt(k) > 300); if (n >= 0 && n < c) c = n; l.push([m, a, c, g[a].a + '|' + g[c].a + '|' + (c - a), Math.min(dt(m), dt(c))]) }
    return l.sort((a, b) => b[4] - a[4])
  }
  /* the step for GP m of plan p gives way to block c of a later part, for the share f of the GP, with what that part makes before it (levels, gear, food: a fight cannot do without). Later that block has less to do. Null: does not work, or takes much longer */
  repay(p, [m, a, c], f, lim = 1.06) {
    const g = p.genes, u = g[m].u, f0 = this.funds(p.snap[m][1]), { h, s, e, ...main } = g[c], q = this.clone(p), leash = this.leash; q.genes = [...g.slice(0, m), ...g.slice(a, c).map(x => ({ ...x })), { ...main, u: ['gp', u[1], f0 + f * (u[2] - f0)] }, ...(f < 1 ? [g[m]] : []), ...g.slice(m + 1)]
    this.leash = 0; try { return this.repair(q, lim * p.T, m, 300) ? q : null } finally { this.leash = leash }      // (it is behind the old plan for a long time and catches up at the end)
  }
  /* the next such change of p that was not tried yet, for a line of its own (branch) */
  funding(p) {
    const no = this.unfunded ||= new WeakMap(); for (const z of this.payers(p)) { const x = p.genes[z[0]], M = no.get(x) || new Map(); no.set(x, M); const l = M.get(z[3]) || this.rng.next() < 0.5 && [1, 0.6, 0.3] || [0.6, 1, 0.3]; M.set(z[3], l); while (l.length) { const q = this.repay(p, z, l.shift(), 1.1); if (q) return q; if (this.due && Date.now() > this.due) return null } } return null
  }
  /* Block k with variant c, whose tablets are made of what the block brings itself: Ent of its own logs, Octopus of its own fish, Mole of its own ore. What it brings is only sold otherwise, while twenty thousand tablets out of the bank ask for
     six hours of Magic Logs first. So it begins as before until there is enough of it, then the tablets are made, and the rest goes on with them: as long as they are of use (room: how much Summoning the plan still trains on purpose).
     The blocks for the place of block k, null: nothing like that */
  ownwares(p, k, c) {
    const T = this.T, SM = this.SUM, x = p.genes[k], [t0, st] = p.snap[k], D = p.snap[k + 1][0] - t0, u = x.u, a = this.act(x.a); if (!(D > 1800) || !['xp', 'have', 'gp'].includes(u[0]) || a.kind === 'combat' || !a.combos || !a.combos[c]) return null
    const a0 = this.held(st, u, x.h), r0 = this.rec(st, a, x.c || 0, this.gearFor(st, a, x.c || 0, u)), r1 = this.rec(st, a, c, this.gearFor(st, a, c, u)); if (!r0 || !r1 || !(u[2] > a0)) return null; const v = this.worth(a, r1, u) / this.worth(a, r0, u); if (!(v > 0.5)) return null
    const made = []; for (const n of r1.neg) {
      const t = r1.it[n], f = this.tabOf.indexOf(t), use = -r1.iq[n]; if (f < 0 || !(use > 0) || a.combos[x.c || 0].tabs.some(z => z[0] === t)) continue; let b = null
      for (const z of T.acts) { if (z.skill !== SM || z.kind !== 'artisan' || !z.out.length || z.out[0][0] !== t || !z.inp) continue; const own = z.inp.map(y => y[0]).find(i => this.item(r0, i) > 0); if (own === undefined) continue; const rb = this.at(this.ctx(st, z, 0, []), st), q = this.item(rb, t), m = -this.item(rb, own); if (!(q > 0) || !(m > 0)) continue; const w = m / q * use / this.item(r0, own); if (!b || w < b[0]) b = [w, z, own] }      // w: seconds of the block as it is for the tablets of one second with them
      if (b) made.push([t, use, ...b]) }
    if (!made.length) return null; const W = made.reduce((s, z) => s + z[2], 0); let d2 = D / (v + W); const gain = this.xpr(a, r1, SM) - this.xpr(a, r0, SM), room = (this.costs(p, k).room.get(SM) || 0) * 1.05; if (gain > 0 && room > 0 && !this.worth_) d2 = Math.min(d2, room / gain); if (!(d2 > 900)) return null      // (D - v * d2 seconds as before bring the material for d2 seconds with the tablets, v: how much quicker the step is with them)
    const f = 1 - v * d2 / D; if (!(f > 0.01)) return null
    return [{ ...x, u: [...u.slice(0, 2), a0 + f * (u[2] - a0), ...u.slice(3)] }, ...made.map(([t, use, , z]) => ({ k: 'do', a: z.key, c: 0, p: 1, u: ['have', t, Math.ceil(1.02 * use * d2)] })), { ...x, c, e: undefined }]
  }
  /* Block k with variant c as far as its tablets can be made of what lies in the bank and nobody needs later (31'000 Oak Logs are 15'000 times Ent): after that it goes on without them. Tablets for which there is nothing like that are made for the whole block.
     The blocks for the place of block k, null: nothing like that */
  /* the marks that variant c asks for and that nobody has found by then: a step for each of them, null: no way to them */
  scouts(st, a, c) {
    const l = []; for (const q of a.combos[c].reqs || []) { if (q[0] !== 3 || st.marks[q[1]] >= q[2] - 1e-9) continue; const z = (this.src(st, 'marks', q[1]) || []).filter(z => z[1] < 1e9 && z[2].every(y => this.has(st, y))).sort((x, y) => x[1] - y[1])[0]; if (!z) return null; l.push(this.do(z, ['marks', q[1], q[2]])) } return l
  }
  athand(p, k, c) {
    const T = this.T, SM = this.SUM, x = p.genes[k], [t0, st] = p.snap[k], D = p.snap[k + 1][0] - t0, a = this.tier(st, x.a); if (!(D > 1800) || a.kind === 'combat' || !a.combos || !a.combos[c]) return null
    const r0 = this.rec(st, a, x.c || 0, this.gearFor(st, a, x.c || 0, x.u)), r1 = this.rec(st, a, c, this.gearFor(st, a, c, x.u)); if (!r0 || !r1) return null; const v = x.u[0] === 'sec' ? 1 : this.worth(a, r1, x.u) / this.worth(a, r0, x.u), D1 = D / v; if (!(v > 0.5)) return null
    const free = i => { let m = Infinity; for (let n = k; n < p.snap.length; n++) m = Math.min(m, p.snap[n][1].items[i]); return Math.max(0, m - (this.keep[i] < 1e17 ? this.keep[i] : 0) - (this.gItem[i] ? BIG : 0)) }, l = []; let some = false
    for (const n of r1.neg) {
      const t = r1.it[n], use = -r1.iq[n]; if (this.tabOf.indexOf(t) < 0 || !(use > 0)) continue; const want = use * D1; let got = free(t); if (got > 0.98 * want) continue; const R = []
      for (const z of T.acts) { if (z.skill !== SM || z.kind !== 'artisan' || !z.out.length || z.out[0][0] !== t || !z.inp) continue; const rb = this.at(this.ctx(st, z, 0, []), st), q = rb ? this.item(rb, t) : 0; if (!(q > 0) || !z.reqs.every(y => y[0] === 2 || this.has(st, y))) continue; let m = Infinity, any = false; for (const [i] of z.inp) { const u = -this.item(rb, i) / q; if (!(u > 0) || this.mat[i] > 0) continue; any = true; m = Math.min(m, free(i) / u) } if (any && m > 0.05 * want) R.push([m, z]) }
      const all = R.reduce((s, z) => s + z[0], got); if (!(all > 0.15 * want)) { l.push({ k: 'have', t, n: want }); continue } some = true; for (const [m, z] of R.sort((y, z) => z[0] - y[0])) { if (got >= want) break; const q = Math.min(m * 0.999, want - got); got += q; l.push({ k: 'do', a: z.key, c: 0, p: 1, u: ['have', t, st.items[t] + Math.floor(got)] }) }
    } if (!some) return null
    const o = []; for (const y of l) if (y.k === 'do') o.push(y); else { const z = (this.src(st, 'item', y.t) || []).filter(z => z[1] < 1e9).sort((a, b) => a[1] - b[1])[0]; if (!z) return null; o.push(this.do(z, ['have', y.t, st.items[y.t] + Math.ceil(y.n)])) }
    const w = this.scouts(st, a, c); return w && [...w, ...o, { ...x, c, e: 1 }]
  }
  /* Block k with variant c, whose tablets cost more GP than there are, while the block itself earns GP (Bob the Farmer, a million an hour): all tablets at once ask for hours of other work for GP first. So it goes in parts, and each part pays for the tablets of the next:
     the first one as before when there is too little for half an hour, then with the tablets for as long as the GP last, and so on. The blocks for the place of block k, null: nothing like that */
  paying(p, k, c) {
    const T = this.T, x = p.genes[k], [t0, st] = p.snap[k], D = p.snap[k + 1][0] - t0, u = x.u, a = this.act(x.a); if (!(D > 3600) || !['xp', 'have', 'sec'].includes(u[0]) || a.kind === 'combat' || !a.combos || !a.combos[c]) return null; let k1 = k; while (k1 > 0 && p.genes[k1 - 1].k === 'glove') k1--      // (gloves for the whole step were bought just before it: each part buys its own)
    const r0 = this.rec(st, a, x.c || 0, this.gearFor(st, a, x.c || 0, u)), r1 = this.rec(st, a, c, this.gearFor(st, a, c, u)); if (!r0 || !r1 || !(r1.gp > 0)) return null; const v = this.worth(a, r1, u) / this.worth(a, r0, u), a0 = u[0] === 'sec' ? 0 : this.held(st, u, x.h); if (!(v > 0.5) || !(u[2] > a0)) return null
    let cost = 0; for (const n of r1.neg) {
      const t = r1.it[n], use = -r1.iq[n], G = this.glove.get(t); if (G && use > 0) { cost += use / G[2] * this.glovePrice(st, t); continue } if (this.tabOf.indexOf(t) < 0 || !(use > 0)) continue; let b = Infinity
      for (const z of T.acts) { if (z.skill !== this.SUM || z.kind !== 'artisan' || !z.out.length || z.out[0][0] !== t || !z.inp) continue; const rb = this.at(this.ctx(st, z, 0, []), st), q = rb ? this.item(rb, t) : 0; if (q > 0) b = Math.min(b, Math.max(0, -rb.gp) / q) } if (b < Infinity) cost += use * b }      // cost: GP a second for tablets and gloves
    const D1 = D / v; let gp = Math.max(0, st.gp, p.snap[k1][1].gp); if (!(cost > 0) || !(r1.gp > 0.5 * cost) || gp > 0.9 * cost * D1) return null
    const l = [], bit = Math.min(1800, D1 / 6); let left = 1; if (gp < cost * bit) { const t = Math.min(0.5 * D, (1.1 * cost * bit - gp) / Math.max(1e-9, r0.gp)); l.push([x.c || 0, t / D, x.e]); left -= t / D; gp += r0.gp * t }      // [variant, share of the block]
    while (left > 0) { let f = Math.min(left, 0.6 * gp / cost / D1); if (l.length > 6 || left - f < 0.25 * f) f = left; l.push([c, f]); left -= f; gp += (r1.gp - cost) * f * D1 } if (l.length < 2) return null; let done = 0
    return l.map(([c, f, e]) => { done += f; const end = done > 1 - 1e-9; return { ...x, c, e, u: u[0] === 'sec' ? ['sec', u[1], u[2] * f / (c === (x.c || 0) ? 1 : v), ...u.slice(3)] : end ? u : [...u.slice(0, 2), a0 + done * (u[2] - a0), ...u.slice(3)] } })
  }
  /* What a step is there for. A step that goes on in a skill whose goal is reached (Fisherman with Leprechaun to Thieving 88 where 80 is wanted) is there for the one skill in which it brings experience that the goal still wants: it ends with that (Summoning). The plan plays the
     same; but when that experience comes from somewhere else later on, the step gets shorter by itself */
  /* what a herb of the plots is worth from now on (tilth, air_), after how much of their time plan p uses and how long what they grow lies there: next to nothing while they stand idle */
  furrow(p) {
    const F = this.farm, N = p.genes.length; if (!F || !this.brews_ || !(p.snap.length > N) || !F.start.f.length) return; const E = p.snap[N][1], m = E.fm, all = F.start.f.reduce((s, x) => s + Math.max(0, E.hr - x), 0); let used = 0; for (const z of F.of.values()) for (let k = 0; k < m.n[z.j]; k++) used += z.S[k]
    const t = 0.3 * Math.min(1, Math.max(0.03, all > 0 ? (used / all - 0.25) / 0.5 : 1)); const look = () => [0, 1, 2, 3, 4, 5, 6, 7].map(n => this.hurried(E.hr * n / 8)), was = look(), l = []; let a = Infinity; for (let o = m.o; o; o = o[0]) l.push([o[6], a = Math.min(a, o[6] - o[5])]); l.reverse(); this.air_ = { t: l.map(z => z[0]), a: l.map(z => z[1]), d: Math.max(21600, 0.02 * p.T) }; const now = look()
    if (t > 1.7 * this.tilth || this.tilth > 1.7 * t || now.some((x, n) => Math.abs(x - was[n]) > 0.3)) { this.tilth = t; this.tariffs_ = this.pr_ = this.glanced_ = null }
  }
  lengthy(p) { return p.T > 360000 && p.genes.length > 60 }
  /* Steps that only run for a time, with no word of what for (stored plans are full of them: eight hours of Raw Shark, there for Summoning), end with what they are there for: the experience that the goal wants, first in their own skill, or what is missing first without them. The plan
     plays the same; but when that comes from somewhere else later on, the step gets shorter by itself, and other changes know what it is good for. least: seconds. Experience in a skill that is at 99 anyway (crested) is no reason: such an end is looked at as if it were a time */
  avow(p, least = 300, secs = 0.6) {
    if (!(p.snap.length > p.genes.length)) return p; p = this.seeded(this.untied(p)); const G = this.gXp, known = this.avowed_ ||= new WeakMap(), low = this.HP, end = Date.now() + 1000 * secs, L = []; p.genes.forEach((x, k) => { const d = p.snap[k + 1][0] - p.snap[k][0]; if (x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'sec' && !x.u[1] && x.u.length < 4 && known.get(x) !== null && d > least) L.push([d, x]) })
    if (L.length > 1) L.sort((a, b) => b[0] - a[0]); const M = L.length && this.goal.mxp.length ? new Map(this.goal.mxp) : null; for (const [, x] of L) {
      if (Date.now() > end) break; const k = p.genes.indexOf(x), was = known.get(x); known.set(x, null); if (k < 0) continue      // (mended plans have other places)
      const A = p.snap[k][1], B = p.snap[k + 1][1], a = this.act(x.a), own = a.skill, slack = Math.max(5, 0.004 * (p.snap[k + 1][0] - p.snap[k][0])), set = (v, fixes = 0) => { const y = { ...x, u: v }, q = this.clone(p); q.genes[k] = y; if (fixes) { if (!this.repair(q, p.T + slack, k, fixes)) return false } else { try { this.simulate(q, k, p.T + 6) } catch (e) { if (!(e instanceof Short)) throw e; return false } if (!(q.T <= p.T + 5)) return false } known.set(x, [v[0], v[1]]); p = q; return true }
      if (was) { const [w, i] = was, v = w === 'xp' ? B.xp[i] : w === 'mxp' ? B.mxp[i] : w === 'fill' ? B.pool[i] : w === 'marks' ? B.marks[i] : B.items[i]; if (!set([w, i, v], 12)) known.set(x, was); continue }
      if (M && a.m >= 0 && M.has(a.m) && B.mxp[a.m] > A.mxp[a.m] + 1 && set(['mxp', a.m, Math.min(B.mxp[a.m], M.get(a.m))], 12)) continue
      let z = -1, f = 0.02; const F = this.goal.fill || [], pool = s => F.some(q => q[0] === s && B.pool[s] > A.pool[s] + 1 && B.pool[s] <= q[1] + 1e-3) && set(['fill', s, B.pool[s]]); if (own >= 0 && !(G[own] > A.xp[own]) && pool(own)) continue
      for (let s = 0; s < this.nS; s++) { const g = B.xp[s] - A.xp[s], v = g > 1 && s !== low && G[s] > 0 && B.xp[s] <= G[s] + 1 ? g / G[s] + (s === own ? 1 : 0) : 0; if (v > f) { f = v; z = s } } if (z >= 0 && set(['xp', z, B.xp[z]], 12)) continue
      if (F.some(q => pool(q[0]))) continue
      const q = this.clone(p); q.genes.splice(k, 1); let w = null, ok = false; try { this.simulate(q, k) } catch (e) { if (!(e instanceof Short)) throw e; w = e } const i = w ? w.what : -1; if (!w) w = {}
      if (w.kind === 'xp' && B.xp[i] > A.xp[i] + 1) ok = set(['xp', i, B.xp[i]]); else if (w.kind === 'mxp' && B.mxp[i] > A.mxp[i] + 1) ok = set(['mxp', i, B.mxp[i]]); else if (w.kind === 'item' && B.items[i] > A.items[i] + 1e-3) ok = set(['have', i, B.items[i]]); else if (w.kind === 'marks' && B.marks[i] > A.marks[i] + 1e-3) ok = set(['marks', i, B.marks[i]]); const idle = own >= 0 && this.crested(own, A.xp[own])
      if (!ok && idle && w.kind === 'gp' && this.funds(B) > this.funds(A) + 1) ok = set(['gp', 0, this.funds(B)]); if (!ok && own >= 0 && !idle && B.xp[own] > A.xp[own] + 1) set(['xp', own, B.xp[own]])
    } return p
  }
  /* more than x experience in skill s is of no use: it is at 99, and the goal asks for no more */
  crested(s, x) { return x >= this.X(99) - 1 && !(this.gXp[s] > x) }
  /* steps that end at such experience end after the time that they take */
  untied(p) {
    const l = p.genes.flatMap((x, k) => x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'xp' && !x.pin && this.crested(x.u[1], p.snap[k][1].xp[x.u[1]]) ? [k] : []); if (!l.length) return p
    const as = (p, l) => { const q = this.clone(p); for (const k of l) q.genes[k] = { ...q.genes[k], u: ['sec', 0, p.snap[k + 1][0] - p.snap[k][0]] }; try { this.simulate(q, l[0], p.T + 6); return q.T <= p.T + 5 ? q : null } catch (e) { if (!(e instanceof Short)) throw e; return null } }
    const q = as(p, l); if (q) return q; for (const k of l) p = as(p, [k]) || p; return p
  }
  serves(p) {
    if (!(p.snap.length > p.genes.length)) return p; const G = this.gXp, no = this.aimed_ ||= new WeakSet(); let low = null
    for (let k = 0; k < p.genes.length; k++) {
      const x = p.genes[k], u = x.u; if (x.k !== 'do' || x.a === 'AGI' || no.has(x) || p.snap[k + 1][0] - p.snap[k][0] < 60) continue
      if (u[0] !== 'goal' && this.earns(u)) {      // for money, but some of it is never spent: it is there for the experience, as far as the goal wants that
        no.add(x); const a = p.snap[k], b = p.snap[k + 1], wants = z => z >= 0 && G[z] > 0 && b[1].xp[z] > a[1].xp[z] + 1 && b[1].xp[z] <= G[z] + 1; let s = u[0] === 'sec' && u[3] === 'xp' ? u[4] : this.act(x.a).skill; if (!wants(s) && wants(this.SUM)) s = this.SUM; const top = G[s]; if (this.act(x.a).kind === 'combat' || !(top > 0) || !(b[1].xp[s] > a[1].xp[s] + 1) || b[1].xp[s] > top + 1) continue; if (!low) { low = new Float64Array(p.genes.length + 2).fill(Infinity); for (let n = p.genes.length; n >= 0; n--) low[n] = Math.min(low[n + 1], this.funds(p.snap[n][1]) - (this.goal.gp || 0)) }
        if (!(low[k + 1] > 0.15 * (this.funds(b[1]) - this.funds(a[1])))) continue; const y = { ...x, u: ['xp', s, b[1].xp[s]] }, q = this.clone(p); q.genes[k] = y; let ok = false; try { this.simulate(q, k, p.T + 6); ok = q.T <= p.T + 5 } catch (e) { if (!(e instanceof Short)) throw e } if (ok) { p = q; no.add(y) } continue
      }
      const s = u[0] === 'xp' ? u[1] : u[0] === 'sec' && !u[1] && u[3] === 'xp' ? u[4] : -1; if (s < 0) continue; no.add(x)
      const A = p.snap[k][1].xp, B = p.snap[k + 1][1].xp, top = G[s]; if (!(top > 0) || !(B[s] > top + 1)) continue; let z = -1; for (let i = 0; i < this.nS; i++) if (i !== s && i !== this.HP && B[i] > A[i] + 1 && G[i] > B[i] + 1 && (z < 0 || i === this.SUM || z !== this.SUM && B[i] - A[i] > B[z] - A[z])) z = i; if (z < 0) continue
      const y = { ...x, u: ['xp', z, B[z]] }, l = A[s] < top - 1 ? [{ ...x, u: ['xp', s, top + 1e-3] }, y] : [y], q = this.clone(p); q.genes.splice(k, 1, ...l); let ok = false; try { this.simulate(q, k, p.T + 6); ok = q.T <= p.T + 5 } catch (e) { if (!(e instanceof Short)) throw e } if (ok) { p = q; no.add(y); k += l.length - 1 }
    } return p
  }
  /* seconds step k takes together with what its materials took, as far as they were made or gathered on purpose: half an hour of the Farming Potion is two days of Snape Grass */
  outlay(p, k) { const x = p.genes[k], A = p.snap[k], B = p.snap[k + 1]; let t = B[0] - A[0]; if (x.k === 'do' && x.a !== 'AGI' && t > 1) for (const [i] of this.act(x.a).inp || []) { const n = A[1].items[i] - B[1].items[i]; if (!(n > 0)) continue; const c = this.costof(p, i), l = p.cost_.by.get(i); if (!l || !(c < Infinity)) continue; let m = 0; for (const b of l) if (b < k) m += p.snap[b + 1][1].items[i] - p.snap[b][1].items[i]; t += c * Math.min(n, Math.max(0, m)) } return t }
  /* Steps that make the same thing (tablets of the same kind, from what is left of eight kinds of fish) come together, right before the last of them, as long as nothing in between uses it, and the same recipe twice becomes one step: for the player that is one line. The plan gets no longer */
  rally(p) {
    const turn = (g, k) => { const q = this.clone(p); q.genes = g; try { this.simulate(q, k, p.T + 2) } catch (e) { if (!(e instanceof Short)) throw e; return false } if (!(q.T <= p.T + 1) || this.score(q) > this.score(p) + 1e-6) return false; p = q; return true }, busy = k => p.genes[k].k !== 'do' || p.snap[k + 1][0] - p.snap[k][0] > 0.5
    for (let k = p.genes.length - 2; k >= 0; k--) {
      const G = p.genes, i = this.crafts(G[k]); if (i < 0) continue; let j = k + 1, far = false; while (j < G.length && this.crafts(G[j]) !== i && !(p.uses[j] && p.uses[j].includes(i))) far = busy(j++) || far; if (far && j < G.length && this.crafts(G[j]) === i) turn([...G.slice(0, k), ...G.slice(k + 1, j), G[k], ...G.slice(j)], k)
    }
    for (let k = 0; k < p.genes.length - 1; k++) {
      const G = p.genes, i = this.crafts(G[k]); if (i < 0) continue; let j = k + 1; while (j < G.length && this.crafts(G[j]) === i) j++; if (j < k + 2) continue; const m = new Map(), key = x => x.a + '|' + (x.c || 0); for (let b = k; b < j; b++) { const x = G[b], n = p.snap[b + 1][1].items[i] - p.snap[b][1].items[i], z = m.get(key(x)); if (z) z[1] += n; else m.set(key(x), [x, n]) }
      if (m.size < j - k) { let n = p.snap[k][1].items[i]; const l = [...m.values()].filter(z => z[1] > 1e-6).map(([x, d], b, l) => ({ ...x, u: ['have', i, b === l.length - 1 ? G[j - 1].u[2] : n += d] })); if (turn([...G.slice(0, k), ...l, ...G.slice(j)], k)) j = k + l.length } k = j - 1
    } return p
  }
  /* steps of less than two minutes that save less than they count are left out, one after the other. past: those that stay, at which length of the plan */
  crumbly(p, secs = 0.5, past = this.crumbs_ ||= new WeakMap()) {
    const end = Date.now() + 1000 * secs; p = this.rally(p); for (let k = 0; k < p.genes.length && Date.now() < end; k++) {
      const x = p.genes[k]; if (x.k !== 'do' || x.a === 'AGI' || x.pin || !(p.snap[k + 1][0] - p.snap[k][0] < 120) || Math.abs(past.get(x) / p.T - 1) < 0.03) continue; past.set(x, p.T); const q = this.clone(p); q.genes = p.genes.filter((_, j) => j !== k); if (this.repair(q, p.T + 120, k, 40) && this.score(q) < this.score(p) - 1e-6) { p = q; k-- }
    } return p
  }
  /* step x with variant c uses up tablets that have several recipes with one search for all of them (medley) */
  blended(x, c) { const K = this.blends_, a = this.act(x.a), l = a.kind === 'combat' ? (this.vars[c].fam || []).map(f => this.T.cfam[f].i) : a.combos && a.combos[c] ? a.combos[c].tabs.map(z => z[0]) : []; return !!K && l.some(i => K.has(i)) }
  /* What has several recipes (Devil: of Topaz, Sapphire, Ruby, Emerald or Diamond) and is made after one of them only, while the search for that one thing brings the others for nothing: as much as possible is made of what is left over of those, each recipe in a block of its own, and so
     much less of the one is gathered, the longest search first. Left over: what nothing in the plan uses any more. vain: the blocks that were tried, at which length of the plan */
  medley(p, end = Infinity, vain = this.mixed_ ||= new WeakMap()) {
    const T = this.T, K = this.kin_ ||= new Map(), dur = b => p.snap[b + 1][0] - p.snap[b][0], uses = (st, b, c, i, mx) => { const r = this.at(this.ctx(st, b, c, []), st), q = r ? mx ? r.mxp : this.item(r, i) : 0; return q > 0 ? r.neg.map(n => [r.it[n], -r.iq[n] / q]) : null }      // uses: what one piece takes (or one point of mastery, when that is what the step is for)
    while (Date.now() < end) {
      let top = null; for (let k = 0; k < p.genes.length; k++) {
        const x = p.genes[k], u = x.u, mx = x.k === 'do' && u[0] === 'mxp'; if (x.k !== 'do' || x.a === 'AGI' || u[0] !== 'have' && !mx || Math.abs(vain.get(x) / p.T - 1) < 0.03) continue; const a = this.act(x.a); if (a.kind !== 'artisan' || !a.out.length || mx && a.m !== u[1]) continue; const i = mx ? a.out[0][0] : u[1]; if (a.out[0][0] !== i) continue
        if (!K.has(i)) K.set(i, T.acts.filter(b => b.key && T.tiers[b.key] && b.kind === 'artisan' && b.out.length && b.out[0][0] === i && b.inp && b.inp.length)); if (K.get(i).length < 2 && !x.h) continue
        const st = p.snap[k][1], N = mx ? p.snap[k + 1][1].mxp[u[1]] - st.mxp[u[1]] : p.snap[k + 1][1].items[i] - st.items[i], own = N > 1 ? uses(st, this.tier(st, x.a), x.c || 0, i, mx) : null; if (!own) continue
        for (const [j, w] of own) for (let b = k - 1; b >= 0; b--) { const y = p.genes[b]; if (y.k !== 'do' || y.a === 'AGI' || y.u[0] !== 'have' || y.u[1] !== j || !(p.snap[b + 1][1].items[j] > p.snap[b][1].items[j] + 1e-9)) continue; if (dur(b) > 600 && !(top && top.t >= dur(b))) top = { t: dur(b), k, g: b, m: j, per: w, own, N, i, mx }; if (p.snap[b][1].items[j] < 1) break }
      } if (!top) break; const { k, g, m, per, own, N, i, mx } = top, x = p.genes[k], a = this.act(x.a), st = p.snap[k][1], w0 = x.u[1], S0 = mx ? st.mxp[w0] : st.items[i]; vain.set(x, p.T)
      const low = Float64Array.from(p.snap[p.genes.length][1].items); for (const [j, n] of this.goal.items) low[j] -= n; for (let b = p.genes.length - 1; b >= k; b--) { const z = p.snap[b][1].items; for (let j = 0; j < low.length; j++) if (z[j] < low[j]) low[j] = z[j] }
      const G = p.snap[g + 1][1].items[m] - p.snap[g][1].items[m], name = a.combos ? a.combos[x.c || 0].name : '', L = []; for (const b of K.get(i)) { if (b.key === x.a || mx && b.m !== w0 || !b.reqs.every(q => this.has(st, q))) continue; const c = name && b.combos ? Math.max(0, b.combos.findIndex(z => z.name === name)) : 0, w = uses(st, b, c, i, mx); if (!w) continue; const z = w.filter(q => !own.some(o => o[0] === q[0])); if (z.length !== 1 || z[0][0] === m || L.some(o => o.j === z[0][0])) continue; const [j, v] = z[0]; L.push({ b, c, j, v, left: Math.max(0, low[j]), by: Math.max(0, p.snap[g + 1][1].items[j] - p.snap[g][1].items[j]) }) }
      if (x.h && Math.min(low[m], this.heldof(st, m)) > 0.02 * N * per) L.unshift({ b: a, c: x.c || 0, j: m, v: per, left: Math.min(low[m], this.heldof(st, m)), by: 0 });      // (its own recipe from the old stock: only what steps for money use up has to be new, and the repair brings that back)
      const made = f => L.reduce((n, z) => n + Math.max(0, z.left - (1 - f) * z.by) / z.v, 0); if (!(made(1) > 0.02 * N)) continue; let lo = 0, hi = 1; if (G > Math.min(N, made(0)) * per) { for (let t = 0; t < 40; t++) { const f = (lo + hi) / 2; if ((1 - f) * G > Math.min(N, made(f)) * per) lo = f; else hi = f } } else hi = 0      // hi: the share of the search that is still needed
      const l = []; let n = S0; for (const z of L) { const y = Math.min(S0 + N - n, Math.max(0, z.left - (1 - hi) * z.by) / z.v); if (y > 0.01 * N) l.push({ k: 'do', a: z.b.key, c: z.c, p: 1, u: [x.u[0], w0, n += y] }) } if (!l.length) continue
      const q = this.clone(p), y = p.genes[g]; q.genes = p.genes.slice(); q.genes.splice(k, 1, ...l, ...n < S0 + N - 1e-6 ? [x] : []); if (hi > 0.01) q.genes[g] = { ...y, u: ['have', m, y.u[2] - (1 - hi) * G] }; else q.genes.splice(g, 1); for (const z of l) vain.set(z, p.T); if (this.repair(q, p.T, g, 40) && this.score(q) < this.score(p) - 1e-6) p = q
    } return p
  }
  /* What has several recipes (Bear: eight herbs) is made after the one that is the cheapest by price. A price does not know that a later block waits for the same herb, nor that another one grows on the plots meanwhile. So the others are played, six of them at most, the cheapest first, where most
     hangs on it first: what was gathered for the old recipe alone is left away, and the repair must not choose again (pinned_). tried: the blocks that were looked at, at which length of the plan. unforged_: there are more, the time was up */
  reforge(p, secs = 1, tried = this.reforged_ ||= new WeakMap()) {
    const T = this.T, K = this.kin_ ||= new Map(), end = Date.now() + 1000 * secs; this.unforged_ = false; if (!(p.snap.length > p.genes.length)) return p; for (;;) {
      const g = p.genes, S = p.snap, uses = (st, b, c, i) => { const r = this.at(this.ctx(st, b, c, []), st), q = r ? this.item(r, i) : 0; return q > 0 ? r.neg.map(n => [r.it[n], -r.iq[n] / q]) : null }; let top = null, n = 0; for (let k = 0; k < g.length; k++) {
        const x = g[k]; if (x.k !== 'do' || x.a === 'AGI' || Math.abs(p.T / tried.get(x) - 1) < 0.03) continue; const a = this.act(x.a), [w, to] = x.u[0] === 'sec' ? x.u.slice(3) : x.u; if (a.kind !== 'artisan' || !a.out.length || w !== 'have' && w !== 'mxp') continue; const i = a.out[0][0]; if (w === 'have' ? to !== i : to !== a.m) continue
        if (!K.has(i)) K.set(i, T.acts.filter(b => b.key && T.tiers[b.key] && b.kind === 'artisan' && b.out.length && b.out[0][0] === i && b.inp && b.inp.length)); if (K.get(i).length < 2) continue; const st = S[k][1], own = uses(st, this.tier(st, x.a), x.c || 0, i); if (!own) continue
        let t = S[k + 1][0] - S[k][0]; for (const [m] of own) { let q = st.items[m] - S[k + 1][1].items[m]; for (let b = k - 1; b >= 0 && q > 1e-6; b--) { const y = g[b], d = S[b + 1][1].items[m] - S[b][1].items[m]; if (y.k === 'do' && y.a !== 'AGI' && y.u[0] === 'have' && y.u[1] === m && d > 0) { t += (S[b + 1][0] - S[b][0]) * Math.min(1, q / d); q -= d } } }
        if (t > 60) { n++; if (!(top && top.t >= t)) top = { t, k, x, i, own, mx: w === 'mxp' ? to : -1 } }
      } if (!top) break; if (Date.now() >= end) { this.unforged_ = true; break } const { k, x, i, own, mx } = top, a = this.act(x.a), st = S[k][1], N = S[k + 1][1].items[i] - st.items[i], name = a.combos ? a.combos[x.c || 0].name : '', L = []; tried.set(x, p.T)
      for (const b of K.get(i)) { if (b.key === x.a || mx >= 0 && b.m !== mx || !b.reqs.every(q => this.has(st, q))) continue; const c = name && b.combos ? Math.max(0, b.combos.findIndex(z => z.name === name)) : 0, w = uses(st, b, c, i); if (!w) continue; let v = 0; for (const [j, q] of w) if (!own.some(z => z[0] === j)) { const m = q * N - (this.leaf[j] && this.farm !== null ? this.plotted(st, j, S[k][0]) : st.items[j]); if (m > 0) v += this.fairly(p, st, j, m) } L.push([v, b, c, w]) }
      let best = null; for (const [, b, c, w] of L.sort((a, b) => a[0] - b[0]).slice(0, 6)) {
        const y = { ...x, a: b.key, c }, l = g.slice(), gone = new Set(); delete y.h; let from = k; for (const [m] of own) { let q = st.items[m] - S[k + 1][1].items[m]; if (!(q > 1e-9) || w.some(z => z[0] === m)) continue; const R = []; for (let b = k - 1; b >= 0 && q > 1e-9; b--) { const z = l[b], d = S[b + 1][1].items[m] - S[b][1].items[m]; if (z.k !== 'do' || z.a === 'AGI' || z.u[0] !== 'have' || z.u[1] !== m || !(d > 0)) continue; const t = Math.min(q, d); R.push([b, d, t]); q -= t } let sum = 0; for (const [b, d, t] of R.reverse()) { sum += t; from = b < from ? b : from; if (d - t < 0.01 * d) gone.add(b); else l[b] = { ...l[b], u: ['have', m, l[b].u[2] - sum] } } }
        l[k] = y; const q = this.clone(p); q.genes = l.filter((_, n) => !gone.has(n)); this.pinned_ = y; try { if (this.repair(q, best ? best.T : p.T, from, 60) && this.score(q) < this.score(best || p) - 1e-6) { best = q; tried.set(y, q.T) } } finally { this.pinned_ = null } if (Date.now() > end + 500) break
      } if (best) p = best
    } return p
  }
  /* step x with other tablets, all else (potion, gloves, consumables) as it is: the variant whose own list tabs() takes. The step itself when there is none */
  likewise(x, tabs) { const same = (y, z) => JSON.stringify(y) === JSON.stringify(z), a = this.act(x.a), c = a.combos && a.combos[x.c || 0]; if (!c) return x; const n = a.combos.findIndex(y => tabs(y) && same(y.pot, c.pot) && y.gl === c.gl && same(y.cons, c.cons) && (y.bf || 0) === (c.bf || 0)); return n >= 0 ? { ...x, c: n, e: undefined } : x }
  /* The quickest way to n pieces of item i from block k of plan p on, as it plays (its mastery grows, and the chance with it), with the tablets of step x where the action has them: [seconds, block, state after it], null: no way */
  quarry(p, k, i, n, x) {
    const own = (this.act(x.a).combos?.[x.c || 0]?.tabs || []).map(t => t[0]).join(), S = p.snap; this.glance(p, k); let m = null; for (const z of (this.src(S[k][1], 'item', i) || []).filter(z => z[1] < 1e9).sort((a, b) => a[1] - b[1]).slice(0, 8)) {
      const y = this.likewise(this.do(z, ['have', i, n]), c => c.tabs.length && c.tabs.map(t => t[0]).join() === own), q = this.clone(p); q.genes = [...p.genes.slice(0, k), { ...y, e: 1 }]; try { this.simulate(q, k, Infinity) } catch (e) { if (!e.kind) throw e } const t = q.snap[k + 1] ? q.snap[k + 1][0] - q.snap[k][0] : Infinity; if (t < (m ? m[0] : Infinity)) m = [t, y, q.snap[k + 1][1]] } return m
  }
  /* More experience for Summoning at the end of plan p than the goal asks for, though nothing trains it on purpose: fewer tablets in one of the long steps (it goes on without them), or less of a step for money that has tablets, first where that saves the most (what the tablets cost, the time less the
     GP it brings). So tablets that were put into another step take the place of the dearest ones there were. The experience that recipes later on ask for stays. Returns the best plan */
  curb(p, secs = 1, limit = 1.03) {
    const SM = this.SUM, top = this.gXp[SM], end = Date.now() + 1000 * secs, over = q => q.snap[q.genes.length][1].xp[SM] - top; if (SM < 0 || !(top > 0) || !(p.snap.length > p.genes.length) || !(over(p) > 0.003 * top)) return p; const no = new Set(), was = this.curbs_, bold = this.bold; this.curbs_ = true; this.bold = false; let seen = false; try { for (let r = 0; r < 6 && Date.now() < end; r++) {
      const N = p.genes.length, S = p.snap, g = p.genes, n = over(p), need = new Float64Array(N + 1), L = []; if (!(n > 0.003 * top)) break; for (let k = N - 1, m = 0; k >= 0; k--) { const x = g[k]; if (x.k === 'do' && x.a !== 'AGI' && S[k + 1][0] - S[k][0] > 1) { const a = this.act(x.a); if (a.skill === SM) for (const z of a.reqs || []) if (z[0] === 0 && z[1] === SM) m = Math.max(m, z[2]) } need[k] = m }
      for (let k = 0; k < N; k++) {
        const x = g[k], D = S[k + 1][0] - S[k][0]; if (x.k !== 'do' || x.a === 'AGI' || !(D > 600) || no.has(x)) continue; const a = this.act(x.a), c = a.combos && a.combos[x.c || 0]; if (a.kind === 'combat' || a.skill === SM || !c || !c.tabs.length || this.bare(p, k) >= 0) continue; const made = S[k + 1][1].xp[SM] - S[k][1].xp[SM]; if (!(made > 1000)) continue; let slack = n; for (let j = k + 1; j < N; j++) if (need[j] > 0) slack = Math.min(slack, S[j][1].xp[SM] - need[j]); if (!(slack > 1000)) continue
        const f = Math.min(1, slack / made), used = c.tabs.map(z => [z[0], S[k][1].items[z[0]] - S[k + 1][1].items[z[0]]]).filter(z => z[1] > 1), money = x.h || x.u[0] === 'gp' || x.u[0] === 'sec' && x.u[1] === 1; this.glance(p, k); seen = true; const cost = this.costs(p, k); let save = 0; for (const [i, q] of used) save += f * q * this.price_(p, cost, i, q); if (used.length) L.push([save, k, f, false, used]); if (money) L.push([save + f * (D - (this.funds(S[k + 1][1]) - this.funds(S[k][1])) * cost.gp), k, f, true, used])
      }
      L.sort((a, b) => b[0] - a[0]); let won = null; for (const [w, k, f, brief, used] of L.slice(0, 3)) {
        if (Date.now() > end || !(w > 0)) break; const x = g[k], G = g.slice(); let k0 = k; if (brief) G[k] = f > 0.99 ? null : { ...x, u: x.u[0] === 'gp' ? ['gp', x.u[1], this.funds(S[k][1]) + (1 - f) * (this.funds(S[k + 1][1]) - this.funds(S[k][1]))] : x.u[0] === 'sec' ? [...x.u.slice(0, 2), x.u[2] * (1 - f), ...x.u.slice(3)] : ['sec', 1, (1 - f) * (S[k + 1][0] - S[k][0])] }; else G[k] = { ...x, e: 1 }
        for (const [i, m] of used) { let d = f * m; for (let j = k - 1; j >= 0 && d > 1; j--) { const y = G[j]; if (!y || y.k !== 'do' || y.u[0] !== 'have' || y.u[1] !== i) continue; const got = S[j + 1][1].items[i] - S[j][1].items[i], t = Math.min(d, got); if (!(t > 0)) continue; d -= t; k0 = Math.min(k0, j); G[j] = t > got - 1 ? null : { ...y, u: ['have', i, y.u[2] - t, ...y.u.slice(3)] } } }
        const q = this.clone(p); q.genes = G.filter(y => y); no.add(x); if (!this.repair(q, limit * p.T, k0, 120)) continue; let y = this.excess(q, 0.4); if (this.score(y) >= this.score(p)) y = this.vend(y, 0.4); if (this.score(y) < this.score(p) - 1e-6) { won = y; break }
      } if (!won) { if (!L.some(z => z[0] > 0 && !no.has(g[z[1]]))) break; continue } p = won
    } } finally { this.curbs_ = was; this.bold = bold; if (seen) this.look(p) } return p
  }
  /* What later steps bring beside what they are for makes earlier ones longer than they have to be: a fight for Ranged 99 brings Slayer, and the fights for Slayer before it go on as if it did not. Every goal skill with more at the end than asked for (Summoning: curb): the
     steps that are there for it get shorter (lessen). What did not help is not tried again until the plan has another length or there is clearly more too much. Returns the best plan */
  surfeit(p, secs = 1) {
    const end = Date.now() + 1000 * secs, no = this.surfeit_ ||= new Map(), G = this.goal.xp.map(z => z[0]).filter(s => s !== this.SUM && this.gXp[s] > 0); if (!G.length) return p
    for (let n = 0, more = true; more && n < 8; n++) { more = false; const B = p.snap[p.genes.length][1].xp, l = G.map(s => [s, B[s] - this.gXp[s]]).filter(([s, x]) => { const z = no.get(s); return x > 2e-3 * this.gXp[s] && !(z && Math.abs(z[0] / p.T - 1) < 0.004 && x < 1.3 * z[1]) }).sort((a, b) => b[1] / this.gXp[b[0]] - a[1] / this.gXp[a[0]])
      for (const [s, x] of l) { if (Date.now() > end) return p; const q = this.lessen(p, p.T - 1, s, 60); if (q) { p = q; more = true; break } no.set(s, [p.T, x]) } }
    return p
  }
  /* More experience of skill s at the end of plan p than the goal asks for: the steps that are there for it get shorter, the last ones first. A step that ends at a level does that by itself, but only for what comes before it, and one for a fixed time (it earns money as well) never does: tablets in
     another step then looked like no gain at all. What a tablet or a recipe later on asks for (need) stays. Returns the plan if it is better than p, else null */
  lessen(p, limit = p.T - 1, s = this.SUM, fixes = 40) {
    const N = p.genes.length, top = this.gXp[s]; let n = p.snap[N] ? p.snap[N][1].xp[s] - top : 0; if (!(top > 0) || !(n > 1000) || !(n > 5e-4 * top)) return null; const g = p.genes.slice(), mine = x => s === this.SUM ? this.rehearses(x) : x.k === 'do' && x.a !== 'AGI' && (x.u[0] === 'xp' && x.u[1] === s || x.u[0] === 'sec' && x.u[3] === 'xp' && x.u[4] === s); let need = 0, k0 = -1
    for (let k = N - 1; k >= 0 && n > 1; k--) {
      const x = g[k]; if (x.k !== 'do' || x.a === 'AGI') continue; const a = this.act(x.a); if (!mine(x)) { if (p.snap[k + 1][0] - p.snap[k][0] > 1) { if (a.skill === s) for (const z of a.reqs || []) if (z[0] === 0 && z[1] === s) need = Math.max(need, z[2]); if (s === this.SUM && a.combos && a.kind !== 'combat' && x.c && this.bare(p, k) < 0) for (const z of a.combos[x.c].tabs) need = Math.max(need, this.X(z[2])) } continue }
      const A = p.snap[k][1].xp[s], B = p.snap[k + 1][1].xp[s], made = B - A, d = Math.min(n, made, B - need); if (!(made > 1) || !(d > 1)) continue; let f = 1 - d / made; n -= d; k0 = k; const D = p.snap[k + 1][0] - p.snap[k][0], a0 = p.snap[k][1].items, b0 = p.snap[k + 1][1].items, found = []; for (const [i, q] of this.goal.items) { const got = b0[i] - a0[i]; if (!(got > 1e-6) || a0[i] > q - 1e-6 || p.snap[N][1].items[i] - q >= d / made * got - 1e-9) continue; const m = this.quarry(p, k, i, q, x); if (!m || !(m[0] < 0.9 * D * (q - a0[i]) / got)) continue; found.push(m[1]); f = Math.max(0, f - Math.max(0, m[2].xp[s] - A) / made) }
      if (found.length) g.splice(k, 1, ...found, ...f < 0.01 ? [] : [{ ...x, u: x.u[0] === 'sec' ? [...x.u.slice(0, 2), x.u[2] * f, ...x.u.slice(3)] : [...x.u.slice(0, 2), B - d, ...x.u.slice(3)] }]); else if (f < 0.01) g.splice(k, 1); else g[k] = { ...x, u: x.u[0] === 'sec' ? [...x.u.slice(0, 2), x.u[2] * f, ...x.u.slice(3)] : [...x.u.slice(0, 2), x.u[2] >= top - 1 ? B - d : x.u[2] - d, ...x.u.slice(3)] }
    } if (k0 < 0) return null; const q = this.clone(p); q.genes = g; return this.repair(q, limit, k0, fixes) && this.score(q) < this.score(p) - 1e-6 ? q : null
  }
  /* A skill whose long steps have no tablet yet when Summoning has as much experience as in from (burning logs: only Devil, from level 90 on), while the goal takes Summoning that far anyway: [the experience for that level, all its long steps, seconds of them that come too early,
     the tablet, seconds of all, the first of them], the skill with the most hours. null: none that counts */
  premature(p, from) {
    const SM = this.SUM, top = this.gXp[SM], need = this.lowtab_ ||= new Map(), by = new Map(); p.genes.forEach((x, k) => {
      const d = p.snap[k + 1][0] - p.snap[k][0]; if (x.k !== 'do' || x.a === 'AGI' || !(d > 600) || this.rehearses(x)) return; const a = this.act(x.a), s = a.skill; if (a.kind === 'combat' || a.kind === 'course' || s === SM) return
      if (!need.has(s)) { let m = [Infinity, -1]; for (const b of this.T.acts) if (b.skill === s && b.kind !== 'combat') for (const c of b.combos || []) if (c.tabs && c.tabs.length === 1 && c.tabs[0][2] < m[0]) m = [c.tabs[0][2], c.tabs[0][0]]; need.set(s, m[0] < 1e9 ? [this.X(m[0]), m[1]] : [Infinity, -1]) }
      const g = by.get(s) || [need.get(s)[0], new Set(), 0, need.get(s)[1], 0, k]; g[1].add(x); if (p.snap[k][1].xp[SM] < g[0] - 1) g[2] += d; g[4] += d; by.set(s, g) }); let b = null; for (const g of by.values()) if (g[0] <= top && g[4] > 0.04 * p.T && g[0] > from + 1 && !(b && b[4] >= g[4])) b = g; return b
  }
  /* A line for a plan that trains Summoning for long: everything else first, then the training up to the level of such a skill, then its steps, now with the tablet, and what is left of the training at the end. What the long training found by the way for the goal (the Ancient
     Ring of Skills) is found on purpose before it, by the action that takes the least when it is played (its mastery counts) */
  /* the blocks l without purchases that ask for more than xp in Summoning or another skill (its cape); those that are a goal come at the end */
  aloft(l, xp, SM = this.SUM) {
    const G = this.goal, high = x => { const q = x.k === 'buy' ? this.T.boosts[x.g].reqs : x.k === 'item' ? this.shop.get(x.i)?.[3] : null; return !!q && q.some(z => z[0] === 0 && z[1] === SM && z[2] > xp) }, H = l.filter(high); if (!H.length) return l
    return [...l.filter(x => !H.includes(x)), ...H.filter(x => x.k === 'item' ? this.gItem[x.i] : (G.own || []).includes(x.g) || (G.buy || []).includes(x.g))]
  }
  cleft(p, secs = 2) {
    const SM = this.SUM, S = p.snap, L = [], W = []; p.genes.forEach((x, k) => { if (this.rehearses(x) && S[k + 1][0] - S[k][0] > 600) W.push(k) }); if (!W.length) return null; const b = this.premature(p, S[W[0]][1].xp[SM]), F = []; let sk = -1, lv = 0; if (b) { sk = this.act(p.genes[b[5]].a).skill; lv = S[b[5]][1].xp[sk] + 1 } const asks = x => { const rq = x.k === 'buy' ? this.T.boosts[x.g].reqs : x.k === 'item' ? this.shop.get(x.i)?.[3] : x.k === 'do' && x.a !== 'AGI' ? this.act(x.a).reqs : null; return !!rq && rq.some(q => q[0] === 0 && q[1] === sk && q[2] > lv) }; p.genes.forEach((x, k) => { if (W.includes(k)) return; if (b && (b[1].has(x) || k > b[5] && asks(x))) F.push(x); else L.push(x) })      // F: the long steps of that skill, and what asks for a level they bring (its cape)
    let gain = b ? b[2] : 0; if (b) for (const k of W) if (k < b[5]) { const [t, s] = S[k], [t2, s2] = S[k + 1], over = s2.xp[SM] - Math.max(s.xp[SM], b[0]); if (over > 0) gain += (t2 - t) * over / (s2.xp[SM] - s.xp[SM]) }      // too early, or training further than that before them
    const w = p.genes[W.reduce((a, k) => S[k + 1][0] - S[k][0] > S[a + 1][0] - S[a][0] ? k : a)], as = x => ({ ...w, u: ['xp', SM, x], e: undefined, h: undefined, piece: undefined }), R = [], end = Date.now() + 1000 * secs
    for (const [i, n] of this.goal.items) {
      const k = W.find(k => S[k][1].items[i] < n - 1e-6 && S[k + 1][1].items[i] >= n - 1e-6); if (k === undefined) continue; const m = this.quarry(p, k, i, n, w); if (m) { R.push(m[1]); gain += Math.max(0, W.reduce((t, k) => t + S[k + 1][0] - S[k][0], 0) - m[0]) }
    } if (!(gain > 0.04 * p.T)) return null
    const q = this.clone(p); q.genes = [...L, ...R, ...b ? [as(b[0])] : [], ...F.map(x => { if (!b[1].has(x)) return x; const c = this.act(x.a).combos?.[x.c || 0]; return c && !c.tabs.length || x.e ? this.likewise(x, y => y.tabs.length === 1 && y.tabs[0][0] === b[3]) : x }), as(this.gXp[SM])]; q.genes = this.aloft(q.genes, Math.max(b ? b[0] : 0, S[W[0]][1].xp[SM])); const k0 = p.genes.findIndex((x, k) => q.genes[k] !== x), bold = this.bold; this.bold = true; let ok; try { ok = this.repair(q, 1.3 * p.T, Math.max(0, k0), 900) } finally { this.bold = bold; this.look(p) } if (!ok) return null
    return this.forgo(this.excess(this.medley(q, Math.max(end, Date.now() + 800)), Math.max(0.3, Math.min(0.5, (end - Date.now()) / 2000))), Math.max(0.4, Math.min(0.8, (end - Date.now()) / 1000)), () => {}).p
  }
  /* Plan q right after a great change to p (tablets for 42 hours of Bob the Farmer): what is of no use any more goes, the money comes from where it comes by the way now, what can be left out is. As soon as it is better than p that is enough, and what stays far behind is given up */
  amends(q, p, big) {
    const s = this.score(p) - 1e-6; let y = this.excess(q, big ? 1.5 : 0.3); if (this.score(y) < s) return y; if (big && this.score(y) < 1.05 * s) { y = this.vend(y, 1.5); if (this.score(y) < s) return y } return !big || this.score(y) < 1.03 * s ? this.forgo(y, big ? 0.8 : 0.5, () => {}).p : y
  }
  /* A long step without tablets (four hours of Raw Shark for GP right at the start) in front of others of the same skill that have some: the larger part of it goes behind the place where tablets for this skill are used for the first time, and uses them, so
     its time trains Summoning as well. Only what is needed until then stays where it is. The plan is longer at first, by what is still made for the old order (see amends) */
  bide(p, secs = 3) {
    const SM = this.SUM, G = this.gXp, end = Date.now() + 1000 * secs, no = this.bided_ ||= new WeakMap(); if (SM < 0 || !(G[SM] > 0) || !(p.snap.length > p.genes.length)) return p; const S = p.snap, g = p.genes, dur = k => S[k + 1][0] - S[k][0], fam = (x, k) => { const z = x.k === 'do' && x.a !== 'AGI' && this.act(x.a), c = z && z.kind !== 'combat' && z.combos && z.combos[x.c || 0]; return c && c.tabs && c.tabs.length && this.bare(p, k) < 0 ? c : null }
    const least = Math.max(900, 0.008 * p.T), later = new Map(), L = []; for (let k = g.length - 1; k >= 0; k--) {
      const x = g[k]; if (x.k !== 'do' || x.a === 'AGI' || !(dur(k) > 1)) continue; const a = this.act(x.a); if (a.kind === 'combat' || a.skill === SM) continue; const c = fam(x, k); if (c) { const m = later.get(a.skill) || new Map(); later.set(a.skill, m); m.delete(c.name); m.set(c.name, k); continue }
      const u = x.u, own = u[0] === 'xp'; if (!(dur(k) > least) || !(this.earns(u) || u[0] === 'sec' || own) || !later.has(a.skill)) continue; for (const [name, j] of [...later.get(a.skill)].reverse().slice(0, 2)) { const c = a.combos ? a.combos.findIndex(z => z.name === name) : -1; if (c > 0) for (const f of [0.25, 0.1, 0.5]) L.push([dur(k) * (1 - f), x, g[j], c, f]) }
    }
    if (!L.length) return p; L.sort((a, b) => b[0] - a[0]); for (const [d, x, y, c, f] of L) {
      if (Date.now() > end - 600) break; const M = no.get(x) || new Map(), id = c + '|' + f; no.set(x, M); if (Math.abs(M.get(id) / p.T - 1) < 0.01) continue; M.set(id, p.T); const k = g.indexOf(x), j = g.indexOf(y), u = x.u, q = this.clone(p), A = S[k][1], B = S[k + 1][1]
      const part = u[0] === 'gp' ? ['gp', u[1], this.funds(A) + f * (this.funds(B) - this.funds(A))] : u[0] === 'xp' ? ['xp', u[1], A.xp[u[1]] + f * (B.xp[u[1]] - A.xp[u[1]])] : u[0] === 'sec' ? [u[0], u[1], f * u[2], ...u.slice(3)] : null; if (!part) continue; const rest = { ...x, c, e: undefined, h: undefined, u: u[0] === 'xp' ? u : ['sec', this.earns(u) ? 1 : 0, d, ...u[0] === 'sec' ? u.slice(3) : []] }
      q.genes = [...g.slice(0, k), { ...x, u: part }, ...g.slice(k + 1, j), rest, ...g.slice(j)]; const bold = this.bold, due = this.due; this.bold = true; this.due = Math.min(due || Infinity, Date.now() + Math.max(1500, 0.6 * (end - Date.now()))); let ok = false; try { ok = this.repair(q, 1.12 * p.T, k, 300) } finally { this.bold = bold; this.due = due } if (!ok) continue
      const top = this.score(p) - 1e-6; let z = this.excess(q, 0.6); if (this.score(z) >= top && this.score(z) < 1.07 * top) z = this.vend(z, 0.5); if (this.score(z) >= top && this.score(z) < 1.06 * top) z = this.forgo(z, 0.8, () => {}).p; if (this.score(z) < top) return z
    } return p
  }
  /* the most seeds of herb z that have to be there at once until its plots have grown so many herbs: from mastery 60 on they bring back what they take */
  seedling(z, st, herbs) { const n0 = (st.fm || this.farm.start).n[z.j], N = this.farm.start.f.length; let n = n0, q = 0; do { if (z.Y.length <= n + 1) this.tended(z, n + 32); q = Math.max(q, z.B[n] - z.B[n0] + z.per * Math.min(N, n - n0 + 1)); n++ } while (n < n0 + 6000 && z.Y[n] - z.Y[n0] < herbs); return q }
  /* Action a from state st on until f (of its rates: so much a second) has come to n, with the mastery growing on the way: { t: seconds, use: what it takes of each item }, null: it never does */
  learns(st, a, c, f, n) {
    const o = this.copy(st), use = new Map(), z = this.ctx(o, a, c, []); let t = 0, got = 0; for (const q of a.reqs) if (q[0] === 0 && o.xp[q[1]] < q[2]) o.xp[q[1]] = q[2]; o.cm = undefined
    for (let j = 0; j < 40; j++) {
      const r = this.at(z, o), v = f(r); if (!(v > 0)) return null; const x = a.m >= 0 ? o.mxp[a.m] : 0, L = a.m >= 0 ? this.level(x) : 99, up = L < 99 ? this.X(Math.min(99, 5 * Math.floor(L / 5) + 5)) : Infinity, d = Math.min((n - got) / v, r.mxp > 0 && up < Infinity ? (up - x) / r.mxp + 1e-3 : Infinity)
      for (const k of r.neg) if (r.iq[k] < 0) use.set(r.it[k], (use.get(r.it[k]) || 0) - r.iq[k] * d); t += d; got += v * d; if (!(got < n * (1 - 1e-9))) return { t, use }; o.mxp[a.m] = x + r.mxp * d
    } return null
  }
  /* seconds for each of n pieces of item i, wanted at once from state st on: for a few the price of one, for many what a recipe costs that gets better the more often it is made, with what goes into it (d: how deep) */
  inbulk(st, i, n, d = 2) {
    const one = Math.min(1e9, this.mat[i] ? this.mat[i] * this.cg : this.ci[i]); if (!(d > 0 && n > 200 && one * n > 600)) return one; let C = this.heaps_; if (!C || C.ci !== this.ci) { C = this.heaps_ = new Map(); C.ci = this.ci }
    const key = i + ',' + Math.round(2 * Math.log2(n)) + ',' + d, h = C.get(key); if (h !== undefined) return h; C.set(key, one); let b = one * n
    for (const y of this.src_.item.get(i) || []) { const a = y[0]; if (a.kind !== 'artisan' || a.m < 0) continue; const l = this.learns(st, a, y[3] || 0, r => this.item(r, i), n); if (!l) continue; let t = l.t + this.ulock(st, y[2]); for (const [j, q] of l.use) if (j !== i) t += q * this.inbulk(st, j, q, d - 1); if (t < b) b = t }
    C.set(key, b / n); return b / n
  }
  /* the herb that action a uses (index of the item), -1: none */
  herbOf(a) { const z = (a.inp || []).find(z => this.leaf[z[0]]); return z ? z[0] : -1 }
  /* The potions to brew for the experience up to `top`, from X0 on, in a plan that takes `rest` seconds without them: herbs come from the plots while everything else goes on (as many as they grow in that time), and what is missing from the thief who has all kinds.
     R: mixtures of one or two for the plots, the quickest first: { t: seconds, l: [[potion, experience], ..], miss: experience left for the thief }. T: how long the plan ends up with the first of them (the longer it is, the more has grown). at: [block, its time, what a seed of each herb costs then] */
  herbmix(p, rest, X0, top, at = []) {
    const F = this.farm, H = this.brewer, N = p.genes.length, S0 = p.snap[0][1], E = p.snap[N][1], by = new Map(), P_ = F.start.f; this.glance(p, N - 1)
    for (const z of this.src(E, 'xp', H) || []) {
      const a = z[0], i = this.herbOf(a), f = i >= 0 && F.of.get(i), b = by.get(a.name); if (!f || b && b.p <= z[1]) continue; const need = (a.reqs.find(q => q[0] === 0 && q[1] === H) || [0, 0, 0])[2], X = top - Math.max(X0, need), l = X > 0 && this.learns(E, a, z[3] || 0, r => r.xp, X); if (!l || !(l.use.get(i) > 0)) continue; let c = l.t; for (const [n, q] of l.use) if (n !== i) c += q * this.inbulk(E, n, q)
      by.set(a.name, { z, p: z[1], i, f, c: c / X, x: X / l.use.get(i), need })
    }
    const all = [...by.values()].filter(v => v.c < 1), L = all.filter(v => !all.some(w => w !== v && w.i === v.i && w.x >= v.x && w.c <= v.c && w.need <= v.need && (w.x > v.x || w.c < v.c))); if (!L.length) return null
    /* who has herbs: what a second of it brings, all kinds together. worth: the seconds that a point of experience may cost */
    let worth = 1, best = new Map(), thief = null; for (const a of this.T.acts) {
      if (a.kind !== 'thieving' || !a.reqs.every(q => q[0] === 2 || this.has(E, q))) continue; const r = this.at(this.ctx(E, a, 0, []), E), l = []; for (let n = 0; n < r.n; n++) if (r.iq[n] > 0 && this.leaf[r.it[n]] && F.of.has(r.it[n])) l.push([r.it[n], r.iq[n]]); if (!l.length) continue
      let w = 1, b; for (let n = 0; n < 12; n++) { b = new Map(); let x = 0, y = 0; for (const [i, q] of l) { let o = null, s = 0; for (const v of L) if (v.i === i && v.x * (w - v.c) > s) { s = v.x * (w - v.c); o = v } if (o) { b.set(i, [o, q * o.x]); x += q * o.x; y += q * o.x * o.c } } if (!(x > 0)) { w = 1; break } w = (1 + y) / x } if (w < worth) { worth = w; thief = { a, x: [...b.values()].reduce((t, z) => t + z[1], 0), l: [...b.values()] } }
    }
    const n0 = F.start.n, C = new Map(), room = (T, from) => P_.reduce((t, f) => t + Math.max(0, T - Math.max(f, from)), 0), tab = (v, R) => { let c = C.get(v.i); if (!c) C.set(v.i, c = [0]); const o = n0[v.f.j]; while (c[c.length - 1] < R && c.length < 6000) { const n = o + c.length - 1; if (v.f.S.length <= n + 1) this.tended(v.f, n + 128); c.push(c[c.length - 1] + v.f.S[n]) } return c }
    const grown = (v, R) => { const c = tab(v, R), o = n0[v.f.j]; let lo = 0, hi = c.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (c[m] <= R) lo = m; else hi = m - 1 } return v.f.Y[o + lo] - v.f.Y[o] }
    const seed = (v, q) => { const n = q > 0 ? this.seedling(v.f, S0, Math.min(q, 40000)) - S0.items[v.f.seed] : 0; return n > 0 ? n * Math.min(1e6, this.ci[v.f.seed]) : 0 }, per = thief ? 1 / thief.x + thief.l.reduce((t, [v, x]) => t + x * v.c, 0) / thief.x : 1e9
    const since = new Map(L.map(v => { const have = Math.max(0, S0.items[v.f.seed] - this.saved(v.f)), n = this.seedling(v.f, S0, 20000), lack = n - have; let t = Infinity; if (lack > 0) for (const [, t0, c] of at) t = Math.min(t, t0 + lack * c.get(v.f)); return [v, Math.max(v.f.from, t < Infinity ? t * lack / n : 0)] }))      // when the plots can begin with it: seeds first
    const solve = T => { const R = []; for (const v of L) for (const w of L) { const A = room(T, Math.min(since.get(v), since.get(w)));
      if (w.need < v.need || w.need === v.need && L.indexOf(w) < L.indexOf(v)) continue; const from = Math.max(X0, v.need), X = top - from; if (!(X > 0)) continue; const Rv = room(T, since.get(v)), Rw = room(T, since.get(w)), one = v === w, low = one ? 0 : Math.max(0, Math.min(X, w.need - from)); let b = null
      for (let s = one ? 16 : 0; s <= 16; s++) {
        const tv = Rv * s / 16, G = v.i === w.i ? grown(v, Rv) : 0, h1 = v.i === w.i ? G * s / 16 : grown(v, tv), h2 = one ? 0 : v.i === w.i ? G - h1 : grown(w, Math.min(Rw, A - tv)); let a = h1 * v.x, c = h2 * w.x, miss = Math.max(0, X - a - c), e = Math.max(0, a + c - X)
        if (v.c > w.c) { const y = Math.min(e, Math.max(0, a - low)); a -= y; e -= y; c -= Math.min(c, e) } else { const y = Math.min(e, c); c -= y; e -= y; a -= Math.min(a, e) } if (a < low) miss += low - a
        const t = a * v.c + c * w.c + miss * per + seed(v, a / v.x) + (v.i === w.i ? 0 : seed(w, c / w.x)); if (!b || t < b.t) b = { t, l: [[v, a], [w, c]].filter(z => z[1] > 0), miss }
      } if (b && b.l.length) R.push(b) } return R.sort((a, b) => a.t - b.t) }
    let T = p.T, R = []; for (let n = 0; n < 10; n++) { R = solve(T); if (!R.length) break; const t = rest + R[0].t; if (Math.abs(t / T - 1) < 0.01) break; T = 0.4 * T + 0.6 * t }
    return { R, L, T, thief, per, worth, room: room(T, 0), grown: v => grown(v, room(T, since.get(v))) }
  }
  /* Herbs come from the plots as well (T.farm), whatever the player does meanwhile: the later a potion is brewed, the more of it has grown, up to twelve times as much per harvest. So brewing for the experience goes to the end of the plan, steps that only gather herbs for it go
     (what is missing then is made up for), potions for GP too, and the seeds that the plots lack until they keep themselves up are got when they cost least (gene 'sow', only while this is tried: it asks for them). With the potions the plan has now, and with the best mixtures.
     No single change finds this */
  /* the share of a plan that goes into gathering herbs (stealing them, or fights for them) */
  /* sow for a draft, right after it was made to fit: again as long as a twentieth of its time goes into stealing herbs and each turn saves some of it (what has grown by then depends on how long the plan is). Only for drafts at least as short as those that had it before */
  till(p, secs = 4, turns = 3, tell = null) {
    const H = this.brewer; if (this.farm === null || !(H >= 0) || !(this.gXp[H] > this.start_.xp[H]) || !(p.snap.length > p.genes.length) || p.T > 1.001 * (this.tilled_ ?? Infinity)) return p; this.tilled_ = p.T
    for (let n = 0; n < turns && this.stolen(p) > 0.05; n++) { const q = this.sow(p, secs), s = this.score(q), more = s < 0.97 * this.score(p); if (s < this.score(p) - 1e-6) { p = q; if (tell) tell(p) } if (!more) break } return p
  }
  /* steps that are there for herbs only and take long: what they wait for mostly grows on the plots meanwhile */
  waits_(p) { const l = []; if (this.farm !== null && this.brewer >= 0 && p.snap.length > p.genes.length) p.genes.forEach((x, k) => { if (x.k === 'do' && x.a !== 'AGI' && x.h !== 1 && (x.u[0] === 'have' && this.leaf[x.u[1]] || x.u[0] === 'sec' && x.u[3] === 'have' && this.leaf[x.u[4]]) && p.snap[k + 1][0] - p.snap[k][0] > 1200) l.push(k) }); return l }
  /* A plan waits for the plots, brews, and trains something else after that: the other training goes before the wait, with what is made for it, and the herbs grow meanwhile. It gives as much experience there as it did later; what is missing in the end is made up for */
  whilst(p, secs = 3) {
    const H = this.brewer, end = Date.now() + 1000 * secs; let best = p, on = this.waits_(p).length > 0
    for (let n = 0; on && n < 6 && Date.now() < end; n++) {
      on = false; const q = best, g = q.genes, S = q.snap, uses = q.uses || [], W = this.waits_(q).reverse(); for (const w of W) {
        for (let j = g.length - 1; j > w && Date.now() < end; j--) {
          const x = g[j]; if (x.k !== 'do' || x.a === 'AGI' || !(S[j + 1][0] - S[j][0] > 600) || this.act(x.a).skill === H || W.includes(j)) continue; const [u, i] = x.u; if (u !== 'xp' && u !== 'mxp' && u !== 'marks' && !(u === 'sec' && x.u[1] === 0 && x.u[3] !== 'have')) continue
          const M = new Set([j]), want = new Set(uses[j] || []), a = S[w][1]; for (let k = j - 1; k > w; k--) { const y = g[k]; if (y.k === 'do' && y.u[0] === 'have' && want.has(y.u[1]) && !this.leaf[y.u[1]] && this.act(y.a).skill !== H) { M.add(k); for (const z of uses[k] || []) want.add(z) } }
          const moved = [...M].sort((x, y) => x - y).map(k => { const y = g[k], [u, i, v] = y.u, f = u === 'xp' ? s => s.xp[i] : u === 'mxp' ? s => s.mxp[i] : u === 'marks' ? s => s.marks[i] : u === 'have' ? s => s.items[i] : null; return f ? { ...y, u: [u, i, Math.min(v, f(a) + Math.max(0, f(S[k + 1][1]) - f(S[k][1])) + (u === 'have' ? Math.max(0, f(S[k][1]) - f(a)) : 0)), ...y.u.slice(3)] } : y })
          const out = W.some(k => k >= w && g[k].u[0] === 'sec'), z = this.clone(q); z.genes = [...g.slice(0, w), ...moved, ...g.slice(w).filter((x, k) => !M.has(w + k) && !(out && W.includes(w + k)))]; if (this.repair(z, best.T - 60, w, 200) && this.score(z) < this.score(best) - 60) { best = this.closing(z, new Set(g), end); on = true; break }      // (waits that run for a time go out: the repair puts in what is still missing)
        } if (on || Date.now() >= end) break
      } for (const w of W) { if (on || Date.now() >= end) break; const z = this.dregs(q, w, end); if (z) { best = z; on = true } }
    } return best
  }
  /* Trainings over a quarter of an hour that were moved or put in by a repair (not in `had`): it goes by prices, where what comes on the side counts, but at the end of a plan often nobody needs that any more. The two actions that are quickest without it are tried */
  closing(p, had, end) {
    let best = p; const S = p.snap, L = p.genes.map((x, k) => [x, S[k + 1][0] - S[k][0]]).filter(([x, d]) => d > 900 && x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'xp' && !had.has(x)).sort((a, b) => b[1] - a[1]).slice(0, 3)
    for (const [x] of L) {
      const k = best.genes.indexOf(x); if (k < 0 || Date.now() >= end) continue; const st = best.snap[k][1], s = x.u[1], by = []; this.glance(best, k)
      for (const z of this.src(st, 'xp', s) || []) { const a = z[0], c = z[3] || 0; if (!a.gear || a.key === x.a && c === (x.c || 0) || !(z[2] || []).every(q => q[0] === 2 || this.has(st, q))) continue; const r = this.rec(st, a, c, this.gearFor(st, a, c, x.u)), v = r ? this.xpr(a, r, s) : 0; if (!(v > 0)) continue; let t = 1; for (const n of r.neg) t -= r.iq[n] * Math.max(0, Math.min(1e6, this.ci[r.it[n]])); by.push([t / v, z]) }
      by.sort((a, b) => a[0] - b[0]); for (const [, z] of by.slice(0, 2)) { if (Date.now() >= end) break; const q = this.clone(best); q.genes[k] = this.do(z, x.u.slice()); if (this.repair(q, best.T - 60, k, 120) && this.score(q) < this.score(best) - 60) { best = q; break } }
    } return best
  }
  /* Step w waits for a herb that the next brew needs: other herbs that lie in the bank and no later step uses are brewed first, for a part of the time that it waits. The plots go on meanwhile, and the brew behind has less to do. null: not shorter */
  dregs(p, w, end) {
    const H = this.brewer, g = p.genes, S = p.snap, x = g[w], i = x.u[0] === 'have' ? x.u[1] : x.u[4], A = S[w][1], D = S[w + 1][0] - S[w][0]
    const k = g.findIndex((y, n) => n > w && y.k === 'do' && y.a !== 'AGI' && y.u[0] === 'xp' && y.u[1] === H && this.herbOf(this.act(y.a)) === i); if (k < 0) return null; const top = g[k].u[2]
    const spare = j => { let q = A.items[j]; for (let n = w + 1; n < S.length && q > 0; n++) if (S[n][1].items[j] < q) q = S[n][1].items[j]; return q }, by = new Map(); this.glance(p, w)
    for (const z of this.src(A, 'xp', H) || []) { const a = z[0], j = this.herbOf(a); if (j < 0 || j === i || !z[2].every(q => q[0] === 2 || this.has(A, q))) continue; const q = by.get(j), h = q ? q.h : spare(j); if (!(h > 20)) { by.set(j, { h: 0 }); continue } const r = this.rec(A, a, z[3] || 0, this.gearFor(A, a, z[3] || 0, ['xp', H, top])); if (!r || !(r.xp > 0)) continue; const u = -this.item(r, j); if (!(u > 0)) continue; let c = 1; for (const n of r.neg) if (r.it[n] !== j) c -= r.iq[n] * Math.max(0, Math.min(1e6, this.ci[r.it[n]])); c /= r.xp; if (!q || !(q.c <= c)) by.set(j, { z, h, c, v: r.xp, t: h / u }) }      // c: seconds for a point of experience, with what else goes into it
    const L = [...by.values()].filter(q => q.t > 30).sort((a, b) => a.c - b.c); if (!L.length) return null; let best = null, was = 0
    for (const f of [0.3, 0.6, 0.15, 0.9]) {
      if (Date.now() >= end || !best && f === 0.9) break
      let left = f * D, X = A.xp[H]; const l = []; for (const q of L) { if (!(left > 30)) break; const t = Math.min(q.t, left / (q.c * q.v)); left -= t * q.c * q.v; X += t * q.v; l.push(this.do(q.z, ['xp', H, Math.min(X, top - 1)])); if (X >= top - 1) break }
      if (!l.length) break; if (X <= was + 1 && f > 0.3) continue; was = Math.max(was, X); const z = this.clone(p); z.genes = [...g.slice(0, w), ...l, ...g.slice(w + 1)]; if (this.repair(z, (best || p).T - 60, w, 200) && this.score(z) < this.score(best || p) - 60) best = z      // (more than all that lies there does not go)
    } return best
  }
  /* the share of a plan that a thief of herbs is at work */
  stolen(p) {
    const m = new Map(), E = p.snap[p.genes.length][1], has = key => { let o = m.get(key); if (o === undefined) { o = false; const a = this.act(key); if (a.kind === 'thieving') { const r = this.at(this.ctx(E, a, 0, []), E); for (let n = 0; n < r.n; n++) if (r.iq[n] > 0 && this.leaf[r.it[n]]) o = true } m.set(key, o) } return o }
    let t = 0; p.genes.forEach((x, k) => { if (x.k === 'do' && x.a !== 'AGI' && !(x.u[0] === 'xp' && this.gXp[x.u[1]] > 0) && has(x.a)) t += p.snap[k + 1][0] - p.snap[k][0] }); return t / p.T
  }
  gleans(p) { let t = 0; p.genes.forEach((x, k) => { if (x.k === 'do' && x.a !== 'AGI' && (x.u[0] === 'have' && this.leaf[x.u[1]] || x.u[0] === 'sec' && x.u[3] === 'have' && this.leaf[x.u[4]])) t += p.snap[k + 1][0] - p.snap[k][0] }); return t / p.T }
  /* A running plan that has come out longer than it was, by a trifle that the step before brought or did not bring: the quick remedies one after the other, until it is as long as before. What waits for the plots does something else meanwhile (whilst); every step is dressed for what its materials cost as well (attire);
     small things that are only used much later make room in the bank instead of ten new slots (shed); what nobody needs any more falls away (excess, vend) */
  recover(p, was, secs = 6) {
    const end = Date.now() + 1000 * secs, L = [q => this.farm === null ? q : this.whilst(q, 1.5), q => this.attire(q, 1.2), q => q.genes.some(x => x.k === 'slots') ? this.banks(q, 1.2) : q, q => q.genes.some(x => x.k === 'slots') ? this.shed(q, 1.5) : q, q => this.excess(q, 0.6), q => this.vend(q, 0.5)], stat = this.recovered = [Math.round(p.T)]
    const over = this.fresh_, temp = this.temp; try { for (const [a, b] of [[true, 16], [over, temp]]) { this.fresh_ = a; this.temp = b; for (const f of L) { if (!(p.T > 1.002 * was + 30) || Date.now() > end) break; const q = f(p); if (q && this.score(q) < this.score(p)) p = q; stat.push(Math.round(p.T)) } } } finally { this.fresh_ = over; this.temp = temp } return p
  }
  /* Herbs that were stolen for hours because the seeds do not do until the plots keep themselves up: from about the fortieth crop of a kind on these bring back what they take, and one seed less than planned is enough to never get there. A few more seeds, asked for early, cost minutes.
     raw: gives the steps as they were before the repair that has put the stealing in, with what it bought for it (without, or where these do not come out: the steps of p, less the stealing) */
  reseed(p, raw = null, secs = 3) {
    const F = this.farm; if (F === null || !(p.snap.length > p.genes.length)) return p; const S = p.snap, g = p.genes, N = g.length, E = S[N][1], end = Date.now() + 1000 * secs, miss = new Map(); if (!E.fm) return p
    g.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'have' || !F.of.has(x.u[1])) return; const i = x.u[1], o = miss.get(i) || { t: 0, q: 0, k, l: [] }; o.t += S[k + 1][0] - S[k][0]; o.q += S[k + 1][1].items[i] - S[k][1].items[i]; o.l.push(x); miss.set(i, o) })
    const L = [], at = [0, 0.02, 0.05, 0.1, 0.17, 0.25, 0.35, 0.5].map(x => { let k = 0; while (k < N && S[k][0] < x * p.T) k++; return k }).filter((k, n, l) => l.indexOf(k) === n), c = new Map()
    for (const [i, o] of miss) {
      if (!(o.t > 900)) continue; const f = F.of.get(i), n0 = (S[0][1].fm || F.start).n[f.j], n1 = E.fm.n[f.j]; if (f.Y.length <= n1 + 1) this.tended(f, n1 + 32); const need = f.Y[n1] - f.Y[n0] + o.q, n = Math.ceil(this.seedling(f, S[0][1], Math.min(need, 40000)) + this.saved(f)), top = S.reduce((m, z) => Math.max(m, z[1].items[f.seed]), 0); if (top >= n) continue
      let grow = 0; for (let j = n0, y = f.Y[n0]; j < n0 + 5000; j++) { if (f.S.length <= j + 1) this.tended(f, j + 64); grow += f.S[j]; if (!(f.Y[j + 1] - y < need)) break } grow /= F.start.f.length; let b = null
      for (const k of at) { if (k > o.k) break; if (!c.has(k)) { this.glance(p, k); c.set(k, new Map([...miss.keys()].map(i => [i, this.ci[F.of.get(i).seed]]))) } const x = (n - Math.min(n, S[k][1].items[f.seed])) * c.get(k).get(i), w = x + 0.03 * S[k][0] + Math.max(0, S[k][0] + x + 1.1 * grow - S[o.k][0]); if (!b || w < b[0]) b = [w, k] }
      if (b && b[0] < 1e7) L.push({ i, seed: f.seed, n, top, k: b[1], t: o.t, l: o.l }) }
    if (!L.length) return p; L.sort((a, b) => b.t - a.t); const sig = x => x.k + '|' + (x.a ?? '') + '|' + (x.c ?? '') + '|' + JSON.stringify(x.u ?? x.n ?? x.g ?? x.i ?? ''), due = this.due; let best = p, own = raw
    const go = l => {      // l: [[herb of L, seeds], ..]
      const drop = new Set(l.flatMap(z => z[0].l)), y = own ? own() : g.filter(x => !drop.has(x)).map(x => ({ ...x })), h = y.map(sig), pos = new Map(); let r = 0; g.forEach((x, k) => { const s = sig(x); for (let j = r; j < Math.min(h.length, r + 60); j++) if (h[j] === s) { r = j + 1; break } pos.set(k, r) })
      for (const [z, n] of l.slice().sort((a, b) => b[0].k - a[0].k)) y.splice(z.k ? pos.get(z.k - 1) : 0, 0, { k: 'sow', i: z.seed, n }); const q = this.plan(y); if (!this.repair(q, best.T - 60, 0, 900)) return false; const z = this.plan(q.genes.filter(x => x.k !== 'sow')); if (!this.repair(z, Infinity, 0, 60) || !(this.score(z) < this.score(best) - 60)) return false; best = z; return true
    }
    this.due = Math.min(due || Infinity, end); try {
      for (let j = 0; j < 2; j++) { const ok = go(L.map(z => [z, z.n])); if (!ok && L.length > 1) for (const z of L) if (Date.now() < end) go([[z, z.n]]); if (best !== p || !own || Date.now() > end) break; own = null }
      if (best !== p && L.length === 1) for (const n of [Math.ceil(L[0].top + 3), Math.ceil(L[0].top + 0.35 * (L[0].n - L[0].top))]) if (n < L[0].n && Date.now() < end && go([[L[0], n]])) break      // (as few as will do, with some to spare)
    } finally { this.due = due } return best
  }
  /* a step without its potion: [step, item of the potion or -1] */
  sober(x) {
    if (x.k !== 'do' || x.a === 'AGI' || !x.c) return [x, -1]; const a = this.act(x.a); if (!a) return [x, -1]; if (a.kind === 'combat') { const v = this.vars[x.c]; return v.pot >= 0 ? [{ ...x, c: this.vary(v, { pot: -1 }) }, this.T.cpots[v.pot].i] : [x, -1] }
    const c = a.combos && a.combos[x.c]; if (!c || !c.pot) return [x, -1]; const id = z => JSON.stringify([z.tabs, z.gl || 0, z.cons || [], z.bf || 0]), w = id(c), y = a.combos.findIndex(z => !z.pot && id(z) === w); return y < 0 ? [x, -1] : [{ ...x, c: y }, c.pot[0]]
  }
  sow(p, secs = 4) {
    const F = this.farm, H = this.brewer; if (F === null || !F.start.f.length || !(p.snap.length > p.genes.length)) return p
    const g = p.genes, S = p.snap, E = S[g.length][1], end = Date.now() + 1000 * secs, dur = k => S[k + 1][0] - S[k][0], top = this.gXp[H] || 0, no = this.sows_ ||= new Map(), pk = new Map()
    const picks = key => { let o = pk.get(key); if (o === undefined) { o = false; const a = this.act(key); if (a.kind === 'thieving') { const r = this.at(this.ctx(E, a, 0, []), E); for (let n = 0; n < r.n; n++) if (r.iq[n] > 0 && this.leaf[r.it[n]]) o = true } pk.set(key, o) } return o }
    const B = [], M = new Set(), used = new Map(), other = new Map(); let fetch = 0, brew = 0; g.forEach((x, k) => {
      if (x.k !== 'do' || x.a === 'AGI') return; const a = this.act(x.a), i = this.herbOf(a), u = x.u, cash = x.h === 1 || this.earns(u)
      if (cash) { if (a.skill === H && i >= 0 && dur(k) > 60 || u[0] === 'have' && this.leaf[u[1]]) { M.add(x); fetch += dur(k) } return }      // potions for GP, and what gathers herbs for them: money is made up for in the best way there is now
      if (a.skill === H && i >= 0) { const q = (S[k + 1][1].xp[H] - S[k][1].xp[H]) / a.xp * a.inp.find(z => z[0] === i)[1], m = u[0] === 'have' || this.earns(u) || dur(k) < 60 ? other : used; m.set(i, (m.get(i) || 0) + q); if (m === used) { B.push(x); brew += dur(k) } return }
      if (u[0] === 'have' && this.leaf[u[1]] || u[0] === 'sec' && u[1] === 0 && (u[3] === 'have' ? this.leaf[u[4]] : u.length === 3 && picks(x.a)) || u[0] === 'xp' && !(this.gXp[u[1]] > 0) && picks(x.a)) { M.add(x); fetch += dur(k) }
    }); if (!(brew > 1800)) return p
    /* seeds that the plots lack until they keep themselves up: got when they cost least (a plan that trains Thieving anyway has them quicker later), but early enough for all that is to grow from them, and as long as that is less than what the thief needs for the herbs. at: [block, its time, price of every seed there] */
    const at = [0, 0.02, 0.05, 0.1, 0.17, 0.25, 0.35, 0.5, 0.65].map(x => { let k = 0; while (k < g.length && S[k][0] < x * p.T) k++; return k }).filter((k, n, l) => l.indexOf(k) === n).map(k => { this.glance(p, k); const c = new Map(); for (const f of F.of.values()) c.set(f, this.ci[f.seed]); return [k, S[k][0], c] })
    const rest0 = Math.max(0.02 * p.T, p.T - brew - fetch), low = Math.min(...B.map(x => S[g.indexOf(x)][1].xp[H])), Z = top > 0 && !this.mg.length ? this.herbmix(p, rest0, low, top, at) : null, tails = [['same', B, used]]
    if (Z) {
      const names = new Set(); let n = 0; for (const b of Z.R) {
        const id = b.l.map(x => x[0].z[0].name).join('+'); if (names.has(id)) continue; names.add(id); if (n++ > 2) break
        const amt = new Map(b.l.map(([v, a]) => [v, a])); if (b.miss > 0 && Z.thief) for (const [v, x] of Z.thief.l) amt.set(v, (amt.get(v) || 0) + b.miss * x / Z.thief.x); const A = [...amt].filter(z => z[1] > 2000 || amt.size === 1).sort((a, b) => a[0].need - b[0].need), l = [], m = new Map(), fst = A[0][0].need
        for (const x of B) { const k = g.indexOf(x); if (S[k][1].xp[H] >= fst) break; l.push(S[k + 1][1].xp[H] > fst ? { ...x, u: ['xp', H, fst], e: undefined } : x); const i = this.herbOf(this.act(x.a)); m.set(i, used.get(i) || 0) }
        let X = Math.max(low, fst); A.forEach(([v, a], n) => { X += a; if (n < A.length - 1) X = Math.max(X, A[n + 1][0].need); l.push(this.do(v.z, ['xp', H, n < A.length - 1 ? Math.min(top - 1, X) : top])); m.set(v.i, (m.get(v.i) || 0) + (b.l.some(z => z[0] === v) ? a / v.x : 0)) }); tails.splice(n === 1 ? 0 : tails.length, 0, [id, l, m, b.miss > 0]) } }
    const rare = new Map(); this.glance(p, g.length - 1); if (Z && Z.thief) { const r = this.at(this.ctx(E, Z.thief.a, 0, []), E); for (let n = 0; n < r.n; n++) if (r.iq[n] > 0) rare.set(r.it[n], 1 / r.iq[n]) }
    const grows = (f, q) => { const n0 = S[0][1].fm.n[f.j]; let n = 0, t = 0; do { if (f.S.length <= n0 + n + 1) this.tended(f, n0 + n + 64); t += f.S[n0 + n]; n++ } while (n < 5000 && f.Y[n0 + n] - f.Y[n0] < q); return t }
    const seeds = (m, tight) => { const l = [], a = new Map(m); for (const [i, q] of other) a.set(i, (a.get(i) || 0) + q); let need = 0; for (const [i, q] of a) if (F.of.has(i)) need += grows(F.of.get(i), q) / F.start.f.length; for (const [i, q] of a) {
      const f = F.of.get(i); if (!f || !(q > 200)) continue; const n = Math.ceil(this.seedling(f, S[0][1], Math.min(q, 40000)) + this.saved(f)), lack = n - S[0][1].items[f.seed]; if (!(lack > 0)) continue; let b = null; for (const [k, t, c] of at) { const x = lack * c.get(f), w = x + (tight ? 0.4 : 0.03) * t + Math.max(0, t + x + 1.1 * need - Math.max(p.T - brew, 0.5 * p.T)); if (!b || w < b[0]) b = [w, k, lack * c.get(f)] }
      if (b[2] > 0.7 * q * (rare.get(i) || 1e9)) continue; l.push({ k: 'sow', i: f.seed, n, at: b[1], w: b[2] }) } return l.sort((a, b) => a.at - b.at || a.w - b.w) }
    const needs = x => (this.act(x.a).reqs.find(q => q[0] === 0 && q[1] === H) || [0, 0, 0])[2], most = Math.max(low, ...g.filter(x => x.k === 'do' && x.a !== 'AGI' && !B.includes(x)).map(needs)), rest = this.aloft(g.filter(x => !B.includes(x)), most, H), bare = rest.filter(x => !M.has(x)); let best = p
    const asked = new Set(this.goal.mxp.map(z => z[0])), plainly = x => x.k === 'do' && x.u[0] === 'mxp' && !asked.has(x.u[1]) && g.indexOf(x) >= 0 ? { ...x, u: ['xp', H, S[g.indexOf(x) + 1][1].xp[H]] } : x
    const made = new Set(), pots = new Set(); g.forEach((x, k) => { if (x.k === 'do' && x.a !== 'AGI' && this.act(x.a).skill === H && this.herbOf(this.act(x.a)) >= 0 && x.u[0] === 'have') made.add(x) }); const dry = l => l.map(x => { const [y, i] = this.sober(x); if (i < 0 || S[0][1].items[i] > 5) return x; pots.add(i); return y }).filter(x => !(made.has(x) && pots.has(x.u[1]))), many = this.slotsBy, bony = dry(bare), bones = bony.length !== bare.length || bony.some((x, n) => x !== bare[n]), wet = tails.map(z => [z[0], z[1], z[2], !!z[3], false]), arid = tails.map(z => [z[0], z[1].map(plainly), z[2], !!z[3], true]).filter((z, n) => bones || z[1].some((x, i) => x !== tails[n][1][i])), forms = g.length > 700 ? [...arid, ...wet] : [...wet, ...arid]; let base = null      // base: what stands before the tail in the first try that came to its end, with all that was missing: the next tail only has to be made up for itself
    try { if (many) this.slotsBy = many.filter(z => z[2]); for (const keep of [false, true]) { const ripe = []; for (const [name, l, m, tight, bone] of forms) {
      const id = name + (keep ? ' keep' : '') + (bone ? ' dry' : ''), t = Date.now(); if (keep && (!M.size || best !== p || bone)) continue; if (t > end - (ripe.length ? 2500 : 500)) break; if (Math.abs(no.get(id) / p.T - 1) < 0.03) continue; no.set(id, p.T); const s = seeds(m, tight), q = this.clone(p), bold = this.bold, due = this.due, body = bone ? base || bony : keep ? rest : bare; q.genes = [...body, ...l.map(x => ({ ...x, tl: 1 }))]; for (const z of s.slice().reverse()) { const { at: k, w, ...y } = z; let j = 0; while (j < body.length && g.indexOf(body[j]) < k) j++; q.genes.splice(j, 0, y) }
      this.bold = true; this.due = Math.min(due || Infinity, t + Math.max(2500, 0.6 * (end - t))); let ok = false; try { ok = this.repair(q, 1.4 * p.T, 0, 900) } finally { if (!ok && Date.now() > this.due) no.delete(id); this.bold = bold; this.due = due }
      if (!ok) continue
      let z = q; if (z.genes.some(x => x.k === 'sow')) { z = this.plan(z.genes.filter(x => x.k !== 'sow')); if (!this.repair(z, Infinity, 0, 60)) continue } { const i = z.genes.findIndex(x => x.tl); if (bone && !base && i > 0 && g.length > 700) base = z.genes.slice(0, i); for (const x of z.genes) if (x.tl) delete x.tl } ripe.push([this.score(z), z])
    } ripe.sort((a, b) => a[0] - b[0]); for (const [c, q] of ripe.slice(0, 2)) { if (best !== p && (Date.now() > end || c > 1.06 * ripe[0][0])) break; const z = this.forgo(this.excess(q, 0.6), 1.2, () => {}).p; if (this.score(z) < this.score(best) - 1e-6) best = z } } } finally { this.slotsBy = many && best !== p ? many.map(z => { if (z[2]) return z; const k = best.snap.findIndex(y => y[1].bank >= z[1]); return [k < 0 ? best.T : best.snap[k][0], z[1]] }) : many } return best
  }
  /* Summoning is best trained by the way: every tablet that is used up in a long step gives experience as well. As long as a plan trains it on purpose (ten hours of Fishing only for its tablets), tablets go into the long steps that have to be done
     anyway, the ones with the most to gain first. What is needed for them (the level, marks, tablets) is made up for before, and the step for Summoning, at the end, has less to do. No single change finds this: until then the plan is far behind */
  harness(p, end, tries = 40, direct = false) {
    const SM = this.SUM, kept = this.unworn ||= new WeakMap(), leash = this.leash, tried = (M, c, p) => M.has(c) && Math.abs(M.get(c) / p.T - 1) < (this.lengthy(p) ? 0.03 : 0.01); let no = kept, late = null, seen = false; const dur = (q, k) => q.snap[k + 1][0] - q.snap[k][0], mine = x => this.rehearses(x), spent = q => q.genes.reduce((t, x, k) => mine(x) ? t + dur(q, k) : t, 0); if (SM < 0) return p; const long = this.lengthy(p); p = this.avow(p); if (long) this.shelf_ = 36; const some = q => spent(q) > Math.max(600, long ? Math.min(0.004 * q.T, 1800) : 0.004 * q.T); if (long) p = this.serves(p); if (!some(p)) return p
    direct &&= long; this.leash = 0; this.wish_ = 0; try {
      let B = long && !direct ? this.hind_ : null; if (B && (B.over ? Math.abs(p.T / B.from - 1) > 0.02 : !(this.score(B.q) < 1.15 * this.score(p)))) B = this.hind_ = null; if (B && !B.over && B.by !== this.slotsBy) { const q = this.plan(B.q.genes.map(x => x)); if (this.repair(q, 1.2 * p.T, 0, 60)) { B.q = q; B.by = this.slotsBy } else B = this.hind_ = null }
      const top = direct ? 0 : this.gXp[SM], k = !B && top > 0 ? p.genes.findIndex(x => mine(x) && x.u[0] === 'xp' && x.u[2] >= top - 1) : -1, whole = long || p.genes.some((x, n) => n !== k && mine(x) && dur(p, n) > 600), f = !B && top > 0 ? whole ? p.genes.findIndex((x, n) => mine(x) && dur(p, n) > 600) : k : -1; if (f >= 0 && p.genes.slice(f + 1).some((x, n) => x.k === 'do' && !(whole && mine(x)) && dur(p, f + 1 + n) > 600)) { const q = this.clone(p), l = whole ? p.genes.filter((x, n) => n !== k && mine(x) && dur(p, n) > 600) : [], w = k >= 0 ? p.genes[k] : l.reduce((a, x) => dur(p, p.genes.indexOf(x)) > dur(p, p.genes.indexOf(a)) ? x : a, l[0]), z = k >= 0 ? w : { ...w, u: ['xp', SM, top], e: undefined, h: undefined }; q.genes = p.genes.filter(x => x !== w && !l.includes(x)); q.genes.push(z); q.genes = this.aloft(q.genes, p.snap[f][1].xp[SM]); if (this.repair(q, p.T * 1.12, l.length ? k >= 0 ? Math.min(f, k) : f : k, l.length ? 300 : 60)) { if (this.score(q) < 1.001 * this.score(p)) p = q; else if (long) { const y = this.forgo(this.excess(q, 0.4), 0.6, () => {}).p; if (this.score(y) < this.score(p) - 1e-6) p = y; else B = this.hind_ = { q: y, no: new WeakMap(), from: p.T, over: false, by: this.slotsBy } } else late = q } }      // (behind at first when what that step brings has paid for something: with its tablets it may come out ahead all the same)
      if (long && top > 0 && !(B && B.cut) && end - Date.now() > 1500 && !(Math.abs(p.T / (this.cut_ || 1) - 1) < 0.02)) { const o = B && !B.over ? B.q : p; this.cut_ = p.T; const y = this.cleft(o); if (y) { if (this.score(y) < this.score(p) - 1e-6) { p = y; B = this.hind_ = null } else if (this.score(y) < 1.06 * this.score(o)) B = this.hind_ = { q: y, no: new WeakMap(), from: p.T, over: false, by: this.slotsBy, cut: true } } }
      const odds = this.odds_ ||= new Map(), kinds = (x, c) => { const a = this.act(x.a), w = a.kind === 'combat' ? 'fight' : String(a.skill); return a.kind === 'combat' ? [w] : [w, w + (a.combos[c].tabs || []).map(z => '+' + z[0]).join('')] }, rate = w => { let r = 1; for (const q of w) { const z = odds.get(q); if (z) r = Math.min(r, (z[1] + 0.5) / (z[0] + 0.5)) } return r }      // how often tablets in such a step helped so far: [attempts, successes]
      const offers = (p, x, k) => { const a = this.act(x.a); if (a.kind !== 'combat' && !(a.combos && a.combos.length > 1)) return []; const l = a.kind === 'combat' ? this.extras_(p, k, 'fam').map(([t, z]) => [t, this.vary(this.vars[x.c || 0], z)]) : this.combos_(p, k), M = no.get(x), q = a.kind === 'combat' ? -1 : this.bare(p, k), c0 = q >= 0 ? q : x.c || 0, now = l.find(z => z[1] === c0), t0 = now ? now[0] : dur(p, k); return l.filter(([t, c]) => c !== c0 && t0 - t > 60 && !tried(M, c, p)).map(([t, c]) => [t0 - t, x, c]).sort((a, b) => b[0] - a[0]) }
      const wait = (p, gain) => { this.wish_ = Math.max(this.wish_ || 0, gain / p.T); return undefined }, put = (p, k, x, c, gain = 0) => { const big = long && gain > 0.02 * p.T; if (big && end - Date.now() < (direct ? 3500 : 300)) return wait(p, gain); const M = no.get(x), room = long && gain > 0 ? Math.min(0.9 * spent(p), 1.5 * gain) : 0; M.set(c, p.T); let won = null, paid = false, near = null; for (const m of long ? [0, 3, 1, 2] : [0, 1, 2]) { const l = m === 0 ? this.ownwares(p, k, c) : m === 3 ? this.athand(p, k, c) : m === 1 ? this.paying(p, k, c) : paid ? null : [{ ...x, c, e: undefined }]; if (!l) continue; let q = this.clone(p); q.genes.splice(k, 1, ...l); for (const y of l) if (y.a === x.a) no.set(y, new Map(M)); this.bold = true; let ok; try { ok = this.repair(q, (won || p).T + room, k, 60); if (ok && room) { q = this.lessen(q) || q; if (q.T < 1.04 * p.T) q = this.curb(q, 0.4) } if (ok && this.blended(x, c)) q = this.medley(q, Date.now() + 300) } finally { this.bold = false } if (ok && this.score(q) < this.score(won || p) - 1e-6) { won = q; if (m === 1) paid = true } else if (!ok && q.why && q.why.kind === 'late') near = l }
        if (!won && near && big && end - Date.now() < 1200) { M.delete(c); return wait(p, gain) } if (!won && near && long && gain > 0.015 * p.T && end - Date.now() > 1200) { const q = this.clone(p); q.genes.splice(k, 1, ...near); this.bold = true; let ok; try { ok = this.repair(q, 1.12 * p.T, k, 300) } finally { this.bold = false } if (ok) { let y = this.lessen(q) || q; if (this.blended(x, c)) y = this.medley(y, Date.now() + 600); y = this.amends(y, p, big); if (this.score(y) < this.score(p) - 1e-6) won = y; else if (big && this.score(y) < 1.03 * this.score(p)) this.offer().side.push({ p: y, n: 'tabs', t: 2, s: this.score(y) }) } } return won }
      const dress = p => { let least = Math.max(900, Math.min(0.01 * p.T, 3600)), past = new WeakSet(), more = false; seen = true; while (Date.now() < end && some(p)) {      // a long plan: sixteen steps at a time, the longest first, each with the two best choices; then once more those that have others
        const O = p.genes.map((x, k) => k).filter(k => { const x = p.genes[k]; return x.k === 'do' && x.a !== 'AGI' && !(mine(x) && this.act(x.a).skill === SM) && !past.has(x) && this.outlay(p, k) >= least }).sort((a, b) => this.outlay(p, b) - this.outlay(p, a)).slice(0, 16).sort((a, b) => a - b), L = []
        if (!O.length) { if (least > 1200) least = 1200; else if (more) { more = false; past = new WeakSet() } else break; continue }
        for (const k of O) { if (Date.now() > end) break; const x = p.genes[k]; past.add(x); if (!no.has(x)) no.set(x, new Map()); this.glance(p, k); const l = offers(p, x, k); L.push(...l.slice(0, 2).map(z => [...z, kinds(x, z[2])])); if (l.length > 2) more = true }
        while (L.length && Date.now() < end && some(p)) { let b = 0, w = -1; L.forEach((z, n) => { const y = z[0] * rate(z[3]); if (y > w) { w = y; b = n } }); const [w0, x, c, W] = L.splice(b, 1)[0], k = p.genes.indexOf(x); if (k < 0) continue; this.glance(p, k); const q = put(p, k, x, c, w0); if (q === undefined) continue; for (const y of W) { const z = odds.get(y) || [0, 0]; z[0]++; if (q) z[1]++; odds.set(y, z) } p = q || p }
      } return p }
      const wear = long ? dress : p => { const least = Math.max(900, Math.min(0.01 * p.T, 3600)); for (let n = 0; n < tries && Date.now() < end && some(p); n++) {
        const L = []; p.genes.forEach((x, k) => {
          if (x.k !== 'do' || x.a === 'AGI' || mine(x) && this.act(x.a).skill === SM || this.outlay(p, k) < least) return; const a = this.act(x.a), M = no.get(x) || new Map(); no.set(x, M); if (a.kind !== 'combat' && !(a.combos && a.combos.length > 1)) return; this.look(p, k); seen = true
          const l = a.kind === 'combat' ? this.extras_(p, k, 'fam').map(([t, z]) => [t, this.vary(this.vars[x.c || 0], z)]) : this.combos_(p, k), q = a.kind === 'combat' ? -1 : this.bare(p, k), c0 = q >= 0 ? q : x.c || 0, now = l.find(z => z[1] === c0), t0 = now ? now[0] : dur(p, k); let w = null; for (const [t, c] of l) if (c !== c0 && t0 - t > Math.max(60, w ? w[0] : 0) && !tried(M, c, p)) w = [t0 - t, x, c]; if (w) L.push(w)
        })
        L.sort((a, b) => b[0] - a[0]); if (!L.length) break; const [, x, c] = L[0]; p = put(p, p.genes.indexOf(x), x, c) || p
      } return p }
      if (late || B && !B.over) { const stop = end; end = Date.now() + 0.6 * (stop - Date.now()); this.unworn = no = B ? B.no : new WeakMap(); const q = wear(B ? B.q : late); if (B) { B.q = q; B.over = Date.now() < end } end = stop; this.unworn = no = kept; if (this.score(q) < this.score(p) - 1e-6) { p = q; this.hind_ = null } } p = wear(p)
    } finally { this.leash = leash; this.unworn = kept; if (seen) this.look(p) } return p
  }
  /* What the other actions for the same end would cost in place of block k, dearest saving first: [seconds saved, action, variant, share]. All in all: the time, the materials, and less what comes out on the side (GP, and experience that later steps train for).
     GP that are left over at the end are lost for nothing: another action that brings less of them takes the place of so much of the step (its last share) that just those are lost */
  instead(p, k) {
    const T = this.T, x = p.genes[k], u = x.u, m = this.meant(u), money = this.earns(u), w = money ? ['gp', 0, 0] : u[0] === 'have' || u[0] === 'xp' || u[0] === 'marks' ? u : m[0] === 'have' || m[0] === 'xp' ? m : null, a = this.act(x.a), l = []; if (!w || a.kind === 'combat') return l
    const s = p.snap[k][1], D = p.snap[k + 1][0] - p.snap[k][0]; this.glance(p, k); const cost = this.costs(p, k), own = w[0] === 'xp' ? w[1] : -1, use = (b, r) => w[0] === 'gp' ? this.value(r) : w[0] === 'marks' ? this.mark(r, w[1]) : own >= 0 ? this.xpr(b, r, own) : this.item(r, w[1]) + (b.perfect >= 0 && w[1] === b.out[0][0] ? this.item(r, b.perfect) : 0)
    const side = (r, b, t) => { const m = this.sides(r, t, own); if (b.skill !== own && r.xp > 0) m.set(b.skill, (m.get(b.skill) || 0) + r.xp * t); return m }
    const q0 = w[0] === 'have' && w === u ? u[2] - s.items[u[1]] : 0, many = q0 > 0 ? this.finds(a, u[1], q0) : 1, as = b => q0 > 0 ? this.finds(b, u[1], q0) / many : 1      // (what comes several at a time)
    let v0 = 0; const one = (b, c) => { const r = this.at(this.ctx(s, b, c, this.gearFor(s, b, c, w)), s); if (!r) return null; const v = use(b, r); if (!(v > 0)) return null; const t = v0 > 0 ? D * v0 / v * as(b) : D; let f = 1 + (r.need > 0 ? r.need * this.cf : 0); for (const z of r.neg) if (z !== r.fd) f += -r.iq[z] * this.price_(p, cost, r.it[z], -r.iq[z] * t); let m = 0; if (!money) { m = r.gp; for (let z = 0; z < r.n; z++) if (r.iq[z] > 0 && r.it[z] !== w[1]) m += r.iq[z] * this.sell[r.it[z]] } return [v, f, r, m] }
    const z0 = one(this.tier(s, x.a), x.c || 0); if (!z0) return l; v0 = z0[0]; const had = side(z0[2], a, D), c0 = D * z0[1] - this.gainBy(cost, cost.xp, had, had), seen = new Set([x.a]), name = a.combos ? a.combos[x.c || 0].name : ''
    for (const b of T.acts) {
      if (!b.key || !T.tiers[b.key] || seen.has(b.key) || b.kind === 'combat' || own >= 0 && b.skill !== own) continue; seen.add(b.key); const q = this.tier(s, b.key); if (!q || !q.reqs.every(z => z[0] === 2 || this.has(s, z))) continue
      const same = name && q.combos ? q.combos.findIndex(c => c.name === name) : -1; let best = null; for (const c of same > 0 ? [0, same] : [0]) { const z = one(q, c); if (!z) continue; const t = D * z0[0] / z[0] * as(q), lost = D * z0[3] - t * z[3], part = lost > cost.over && cost.over > 0 ? cost.over / lost : 1, ul = this.ulock(s, q.reqs.filter(y => y[0] === 2)), n = t * z[1] - this.gainBy(cost, cost.xp, side(z[2], q, t), had); if (!(n < 1e15) || !(ul < 1e15)) continue
        for (const y of part < 1 ? [1, part] : [1]) { if (y < 0.08) continue; const x = y * lost, w = y * (c0 - n) - ul - (x > 0 ? cost.full * (Math.max(0, x - cost.over) + 0.05 * Math.min(x, cost.over)) : x * cost.gp); if (!(best && best[0] >= w)) best = [w, b.key, c, y] } } if (best) l.push(best)
    } return l.sort((y, z) => z[0] - y[0])
  }
  /* A plan made for somebody else, or from a time when other steps stood before it, still does what was best then (nine hours of Raw Blowfish for a Message in a Bottle, at Fishing 73, where Raw Fanfish brings experience and GP besides). So every long step once more,
     with the other actions that serve the same end best at that moment, the ones with the most to gain first. vain: the pairs of step and action that did not help */
  assay(p, secs, vain = new WeakMap()) {
    const end = Date.now() + 1000 * secs, leash = this.leash, least = Math.max(300, 0.0003 * p.T), dur = k => p.snap[k + 1][0] - p.snap[k][0]; this.leash = 0; try { while (Date.now() < end) {
      const O = p.genes.map((x, k) => k).filter(k => { const x = p.genes[k]; return x.k === 'do' && x.a !== 'AGI' && !vain.has(x) && this.outlay(p, k) > least }).sort((a, b) => this.outlay(p, b) - this.outlay(p, a)).slice(0, 24).sort((a, b) => a - b), L = []; if (!O.length) break
      for (const k of O) { if (Date.now() > end) break; const x = p.genes[k], D = dur(k); vain.set(x, 1); for (const [n, key, c, f] of this.instead(p, k).slice(0, 4)) if (n > -0.05 * D) L.push([n, x, key, c, f]) } L.sort((a, b) => b[0] - a[0])
      for (const [, x, key, c, part] of L) {
        if (Date.now() > end) break; const k = p.genes.indexOf(x); if (k < 0) continue; const { e, sd, b, f, ...y } = x, q = this.clone(p), z = { ...y, a: key, c }; q.genes = p.genes.slice(); let k0 = k; if (part < 1) { const u = x.u, a0 = p.snap[k][1], D = dur(k); k0 = this.blend(p, q.genes, k, z, part, D); const j = q.genes.indexOf(z) - 1; if (u[0] === 'xp') q.genes[j] = { ...x, u: ['xp', u[1], a0.xp[u[1]] + (1 - part) * (u[2] - a0.xp[u[1]]), ...u.slice(3)] } } else q.genes[k] = z; this.glance(p, k); if (this.repair(q, p.T - 1, k0, 15) && this.score(q) < this.score(p) - 1) { p = q; for (const y of p.genes) if (y === z) vain.set(y, 1) }
      }
    } } finally { this.leash = leash; this.look(p) } return p
  }
  /* Several things at once: the mix of actions that brings all of them in the least time. One action often gives many of them (Bob the Farmer every seed), while each for itself has another quickest way. A linear program: seconds for every action, enough of every item, the least in all; what has to be opened first
     counts by how long the action is used. want: [item, how many there should be]; the result: blocks for a plan, the longest first, each until the thing is there that it is needed for. null: something has no source, or a single action is all there is */
  jointly(st, want) {
    want = want.filter(([i, n]) => st.items[i] < n - 1e-6); const m = want.length, by = new Map(); if (m < 2) return null
    for (let r = 0; r < m; r++) { let any = false; for (const z of this.src(st, 'item', want[r][0]) || []) { if (!(z[1] < 1e9)) continue; const k = (z[0].key || z[0].name) + '|' + (z[3] || 0); let c = by.get(k); if (!c) { const fix = this.ulock(st, z[2]); by.set(k, c = { z, rate: new Float64Array(m), fix: fix < 1e7 ? fix : 1e7 }) } c.rate[r] = Math.max(c.rate[r], 1 / z[1]); any = true } if (!any) return null }
    const C = [...by.values()], n = C.length, need = want.map(([i, q]) => q - st.items[i])
    const solve = cost => {      // the prices of the items (dual) with the simplex method: need * price as high as possible, no action worth more than its time. The time of the actions stands in the last row at the end
      const A = C.map((c, r) => { const v = new Float64Array(m + 1); v.set(c.rate); v[m] = cost[r]; return v }), z = new Float64Array(m + 1), col = need.map((_, j) => -1 - j), row = C.map((_, r) => r); need.forEach((q, j) => { z[j] = -q })
      for (let t = 0; t < 40 * m; t++) {
        let q = -1, b = -1e-9, p = -1, w = Infinity; for (let j = 0; j < m; j++) if (z[j] < b) { b = z[j]; q = j } if (q < 0) break; for (let r = 0; r < n; r++) if (A[r][q] > 1e-15 && A[r][m] / A[r][q] < w) { w = A[r][m] / A[r][q]; p = r } if (p < 0) return null
        const o = A[p], v = o[q]; for (let j = 0; j <= m; j++) o[j] /= v; o[q] = 1 / v; const less = y => { const f = y[q]; if (!f) return; for (let j = 0; j <= m; j++) if (j !== q) y[j] -= f * o[j]; y[q] = -f / v }; for (let r = 0; r < n; r++) if (r !== p) less(A[r]); less(z); const h = col[q]; col[q] = row[p]; row[p] = h
      } const x = new Float64Array(n); col.forEach((c, j) => { if (c >= 0) x[c] = Math.max(0, z[j]) }); return x
    }
    let x = solve(C.map(() => 1)); for (let t = 0; x && t < 5; t++) { const T = Math.max(1, x.reduce((a, b) => a + b, 0)); x = solve(C.map((c, r) => 1 + c.fix / Math.max(x[r], (t < 2 ? 0.3 : 0.02) * T))) } if (!x) return null
    const got = new Float64Array(m), out = []; for (const r of [...x.keys()].filter(r => x[r] > 1).sort((a, b) => x[b] - x[a])) {
      const c = C[r]; let q = -1, w = 0; for (let j = 0; j < m; j++) { const y = x[r] * c.rate[j]; if (!(y > 0)) continue; let all = 0; for (let k = 0; k < n; k++) all += x[k] * C[k].rate[j]; if (all < 1.02 * need[j] && y / need[j] > w) { w = y / need[j]; q = j } got[j] += y } if (q < 0) continue; out.push(this.do(c.z, ['have', want[q][0], got[q] > 0.98 * need[q] ? want[q][1] : st.items[want[q][0]] + got[q]])) }
    return out.length ? out : null
  }
  /* Several actions that train the same skill, or earn money with it. Each has a mastery level of its own and starts slowly with it, so a plan where a single step gets the better action looks longer, although all of them together are shorter (Thieving 99: Fisherman up to 92 and Lumberjack after it
     takes 152 h, Lumberjack from 65 on 144 h). So here all steps from some place on get one action at once: one that the plan has, or one of the two quickest others. vain: what was tried on a plan of about this length */
  sole(p, secs = 1.5, vain = new Set()) {
    const end = Date.now() + 1000 * secs, T = this.T, leash = this.leash; this.leash = 0; try { for (let more = true; more && Date.now() < end;) {
      more = false; const G = new Map(), tag = Math.round(200 * Math.log(p.T)), L = []
      p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI') return; const a = this.act(x.a), u = x.u, s = a.skill; if (a.kind === 'combat' || a.kind === 'course' || !(a.m >= 0) || !(u[0] === 'gp' || u[0] === 'sec' || (u[0] === 'xp' || u[0] === 'fill') && u[1] === s)) return; const t = p.snap[k + 1][0] - p.snap[k][0]; let g = G.get(s); if (!g) G.set(s, g = { t: 0, ks: [], by: new Map() }); g.t += t; g.ks.push(k); const b = g.by.get(x.a) || [0, 0, 0]; b[0] += t; if (t > b[1]) { b[1] = t; b[2] = x.c || 0 } g.by.set(x.a, b) })
      for (const [s, g] of G) {
        if (!(g.t > 0.04 * p.T)) continue; const W = [...g.by].filter(([, b]) => b[0] > 0.01 * p.T).map(([a, b]) => [a, b[2]]); let k0 = g.ks[0], m = 0; for (const k of g.ks) { const t = p.snap[k + 1][0] - p.snap[k][0]; if (t > m) { m = t; k0 = k } }
        const st = p.snap[k0][1], l = []; this.glance(p, k0); for (const [t, z] of this.src(st, 'xp', s).map(z => [z[1] * 1e5 + this.ulock(st, z[2]), z]).filter(z => z[0] < 1e15 && z[1][0].kind !== 'combat' && z[1][0].skill === s).sort((a, b) => a[0] - b[0])) { if (l.length > 1) break; const a = z[0].key; if (!l.some(y => y[0] === a) && !W.some(y => y[0] === a)) l.push([a, z[3] || 0]) }
        for (const [a, c] of [...W, ...l]) { const A = this.act(a), ks = g.ks.filter(k => p.genes[k].a !== a && A.reqs.every(r => r[0] !== 0 || this.has(p.snap[k][1], r))); if (!ks.length) continue; const t = ks.reduce((t, k) => t + p.snap[k + 1][0] - p.snap[k][0], 0); if (t > 0.02 * p.T) L.push([t, a, c, ks]) }
      }
      for (const [, a, c, ks] of L.sort((x, y) => y[0] - x[0])) { let half = ks; for (let n = 0; n < 3 && half.length; n++) {
        if (Date.now() > end) return p; const h = a + c + '|' + tag + '|' + half.length; if (!vain.has(h)) {
          vain.add(h); const q = this.clone(p); q.genes = p.genes.slice(); for (const k of half) { const { e, sd, b, f, w, fed, ...y } = p.genes[k]; q.genes[k] = { ...y, a, c } } this.glance(p, half[0]); if (this.repair(q, 1.02 * p.T, half[0], 60)) { const z = this.act(a).inp?.length || this.act(p.genes[half[0]].a).inp?.length ? this.excess(q, 0.4) : q; if (this.score(z) < this.score(p) - 1) { p = z; more = true; break } } }
        half = half.slice(Math.ceil(half.length / 2)) }
        if (more) break }
    } } finally { this.leash = leash; this.look(p) } return p
  }
  /* A fight eats what lies there, the kind there is most of, also Snape Grass that heals 40 hitpoints a piece and took a minute of thieving. The repair then only sees that a recipe lacks it later on, and collects it once more. So whatever food is collected on purpose after it was eaten stays in the bank (b: what a step leaves),
     as long as other food for it takes less time than collecting it. vain: pairs of step and food that were tried */
  uneaten(p, secs, vain = new WeakMap()) {
    const T = this.T, end = Date.now() + 1000 * secs, leash = this.leash, N = p.genes.length, S = p.snap, L = [], heal = this.foodHeal; this.leash = 0
    try { const G = new Map(); p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI') return; const m = this.meant(x.u); if (m[0] !== 'have' || !(heal[m[1]] > 0)) return; const i = m[1], q = S[k + 1][1].items[i] - S[k][1].items[i], t = S[k + 1][0] - S[k][0]; if (q > 1 && t > 60) { if (!G.has(i)) G.set(i, []); G.get(i).push([k, q, t]) } })
      if (!G.size) return p; for (let k = 0; k < N; k++) { const x = p.genes[k]; if (x.k !== 'do' || x.a === 'AGI') continue; const a = this.act(x.a); if (a.kind !== 'combat' && !a.hit) continue; const no = vain.get(x)
        for (const [i, l] of G) { if (no && no.has(i) || (a.inp || []).some(z => z[0] === i)) continue; const q = S[k][1].items[i] - S[k + 1][1].items[i]; if (!(q > 1)) continue; let left = q, gain = 0; for (const [n, m, t] of l) { if (n <= k || !(left > 0)) continue; const y = Math.min(left, m); left -= y; gain += y * (t / m - heal[i] * this.cf) } if (gain > 60) L.push([gain, x, i, q - left]) } }
      L.sort((a, b) => b[0] - a[0]); const tries = L.length ? [L] : []
      while (tries.length && Date.now() < end) { const l = tries.shift(), M = new Map(); for (const [, x, i, q] of l) { if (!M.has(x)) M.set(x, []); M.get(x).push([i, q]) } const h = p.genes.slice(); let k0 = -1; h.forEach((x, k) => { const y = M.get(x); if (!y) return; if (k0 < 0) k0 = k; const b = (x.b || []).filter(z => !y.some(w => w[0] === z[0])); for (const [i, q] of y) b.push([i, Math.ceil(p.snap[k + 1][1].items[i] + q)]); const { fed: _, ...w } = x, z = h[k] = { ...w, b }; if (y.some(w => w[0] === z.f)) delete z.f; const no = new Set(vain.get(x)); for (const [i] of y) no.add(i); vain.set(z, no); vain.set(x, no) }); if (k0 < 0) continue
        const q = this.clone(p); q.genes = h; const ok = this.repair(q, p.T * 1.02, k0, 200), n = l.length >> 1; if (this.attlog) this.attlog('uneaten', l.length, 'hope', (l.reduce((t, z) => t + z[0], 0) / 60).toFixed(1), 'got', ok ? ((p.T - q.T) / 60).toFixed(1) : JSON.stringify(this.why).slice(0, 80)); if (ok && this.score(q) < this.score(p) - 1) p = q; else if (n) tries.push(l.slice(0, n), l.slice(n)) }
    } finally { this.leash = leash; this.look(p) } return p
  }
  /* What is worn in a step is chosen for the step alone (w: 0), or also for what its materials cost and what it brings on the side (1), or for mastery (2), or for what makes the material last (4; planner.js fit). For a short step whose material took days that matters far more than its own minutes: the last levels of the Farming Potion took an hour and
     four and a half thousand Snape Grass, two days of thieving, and the crown that spares a third of them lay in the bank. The move that tries it (look) comes to the long steps only. So every step is reckoned with each of the ways to dress, time and material at the prices of this plan; all that gain are changed at once,
     and if that does not do, one half after the other, and so on. vain: steps that were looked at */
  attire(p, secs, vain = new WeakMap()) {
    const end = Date.now() + 1000 * secs, leash = this.leash, L = []; this.leash = 0
    try { p.genes.forEach((x, k) => {
      if (x.k !== 'do' || x.a === 'AGI' || vain.has(x)) return; const b = this.act(x.a), D = p.snap[k + 1][0] - p.snap[k][0]; if (b.kind === 'combat' || !b.gear || !b.gear.length || !(D > 1)) return; vain.set(x, 1)
      const s = p.snap[k][1], a = this.tier(s, x.a), c = x.c || 0, m = this.meant(x.u), own = m[0] === 'xp' ? m[1] : -1, seen = new Set(), old = this.garb; let v0 = 0, y0 = 0, had = null, best = null; this.glance(p, k); const cost = this.costs(p, k)
      for (const w of [x.w || 0, 0, 1, 2, 3, 4]) {
        if (w === 2 && !(m[0] === 'xp' && a.m >= 0)) continue; this.garb = w; let g; try { g = this.gearFor(s, a, c, x.u) } finally { this.garb = old } const id = g.map(z => z[0]).sort().join(); if (seen.has(id)) continue; seen.add(id); const r = this.at(this.ctx(s, a, c, g), s), v = r ? this.worth(a, r, x.u) : 0; if (!(v > 0)) { if (!v0) return; continue }
        v0 ||= v; const t = D * v0 / v, side = this.sides(r, t, own); if (a.skill !== own && r.xp > 0) side.set(a.skill, (side.get(a.skill) || 0) + r.xp * t); had ||= side; let f = 1 + (r.need > 0 ? r.need * this.cf : 0), gp = r.gp; for (let z = 0; z < r.n; z++) if (r.iq[z] > 0) gp += r.iq[z] * this.sell[r.it[z]]; else if (r.iq[z] < 0 && z !== r.fd) f -= r.iq[z] * this.price_(p, cost, r.it[z], -r.iq[z] * t)
        const y = t * f - this.gainBy(cost, cost.xp, side, had) - (this.earns(x.u) ? 0 : gp * t * cost.gp); if (!best) { y0 = y; best = [0, x, w] } else if (y0 - y > best[0]) best = [y0 - y, x, w]
      } if (best && best[0] > 5) L.push(best)
    }); L.sort((a, b) => b[0] - a[0]); const tries = L.length ? [L] : []
      while (tries.length && Date.now() < end) { const l = tries.shift(), M = new Map(l.map(([, x, w]) => [x, w])), h = p.genes.slice(); let k0 = -1; h.forEach((x, k) => { if (!M.has(x)) return; if (k0 < 0) k0 = k; const { w: _, ...y } = x, w = M.get(x), z = h[k] = w ? { ...y, w } : y; vain.set(z, 1) }); if (k0 < 0) continue
        let q = this.clone(p); q.genes = h; if (!this.repair(q, p.T * 1.02, k0, 60)) { if (l.length > 1) { const n = l.length >> 1; tries.push(l.slice(0, n), l.slice(n)) } continue } const w = l.reduce((t, z) => t + z[0], 0); if (w > 60) q = this.excess(q, Math.min(3, Math.max(0.5, (end - Date.now()) / 1000))); if (this.attlog) this.attlog(l.length, 'hope', (w / 60).toFixed(1), 'got', ((p.T - q.T) / 60).toFixed(1)); if (this.score(q) < this.score(p) - 1) p = q; else if (l.length > 1) { const n = l.length >> 1; tries.push(l.slice(0, n), l.slice(n)) } }
    } finally { this.leash = leash; this.look(p) } return p
  }
  /* Seconds the steps from block k to block n would be shorter by if obstacle g stood there (on) or did not: at the rates they would have, nothing else changed */
  swayed(p, k, n, g, on, least = 600) {
    let w = 0; for (let j = k; j < n; j++) {
      const x = p.genes[j], D = p.snap[j + 1][0] - p.snap[j][0]; if (x.k !== 'do' || x.a === 'AGI' || D < least) continue; const s = p.snap[j][1], z = this.copy(s); if (on) { this.build(z, g); z.own[g] = 1; z.cm = undefined; z.ok = 0 } else { z.bt[g] &= 127; this.relink(z) } this.sync(z)      // (as if the places before it were filled)
      const a = this.act(x.a), c = x.c || 0, pay = s => { let r; if (a.kind === 'combat') { const eq = this.worn(s); r = this.fight(s, a, this.levels(s), eq, eq.join(','), OPEN, c); if (typeof r === 'string') return 0 } else { const t = this.tier(s, x.a); r = this.rec(s, t, c, this.gearFor(s, t, c, x.u)) } return r ? this.worth(a, r, x.u) / (1 + (r.need > 0 ? r.need * this.cf : 0)) : 0 }, v0 = pay(s), v1 = pay(z); if (v0 > 0 && v1 > 0) w += D * (1 - v0 / v1)      // (with the time for the food)
    } return w
  }
  /* An obstacle that takes more from what comes next than it gives (Heat Trap: a tenth of the damage, Tree Balance: 4 % of the experience) is torn down when its last lap for a long time is run. done: the laps that were looked at */
  demolish(p, secs, done = new WeakSet()) {
    const T = this.T, end = Date.now() + 1000 * secs, leash = this.leash, lap = x => x.k === 'do' && x.a === 'AGI'; this.leash = 0
    try { for (const x of p.genes.filter(x => lap(x) && !done.has(x))) {
      if (Date.now() > end) break; done.add(x); const k = p.genes.indexOf(x) + 1; if (!k) continue; let n = k; while (n < p.genes.length && !lap(p.genes[n])) n++; if (p.snap[n][0] - p.snap[k][0] < 3600) continue; const s = p.snap[k][1], L = []
      for (const q of Object.keys(T.obst)) { const g = T.obst[q].find(g => s.bt[g] & 128); if (g === undefined || p.genes.slice(k, n).some(y => y.k === 'raze' && +y.q === +q)) continue; const w = this.swayed(p, k, n, g, false); if (w > 60) L.push([w, +q]) }
      for (const [, q] of L.sort((a, b) => b[0] - a[0])) { const j = p.genes.indexOf(x) + 1, z = this.clone(p); z.genes.splice(j, 0, { k: 'raze', q }); if (this.repair(z, p.T - 1, j, 60) && this.score(z) < this.score(p) - 1) p = z }
    } } finally { this.leash = leash } return p
  }
  /* Obstacles that help with something long are worth training Agility for before it, not at some time: Rooftop Run in front of sixty hours of Thieving. What it costs (laps that a goal wants anyway only come sooner) shows in the repaired plan. tried: obstacle and step */
  pave(p, secs, tried = new Map()) {
    const T = this.T, end = Date.now() + 1000 * secs, leash = this.leash, B = T.boosts, dur = k => p.snap[k + 1][0] - p.snap[k][0], near = 0.004, done = tried.done ||= new WeakMap(); this.leash = 0
    try { const O = p.genes.map((x, k) => k).filter(k => { const x = p.genes[k]; return x.k === 'do' && x.a !== 'AGI' && dur(k) > Math.max(3600, 0.0005 * p.T) && !(p.T > 0.98 * done.get(x)) }).sort((a, b) => dur(b) - dur(a)).slice(0, 12), L = []
      for (const k of O) { if (Date.now() > end) break; const s = p.snap[k][1]; done.set(p.genes[k], p.T); for (const q of Object.keys(T.obst)) { let n = k + 1; while (n < p.genes.length && !(p.genes[n].k === 'buy' && T.obst[q].includes(p.genes[n].g))) n++; for (const g of T.obst[q]) { if (s.bt[g] & 128 || !B[g].ok) continue; const M = tried.get(p.genes[k]) || new Set(); if (M.has(g)) continue; const b = this.bill(s, g), w0 = this.swayed(p, k, k + 1, g, true, 0); if (w0 < 60) { M.add(g); tried.set(p.genes[k], M); continue } const w = w0 + this.swayed(p, k + 1, n, g, true, 1800), c = b.gp * this.costs(p, k).gp + b.cost.reduce((t, [i, m]) => t + (s.items[i] < m ? Math.min(this.now(s, i, m - s.items[i]), this.mat[i] ? (m - s.items[i]) * this.mat[i] * this.cg : BIG) : 0), 0); if (w > 0.5 * c) { L.push([w - c, p.genes[k], g]); done.delete(p.genes[k]) } } } }      // (done: a step for which nothing is left to try)
      for (const [, x, g] of L.sort((a, b) => b[0] - a[0]).slice(0, 12)) { if (Date.now() > end) break; const M = tried.get(x) || new Set(); if (M.has(g)) continue; M.add(g); tried.set(x, M); const k = p.genes.indexOf(x); if (k < 0) continue; const z = this.clone(p); z.genes.splice(k, 0, { k: 'buy', g }); let y = this.repair(z, p.T * 1.05, k, 200) ? z : null; if (this.pavelog) this.pavelog([(p.snap[k][0] / 3600).toFixed(0) + "h", B[g].key, y ? ((y.T - p.T) / 60).toFixed(1) : JSON.stringify(this.why).slice(0, 80)]); if (y && y.T < p.T * (1 + near) && !(this.score(y) < this.score(p) - 1)) y = this.excess(y, 1.5); if (y && this.score(y) < this.score(p) - 1) p = y }
    } finally { this.leash = leash } return p
  }
  /* The course that is best for the laps themselves is not the one that is best for everything else: Heat Trap makes them shorter and takes a tenth of the damage, Boulder Move is worth its bars only with fifty hours of laps in front of it. For hours of laps each place of the course is looked at:
     what else could stand there during them (built in front, or as soon as the laps have paid for it), and what afterwards: the same, the old one again, or nothing. tried: laps and obstacles */
  coursework(p, secs, tried = new Map()) {
    const T = this.T, B = T.boosts, A = this.AGI, end = Date.now() + 1000 * secs, leash = this.leash, lap = x => x.k === 'do' && x.a === 'AGI', dur = k => p.snap[k + 1][0] - p.snap[k][0], near = 0.004; if (!(A >= 0)) return p
    const rate = (s, x) => { const a = this.course, c = x.c || 0, r = this.rec(s, a, c, this.gearFor(s, a, c, x.u)); return r ? this.worth(a, r, x.u) : 0 }, put = (s, g) => { const z = this.copy(s); this.build(z, g); this.sync(z); return z }
    const pay = (g, k) => { const s = p.snap[k][1], b = this.bill(s, g); return b.gp * this.costs(p, k).gp + b.cost.reduce((t, [i, m]) => t + (s.items[i] < m ? Math.min(this.now(s, i, m - s.items[i]), this.mat[i] ? (m - s.items[i]) * this.mat[i] * this.cg : BIG) : 0), 0) }      // (what is there costs nothing here: if it is needed later the repair says so)
    this.leash = 0; try {
      const L = [], O = p.genes.map((x, k) => k).filter(k => lap(p.genes[k]) && dur(k) > Math.max(3600, 0.001 * p.T)).sort((a, b) => dur(b) - dur(a)).slice(0, 8); if (!O.length) return p
      for (const k of O) {
        if (Date.now() > end) break; const x = p.genes[k], M = tried.get(x) || new Set(), s0 = p.snap[k][1]; tried.set(x, M); let full = true
        for (const q of Object.keys(T.obst)) {
          if (!full) break; const on = T.obst[q].find(g => s0.bt[g] & 128); full = on !== undefined      // (a place counts only while all in front of it are filled)
          let n = k + 1, e = k; for (; n < p.genes.length; n++) { const y = p.genes[n]; if (y.k === 'buy' && T.obst[q].includes(y.g) || y.k === 'raze' && +y.q === +q) break; if (lap(y)) e = n } const G = T.obst[q].filter(g => g !== on && B[g].ok && !this.noBuy[g] && !M.has(g) && B[g].reqs.every(r => this.has(s0, r))); if (!G.length) continue
          const l = []; for (let j = k; j <= e; j++) if (lap(p.genes[j]) && dur(j) > 600) { const s = this.copy(p.snap[j][1]); s.xp[A] = (s.xp[A] + p.snap[j + 1][1].xp[A]) / 2; this.sync(s); l.push([j, s, rate(s, p.genes[j])]) }
          for (const g of G) {
            let w = 0; for (const [j, s, v] of l) if (v > 0) { const u = rate(put(s, g), p.genes[j]); w += u > 0 ? dur(j) * (1 - v / u) : -Infinity } if (!(w > 120)) { M.add(g); continue }
            if (e > k) w += this.swayed(p, k + 1, e, g, true); const c = pay(g, k), late = [[n > e + 1 ? this.swayed(p, e + 1, n, g, true, 1800) : 0, null]]; if (on !== undefined && n > e + 1) late.push([this.swayed(p, e + 1, n, on, false, 1800), { k: 'raze', q: +q }], [-pay(on, e + 1), { k: 'buy', g: on }]); late.sort((a, b) => b[0] - a[0])
            const v = w - c + late[0][0]; if (v > -0.5 * w) L.push([v, x, g, p.genes[e], late]); else M.add(g)
          }
        }
      }
      for (const [v, x, g, y, late] of L.sort((a, b) => b[0] - a[0]).slice(0, 12)) {
        if (Date.now() > end) break; const M = tried.get(x); if (M.has(g)) continue; M.add(g); const k = p.genes.indexOf(x), e = p.genes.indexOf(y); if (k < 0 || e < 0) continue; let best = null
        const s = p.snap[k][1], t = p.snap[k + 1][1], miss = 1.03 * this.bill(s, g).gp - s.gp, f = miss > 0 && x.u[0] === 'xp' && t.gp > s.gp ? miss / (t.gp - s.gp) : 1, ways = f < 0.6 ? [f, 0] : [0]      // (the first laps pay for it)
        for (const h of ways) for (const [w, z] of late.slice(0, 2)) {
          if (Date.now() > end || w < late[0][0] - 1800) break; const q = this.clone(p); q.genes = p.genes.slice(); if (z) q.genes.splice(e + 1, 0, { ...z }); q.genes.splice(k, 0, ...h ? [{ ...x, u: ['xp', A, s.xp[A] + h * (t.xp[A] - s.xp[A])] }] : [], { k: 'buy', g })
          let r = this.repair(q, p.T * 1.03, k, 200) ? q : null; if (this.lapslog) this.lapslog([(p.snap[k][0] / 3600).toFixed(0) + 'h', B[g].key, h ? 'after ' + (100 * h).toFixed(0) + '%' : '', z ? z.k : 'stays', 'hoped', (v / 60).toFixed(0), 'min, got', r ? ((p.T - r.T) / 60).toFixed(1) : JSON.stringify(this.why).slice(0, 80)])
          if (r && r.T < p.T * (1 + near) && !(this.score(r) < this.score(best || p) - 1)) r = this.excess(r, 1.5); if (r && this.score(r) < this.score(best || p) - 1) best = r
        } if (best) p = best
      }
    } finally { this.leash = leash } return p
  }
  /* The higher places of the course open in the middle of the laps (level 70, 80, 90), and nobody asks then what could stand there. For the laps alone it does not pay (a stored plan for Agility has none of it), but with a fight skill among the goals the levels and coins that it takes are there anyway:
     with Raft Building and Ice Jump the way to 99 takes 150 instead of 220 hours. So the laps are cut where the level is reached, and what could stand in the first empty place, or in the one behind it (the repair fills the gap), is tried there, the most promising first; the two best are cleaned
     before they are judged. tried: obstacles, at which length of the plan. least: only laps of such a share of the plan. unclimbed_: there are more, the time was up */
  ascend(p, secs = 3, tried = this.climbed_ ||= new Map(), least = 0.01) {
    const T = this.T, B = T.boosts, A = this.AGI, end = Date.now() + 1000 * secs, leash = this.leash, lap = x => x.k === 'do' && x.a === 'AGI'; this.unclimbed_ = false; if (!(A >= 0) || !(p.snap.length > p.genes.length)) return p
    const asks = g => Math.max(0, ...B[g].reqs.filter(r => r[0] === 0 && r[1] === A).map(r => r[2])), laps = (p, x) => p.genes.reduce((t, y, k) => { if (!lap(y)) return t; const a = p.snap[k][1].xp[A], b = p.snap[k + 1][1].xp[A]; return b > x + 1 ? t + (p.snap[k + 1][0] - p.snap[k][0]) * (a >= x ? 1 : (b - x) / (b - a)) : t }, 0)
    const at = (p, x) => p.genes.findIndex((y, n) => lap(y) && p.snap[n + 1][1].xp[A] > x + 1)
    const put = (p, g, ms) => { const x = asks(g), k = at(p, x); if (k < 0) return null; const l = p.genes.slice(), y = l[k], b = { k: 'buy', g }; if (p.snap[k][1].xp[A] < x - 1) l.splice(k, 1, { ...y, u: ['xp', A, x] }, b, y.u[0] === 'xp' ? y : { ...y, u: ['xp', A, p.snap[k + 1][1].xp[A]] }); else l.splice(k, 0, b); const q = this.clone(p), due = this.due; q.genes = l; this.due = Date.now() + ms; try { return this.repair(q, 1.05 * p.T, k, 300) ? q : null } finally { this.due = due } }
    this.leash = 0; try {
      const places = Object.keys(T.obst).map(Number).sort((a, b) => a - b); for (let round = 0; round < 4; round++) {
        const Z = p.snap[p.genes.length][1], f = places.findIndex(q => !T.obst[q].some(g => Z.bt[g] & 128)); if (f < 0) break; const L = []
        for (const g of places.slice(f, f + 2).flatMap(q => T.obst[q])) {
          if (!B[g].ok || this.noBuy[g] || Math.abs(tried.get(g) / p.T - 1) < 0.03) continue; const x = asks(g), t = laps(p, x); if (!(t > Math.max(3600, least * p.T))) continue; const k = at(p, x), s = this.copy(p.snap[k + 1][1]); s.xp[A] = Math.max(x, (Math.max(x, p.snap[k][1].xp[A]) + s.xp[A]) / 2); for (const o of this.pillars) s.bt[o] &= 127; this.sync(s)
          const rate = s => { const a = this.course, y = p.genes[k], r = this.rec(s, a, y.c || 0, this.gearFor(s, a, y.c || 0, y.u)); return r ? this.xpr(a, r, A) : 0 }, v0 = rate(s), z = this.copy(s); this.build(z, g); for (const q of places) { if (T.obst[q].includes(g)) break; if (!T.obst[q].some(o => z.bt[o] & 128)) { const o = T.obst[q].find(o => B[o].ok && !this.noBuy[o]); if (o !== undefined) this.build(z, o) } } this.sync(z); const v1 = rate(z); if (!(v0 > 0) || !(v1 > v0)) { tried.set(g, p.T); continue }
          const s0 = p.snap[k][1], b = this.bill(s0, g), c = this.costs(p, k), w = t * (1 - v0 / v1), pay = Math.max(0, b.gp - s0.gp) * c.gp + b.cost.reduce((n, [i, m]) => n + (s0.items[i] < m ? Math.min(this.now(s0, i, m - s0.items[i]), this.mat[i] ? (m - s0.items[i]) * this.mat[i] * this.cg : BIG) : 0), 0) + this.ulock(s0, B[g].reqs.filter(r => r[0] !== 0 || r[1] !== A)); if (w > Math.max(600, 0.15 * pay)) L.push([w / (pay + 3600), g, w, pay])
        } if (!L.length) break; L.sort((a, b) => b[0] - a[0]); const ripe = []; let out = false
        for (const [, g, w, pay] of L) { if (Date.now() > end - 400 * secs && ripe.length || Date.now() > end) { out = true; break } tried.set(g, p.T); const t = Date.now(), q = put(p, g, ripe.length || tried.size > 2 ? 1200 : 3000); if (this.climblog) this.climblog(B[g].key, (w / 3600).toFixed(2), (pay / 3600).toFixed(2), q ? ((q.T - p.T) / 3600).toFixed(2) : 'no', Date.now() - t); if (q) ripe.push([this.score(q), q]) } this.unclimbed_ = out; ripe.sort((a, b) => a[0] - b[0]); let best = null
        for (const [c, q] of ripe.slice(0, 2)) { if (best && (Date.now() > end || c > 1.03 * ripe[0][0])) break; let z = this.excess(q, 1); z = this.forgo(z, 1.5, () => {}).p; if (this.score(z) < 1.01 * this.score(p) && !(this.score(z) < this.score(p) - 1)) z = this.omit(z, 1).p; if (this.climblog) this.climblog('  cleaned', ((q.T - p.T) / 3600).toFixed(2), ((z.T - p.T) / 3600).toFixed(2)); if (this.score(z) < this.score(best || p) - 1) best = z } if (!best) break; p = best; if (Date.now() > end) break
      }
    } finally { this.leash = leash } return p
  }
  /* Blocks for money stand in a row with what they pay for, and none of them can be left out alone: what it paid for asks for the money again (seven hours of Man for Thieving Gloves that the Chef would have paid for pack by pack). So whole stretches of them go at once, with the gloves, the material
     and the bank slots that are bought in between, the longest first, and the repair puts back what is really needed, paid little by little (rounds, parcel). vain: what was tried on a plan of about this length already */
  sprees(p, secs, vain = new Map()) {
    let part = vain.part ?? 0.004; const end = Date.now() + 1000 * secs, leash = this.leash, due = this.due, shop = x => x.k === 'glove' || x.k === 'slots' || x.k === 'ord' || x.k === 'item' && !this.gearItem[x.i] && !this.eqItem[x.i], G = this.goal, gears = (y, no) => { const a = y.k === 'do' && y.c && y.a !== 'AGI' && this.act(y.a), c = a && a.combos && a.combos[y.c]; return !!c && !!c.gl && [...no].some(x => x.k === 'glove' && (c.use || []).includes(x.i)) }
    this.leash = 0; try { for (let more = true; more && Date.now() < end;) {
      more = false; const g = p.genes, S = p.snap, l = [], least = Math.max(300, part * p.T), done = [], hunts = new Set(), money = x => x.k === 'do' && x.a !== 'AGI' && (hunts.has(x) || x.u[0] !== 'goal' && this.earns(x.u) && !/^(xp|mxp|pool|fill)$/.test(this.meant(x.u)[0] || ''))
      for (let k = 0; k + 1 < g.length; k++) { const x = g[k]; if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'have' || !this.gearItem[x.u[1]] && !this.eqItem[x.u[1]] || !shop(g[k + 1])) continue; const won = this.funds(S[k + 1][1]) - this.funds(S[k][1]); let e = k + 1; while (e < g.length && shop(g[e])) e++; if (won > 0 && this.funds(S[k + 1][1]) - this.funds(S[e][1]) > 0.5 * won) hunts.add(x) }      // (hours of Man for the Boots of Stealth: they pay for the gloves behind it)
      for (let a = 0; a < g.length; a++) if (money(g[a])) for (let k = a, t = 0, gap = 0; k < g.length; k++) { const d = S[k + 1][0] - S[k][0]; if (money(g[k])) { t += d; if (t > least) { let e = k; while (e + 1 < g.length && shop(g[e + 1])) e++; l.push([t, a, e]) } } else if (g[k].k === 'do' && (gap += d) > 1800) break }      // (half an hour of other work may stand in between, it stays)
      for (const [t, a, e] of l.sort((x, y) => y[0] - x[0])) {
        if (Date.now() > end) break; if (done.some(z => z[0] - t < 0.12 * z[0] && (z[1] === a || z[2] === e))) continue; const no = new Set(); for (let k = a; k <= e; k++) if (money(g[k]) || shop(g[k])) no.add(g[k]); let id = ''; for (const x of no) if (x.k === 'do') id += x.a + '|' + (x.c || 0) + '|' + Math.round(x.u[2] / 60) + ' '; done.push([t, a, e]); if (p.T > 0.97 * vain.get(id)) continue; vain.set(id, p.T)
        const q = this.clone(p), n = g.length - 1; q.genes = g.map((x, k) => { if (k < a || x.k !== 'do') return x; let y = x; if (x.e && gears(x, no)) { const { e, ...z } = x; y = z } if (k === n && x.u[0] === 'gp' && !(G.gp > 0)) y = { ...y, u: ['goal'] }; return y }).filter((x, k) => k === n || !no.has(g[k])); this.due = Math.min(due || Infinity, Date.now() + Math.max(1500, 2 * n)); const ok = this.repair(q, p.T - 1, a, 80); this.due = due; if (ok && this.score(q) < this.score(p) - 1) { p = q; more = true; break }
      }
      if (!more && Date.now() < end && least > 300) { part = vain.part = part / 4; more = true }      // (nothing of that length: shorter ones)
    } } finally { this.leash = leash; this.due = due } return p
  }
  /* the skill that makes most of the GP of a plan */
  breadwin(p) { const m = new Map(); let b; p.genes.forEach((x, k) => { if (x.k !== 'do') return; const a = this.act(x.a), s = a.kind === 'combat' ? 'fight' : a.skill, g = this.funds(p.snap[k + 1][1]) - this.funds(p.snap[k][1]); if (g > 0) { m.set(s, (m.get(s) || 0) + g); if (b === undefined || m.get(s) > m.get(b)) b = s } }); return b }
  /* several first plans, each brushed for a moment; the best one is returned, the others stay as lines for strive. seeds: lists of blocks from plans made for something like this (a new character on the same way); one is made to fit first, strive takes them over in the thorough way, too */
  launch(secs, tries = 400, seeds = [], say = null) {
    this.slotsBy = null; this.tilled_ = Infinity; let t0 = Date.now(), top = Infinity; const el = () => (Date.now() - t0) / 1000, l = [], fit = [], each = Math.max(0.4, secs * 0.1), S = this.offer(seeds), least = () => Math.min(...l.concat(fit).map(z => z.p.T))
    const tell = p => { if (p.T < top) { top = p.T; if (say) { const t = Date.now(); say(p); this.slotsBy = null; t0 += Date.now() - t } } }, add = (p, z, t) => { if (z && p.T > 18000) { p = this.outfitting(this.leavings(p, 0.5 * each), 0.6 * each); S.todo = S.todo.filter(m => m !== 'left' && m !== 'tools') } if (z) p = this.forgo(p, each, () => {}).p; { const w = Date.now(); p = this.quaff(this.till(p, 4, 3, tell)); t0 += Date.now() - w } p = this.brush(p, each); tell(p); l.push({ p, n: z ? 'seed' : 'start', t: (Date.now() - t) / 1000, g: z && z.g, old: !!z }) }
    { const G = this.goal; if (!S.open.length && G.gp > 0 && !G.xp.length && !G.items.length && !G.mxp.length && !(G.own || []).length) for (const p of this.solo()) add(p, null, Date.now()) }
    const one = S.open[0], lead = () => fit.reduce((a, b) => b.p.T < a.p.T ? b : a).p, early = z => { if (fit.length && el() > (z === one ? 1.5 : 3) && lead().T < 0.9 * top) tell(lead()) }; for (const z of S.open.splice(0)) { const ok = fit.length && el() > secs * 0.7 ? null : this.resume(z, Math.max(3, secs * 0.6), 3 * least()); if (ok) fit.push(z); else if (ok === null) S.open.push(z); early(z) }      // all of them first: it takes a second or less for each. Where it takes longer, a first one is told as soon as there is one, and any that is a good deal shorter
    while (S.open.length && el() < 2 * secs) { const z = S.open.shift(), ok = this.resume(z, Math.max(1.5, secs * 0.6), 3 * least()); if (ok) fit.push(z); else if (ok === null) S.open.push(z); early(z) }      // (a slow computer: a stored plan is worth more than anything else that can be done in that time)
    if (fit.length && el() > 1 && lead().T < 0.97 * top) tell(lead())
    for (const z of fit.sort((a, b) => a.p.T - b.p.T)) if (l.length && (el() > secs * 0.8 || z.p.T > 2 * l[0].p.T)) S.side.push({ p: z.p, n: 'seed', t: 0, s: this.score(z.p), g: z.g }); else add(z.p, z, Date.now()); fit.length = 0
    for (let n = 0; n < 24 && (el() < secs * 0.7 || !l.length && n < 8 || S.open.length && el() < secs); ) {
      const t = Date.now(), z = n % 2 ? S.open.shift() : null; if (z) { n++; const ok = this.resume(z, Math.max(1.5, secs * 0.3), 3 * least()); if (ok) add(z.p, z, t); else if (ok === null) S.open.push(z); continue }
      S.begun++; this.temp = [4, 2, 8][n++ % 3]; this.due = l.length ? t0 + 1000 * secs : 0; const p = this.fitted([], l.length ? 3 * least() : Infinity, tries); this.due = 0; if (p) add(p, null, t); else if (!l.length) tries = Math.min(3000, tries * 1.5); this.temp = 4
    }
    if (!l.length) return null; for (const z of l) z.s = this.score(z.p); l.sort((a, b) => a.s - b.s); { const z = l.find(z => z.n === 'start'); if (z) S.hope = z.s / l[0].s } while (el() < secs * 0.95 && l.length > 1) { for (const z of l.slice(0, 2)) { const w = Math.max(0.2, Math.min(each * 1.5, secs - el())); z.p = this.brush(z.p, w); z.t += w; z.s = this.score(z.p); tell(z.p) } l.sort((a, b) => a.s - b.s) }
    if (this.racy) S.begun = 0; if (this.under) S.wait = l.filter(z => z.g && z.s < 1.4 * l[0].s).map(z => z.g); S.side.push(...l.slice(1)); return l[0].p
  }
  /* Which part first? One that makes what the others use up: whoever trains Woodcutting to 99 has the logs for Firemaking and Fletching afterwards, the other way round they are cut twice. runs: every part played alone from the start.
     Counted are the seconds that a part spends on the skills of another one */
  foremost(runs) {
    const N = runs.length, G = this.goal, s0 = this.start_, T = this.T, own = runs.map(r => { const o = new Set(); if (!r) return o; const e = r.B.snap[r.B.genes.length][1]; for (const [s, q] of G.xp) if (s0.xp[s] < q - 1 && e.xp[s] >= q - 1) o.add(s); for (const [m, q] of this.mg) if (s0.mxp[m] < q - 1 && e.mxp[m] >= q - 1) o.add(T.mskill[m]); return o })
    const spent = runs.map(r => { const h = new Map(); if (r) r.B.genes.forEach((x, k) => { if (x.k === 'do' && x.a !== 'AGI') { const s = this.act(x.a).skill, d = r.B.snap[k + 1][0] - r.B.snap[k][0]; if (d > 0) h.set(s, (h.get(s) || 0) + d) } }); return h })
    const w = own.map((o, i) => spent.map((h, j) => i === j ? 0 : [...o].reduce((t, s) => t + (own[j].has(s) ? 0 : h.get(s) || 0), 0))), val = o => { let t = 0; for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) t += w[o[a]][o[b]]; return t }
    let o = runs.map((r, i) => i), v = val(o); for (let more = true, n = 0; more && n < 50; n++) { more = false; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { if (i === j) continue; const q = o.slice(), [x] = q.splice(i, 1); q.splice(j, 0, x); const z = val(q); if (z > v + 60) { o = q; v = z; more = true } } } return o
  }
  /* Several goals: which of their own plans the beginning needs at all. parts: a list of blocks for each goal, order: numbers of parts, the best order so far. One part after the other is taken out as long as the mended plan gets shorter
     (the repair puts behind it what is missing, with the levels and the money of that moment). The blocks of the best plan, null: nothing can be left out and it is not shorter than `made` either (the best plan so far). this.whittled: { from, to, order, tried } */
  whittle(parts, order, secs = 5, made = Infinity) {
    const t0 = Date.now(), end = t0 + 1000 * secs, due = this.due, stat = this.whittled = { from: 0, to: 0, order, tried: 0, secs: 0 }; let o = order.slice(), best = null, top = Infinity
    const fit = l => { const p = this.plan(this.stale(l.flatMap(i => parts[i]).map(x => ({ ...x })), this.start_)); stat.tried++; return this.repair(p, top, 0, 300) ? p : null }
    this.due = due > 0 ? Math.min(due, end) : end; try {
      best = fit(o); if (!best) return null; stat.from = stat.to = top = best.T; const worth = i => { let t = 0; const own = new Set(parts[i].map(x => x.a + '|' + (x.u || []).slice(0, 2))); best.genes.forEach((x, k) => { if (x.k === 'do' && own.has(x.a + '|' + (x.u || []).slice(0, 2))) t += best.snap[k + 1][0] - best.snap[k][0] }); return t }
      for (let more = true; more && o.length > 1 && Date.now() < end;) { more = false; const w = new Map(o.map(i => [i, worth(i)])); for (const i of o.slice().sort((a, b) => w.get(b) - w.get(a))) { if (Date.now() > end) break; const q = o.filter(j => j !== i), p = fit(q); if (p && p.T < 0.999 * top) { o = q; best = p; stat.to = top = p.T; stat.order = o; more = true; break } } }
    } finally { this.due = due; stat.secs = (Date.now() - t0) / 1000 } return o.length < order.length || top < 0.97 * made ? best.genes.map(x => ({ ...x })) : null
  }
  /* Several ways to begin: the parts of several goals in different orders, or without one of them (the repair makes up for it with what this character has: often better than the plan of a new one). What a beginning is worth shows only after
     the superfluous steps are gone, a plan that looks a fifth longer at first can come out as the best. So each is made to fit and searched for a moment, the better half goes on, and so on until one is left. The others stay as lines for
     strive. lists: lists of blocks, say: gets every plan that is the best so far */
  derby(lists, secs, say = null) {
    const was = this.lines, mix = this.mix, l = [], begun = Date.now(); this.tilled_ = Infinity; let top = Infinity, sum = 0, made = Infinity, took = 0, lost = 0; for (let n = lists.length; ; n = Math.ceil(n / 2)) { sum += n; if (n < 2) break } const each = secs / sum, tell = p => { const s = this.score(p); if (s < 0.995 * top) { top = s; if (say) { say(p); this.slotsBy = null } } }
    const on = (z, d, first) => { const t = Date.now(); this.lines = z.S; z.S.begun = 9; this.mix = [0, 0, 0, 1]; if (d > 0.1) { if (first) { z.S.todo = z.S.todo.filter(m => m !== 'left' && m !== 'tools'); z.p = this.outfitting(this.leavings(z.p, 0.1 * d), 0.1 * d); z.p = this.fray(this.vend(z.p, 0.15 * d), 0.2 * d); z.p = this.till(this.forgo(z.p, 0.2 * d, () => {}).p, 4, 3, tell) } z.p = this.strive(z.p, first ? Math.max(0.25 * d, d - (Date.now() - t) / 1000) : d) } z.s = this.score(z.p); z.t += (Date.now() - t) / 1000; this.mix = mix; tell(z.p) }
    for (const f of lists) {
      if (l.length && Date.now() - begun > 1000 * Math.max(secs, 3 * took)) break      // (long lists: the first ones are the likely ones)
      this.lines = null; this.slotsBy = null; let raw = null; if (l.length && f.raw) { const a = this.plan(this.stale(f.raw(), this.start_)), was = this.slims; this.slims = false; this.due = Date.now() + 1000 * Math.max(3, Math.min(8, took)); try { if (!this.repair(a, 1.35 * made, 0, 400)) continue; raw = a } finally { this.slims = was; this.due = 0 } }
      const t = Date.now(), g = typeof f === 'function' ? f(made) : f; if (!g) continue; const z = { g, S: this.offer(), p: null, t: 0 }; this.due = t + 1000 * Math.max(3, 2 * each, l.length ? Math.min(10, 1.5 * took) : lost < 2 ? Math.min(20, g.length / 30) : 0); this.par = l.length ? made : 0; try { z.p = this.fitted(this.stale(g, this.start_), l.length ? 3 * Math.min(...l.map(z => z.p.T)) : Infinity, 400, l.length ? null : tell) } finally { this.due = this.par = 0 } if (raw && (!z.p || raw.T < z.p.T)) z.p = raw; if (!z.p) { lost++; continue } if (!l.length) took = (Date.now() - t) / 1000
      if (!l.length) tell(z.p); l.push(z); if (z.p.T > 1.15 * made && z.p.T < 1.6 * made) { const a = this.vend(z.p, 1); if (a.T < z.p.T) z.p = a }      // (gloves may be all that it lacks)
      if (z.p.T > 1.15 * made) { z.off = true; z.t = 2; z.s = this.score(z.p); continue } made = Math.min(made, z.p.T)      // (so far behind it does not catch up)
      on(z, Math.max(0.5 * each, each - (Date.now() - t) / 1000), true)
    } if (!l.length) { this.lines = was; return null }
    { const b = l.reduce((a, z) => z.s < a.s ? z : a), w = each > 2 ? this.sidework(b.p, 0.03).slice(0, 2) : []; for (const [s] of w) { const t = Date.now(); this.lines = null; const S = this.offer(), p = this.abandon(b.p, s, t + 4000); (b.S.barred ||= new Map()).set(s, b.p.T); if (!p || p.T > 1.12 * b.p.T) continue; const z = { g: b.g, S, p, t: (Date.now() - t) / 1000, s: 0 }; S.barred = new Map([[s, p.T]]); l.push(z); on(z, Math.max(0.5 * each, each - z.t)) } }      // (a side skill that earns the money: the same without it)
    for (let r = l.filter(z => !z.off); r.length > 1;) { r.sort((a, b) => a.s - b.s); r = r.slice(0, Math.ceil(r.length / 2)); for (const z of r) on(z, each) }
    l.sort((a, b) => a.s - b.s); const S = this.lines = l[0].S; S.begun = 0; S.calm = true; if (this.under) S.wait = l.filter(z => z.s < 1.4 * l[0].s).map(z => z.g); S.side.push(...l.slice(1).map(z => ({ p: z.p, n: 'seed', t: z.t, s: z.s, g: z.g, old: true }))); return l[0].p
  }
  /* Several goals at once: the stored plans of the parts, one after the other. The order decides a lot (Strength before Attack and Defence makes every later fight faster; Cooking before Fishing, since most of the fish is caught for it), and some
     parts are done by the others on the way (Hitpoints). What an order is worth shows when it is played on credit (loan): within 2 % of what the repair makes of it, in a fraction of the time. First every part alone: what it does for the goals of
     the others tells an order to begin with (nothing is played for that), then parts change places as long as there is time and it helps, at last what can be left out. parts: lists of blocks. Returns the best orders (lists of indices), the best
     one first */
  arrange(parts, secs = 6) {
    this.arranged = null; const t0 = Date.now(), end = t0 + secs * 1000, own = parts.map(l => new Set(l)), seen = new Map(), all = parts.map((l, i) => i), at = (B, i) => { const k = B.genes.findIndex(x => own[i].has(x)); let j = k; while (j > 0 && B.genes[j - 1].k === 'loan') j--; return j }
    /* an order played on credit; B: another one that begins with the same `from` parts */
    const play = (o, B = null, from = 0) => { const key = o.join(); if (seen.has(key)) return seen.get(key); let k = 0, list = o.flatMap(i => parts[i]); if (B && from > 0) { k = from < B.o.length ? at(B.B, B.o[from]) : B.B.genes.length; list = [...B.B.genes.slice(0, k), ...o.slice(from).flatMap(i => parts[i])] }
      const due = this.due; this.due = Math.max(end, Date.now() + 500); let p = null; try { p = this.loan(list, 1500, k > 0 ? B.B : null, k) } finally { this.due = due } const Q = p && p.from, r = Q ? { o, B: Q, T: Q.T, open: !this.done(Q.snap[Q.genes.length][1]) } : null; seen.set(key, r && { o, B: null, T: r.T, open: r.open }); return r }      // (only the best order needs its states later on: a few megabytes for every hundred blocks)
    const one = all.map(i => i && Date.now() > end ? null : play([i])), G = this.goal, left = st => [...(G.xp || []).map(([s, q]) => Math.max(0, q - st.xp[s]) / q), ...this.mg.map(([m, q]) => Math.max(0, q - st.mxp[m]) / q), ...(G.items || []).map(([i, q]) => Math.max(0, q - st.items[i]) / q)], L0 = left(this.start_), L = one.map(r => r ? left(r.B.snap[r.B.genes.length][1]) : L0)
    const guess = o => { const now = L0.slice(); let t = 0; for (const j of o) { if (!one[j]) continue; let w = -1; L[j].forEach((x, g) => { if (L0[g] > 0 && x < 1e-6) w = Math.max(w, now[g] / L0[g]) }); t += one[j].T * (w < 0 ? 1 : w); L[j].forEach((x, g) => { now[g] = Math.max(0, now[g] - (L0[g] - x)) }) } return t }
    const moved = (o, i, j) => { const l = o.slice(), [x] = l.splice(i, 1); l.splice(j, 0, x); return l }; let o = all, t = guess(o); const mid = Math.min(end, Date.now() + 1000); for (let more = true, n = 0; more && n < 200; n++) { more = false; for (let i = 0; i < o.length && !more && Date.now() < mid; i++) for (let j = 0; j < o.length; j++) { if (i === j) continue; const q = moved(o, i, j), z = guess(q); if (z < t - 1) { o = q; t = z; more = true; break } } }
    let best = play(o); if (!best) return [o]; for (let more = true; more && Date.now() < end;) { more = false; for (let d = 1; d < o.length && !more; d++) for (let i = 0; i + d < best.o.length && Date.now() < end; i++) { for (const q of d > 1 ? [moved(best.o, i, i + d), moved(best.o, i + d, i)] : [moved(best.o, i, i + 1)]) { const r = play(q, best, i); if (r && r.B && r.T < best.T - 1) { best = r; more = true; break } } if (more) break } }
    const full = [best.o]; for (let more = true; more && best.o.length > 1;) { more = false; for (let j = best.o.length - 1; j >= 0 && Date.now() < end; j--) { const r = play([...best.o.slice(0, j), ...best.o.slice(j + 1)], best, j); if (r && r.B && !r.open && r.T < best.T) { best = r; full.unshift(r.o); more = true; break } } }
    const known = new Set(full.map(o => o.join())), rest = [...seen.values()].filter(r => r && !known.has(r.o.join()) && r.o.length === parts.length && r.T < 1.1 * best.T).sort((a, b) => a.T - b.T); this.arranged = { makers: this.foremost(one), plays: seen.size, secs: (Date.now() - t0) / 1000, first: o, T: best.T }; return [...full, ...rest.map(r => r.o)]
  }
  /* Very many goals at once (arrange takes forty, and a list of tens of thousands of blocks is too long to be mended): the plans of the parts one behind the other, each played on credit behind what stands already. A part whose goal is reached by then is left out, and so are single steps with nothing left to do: training that was done for another part, tools and bank slots that are there.
     lists: blocks of every part, the longest first; asks: what each is for (goals: xp, items, mxp, own). As long as there is time (secs) and it helps, again in the order of what each part added: what is met on the way then falls away. Returns one list, null: nothing of it plays */
  amass(lists, asks = null, secs = 0) {
    const t0 = Date.now(), G = this.guides = this.guiding(lists, asks), asked = new Map(), rare = (i, n, a) => !(this.unit(i) < 1e15) || n < 1.5 && /^(combat|dungeon|tasks):/.test(a), closed = x => x.k === 'loan' && x.t === 'item' && !this.shop.has(x.i) && rare(x.i, x.n, (G.makers.get(x.i) || {}).a)
    const nothing = (Q, k) => { const x = Q.genes[k], a = Q.snap[k], b = Q.snap[k + 1]; if (b[0] !== a[0]) return false; if (x.k === 'do' && x.u[0] === 'have' && rare(x.u[1], x.u[2], x.a) && !(asked.get(x.u[1]) >= x.u[2])) return false; return x.k === 'do' || (x.k === 'buy' ? !!a[1].own[x.g] : x.k === 'item' ? a[1].items[x.i] === b[1].items[x.i] : x.k === 'slots' && a[1].bank === b[1].bank) }
    const low = new Set(); for (const l of Object.values(this.T.tiers)) for (let n = 0; n < l.length - 1; n++) for (const z of this.T.acts[l[n]].out) low.add(z[0]); const first = i => asks && ((asks[i] || {}).items || []).some(z => low.has(z[0])) ? 0 : 1      // (potions of a lower tier: they cannot be made any more once the mastery is higher)
    const close = (Q, i) => { for (const [w, q] of (asks[i] || {}).items || []) { const n = Q.genes.length; if (Q.snap[n][1].items[w] >= q - 1e-6) continue; if (low.has(w)) { let k = n - 1; while (k >= 0 && !(Q.genes[k].k === 'do' && Q.snap[k + 1][1].items[w] > Q.snap[k][1].items[w])) k--; if (k >= 0) { const l = Q.genes.slice(); l.splice(k + 1, 0, { ...l[k], u: ['have', w, Math.ceil(Q.snap[k + 1][1].items[w] + q - Q.snap[n][1].items[w] - 1e-6)] }); const y = this.loan(l, 1500, Q, k + 1); if (y) Q = y.from; continue } }
      const l = lists[i].filter(x => x.k === 'do'); for (let j = l.length - 1; j >= 0 && j > l.length - 5; j--) { const y = this.loan([...Q.genes, { ...l[j], u: ['have', w, q] }], 1500, Q, n); if (y && y.from.snap[y.from.genes.length][1].items[w] >= q - 1e-6 && !y.from.genes.some((x, k) => k >= n && x.k === 'loan' && x.i === w)) { Q = y.from; break } } } return Q }      // what is missing of a goal at the end: the last step of its plan once more, for a potion of a lower tier where it was made
    const run = o => { let B = null, met = 0, bad = 0; asked.clear(); const more = new Float64Array(lists.length), late = []
      const part = (i, last) => { if (asks && this.meets(asks[i], B ? B.snap[B.genes.length][1] : this.start_)) { met++; return } const n = B ? B.genes.length : 0, was = B ? B.T : 0, p = this.loan([...B ? B.genes : [], ...lists[i].map(x => ({ ...x }))], 1500, B, n); if (!p) { bad++; return }      // (a part that does not play is left to the repair)
        let Q = p.from; if (asks) Q = close(Q, i)      // (what the goal asks for came on the side of the last step, which has less or nothing to do here: that step goes for it now)
        if (Q.genes.some((x, j) => j >= n && closed(x))) { if (!last) { late.push(i); return } bad++ }      // (something cannot be won yet: this part once more when the others are done)
        for (let k = Q.genes.length - 1; k >= n; k--) if (nothing(Q, k)) { Q.genes.splice(k, 1); Q.snap.splice(k + 1, 1); Q.logs.splice(k, 1); Q.n.splice(k, 1); Q.uses.splice(k, 1) }
        for (let k = n; k < Q.genes.length; k++) { const x = Q.genes[k]; if (x.k === 'do' && x.u[0] === 'have' && !(asked.get(x.u[1]) >= x.u[2])) asked.set(x.u[1], x.u[2]) } more[i] = Q.T - was; B = Q }
      for (const i of o) if (lists[i].length) part(i, false); const w = late.slice(); for (const i of w) part(i, true); if (B && asks) for (const i of o) if (lists[i].length && !this.meets(asks[i], B.snap[B.genes.length][1])) B = close(B, i); return B && { g: B.genes.filter(x => x.k !== 'loan'), T: B.T, met, bad, late: w.length, more } }
    let o = lists.map((_, i) => i).sort((a, b) => first(a) - first(b)), best = null, n = 0; const all = [], due = this.due; this.due = 0; try { for (; n < 5; n++) { const t = Date.now(), z = run(o), was = best; if (!z) break; all.push(z.T); if (!best || z.T < best.T) best = z; if (was && z.T > 0.998 * was.T || Date.now() + (Date.now() - t) > t0 + 1000 * secs) break; o = o.slice().sort((a, b) => first(a) - first(b) || z.more[b] - z.more[a]) } } finally { this.due = due }
    this.arranged = best && { makers: [], plays: all.length, secs: (Date.now() - t0) / 1000, first: null, T: best.T, met: best.met, bad: best.bad, late: best.late, more: best.more, all }; return best && best.g
  }
  /* is the goal a = {xp, items, mxp, own} reached in the state st? (not known for GP and pools) */
  meets(a, st) { return !!a && !(a.gp > 0) && !(a.fill && a.fill.length) && (a.xp || []).every(([s, q]) => st.xp[s] >= q - 1e-6) && (a.items || []).every(([i, q]) => st.items[i] >= q - 1e-6) && (a.mxp || []).every(([m, q]) => st.mxp[m] >= q - 1e-6) && (a.own || []).every(g => this.gained(st, g)) }
  /* What finished plans know about things without a price (their source is closed at first): makers = thing -> the first step in any list that goes for it, brawls = fight -> the first step in any list that fights it, tried = block -> steps that were tried for it */
  guiding(lists, asks) {
    if (!this.byItem) this.src(this.start_, 'xp', this.STR); const makers = new Map(), brawls = new Map(); for (const l of lists) for (const x of l) if (x.k === 'do') { if (x.u[0] === 'have' && !makers.has(x.u[1])) makers.set(x.u[1], x); if (/^(combat|dungeon|tasks):/.test(x.a)) { const a = this.act(x.a); if (a && !brawls.has(a)) brawls.set(a, x) } }
    return { lists, asks, makers, brawls, tried: new WeakMap(), credit: false }
  }
  /* steps that can bring the thing i: those of the list g from block n to k, the last first, then those of all lists that go for it, then fights that have it among their loot, the quickest first (at most eight) */
  guidance(i, g, n, k, st) {
    const G = this.guides, L = this.byItem.get(i) || [], out = [], add = x => { if (out.length < 8 && !out.some(y => y.a === x.a && y.c === x.c)) out.push(x) }, drops = x => /^(combat|dungeon|tasks):/.test(x.a) && L.includes(this.act(x.a)); for (let j = k - 1; j >= n; j--) { const x = g[j]; if (x.k === 'do' && (x.u[0] === 'have' && x.u[1] === i || drops(x))) add(x) }
    if (G.makers.has(i)) add(G.makers.get(i)); const l = []; for (const a of L) if (G.brawls.has(a)) { const x = G.brawls.get(a), r = this.fight(st, a, undefined, undefined, undefined, HERE, x.c || 0); l.push([typeof r === 'string' ? 0 : this.item(r, i), x]) } for (const z of l.sort((a, b) => b[0] - a[0])) add(z[1]); return out
  }
  /* loan: block k of the list g misses a thing without a price: the next of the steps above that was not tried for this block yet, null: none is left (or it has a price) */
  hinted(g, n, k, e, i = e.what) {
    const G = this.guides, on = g[k], amt = e.amt || 1; if (!on || this.shop.has(i) || this.unit(i) < 1e15 && !(amt < 1.5 && /^(combat|dungeon|tasks):/.test((G.makers.get(i) || {}).a))) return null; const seen = G.tried.get(on) || new Set(); G.tried.set(on, seen)
    for (const x of this.guidance(i, g, n, k, e.st)) if (!seen.has(x)) { seen.add(x); const z = { ...x, u: ['have', i, Math.ceil(e.st.items[i] + amt - 1e-6)], ...this.apart(on) ? { h: 1 } : {} }; G.tried.set(z, seen); return z } return null
  }
  /* repair: no way is known to what block e.k misses. The next step of those above; none left: that block goes. Behind the end of the plan: the whole list of a part whose goal is missing, each once. Returns the block to go on from, null: nothing helps */
  guided(pl, e) {
    const G = this.guides, n = pl.genes.length, on = e.k < n ? pl.genes[e.k] : pl, seen = G.tried.get(on) || new Set(); G.tried.set(on, seen); if (e.kind === 'late' || e.kind === 'bank') return null
    if (e.k < n) { if (e.kind === 'item' && !this.shop.has(e.what) && !(this.unit(e.what) < 1e15)) for (const x of this.guidance(e.what, pl.genes, 0, 0, pl.snap[e.k][1])) if (!seen.has(x)) { seen.add(x); const z = { ...x, u: ['have', e.what, Math.ceil(pl.snap[e.k][1].items[e.what] + (e.amt || 1) - 1e-6)], ...this.apart(on) ? { h: 1 } : {} }; G.tried.set(z, seen); pl.genes.splice(e.k, 0, z); return e.k } pl.genes.splice(e.k, 1); return e.k }
    const st = pl.snap[n] && pl.snap[n][1]; if (st && G.asks) for (let i = 0; i < G.lists.length; i++) if (!seen.has(i) && G.lists[i].length && !this.meets(G.asks[i], st)) { seen.add(i); pl.genes.push(...G.lists[i].map(x => ({ ...x }))); return n } return null
  }
  /* does the list bring every skill and mastery of the goal to the end itself? */
  entire(g) { const s0 = this.start_, to = (k, i, x) => g.some(y => y.k === 'do' && y.u[0] === k && y.u[1] === i && y.u[2] >= x - 1); return g.length > 0 && this.goal.xp.every(([s, x]) => s0.xp[s] >= x - 1 || to('xp', s, x)) }
  /* A list of blocks made to fit: with the prices of the start, which is quick, and for plans of hours, where a part of the goal is missing, again with those of the time where something is missing. (Runite costs the whole way to Mining 80 at the start and next to nothing later, so everything
     was made of iron.) The shorter plan, null: neither works (this.why) */
  fitted(g, limit = Infinity, fixes = 400, soon = null) { const p = this.fitting(g, limit, fixes, soon); return p && p.T > 18000 && g.length && !(this.due && Date.now() > this.due) ? this.excess(p, 0.6) : p }      // (what was ordered for a block that was changed later on goes at once)
  fitting(g, limit, fixes, soon = null) {      // soon: is told of the first plan that plays
    const make = () => this.plan(g.map(x => ({ ...x }))), a = make(); this.ondate_ = true; let ok = false; try { ok = this.repair(a, limit, 0, fixes) } finally { this.ondate_ = false } if (!ok) this.why = a.why; if (ok && (a.T < 18000 || this.entire(g)) || this.due && Date.now() > this.due || !ok && a.why.kind === 'late' && limit < Infinity) return ok ? a : null
    if (ok && this.par && (a.T > 1.4 * this.par || a.T < 1.1 * this.par)) return a; if (ok && soon) soon(a); const b = make(), l = this.priced(); try { return this.repair(b, ok ? a.T : limit, 0, fixes, { kept: [], far: 0.3, least: 7200 }) ? b : ok ? a : null } finally { this.priced(l) }
  }
  /* a plan made for something else is made to fit, for secs seconds at a time: true = it does, null = not yet (it goes on from there the next time), false = it does not work, or takes too long */
  resume(z, secs, limit) {
    const t = Date.now(); this.due = t + 1000 * secs; try {
      if (this.repair(z.p, limit, z.k, 800, z.fresh || false)) { if (!z.fresh && z.p.T > 18000 && Date.now() < this.due && !this.entire(z.g)) { const p = this.plan(z.g.map(x => ({ ...x }))), l = this.priced(); if (this.repair(p, z.p.T, 0, 800, { kept: [], far: 0.3, least: 7200 })) z.p = p; this.priced(l); z.p = this.excess(z.p, 0.6) } return true } if (Date.now() < this.due && !z.fresh && z.p.why.kind !== 'late') { z.fresh = { kept: [], far: 0.3, least: 7200 }; z.p = this.plan(z.g.map(x => ({ ...x }))); z.k = 0; return this.repair(z.p, limit, 0, 800, z.fresh) ? true : Date.now() < this.due ? false : (z.k = Math.min(z.p.why.k, z.p.snap.length - 1), null) }
      if (Date.now() < this.due || z.t > 15) return false; z.k = Math.min(z.p.why.k, z.p.snap.length - 1); return null
    } finally { this.due = 0; z.t += (Date.now() - t) / 1000 }
  }
  /* the part of the plan that trains Summoning for its own sake */
  drilled(p) { let t = 0; p.genes.forEach((x, k) => { if (this.rehearses(x)) t += p.snap[k + 1][0] - p.snap[k][0] }); return t / p.T }
  /* does block k name tablets and go on without them (e)? The variant that it really is, -1: it has what it names */
  bare(p, k) {
    const x = p.genes[k]; if (!x.e || !x.c || x.k !== 'do' || x.a === 'AGI') return -1; const st = p.snap[k][1], a = this.tier(st, x.a), c = a.combos && a.combos[x.c], t = p.snap[k + 1][0] - p.snap[k][0]; if (!c || !c.tabs.length || a.skill === this.SUM || !(t > 1)) return -1
    let n = 0, m = 0; const r = this.rec(st, a, x.c, this.gearFor(st, a, x.c, x.u)); if (!r) return -1; for (const y of r.neg) if (c.tabs.some(z => z[0] === r.it[y])) { n -= r.iq[y] * t; m += Math.max(0, st.items[r.it[y]] - p.snap[k + 1][1].items[r.it[y]]) } if (!(n > 0) || m > 0.3 * n) return -1
    const same = (y, z) => JSON.stringify(y) === JSON.stringify(z); return a.combos.findIndex(y => !y.tabs.length && same(y.pot, c.pot) && y.gl === c.gl && same(y.cons, c.cons)) }
  /* is block x there to train Summoning, also as a part that sells what it makes? */
  rehearses(x) { const u = x.u; return x.k === 'do' && (u[0] === 'xp' && u[1] === this.SUM || u[0] === 'sec' && u[3] === 'xp' && u[4] === this.SUM) }
  /* The search goes on for secs seconds from plan p. Two kinds of work: on the best plan, always what gained the most per second lately (now and then something else), and on lines of their own (branch), which get time as long as they come closer; the longer
     nothing is gained on the best plan, the more. Called again, it goes on where it stopped. Returns the best plan */
  strive(best, secs, log = 0) {
    this.furrow(best); const long = this.lengthy(best); this.shelf_ = long ? 36 : 12; if (long) best = this.avow(best)
    const end = Date.now() + 1000 * secs, R = this.rng, now = () => Date.now(), S = this.offer(), J = { capes: [3, (p, s) => this.capes(p, s)], left: [1.5, (p, s) => this.leavings(p, s)], tools: [1.5, (p, s) => this.outfitting(p, s)], anneal: [3, (p, s) => this.anneal(p, s, 0.015)], heat: [3, (p, s) => this.anneal(p, s, 0.04)], press: [1.5, (p, s) => this.press(p, s)], tidy: [1.2, (p, s) => this.tidy(p, s)], relay: [1.2, (p, s) => this.relay(p, s)], cut: [0.8, (p, s) => this.cutback(p, s, 0.005)], hoist: [1.5, (p, s) => this.hoist(p, s)], sooner: [1.5, (p, s) => this.sooner(p, s)], forgo: [S.rest === false ? 1 : 5, (p, s) => { const all = S.rest !== false, z = this.forgo(p, s, () => {}, all ? 0.01 : 1e-4, S.vain); if (all) { S.pure = (S.pure || 0) + s; S.rest = z.stat.rest && S.pure < 12 } return z.p }], omit: [Math.max(1.5, Math.min(S.calm ? 2.5 : 7, best.genes.length / 40)), (p, s) => { const t = Date.now(), z = this.omit(p, s, () => {}, S.omits ||= new Map()); S.spare = z.stat.rest; S.spared = (S.spared || 0) + (Date.now() - t) / 1000; return z.p }], cross: [1, (p, s) => this.cross(p, [...S.side.map(z => z.p), ...S.past], s)], excess: [0.8, (p, s) => this.excess(p, s)], vend: [1.2, (p, s) => this.vend(p, s)], style: [3, (p, s) => this.restyle(p, s)], zeal: [1.5, (p, s) => this.zeal(p, s)], posture: [1.5, (p, s) => this.posture(p, s)], attune: [1.5, (p, s) => this.attune(p, s)], ration: [1.5, (p, s) => this.ration(p, s)], rival: [2, (p, s) => this.rival(p, s)], armour: [2.5, (p, s) => this.armour(p, s)], campaign: [3, (p, s) => this.campaign(p, s)], menus: [2, (p, s) => this.menus(p, s)], quest: [2, (p, s) => p.T > 7.2e4 ? this.quest(p, s) : p], vista: [2, (p, s) => p.T > 7.2e4 ? this.vista(p, s) : p], tonics: [2, (p, s) => p.T > 3.6e4 ? this.tonics(p, s) : p], remade: [1.5, (p, s) => this.remade(p, s)], ripen: [2, (p, s) => this.ripen(p, s, S.ripe ||= { at: new WeakMap(), n: new Map(), p: null, l: null })], tarry: [1.5, (p, s) => this.tarry(p, s)] }
    if (!S.jobs.size) for (const [m, g] of [...this.stylish(best) ? [['style', 0.03]] : [], ...best.genes.some(x => x.k === 'do' && x.a !== 'AGI' && this.styleof(x) >= 0) ? [['zeal', 0.02], ['posture', 0.02], ['attune', 0.02], ['ration', 0.02], ['rival', 0.02], ['armour', 0.02], ['campaign', 0.02], ...best.genes.some(x => x.k === 'do' && x.a.startsWith('tasks:')) ? [['menus', 0.02]] : []] : [], ['anneal', 0.02], ['heat', 0.015], ['press', 0.03], ['tidy', 0.015], ['relay', 0.015], ['cut', 0.015], ['hoist', 0.015], ['sooner', 0.015], ['forgo', 0.015], ['omit', 0.01], ['cross', 0.015], ['excess', 0.02], ['vend', 0.03], ['remade', 0.03], ...best.T > 1.8e4 && best.genes.length > 25 ? [['ripen', 0.02], ['tarry', 0.015]] : [], ...best.T > 7.2e4 ? [['quest', 0.015], ['vista', 0.015]] : [], ...best.T > 3.6e4 ? [['tonics', 0.015]] : []]) S.jobs.set(m, [g * 2, 2])      // what each job gained (share of the plan) in how many seconds, older ones count less and less
    const note = (m, was, q, t) => { const c = S.count[m] ||= [0, 0, 0]; S.last = m; c[0]++; c[1] += (now() - t) / 1000; if (q < was) c[2] += Math.log(was / q) }
    if (S.by !== this.slotsBy && (S.by = this.slotsBy)) for (const z of S.side) { const q = this.plan(z.p.genes), t = now(); z.s = Infinity; if (t > end - 700 * secs) continue; if (this.repair(q, 2 * best.T, 0, 60)) { z.p = q; z.s = this.score(q) } }      // early slots were bought in the best plan (roomy): the others have to buy them as well
    const thrives = (m, lo, hi) => { const c = S.count[m]; if (!c) return true; let g = 0, t = 0; for (const n in S.count) if (n !== m) { t += S.count[n][1]; g += S.count[n][2] } return c[1] < S.all * (c[2] / Math.max(0.1, c[1]) > g / Math.max(0.1, t) ? hi : lo) }      // is it still m's turn? Its share of the time: hi while it gains more per second than all the others, else lo
    const clothe = (first, left) => {      // first: before everything else, as long as more than a tenth of a long plan trains Summoning on purpose
      const t = now(), was = this.score(best); const drill = S.tabbed !== best.genes && S.count.forgo && left > 0.3 && this.SUM >= 0 ? this.drilled(best) : -1, few = drill <= 0.1 && this.lengthy(best); if (first && !(drill > 0.1)) return false; const wish = few && this.wish_ > 0, full = few && !wish && (S.looks || 0) > 1, look = few && !wish && !full && S.seen !== best.genes, much = drill > 0.1 || wish || full; if (drill >= 0 && !((wish || full) && left < 5 && secs > 6) && (much || S.rest === false) && (S.hot || much && S.gait && t - S.gait[1] > 2500 && S.gait[0] > Math.max(2e-4, Math.log(S.gait[2] / Math.min(S.gait[2], was)) / ((t - S.gait[1]) / 1000)) || thrives('tabs', first ? 0.45 * 0.6 ** (best.T < 0.98 * (S.tired?.[1] || 0) ? 0 : Math.min(4, S.tired?.[0] || 0)) : full ? 0.08 : much ? 0.12 : 0.04, first ? 0.7 : much ? 0.4 : 0.2))) {      // tablets for the long steps, as long as the plan trains Summoning on purpose. More of the time while that is a good part of the plan, and again at once as long as it gains more per second than the rest (28 goals of kko: 520 -> 465 h in 18 s; a call of 1.2 s only gets ready)
        const most = Math.min(wish ? 8 : much ? 6 : 1.2, left), p = this.harness(best, Date.now() + 1000 * most, 40, wish || look), s = this.score(p), d = Math.max(0.05, (Date.now() - t) / 1000); if (few && !wish) S.looks = full ? s < 0.999 * was ? 2 : 0 : s < was - 1e-6 || this.wish_ > 0 ? 0 : (S.looks || 0) + 1; if (look) S.seen = p.genes; else if (!(this.wish_ > 0) && d < 0.95 * most) { S.tabbed = best.genes; if (s > was - 1e-6 && drill > 0.02 && now() - (S.wiped || 0) > 15000) { S.wiped = now(); this.unworn = S.tabbed = null } } { let g = 0, n = 0; for (const m in S.count) if (m !== 'tabs') { n += S.count[m][1]; g += S.count[m][2] } const w = Math.log(was / Math.min(was, s)) / d; if (much && d > 1) S.tired = s > 0.9995 * was ? [(was < 0.98 * (S.tired?.[1] || 0) ? 0 : S.tired?.[0] || 0) + 1, was] : [0, was]; S.hot = much && w > Math.max(2e-4, g / Math.max(0.1, n)); S.gait = much ? [w, now(), Math.min(was, s)] : null }      // (gait: gain per second of the last turn, when it ended and with what plan)
        if (s < was - 1e-6) { best = p; S.vain.clear(); S.dry = 0 } if (Date.now() - t > 5 || s < was - 1e-6) { note('tabs', was, this.score(best), t); if (log && s < was - 1) console.log('   tabs', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); return true }
      }
      return false
    }
    S.all = (S.all || 0) + secs; for (let left = secs; left > 0.05; left = (end - now()) / 1000) {
      const t = now(), was = this.score(best)
      if (S.lean !== best.genes && left > 0.2) {      // what the best plan gathers for nothing goes at once: up to a tenth of the plan for one rare thing, and other changes only make it look as if it was needed
        S.lean = best.genes; const w = this.spilt(best); if (w > 0.002 * best.T && w > 1.2 * (S.waste || 0)) { const p = this.excess(best, Math.min(1.5, left)), s = this.score(p); if (s < was - 1e-6) S.lean = (best = p).genes; S.waste = this.spilt(best); note('excess', was, this.score(best), t); if (log) console.log('   excess', (was / 3600).toFixed(2), '->', (this.score(best) / 3600).toFixed(2)); continue }
      }
      if (S.ample !== best.genes && left > 0.2) { S.ample = best.genes; const p = this.surfeit(best, Math.min(1.5, left)); if (this.score(p) < was - 1e-6) { S.ample = (best = p).genes; note('excess', was, this.score(best), t); if (log) console.log('   surfeit', (was / 3600).toFixed(2), '->', (this.score(best) / 3600).toFixed(2)); continue } }
      if (long && S.count.forgo && left > 3 && clothe(true, left)) continue
      if (this.farm !== null && S.sown !== best.genes && left > 1.5 && (!S.count.sow || S.count.forgo) && thrives('sow', 0.06, 0.4)) {      // herbs: let the plots work, brew at the end
        S.sown = best.genes; const p = this.sow(best, Math.min(8, left)), s = this.score(p); if (s < was - 1e-6) S.sown = (best = p).genes; if (now() - t > 50 || s < was) { note('sow', was, this.score(best), t); if (log) console.log('   sow', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); continue }
      }
      if (this.farm !== null && S.idle !== best.genes && left > 0.2 && !(Math.abs(best.T / (S.idled || 0) - 1) < 0.005)) { S.idle = best.genes; S.idled = best.T; if (this.waits_(best).length) { const p = this.whilst(best, 2), s = this.score(p); if (s < was - 1e-6) { S.idle = (best = p).genes; S.vain.clear(); S.dry = 0 } note('whilst', was, this.score(best), t); if (s < was - 1e-6) continue } }      // waits for the plots with something behind them that could be done meanwhile
      if (S.quaffed !== best.genes && left > 0.2) { S.quaffed = best.genes; if (this.spare_(best) && !(Math.abs(best.T / (S.drank || 0) - 1) < 0.01)) { S.drank = best.T; const p = this.quaff(best), s = this.score(p); if (s < was - 1e-6) { S.quaffed = (best = p).genes; S.vain.clear(); S.dry = 0 } note('quaff', was, this.score(best), t); if (Date.now() - t > 5 || s < was - 1e-6) continue } }      // potions of the bank that nobody uses
      if (S.sold !== best.genes && left > 0.2 && (!S.calm && (S.count.vend ? S.count.vend[1] : 0) < 4 || thrives('vend', 0.06, 0.2))) {      // what is made anyway pays for something
        S.sold = best.genes; const p = this.vend(best, Math.min(1.5, left)), s = this.score(p); if (s < was - 1e-6) S.sold = (best = p).genes; note('vend', was, this.score(best), t); if (log && s < was - 1) console.log('   vend', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); continue
      }
      if (S.climbed !== best.genes && left > 0.5 && S.count.forgo && this.AGI >= 0 && thrives('ascend', 0.03, 0.3)) {      // what could stand in the places of the course that open during the laps?
        let p = this.ascend(best, Math.min(3, left)); if (!this.unclimbed_ && t + 1000 * left > Date.now() + 300) p = this.coursework(p, Math.min(2, left - (Date.now() - t) / 1000), S.coursed ||= new Map()); const s = this.score(p); if (s < was - 1e-6) { best = p; S.dry = 0 } if (!this.unclimbed_) S.climbed = best.genes; note('ascend', was, this.score(best), t); if (log && s < was - 1) console.log('   ascend', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); if (Date.now() - t > 5 || s < was - 1e-6) continue
      }
      if (S.forged !== best.genes && left > 0.3 && S.count.forgo && best.T > 3.6e4 && thrives('reforge', 0.015, 0.2)) {      // what has several recipes: is there a better one than the cheapest?
        const p = this.reforge(best, Math.min(1, left)), s = this.score(p); if (s < was - 1e-6) { best = p; S.dry = 0 } if (!this.unforged_) S.forged = best.genes; note('reforge', was, this.score(best), t); if (log && s < was - 1) console.log('   reforge', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); if (Date.now() - t > 5 || s < was - 1e-6) continue
      }
      if (S.mixed !== best.genes && left > 0.2 && S.count.forgo) {      // what has several recipes is made of all that is there
        S.mixed = best.genes; const p = this.medley(best, t + 1000 * Math.min(1.5, left)), s = this.score(p); if (s < was - 1e-6) { S.mixed = (best = p).genes; S.dry = 0 } if (Date.now() - t > 5 || s < was - 1e-6) { note('medley', was, this.score(best), t); if (log && s < was - 1) console.log('   medley', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); continue }
      }
      if (S.jobs.has('zeal') && (S.rest === false || (S.fights ??= best.genes.reduce((t, x, k) => x.k === 'do' && x.a !== 'AGI' && this.styleof(x) >= 0 ? t + best.snap[k + 1][0] - best.snap[k][0] : t, 0) / best.T) > 0.4) && left > 0.3 && ((S.still ?? 0) < 6 ? (S.frays || 0) < Math.max(25, 0.3 * S.all) && !(S.last === 'zeal' && best.T < 3.6e5) : S.pray !== best.genes && thrives('zeal', 0.1, 0.33))) {      // the fights: until nothing is found any more, and again for new best plans
        if ((S.still ?? 0) >= 6) S.still = 0; const p = this.fray(best, Math.min((S.frays || 0) < 25 && best.T > 3.6e5 ? 6 : 2, left)), s = this.score(p); S.frays = (S.frays || 0) + (now() - t) / 1000; if (s < was - 1e-6) best = p; S.pray = best.genes; note('zeal', was, this.score(best), t); if (log && s < was - 1) console.log('   fray', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); if (s < was - 1e-6) continue
      }
      if (S.count.forgo && S.rest === false && S.bars !== best.genes && left > 0.5 && (S.count.renounce ? S.count.renounce[1] : 0) < 1.5 + 0.02 * S.all) {      // side skills that only earn money
        S.bars = best.genes; if (this.sidework(best).some(z => !(best.T > 0.97 * S.barred?.get(z[0])))) { const p = this.renounce(best, 0.5), s = this.score(p); if (s < was - 1e-6) { best = p; S.vain.clear() } else S.bars = null; note('renounce', was, this.score(best), t); if (log) console.log('   renounce', (was / 3600).toFixed(2), '->', (this.score(best) / 3600).toFixed(2)); continue }
      }
      if (S.spent !== best.genes && left > 0.3 && thrives('sprees', 0.05, 0.25)) {      // money that is earned long before it is needed, or for what pays for itself
        S.spent = best.genes; const p = this.sprees(best, Math.min(1.2, left), S.purse ||= new Map()), s = this.score(p); if (s < was - 1e-6) { best = p; S.vain.clear(); S.dry = 0 } if (Date.now() - t > 5 || s < was - 1e-6) { note('sprees', was, this.score(best), t); if (log && s < was - 1) console.log('   sprees', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); continue }
      }
      if (S.solo_ !== best.genes && S.count.forgo && left > 0.3 && thrives('sole', 0.01, 0.2)) {      // one action for all steps that train the same skill
        S.solo_ = best.genes; const p = this.sole(best, Math.min(1.2, left), S.soles ||= new Set()), s = this.score(p); if (s < was - 1e-6) { best = p; S.vain.clear(); S.dry = 0 } if (Date.now() - t > 5 || s < was - 1e-6) { note('sole', was, this.score(best), t); if (log && s < was - 1) console.log('   sole', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); continue }
      }
      if (S.bider !== best.genes && S.count.forgo && S.rest === false && S.dry > 1 && left > 1.6 && this.gXp[this.SUM] > 0 && thrives('bide', 0.04, 0.2)) {      // what is done without tablets waits until there are some
        const p = this.bide(best, Math.min(3, left)), s = this.score(p); if (s < was - 1e-6) { best = p; S.vain.clear(); S.dry = 0 } else S.bider = best.genes; if (Date.now() - t > 5 || s < was - 1e-6) { note('bide', was, this.score(best), t); if (log && s < was - 1) console.log('   bide', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); continue }
      }
      if (S.grip !== best.genes && S.count.forgo && S.rest === false && left > 1 && best.T > 7.2e4 && thrives('seize', 0.02, 0.12)) {      // what helps, as soon as its level is there
        S.grip = best.genes; const p = this.seize(best, Math.min(2, left)), s = this.score(p); if (s < was - 1e-6) { best = p; S.vain.clear(); S.dry = 0 } if (Date.now() - t > 5 || s < was - 1e-6) { note('seize', was, this.score(best), t); if (log && s < was - 1) console.log('   seize', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); continue }
      }
      if (clothe(false, left)) continue
      if (this.T.step && S.swept !== best.genes && left > 0.2) {      // small steps that gather something for much later go to where it is used (defer)
        S.swept = best.genes; const n = this.litter(best); if (n > (S.crumbs || 0)) { const p = this.defer(best, Math.min(1.5, left)), s = this.score(p); if (s < was - 1e-6) S.swept = (best = p).genes; S.crumbs = this.litter(best); note('defer', was, this.score(best), t); if (log) console.log('   defer', n, '->', S.crumbs, (was / 3600).toFixed(2), '->', (this.score(best) / 3600).toFixed(2)); continue } S.crumbs = n
      }
      if (this.T.step && S.dust !== best.genes && S.dry > 1 && left > 0.3 && thrives('clearing', 0.02, 0.1)) {      // tiny steps for training or money go into the step of the same kind before them
        S.dust = best.genes; const f = this.folded(best); if (f.cut.size + f.odd.size) { const p = this.clearing(best, this.T.step, false), s = this.score(p); if (s < was - 1e-6) S.dust = (best = p).genes; note('clearing', was, this.score(best), t); if (log) console.log('   clearing', (was / 3600).toFixed(2), '->', (this.score(best) / 3600).toFixed(2)); continue }
      }
      if (this.T.step && S.morsel !== best.genes && S.dry > 1 && left > 0.3 && best.T > 3.6e4 && thrives('crumbs', 0.01, 0.1)) {      // steps of a minute that hardly save anything
        S.morsel = best.genes; const p = this.crumbly(best, Math.min(0.6, left)), s = this.score(p); if (s < was - 1e-6) S.morsel = (best = p).genes; if (Date.now() - t > 5 || s < was - 1e-6) { note('crumbs', was, this.score(best), t); if (log && s < was - 1) console.log('   crumbs', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); continue }
      }
      if (S.open.length && left > 0.5 && S.count.forgo && (S.calm ? S.dry > 6 && (S.count.seed ? S.count.seed[1] : 0) + 5 < 0.02 * S.all : S.dry > 1 || R.next() < 0.3)) {      // a stored plan that is not made to fit yet (calm: several beginnings were compared, the others only when nothing else gains)
        const z = S.open.shift(), ok = this.resume(z, Math.min(left, 2.5), 2 * best.T); if (ok === null) S.open.push(z); else if (ok) { const y = { p: this.brush(this.forgo(z.p, 0.7, () => {}).p, 1), n: 'seed', t: 1, old: true }; y.s = this.score(y.p); if (this.under && y.s < 1.4 * was) S.wait.push(z.g); if (y.s < was - 1e-6) { S.vain.clear(); Object.assign(y, { p: best, s: was, n: 'was' }); best = z.p = this.score(z.p) < y.s ? z.p : best } S.side.push(y) } note('seed', was, this.score(best), t); continue
      }
      if (S.wait.length && S.dry > 3 && left > 1.5 && 0.12 * S.all > 10 + (S.count.adopt || [0, 0])[1]) {      // the plans it was given, taken over in the thorough way (adopt): often better than just made to fit, but slow: when nothing else gains
        const g = S.wait.shift(), p = this.adopt(g.map(x => ({ ...x })), Math.min(left, 5)); this.look(best); if (p) { const y = { p, n: 'adopt', t: (now() - t) / 1000, s: this.score(p) }; if (y.s < was - 1e-6) { S.vain.clear(); Object.assign(y, { p: best, s: was, n: 'was' }); best = p; S.dry = 0 } S.side.push(y) } note('adopt', was, this.score(best), t); continue
      }
      const X = this.mix || (S.calm ? [0.04, 0.3, 0.02, 1] : MIX), raw = S.begun < (this.anew ?? 4) && S.turn > 3 * S.begun + 6 && !(S.hope > 1.6); if (S.count.forgo && (raw || R.next() < Math.min(X[1], X[0] + X[2] * S.dry)) && (!long || thrives('line', 0.015, 0.25))) {      // a line of its own
        let y; const all = S.side; S.side = S.side.filter(z => z.s < was * (z.t < 0.7 ? 4 : z.t < 2 ? 1.6 : z.t < 5 ? 1.25 : z.t < 11 ? 1.1 : z.t < 23 ? 1.04 : 1.01)).sort((a, b) => a.s - b.s).slice(0, 6); for (const z of all) if (!S.side.includes(z) && z.s < 1.6 * was) S.past.push(z.p); if (S.past.length > 8) S.past.splice(0, S.past.length - 8); if (raw || S.side.length < 2 || S.side.length < 6 && R.next() < 0.35) { const b = this.branch(best, raw); if (!b) { S.dry += 0.2; continue } y = { p: b[0], n: b[1], t: b[2] || 0, s: this.score(b[0]) }; S.side.push(y) } else y = S.side.reduce((a, b) => b.s * (1 + 0.02 * b.t) < a.s * (1 + 0.02 * a.t) ? b : a)
        const w = Math.min(y.t < 0.7 ? 0.8 : y.t < 2 ? 1.5 : 3, Math.max(0.1, (end - now()) / 1000)); if (y.n === 'seed' && !y.old) { y.old = true; y.p = this.forgo(y.p, w * 0.6, () => {}, 0.01).p } y.p = y.t < 8 ? this.brush(y.p, w) : R.next() < 0.7 ? this.anneal(y.p, w, 0.02) : this.brush(y.p, w); y.t += w; y.s = this.score(y.p); if (y.n === 'start' && !y.old) { y.old = true; S.hope = Math.min(S.hope || 9, y.s / was) } if (y.s < was - 1e-6) { if (log) console.log('  line', y.n, y.t.toFixed(0) + ' s', (was / 3600).toFixed(2), '->', (y.s / 3600).toFixed(2)); const p = y.p; S.vain.clear(); Object.assign(y, { p: best, s: was, n: 'was', t: 8 }); best = p; S.dry = 0 } note('line', was, this.score(best), t); continue
      }
      let m, sum = 0; const l = [...S.jobs]; for (const [, [g, c]] of l) sum += g / c; let x = R.next() * sum; if (S.rest !== false) m = 'forgo'; else if (S.todo.length && best.genes.length > 100) m = S.todo.shift(); else if (S.spare !== false && !(S.spared > 60) && best.T > 3.6e5 && best.genes.length > 100 && (!S.calm || thrives('omit', 0.05, 0.2)) && (S.odd = !S.odd)) m = 'omit'; else if (X[3] && (S.turn = (S.turn || 0) + 1) % 2 && (!long || thrives('anneal', 0.01, 0.25))) m = 'anneal'; else if (S.todo.length) m = S.todo.shift(); else if (R.next() < 0.2) m = R.of(l)[0]; else for (const [n, [g, c]] of l) if ((x -= g / c) <= 0 || !m) { m = n; if (x <= 0) break }
      const [d, f] = J[m], now0 = best, p = this.attempt(m, now0, () => f(now0, Math.min(X[3] && m === 'anneal' ? S.cool = Math.min(8, (S.cool || 0.7) * 1.5) : d, left))), s = this.score(p), e = S.jobs.get(m) || [0, 0], gain = s < was ? Math.log(was / s) : 0; if (s < was - 1e-6) best = p; e[0] = e[0] * 0.6 + gain + 2e-6; e[1] = e[1] * 0.6 + Math.max(0.05, (now() - t) / 1000); S.dry = gain > 0.002 ? 0 : S.dry + 1; if (gain > 0.01 && m !== 'anneal') S.todo.unshift(m); note(m, was, s, t); if (log && gain > 0.001) console.log('  ', m, (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2))      // (what brought a lot is done once more)
    } return this.T.step && S.swept !== best.genes && this.litter(best) > (S.crumbs || 0) ? this.defer(best, 1) : best
  }
  /* for a repair (fresh): the prices of the start, and those of the time where something is missing only where hours are at stake */
  firstly() { if (this.age_ !== this.age(this.start_)) this.estimate(); return { kept: [[0, this.priced()]], far: 1e9, least: 3600 } }
  /* the small steps of the first hours of a plan that gather something (no equipment): [block, ..] */
  specks(p, hours = 48, small = 1800) {
    const S = p.snap, l = []; for (let k = 0; k < p.genes.length && S[k + 1] && S[k][0] < 3600 * hours; k++) { const x = p.genes[k], d = S[k + 1][0] - S[k][0]; if (x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'have' && !x.pin && d > 1 && d < small && !this.isgear(x.u[1]) && !this.gItem[x.u[1]] && !/^(cleared|tasks|kills|pet|upgrade):/.test(this.T.items[x.u[1]])) l.push(k) } return l
  }
  /* A stored plan (genes, from a new character on) for a running game S: steps with a fixed time whose training S has behind it fall away, and the one it is in the middle of gets shorter. The money some of them made comes from the best way that is open now, where it is missing.
     The small gathering steps of its first two days (shrimps, ore, knives for a fight that gives meat ..) go when what uses them within two hours is behind S, or goes as well: what is needed of them later is gathered where it is needed. Those that stay gather less, by what such steps would use */
  outrun(genes, S) {
    if (!genes.some(x => x.k === 'do' && (x.u[0] === 'sec' || x.u[0] === 'have'))) return genes; const st = this.start_; let p = null, far = 0; try { this.start_ = this.root(); p = this.plan(genes.map(x => ({ ...x }))); const ok = this.plays(p); far = p.snap.length - 1; if (!ok && !(p.snap[far][0] > 259200)) return genes; this.span_ = p.snap[far][0] } finally { this.start_ = st; this.estimate() }
    const rest = (x, k) => {      // how much of its training is still to be done
      const A = p.snap[k][1], B = p.snap[k + 1][1], a = this.act(x.a), F = a.kind === 'combat' ? this.T.cs.filter(s => s !== this.HP) : [a.skill], s = F.reduce((b, s) => B.xp[s] - A.xp[s] > B.xp[b] - A.xp[b] ? s : b), [f, i] = x.u[3] === 'mxp' ? ['mxp', x.u[4]] : ['xp', s], from = A[f][i], to = B[f][i]; return to > from ? Math.max(0, Math.min(1, (to - S[f][i]) / (to - from))) : 1
    }, kept = new Map(), share = (y, j) => kept.has(j) ? kept.get(j)[0] : y.k === 'buy' ? +!S.own[y.g] : y.k === 'do' && y.a !== 'AGI' && y.u[0] !== 'have' && !this.earns(y.u) && y.u[0] !== 'goal' ? rest(y, j) : 1      // kept: of a small step the share that is still to be gathered, and up to how many
    if (this.T.step) for (const k of this.specks(p).reverse()) {
      const i = p.genes[k].u[1], n = z => p.snap[z][1].items[i], t = p.snap[k + 1][0] + 7200, made = n(k + 1) - n(k); let less = 0, any = false; for (let j = k + 1; j < far && p.snap[j][0] <= Math.max(t, 172800); j++) { if (n(j + 1) > n(j) + 0.1 * made) break; if (!p.uses[j].includes(i)) continue; const w = share(p.genes[j], j); less += Math.max(0, n(j) - n(j + 1)) * (1 - w); if (w > 0.001 && p.snap[j][0] <= t) any = true }
      const w = any && made > 0 ? Math.max(0, 1 - less / made) : 0; if (w < 0.98) kept.set(k, [w, p.genes[k].u[2] - less])
    }
    return genes.flatMap((x, k) => { if (kept.has(k)) { const [w, n] = kept.get(k); return w < 0.001 ? [] : [{ ...x, u: ['have', x.u[1], n] }] } if (k >= far || x.k !== 'do' || x.u[0] !== 'sec' || x.a === 'AGI' || x.u[3] === 'have' || x.u[3] === 'marks') return [x]; const w = rest(x, k); return w < 0.001 ? [] : w > 0.999 ? [x] : [{ ...x, u: ['sec', x.u[1], x.u[2] * w, ...x.u.slice(3)] }] })
  }
  /* A stored plan of some hundred blocks (genes) for a running game: made to fit again and again for secs seconds, the best one counts. First with the prices of the start: that is quick, but what has to be made up for later on then comes from where the character
     could get it today. After that with the prices of the time where it is missing (they are kept, so each further attempt takes a few seconds), with other limits of the loot rule (one more slot soon costs an hour, so what is quicker to get again than that may go) and with other picks.
     Attempts under different limits are compared together with the time to collect again what they sell (regain). say(plan) hears of every better one. Afterwards this.loot is the limit of the best plan. Null: it does not work this way */
  refit(genes, secs, say = null) {
    genes = this.outrun(genes, this.start_)
    const end = Date.now() + 1000 * secs, base = this.T.loot > 0 ? this.T.loot : 0, own = this.loot, free = base > 0 && this.goal.loot === undefined, near = { kept: [], far: 0.1, least: 3600 }, rough = this.firstly(), log = this.fits_ = []; let best = null, low = Infinity, limit = own, tight = 1.15, head = [], by = null, plain = null, extra = 0, open = false, rest = this.stale(genes, this.start_)
    const attempt = (l, fresh, temp, credit = false) => {
      this.loot = l; this.temp = temp; this.slotsBy = by; const t = Date.now(), due = this.due; let p = credit && this.loan([...head, ...rest].map(x => ({ ...x })), 3000) || this.plan([...head, ...rest].map(x => ({ ...x }))); if (log.length > 2) this.due = Math.min(due || Infinity, t + 4000 + 4000 * log.slice(2).reduce((s, z) => s + z[5], 0) / Math.max(1, log.length - 2)); const over = this.fresh_; this.fresh_ = true; this.hail = say && !log.length ? say : null; const ok = this.repair(p, best ? tight * best.T : Infinity, 0, Math.max(1500, 3 * p.genes.length), p.from ? false : fresh); this.hail = null; this.fresh_ = over; this.due = due; const all = p => p.T + (l < Infinity ? this.regain(p) : 0); let w = ok ? all(p) : Infinity; this.temp = 4; if (w < 1.01 * low && this.T.step && this.spilt(p) > 0.002 * p.T) { const q = this.excess(p, Math.max(1, Math.min(8, (Date.now() - t) / 8000))); if (q.T < p.T) { p = q; w = all(q) } } log.push([l, fresh === near ? 1 : 0, temp, ok ? p.T : p.why.kind, w, (Date.now() - t) / 1000])      // (fits_: what was tried, for the bench)
      if (w < low - 1e-6) { low = w; best = p; limit = l; if (say && !(open && w > plain[1] + extra)) { if (open) this.led = true; say(p) } if (open && w <= plain[1] + extra) { open = false; this.leap_ = (this.leap_ || 0) + extra } } this.loot = limit; return w
    }
    const G = this.guides; if (G && G.credit) attempt(own, rough, 4, true)      // (very many plans in one list, put together on credit)
    if (!best) attempt(free && this.span_ > 3.6e6 ? 1.5 * base : own, rough, 4); if (!best && G && !G.credit) attempt(own, rough, 4, true)      // (span_: how long the stored plan takes a new character. Where one more slot costs an hour, half as much again for collecting things once more was the better limit)
    if (best && this.farm !== null) {      // the player's plots grow the herbs: brewing at the end, and the further attempts are made of that list
      const due = this.due, held = this.slotsBy; let q = best; this.due = 0; this.slotsBy = by; try { q = this.sow(best, best.genes.length > 700 ? 40 : best.genes.length > 300 ? 20 : 10) } finally { this.due = due; if (q === best) this.slotsBy = held } if (this.score(q) < this.score(best) - 1e-6) { best = q; low = q.T + (limit < Infinity ? this.regain(q) : 0); genes = q.genes.filter(x => x.k !== 'slots'); rest = this.stale(genes, this.start_); if (say) say(q) }
    }
    if (best && this.T.step) rest = this.stale(genes = this.belate(genes, best), this.start_); if (best && secs > 15) {      // the first hours, which the player sees at once, are searched on their own right away, and all further attempts begin with them
      const z = this.outset(best, 8, 24), o = this.outs, c = o.ok ? { p: z, loot: this.loot, by: this.slotsBy } : o.near, q = c && c.p; if (c) { plain = [best, low, limit]; extra = o.cap || 0; open = !o.ok; by = c.by; let j = 0; while (j < q.genes.length && q.snap[j][0] < Math.max(43200, by ? by[by.length - 1][0] + 1 : 0)) j++; head = q.genes.slice(0, j); rest = this.stale(genes, q.snap[j][1]); limit = this.loot = c.loot; best = c.whole === false ? null : q; low = best ? q.T + (limit < Infinity ? this.regain(q) : 0) : Infinity; if (!open) { this.led = true; if (say) say(q) } }      // (how long the rest gets after a change is a matter of luck, in plans of thousands of steps by some ten hours. So a new beginning that was not good enough in its one try goes on into the further attempts too; if none of them comes close to the first plan, that one stays)
    } const lead = best || plain && plain[0], first = free && lead && lead.T > 3.6e6 ? Math.max(limit, 1.5 * base) : limit; attempt(first, near, 4); const on = () => Date.now() < end + (log.length < 7 ? 1500 * secs : 0)      // (the first seven attempts bring nearly all of it)
    if (free) { const L = [1, 1.5, 2, 3, 4, 6].map(f => base * f), i = L.findIndex(l => l >= first - 1); if (i >= 0) { for (let n = i + 1; n < L.length && on(); n++) if (!(attempt(L[n], near, 4) < 1.01 * low)) break; if (limit === first) for (let n = i - 1; n >= 0 && on(); n--) if (!(attempt(L[n], near, 4) < 1.01 * low)) break } }
    if (best && this.lengthy(best)) {      // levels and equipment for all long fights at once: what helps goes into the stored plan as well, before the same blocks, so that the further attempts have it too
      const g = { put: [] }, q = this.armour(best, Math.min(6, 0.15 * secs), g), w = q.T + (limit < Infinity ? this.regain(q) : 0); if (q !== best && w < low - 60) { low = w; best = q; const same = (x, y) => y.k === x.k && y.a === x.a && y.u && y.u[0] === x.u[0] && y.u[1] === x.u[1] && !(y.u[0] === 'xp' && Math.abs(y.u[2] - x.u[2]) > 1); let from = 0; for (const [x, l] of g.put.sort((a, b) => q.genes.indexOf(a[0]) - q.genes.indexOf(b[0]))) { const i = rest.findIndex((y, n) => n >= from && same(x, y)); if (i >= 0) { rest = [...rest.slice(0, i), ...l.map(y => ({ ...y })), ...rest.slice(i)]; from = i } } if (say) say(q) }
    }
    const mean = [rough, near].map(f => { const l = log.filter(z => z[1] === (f === near ? 1 : 0) && z[0] === limit && z[4] < Infinity).map(z => z[4]); return l.length ? [l.reduce((a, b) => a + b), l.length] : [1.2 * low, 1] }), of = i => mean[i][0] / mean[i][1]; tight = 1.03
    let vain = 0; for (let n = 0; n < 80 && vain < 8 && on(); n++) { const i = n < 4 ? n % 2 : (of(1) < of(0) ? 1 : 0) ^ (n % 4 === 3 ? 1 : 0), was = low, w = attempt(limit, i ? near : rough, [4, 16, 8][n % 3]); vain = low < 0.999 * was ? 0 : vain + 1; mean[i][0] += Math.min(w, 1.2 * low); mean[i][1]++ }
    if (plain && plain[1] + extra < low - 60) { [best, low, limit] = plain; by = null; if (say) say(best) } this.slotsBy = by; this.loot = limit; if (best) { const q = this.defer(best, Math.min(8, 0.1 * secs)); if (q !== best) { best = q; if (say) say(q) } const z = this.T.step ? this.clearing(best) : best; if (z !== best) { best = z; this.led = true; if (say) say(z) } } this.guides = null; return best && this.excess(best, Math.min(10, 0.12 * secs))      // the picks are left to chance (temp): both kinds of prices, the one that does better more often
  }
  /* Everything that brings one thing (all blocks for an item, all of one action, all the small ones, a block for money, training of one skill), or simply all of some hours, is taken out of the plan. The rest is played on credit (loan), and that list is repaired: what the blocks behind it count on and what things cost there is known then, so several blocks
     can be replaced at once by a better way that no single change would show. Returns the best plan */
  remade(best, secs, log = 0) {
    const R = this.rng, end = Math.min(this.due || Infinity, Date.now() + 1000 * secs), H = 3600, W = this.remade_ ||= { count: {}, vain: new Map() }, over = this.fresh_, temp = this.temp; let p = best
    while (Date.now() < end) {
      const N = p.genes.length, dur = k => p.snap[k + 1][0] - p.snap[k][0], src = [], paid = [], train = []; for (let k = 0; k < N; k++) { const x = p.genes[k]; if (x.k !== 'do' || x.a === 'AGI' || !(dur(k) > 1)) continue; if (x.u[0] === 'have' && !/^(cleared|tasks|pet|upgrade):/.test(this.T.items[x.u[1]])) src.push(k); else if (this.earns(x.u)) { if (dur(k) > 60) paid.push(k) } else if (/^(xp|mxp|sec)$/.test(x.u[0]) && dur(k) > 120) train.push(k) }
      const kinds = [...src.length ? ['item', 'item', 'act', 'small'] : [], ...paid.length ? ['paid', 'paid', 'paid'] : [], ...train.length ? ['train'] : [], 'span', 'span']; const m = R.of(kinds), half = R.of([5, 15, 40, 120, 1e5]) * H, near = (k, t) => Math.abs(p.snap[k][0] - t) < half; let w = []
      if (m === 'paid') w = [R.of(paid)]; else if (m === 'span') { const t = R.next() * p.T, d = R.of([1, 3, 8, 20]) * H; for (let k = 0; k < N; k++) { const x = p.genes[k]; if (x.k === 'do' && x.a !== 'AGI' && p.snap[k][0] >= t && p.snap[k][0] < t + d && x.u[0] !== 'goal') w.push(k) } } else if (m === 'train') { const x = R.of(train), y = this.act(p.genes[x].a).skill; w = R.next() < 0.6 ? [x] : train.filter(k => this.act(p.genes[k].a).skill === y && Math.abs(p.snap[k][0] - p.snap[x][0]) < 10 * H) } else if (m === 'small') { const t = R.next() * p.T, lim = R.of([0.2, 0.5]) * H; w = src.filter(k => dur(k) < lim && near(k, t) && Math.abs(p.snap[k][0] - t) < 20 * H) } else { const x = R.of(src), g = p.genes[x]; w = src.filter(k => (m === 'item' ? p.genes[k].u[1] === g.u[1] : p.genes[k].a === g.a) && near(k, p.snap[x][0])) }
      if (!w.length || w.length > 24) continue; const id = m + w.map(k => p.genes[k].a + Math.round(p.snap[k][0] / 600)).join(); if ((W.vain.get(id) || 0) > 1) { if (R.next() < 0.02) W.vain.clear(); continue } W.vain.set(id, (W.vain.get(id) || 0) + 1)
      const cut = new Set(w), c = W.count[m] ||= [0, 0, 0], was = this.score(p); c[0]++; let z = null; this.fresh_ = true; this.temp = 16
      try { z = this.loan(p.genes.filter((_, k) => !cut.has(k)), 1500, p, w[0]); if (z && !this.repair(z, p.T + Math.max(60, 0.004 * p.T), w[0], 30 + 4 * w.length)) z = null } finally { this.fresh_ = over; this.temp = temp }
      if (z) { if (this.score(z) < was - 1e-6) { c[1]++; c[2] += was - this.score(z); if (log) console.log('   remade', m, p.genes[w[0]].a, w.length, (was / H).toFixed(3), '->', (this.score(z) / H).toFixed(3)); p = z; W.vain.clear() } }
    } return p
  }
  /* Gear and upgrades that a long plan never gets, or late, though they would help its long blocks: also what comes from places that are closed today (a dungeon has to be cleared first, a boss asks for a ring). There is no price for those (unit, now: never), so no other kind of work sees them.
     What a piece saves is added up over all later blocks, what the way to it takes is worked out with the fights of that time (their experience is worth what the later training takes for it). The most promising ones are put in, one after the other, and stay when the plan gets shorter. Called again it goes on where it stopped. The best plan comes back */
  quest(p, secs) {
    const S = this.quest_ ||= { run: null, done: new Map(), at: new Map(), stat: { rounds: 0, offers: 0, tried: 0, ok: 0 } }, end = Date.now() + 1000 * secs; S.p = p; S.until = end; do { S.run ||= this.quested(S); if (S.run.next().done) { S.run = null; if (!S.any) break } } while (Date.now() < end); return S.p
  }
  /* the pieces of quest: between two of them the prices are the ones from before. S.p: the best plan, which other kinds of work may have changed in between */
  *quested(S) {
    const T = this.T; S.any = false; S.stat.rounds++; S.p = this.bouts(S.p); let p = S.p, g = p.genes, W = this.credits(p); const N = g.length, by = new Map(), dur = k => p.snap[k + 1][0] - p.snap[k][0], grid = []
    const add = (id, z, k, v, turn) => { let o = by.get(id); if (!o) by.set(id, o = { ...z, id, at: [], all: 0 }); o.at.push([k, v, turn && [g[k], turn]]); o.all += v }; const war = k => g[k].a !== 'AGI' && this.act(g[k].a).kind === 'combat', vain = new Map(), rows = g.map((x, k) => k).filter(k => g[k].k === 'do' && dur(k) > 1.5e-4 * p.T).sort((a, b) => dur(b) - dur(a)).slice(0, 320); for (const k of [...rows.filter(k => !war(k)), ...rows.filter(k => war(k) && dur(k) > 7e-4 * p.T).slice(0, 60).sort((a, b) => a - b)]) { this.lacking(p, k, add, vain); if (Date.now() > S.until) yield }
    for (const f of [0.012, 0.03, 0.055, 0.085, 0.12, 0.16, 0.21, 0.27, 0.31, 0.35, 0.39, 0.43, 0.52, 0.64, 0.78]) { const k = p.snap.findIndex(y => y[0] >= f * p.T); if (k > 0 && k < N && !grid.includes(k)) grid.push(k) } const main = grid.filter((_, n) => n % 3 === 1 || grid.length < 6); const l = [...by.values()].filter(o => o.all > Math.max(300, 1e-4 * p.T) && (S.done.get(o.id) || 0) < (o.all > 2e-3 * p.T ? 5 : 2)).sort((x, y) => y.all - x.all).slice(0, 150)
    for (const k of [...main, ...grid.filter(k => !main.includes(k))]) {
      const st = p.snap[k][1], some = main.includes(k) ? l : l.filter(o => o.best && o.best[0] > -0.004 * p.T && Math.abs(grid.indexOf(o.best[1]) - grid.indexOf(k)) < 3).sort((x, y) => y.best[0] - x.best[0]).slice(0, 25); if (!some.length) continue; this.during(st, () => { if (!this.byItem) this.sources(this.live(st), 'gp', 0); const memo = new Map(), net = new Map(), gpc = Math.min(this.cg, this.costs(p, k).gp); for (const o of some) { let save = 0; for (const [j, v] of o.at) if (j >= k) save += v; if (!(save > Math.max(200, 5e-5 * p.T)) || o.best && save <= o.best[0] || S.at.get(o.id)?.some(f => Math.abs(f - p.snap[k][0] / p.T) < 0.02)) continue; let w = o.o === undefined ? this.fitted_(p, W, k, gpc, o.i, memo) : this.uproute(p, W, k, gpc, o.o, memo); if (w && o.o === undefined && w.cost > 900 && w.cost > 0.4 * save && 0.12 * w.cost < save) { this.netto = true; try { const y = this.fitted_(p, W, k, gpc, o.i, net); if (y && y.cost < w.cost) w = y } finally { this.netto = false } } if (w && !(o.best && save - w.cost <= o.best[0])) o.best = [save - w.cost, k, w] } }); if (Date.now() > S.until) yield
    }
    const L = l.filter(o => o.best && o.best[0] > -0.001 * p.T).sort((x, y) => y.best[0] - x.best[0]).slice(0, 40); S.stat.offers = L.length; for (const o of L) { o.x = g[o.best[1]]; o.t = p.snap[o.best[1]][0] } p = g = W = null; by.clear()      // (its states take a lot of memory)
    for (const o of L) {
      const p = S.p, has = o.i === undefined ? st => st.own[o.o] : st => st.items[o.i] >= 1 - 1e-9; let k = p.genes.indexOf(o.x); if (k < 0) k = Math.max(0, Math.min(p.genes.length - 1, p.snap.findIndex(z => z[0] >= o.t))); if (has(p.snap[k][1])) continue
      S.stat.tried++; S.done.set(o.id, (S.done.get(o.id) || 0) + 1); if (!S.at.has(o.id)) S.at.set(o.id, []); S.at.get(o.id).push(p.snap[k][0] / p.T); const q = this.clone(p); for (const z of o.at) if (z[2]) { const n = p.genes.indexOf(z[2][0]); if (n >= k) q.genes[n] = this.restance(z[2][0], z[2][1]) } const left = new Map(); q.genes.splice(k, 0, ...this.errands(o.best[2]).flatMap(x => this.dine(p, p.snap[k][0], p.snap[k][1], x, left))); q.snap.length = Math.min(q.snap.length, k + 1); let y = this.repair(q, 1.03 * p.T, k, 300) ? q : null; const raw = y ? y.T : 0; if (y && y.T - p.T < Math.max(0.002 * p.T, 0.7 * this.spilt(y))) for (let c = 0; c < 10; c++) { const gap = y.T - p.T, was = y.T; y = this.excess(y, Math.min(20, Math.max(6, 3e-6 * p.T))); if (y.T < p.T - 5 || !(was - y.T > 0.12 * gap) || Date.now() > S.until + 20000) break }
      if (S.log) S.log(o, k, p, raw, y); if (y && this.score(y) < this.score(p) - 5) { S.p = y; S.any = true; S.stat.ok++; S.done.delete(o.id); S.at.delete(o.id) } yield
    }
  }
  /* blocks that fight for a fixed time: until the experience they reach, or better gear would not make them any shorter */
  bouts(p, share = 0) {      // share: only when they take more than that part of the plan
    if (share && !(p.genes.reduce((t, x, k) => t + (x.k === 'do' && x.u[0] === 'sec' && x.u[1] !== 1 && x.a !== 'AGI' && this.act(x.a).kind === 'combat' ? p.snap[k + 1][0] - p.snap[k][0] : 0), 0) > share * p.T)) return p
    const q = this.plan(p.genes.map((x, k) => {
      if (x.k !== 'do' || x.u[0] !== 'sec' || x.u[1] === 1 || x.a === 'AGI') return x; const a = this.act(x.a); if (a.kind !== 'combat') return x; const A = p.snap[k][1].xp, B = p.snap[k + 1][1].xp; let s = -1, m = 1000
      for (const [y] of this.T.styles[a.style].gain) if (y !== this.HP && B[y] - A[y] > m && this.gXp[y] > A[y]) { m = B[y] - A[y]; s = y } return s < 0 ? x : { ...x, u: ['xp', s, B[s] >= this.gXp[s] - 0.01 ? this.gXp[s] : B[s] * (1 - 1e-10)] }
    })); return q.genes.some((x, k) => x !== p.genes[k]) && this.repair(q, p.T + 60, 0, 30) && this.score(q) < this.score(p) + 30 ? q : p
  }
  /* seconds that each piece of gear and each upgrade that is not there would save in block k: add(id, { i } | { o }, k, seconds) */
  lacking(p, k, add, vain = null) {
    const T = this.T, x = p.genes[k], st = p.snap[k][1], a = x.a === 'AGI' ? this.course : this.tier(st, x.a), D = p.snap[k + 1][0] - p.snap[k][0]; if (a.kind === 'combat') {
      const lv = this.levels(st).slice(), at = T.styles[a.style].at, eq = this.worn(st).slice(), has = new Set(eq); let free = this.finite; const val = (l, lv_ = lv, b = a) => { const r = this.bouted(st, b, lv_, l, l.join(), free, x.c || 0); return !r ? 0 : this.worth(b, r, x.u) / (1 + Math.min(1, r.need ? r.need * this.cf : 0)) }, others = this.forloot(x) ? this.guises(x.a).filter(y => T.styles[this.act(y).style].at === at) : NONE; let v = val(eq); if (!(v > 0)) return; free = null; const own = val(eq); if (own > 1.01 * v) v = own; else free = this.finite
      const id = at + '|' + x.u[0] + (x.u[0] === 'xp' ? x.u[1] : ''), no = vain ? vain.get(id) || vain.set(id, new Set()).get(id) : null      // (what did not help an earlier fight of this kind will not help this one)
      const ups = new Map(); for (let n = 0; n < T.eq.length; n++) { const e = T.eq[n]; if (has.has(n) || no && no.has(n) || st.items[e.i] >= 1 - 1e-9 || e.atype && e.atype !== at) continue; let up = null; for (const [z, q] of e.reqs) { const c = this.cs.indexOf(z); if (c < 0 ? q > 1 : !(q <= lv[c])) { up = c < 0 || q - lv[c] > 25 ? NONE : up || lv.slice(); if (up === NONE) break; up[c] = q } } if (up === NONE) continue; const e2 = [...eq, n].sort((x, y) => x - y); let z = val(e2, up || lv), turn = null; if (e.slot === 'Weapon') for (const y of others) { const o = val(e2, up || lv, this.act(y)); if (o > 1.001 * z) { z = o; turn = y } } let w = v; if (up) { const u = up.join(); w = ups.get(u); if (w === undefined) ups.set(u, w = val(eq, up)) } if (z > w * 1.001) add('i' + e.i, { i: e.i }, k, D * (1 - w / z), turn); else if (no && !up) no.add(n) } return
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
    const st = p.snap[k][1], T = this.T; if (st.items[i] >= n - 1e-9) return { cost: 0, steps: [] }; if (deep > 7 || seen.has(i)) { if (memo.hit) memo.hit.add(deep > 7 ? -1 : i); return null } const id = i + '|' + n; if (memo.has(id)) return memo.get(id); const above = memo.hit, hit = memo.hit = new Set(), S = new Set(seen).add(i), ask = rq => this.askings(p, W, k, gpc, rq, memo, deep, S); let best = null
    if (this.shop.has(i)) { const [, gp, q, rq, cost] = this.shop.get(i), m = Math.ceil(n / q), y = ask(rq); if (y) { let c = gp * gpc * m + 1 + y.cost; const steps = [...y.steps]; for (const [j, x] of cost) { const miss = x * m - W.low(k, j), u = this.unit(j); if (!(miss > 0)) continue; if (this.mat[j]) c += miss * this.mat[j] * gpc; else { const v = u < 1e15 ? miss * u : Infinity, w = v === Infinity || v > 900 && this.netto ? this.route(p, W, k, gpc, j, x * m, memo, deep + 1, S) : null; if (w && w.cost < v) { c += w.cost; steps.push(...w.steps) } else if (v < Infinity) c += v; else { c = Infinity; break } /* (tasks and long fights train on the way: that counts less than the price says) */ } } if (c < 1e15) best = { cost: c, steps: [...steps, { gene: { k: 'item', i, ...(n > 1 ? { n } : {}) } }] } } }
    for (const [j, l] of this.packs) for (const [z, x] of l) if (z === i && x > 0) { const w = this.route(p, W, k, gpc, j, Math.ceil(n / x - 1e-9), memo, deep + 1, S); if (w && (!best || w.cost < best.cost)) best = { cost: w.cost, steps: w.steps.slice() } }      // (what a chest holds)
    const u = this.unit(i); if (u < 1e15 && !(best && best.cost <= u * n)) { let b = null; for (const z of this.src(st, 'item', i)) if (z[0].kind !== 'combat' && (!b || z[1] < b[1])) b = z; if (b && b[1] * n < 1e15) best = { cost: b[1] * this.finds(b[0], i, n) + this.ulock(st, b[2]), steps: [{ gene: this.do(b, ['have', i, n]) }] } }
    for (const a of this.byItem.get(i) || []) {
      if (a.event) continue; const y = ask(a.reqs); if (!y) continue; const lv = this.levels(st).slice(); for (const [s, x] of y.lv) { const z = this.cs.indexOf(s); if (z >= 0) lv[z] = Math.max(lv[z], this.level(x)) } const eq = this.worn(st).slice(); for (const q of a.reqs) { const e = q[0] === 2 ? T.eq.findIndex(e => e.i === q[1]) : -1; if (e >= 0 && !eq.includes(e)) eq.push(e) } const key = 'f' + a.idx + '|' + lv.join(); let l = memo.get(key), r = null, f = 0, c = 0, w = 1e300; if (!l) { eq.sort((x, y) => x - y); const two = this.pairs(st, T.styles[a.style].at), go = v => [this.bouted(st, a, lv, eq, eq.join(), this.finite, v, 2), v], ok = z => z[0]; l = two.map(go).filter(ok); if (!l.length) l = two.map(v => go(this.vary(this.vars[v], { lam: MEEK[this.vars[v].lam] }))).filter(ok); memo.set(key, l) }      // (some foes can only be fought with prayers)
      for (const [q, v] of l) { const y = this.item(q, i), z = y > 0 ? (1 + (q.need || 0) * Math.min(this.cf, 0.05) + (q.pp || 0) * this.cb) / y : 1e300; if (z < w) { w = z; r = q; f = y; c = v } } if (!r) continue
      const secs = this.finds(a, i, Math.max(0.02 * n, n - W.low(k, i))) / f, s = this.chiefly(a), z = this.cs.indexOf(s), dx = z < 0 ? 0 : Math.min(W.X[z][k], this.xpr(a, r, s) * secs), net = Math.max(0.05 * secs, secs * (1 + (r.need || 0) * Math.min(this.cf, 0.05) + (r.pp || 0) * this.cb) - Math.min(secs, dx > 0 ? dx * W.D[z][k] / W.X[z][k] : 0)); if (!best || net + y.cost < best.cost) best = { cost: net + y.cost, steps: [...y.steps, { a, c, at: a.key.slice(0, a.key.lastIndexOf(':')), i, n, secs, net }] }
    }
    if (best) {      // one place gives several things in the time that the rarest of them takes, and what two of the steps ask for is fetched once
      const o = [], top = new Map(); let c = best.cost; for (const z of best.steps) { if (z.a ? o.some(y => y.at === z.at && y.i === z.i) : o.some(y => y.gene && y.gene.i === z.gene.i && y.gene.g === z.gene.g)) { c -= z.net || 0; continue } o.push(z); if (z.a) { const y = top.get(z.at); if (y) c -= Math.min(y.net, z.net); if (!y || y.net < z.net) top.set(z.at, z) } } best = { cost: Math.max(0, c), steps: o }
    } hit.delete(i); if (!deep || !hit.size) memo.set(id, best); if (above) for (const x of hit) above.add(x); memo.hit = above; return best
  }
  /* the way to a piece of gear, and the levels that wearing it asks for: a fight in the style that trains them comes first */
  fitted_(p, W, k, gpc, i, memo) {
    const w = this.route(p, W, k, gpc, i, 1, memo), gear = this.worns_ ||= new Map(this.T.eq.map((e, n) => [e.i, n])), n = gear.get(i); if (!w || n === undefined) return w; const st = p.snap[k][1], l = []; let cost = w.cost
    for (const [s, q] of this.T.eq[n].reqs) if (this.level(st.xp[s]) < q) { const b = this.choose(st, this.src(st, 'xp', s), this.X(q) - st.xp[s]); if (!b) return null; const t = this.train_t(st, s, this.X(q)); if (!(t < 1e15)) return null; cost += 0.3 * t; l.push({ gene: this.do(b, ['xp', s, this.X(q)]) }) }
    return l.length ? { cost, steps: [...l, ...w.steps] } : w
  }
  /* the same for upgrade o */
  uproute(p, W, k, gpc, o, memo) {
    const st = p.snap[k][1], c = this.bill(st, o), y = this.askings(p, W, k, gpc, this.T.boosts[o].reqs, memo, 0, new Set()); if (!y) return null; let cost = 5 + c.gp * gpc + y.cost; for (const [i, n] of c.cost) cost += Math.max(0, n - W.low(k, i)) * (this.mat[i] ? this.mat[i] * gpc : this.unit(i)); return cost < 1e15 ? { cost, steps: [...y.steps, { gene: { k: 'buy', g: o } }] } : null
  }
  /* the blocks of such a way. Things from one place in a row: the quick ones first */
  errands(w) {
    const l = w.steps.map(z => z.gene ? { x: z.gene } : { x: { k: 'do', a: z.a.key, c: z.c || 0, u: ['have', z.i, z.n], p: 1 }, at: z.at, t: z.secs }), o = []; for (let n = 0; n < l.length;) { let m = n + 1; if (l[n].at !== undefined) while (m < l.length && l[m].at === l[n].at) m++; o.push(...l.slice(n, m).sort((x, y) => x.t - y.t)); n = m } return o.map(z => ({ ...z.x }))
  }
  /* the list with the changes m (gene -> genes), when more (or less) of some items is used than before: took = item -> [[block, pieces], ..]. A later block that fills up to an amount of its own makes as much as before: its amount goes down by what was taken */
  drained(p, m, took, old = null) {
    const at = p.at ||= new Map(p.genes.map((x, n) => [x, n])), before = (i, k) => { const l = took.get(i); let q = 0; if (l) for (const [n, y] of l) if (n < k) q += y > 0 ? 0.98 * y : y; return q }, low = (x, k) => { if (x.k !== 'do' || x.u[0] !== 'have') return x; const q = before(x.u[1], k); if (!(Math.abs(q) > 0.5)) return x; const n = Math.max(1, x.u[2] - q); return { ...x, u: ['have', x.u[1], n] } }
    return p.genes.flatMap((x, k) => { const l = m.get(x); if (l) return l.map(y => low(y, k)); const y = old && old.get(x) || x, z = low(y, k); if (z !== x) at.set(z, k); return [z] })
  }
  /* What a skill still has to do at the end of a plan is often only to fill its pool (['pool', s, 0]), which then pays the last levels of all the masteries that are open. An action whose own mastery is open brings up to three times as much an hour, its own
     experience and the share of the pool. So the pool leaves the last levels of some masteries to the hands (gene ord with z), where material is left over that nothing else needs, and their actions take the place of the filling. Changes of p, for each skill one: { s, hope, k: first block that changes, l: [mastery, action, variant, level, experience], genes } */
  handy(p, s, floor = 60) {
    const g = p.genes, N = g.length, T = this.T, mates = this.masteries(s); if (!mates || s === this.AGI) return null; let F = N - 1; while (F >= 0 && !(this.topsup(g[F], s) && p.snap[F + 1][0] - p.snap[F][0] > 300)) F--; if (F < 0) return null
    const st = p.snap[F][1], D = p.snap[F + 1][0] - p.snap[F][0]; if (D < 600) return null; const af = this.act(g[F].a.split('&')[0]), rf = af && this.rec(st, af, g[F].c || 0, this.gearFor(st, af, g[F].c || 0, g[F].u)), f = rf && rf.pool; if (!(f > 0)) return null
    const own = af.m >= 0 && st.mxp[af.m] < (mates.find(z => z.m === af.m) || { x: 0 }).x - 1; if (own) return null; const X = l => this.X(l), low = new Map(), left = i => { if (!low.has(i)) { const u = Math.max(0, st.items[i] - p.snap[F + 1][1].items[i]); let x = st.items[i]; for (let k = F + 1; k <= N; k++) x = Math.min(x, p.snap[k][1].items[i] + u); for (const [j, n] of this.goal.items) if (j === i) x -= n; low.set(i, Math.max(0, x)) } return low.get(i) }
    let cash = st.gp; { const u = Math.max(0, st.gp - p.snap[F + 1][1].gp); for (let k = F + 1; k <= N; k++) cash = Math.min(cash, p.snap[k][1].gp + u); cash = Math.max(0, cash - (this.goal.gp || 0)) }
    const best = []; for (const z of mates) {
      const l = this.byOwn(z.m); if (!l.length) continue; let least = floor; for (const a of l) for (const q of a.reqs) if (q[0] === 1 && q[1] === z.m) least = Math.max(least, this.level(q[2] + 1e-3)); if (!(X(least) < z.x - 1e5)) continue
      let b = null; for (const a of l) { if (!a.reqs.every(q => q[0] === 1 || this.has(st, q))) continue; const S = { ...st, mxp: st.mxp.slice() }; S.mxp[z.m] = Math.min(z.x - 1, 0.5 * (X(least) + z.x)); S.cm = undefined; if (!a.reqs.every(q => this.has(S, q))) continue
        for (let c = 0; c < (a.combos || [0]).length; c++) { const u = ['mxp', z.m, z.x], r = this.rec(S, a, c, this.gearFor(S, a, c, u)); if (!r || !(r.mxp > 0)) continue; const v = r.mxp + r.pool; if (v < 1.05 * f) continue; let t = (z.x - X(least)) / r.mxp; for (const n of r.neg) t = Math.min(t, 0.98 * left(r.it[n]) / -r.iq[n]); if (r.gp < 0) t = Math.min(t, 0.98 * cash / -r.gp); const gain = t * (v / f - 1); if (gain > 120 && (!b || gain > b.gain)) b = { z, a, c, r: { mxp: r.mxp, pool: r.pool, gp: r.gp, neg: [...r.neg].map(n => [r.it[n], -r.iq[n]]) }, v, t, gain, least } } } if (b) best.push(b)
    } if (!best.length) return null; best.sort((a, b) => b.v - a.v)
    const pays = this.paidby(p, s), used = new Map(), take = []; let q = f * D, spent = 0, hope = 0; for (const b of best) {
      if (q < 0.02 * f * D) break; let t = Math.min(b.t, q / b.v); for (const [i, n] of b.r.neg) t = Math.min(t, (0.98 * left(i) - (used.get(i) || 0)) / n); if (b.r.gp < 0) t = Math.min(t, (0.98 * cash - spent) / -b.r.gp); if (!(t > 300)) continue
      const l = pays.get(b.z.m) || [], above = ([, y0, y1, n], x) => y1 > x + 1 ? n * (y1 - Math.max(y0, x)) / (y1 - y0) : 0, paid = x => l.reduce((a, z) => a + (z[0] <= F ? above(z, x) : 0), 0)      // (what the pool pays above x: that much is left to the hands, whatever other blocks train of it on the way)
      let L = 98; while (L > b.least && paid(X(L)) < t * b.r.mxp) L--; const x = X(L), y = paid(x), at = l.find(z => z[2] > x + 1); if (!at || y < 5e4) continue; const k0 = at[0]; t = Math.min(t, y / b.r.mxp); if (!(t > 300)) continue; for (const [i, n] of b.r.neg) used.set(i, (used.get(i) || 0) + n * t); if (b.r.gp < 0) spent -= t * b.r.gp; q -= t * b.v; hope += t * (b.v / f - 1); take.push({ m: b.z.m, a: b.a, c: b.c, x, k0, pay: l.map(z => [z[0], above(z, x)]).filter(z => z[1] > 1), t: 0.98 * t })
    } return take.length ? { s, F, hope, l: take, k: Math.min(...take.map(z => z.k0)) } : null
  }
  /* a block that is there to fill the pool of skill s, for all that is open or for a mastery that it does not train itself */
  topsup(x, s) { if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'pool' && x.u[0] !== 'mxp' || !this.T.tiers[x.a.split('&')[0]]) return false; return x.u[0] === 'pool' ? x.u[1] === s : this.T.mskill[x.u[1]] === s && !this.trains2(x, x.u[1]) }
  byOwn(m) { let o = this.bym_; if (!o) { o = this.bym_ = new Map(); for (const a of this.T.acts) if (a.m >= 0 && a.kind !== 'combat') { if (!o.has(a.m)) o.set(a.m, []); o.get(a.m).push(a) } } return o.get(m) || [] }
  trains2(x, m) { return x.a.split('&').some(k => { const a = this.act(k); return a && a.m === m }) }
  /* what the pool of skill s pays in p: for each mastery a list of [block, its experience before, after, what of that the pool paid]: played once more, block by block */
  paidby(p, s) {
    let o = this.pb_; if (!o || o.p !== p) o = this.pb_ = { p, s: new Map() }; let r = o.s.get(s); if (r) return r; o.s.set(s, r = new Map()); const g = p.genes, was = this.paid, on = this.masteries(s) || []
    try { for (let k = 0; k < g.length; k++) { const x = g[k]; if (x.k !== 'do' || (this.act(x.a.split('&')[0]) || {}).skill !== s) continue; const a = p.snap[k][1].mxp, b = p.snap[k + 1][1].mxp; let l = on.filter(z => b[z.m] > a[z.m] + 1); if (!l.length) continue
      if (!l.some(z => this.trains2(x, z.m))) { for (const { m } of l) { if (!r.has(m)) r.set(m, []); r.get(m).push([k, a[m], b[m], b[m] - a[m]]) } continue }
      this.paid = new Float64Array(a.length); try { this.play(this.copy(p.snap[k][1]), p.snap[k][0], x, k, Infinity) } catch (e) { if (!(e instanceof Short)) throw e } for (const { m } of l) if (this.paid[m] > 1) { if (!r.has(m)) r.set(m, []); r.get(m).push([k, a[m], b[m], this.paid[m]]) } } } finally { this.paid = was } return r
  }
  byhand(p, secs = 8, stat = this.byhand_ = { from: p.T, tried: 0, ok: 0, hoped: 0 }) {
    const end = Date.now() + secs * 1000, vain = new Map(), hopes = new Map(); for (let s = 0; s < this.T.skills.length; s++) if (this.T.nm[s] && this.masteries(s)) hopes.set(s, Infinity)
    for (let n = 0; n < 60 && Date.now() < end; n++) {      // the skill that promises the most, worked out again for the plan as it is now
      let z = null; for (let i = 0; i < 40; i++) { const [s, h] = [...hopes].reduce((a, b) => b[1] > a[1] ? b : a, [-1, 120]); if (s < 0) break; if (z && z.s === s) break; z = this.handy(p, s, vain.get(s) ? 90 : 60); if (!(z && z.hope > 120)) { hopes.delete(s); z = null } else { hopes.set(s, z.hope); if (h === Infinity) stat.hoped += z.hope } } if (!z) break
      const put = l => { const g = p.genes, at = new Map(); for (const y of l) { const o = { k: 'ord', m: y.m, x: Math.max(1, y.x), z: 1 }; if (!at.has(y.k0)) at.set(y.k0, []); at.get(y.k0).push(o) } const h = l.map(y => ({ ...this.do(y.a, ['sec', 0, y.t, 'mxp', y.m]), c: y.c, e: 1 })); const own = new Map(l.map(y => [y.m, y.k0])), less = new Map(l.map(y => [y.m, y])), down = (x, k) => { const y = x.k === 'do' && x.u[0] === 'mxp' && less.get(x.u[1]); if (!y || k < y.k0) return x; const q = y.pay.reduce((a, z) => a + (z[0] <= k ? z[1] : 0), 0); return q > 1 ? { ...x, u: ['mxp', x.u[1], Math.max(1, x.u[2] - q)] } : x },      // (a block that trains it up to an amount goes on doing as much of it as before)
        gone = (x, k) => x.k === 'do' && x.u[0] === 'mxp' && own.has(x.u[1]) && k >= own.get(x.u[1]) && this.topsup(x, z.s)      // (the pool was filled for this very mastery there: it would be filled for all the others now)
        return g.flatMap((x, k) => { const r = [...(at.get(k) || [])]; if (k === z.F) r.push(...h, x.u[0] === 'pool' ? x : { ...x, u: ['pool', z.s, 0] }); else if (!gone(x, k)) r.push(down(x, k)); return r }) }
      const go = l => { if (!l.length || Date.now() > end) return false; const q = this.clone(p), hope = z.hope * l.reduce((a, y) => a + y.t, 0) / z.l.reduce((a, y) => a + y.t, 0), k = Math.min(...l.map(y => y.k0)); q.genes = put(l); stat.tried++; const { slims } = this; let ok; this.slims = false; try { ok = this.repair(q, stat.far || p.T + 0.3 * hope, k, 80) } finally { this.slims = slims } stat.log && stat.log(ok ? q.T : 0, { s: z.s, hope, l }, q, p); if (ok && q.T < p.T - 1) { const gain = p.T - q.T; p = q; stat.ok++; return gain > 0.4 * hope } return null }
      const r = go(z.l); if (r) { vain.delete(z.s); continue } if (r === null && z.l.length > 1) { const h = Math.ceil(z.l.length / 2); let any = false; for (const y of [z.l.slice(0, h), z.l.slice(h)]) { const o = p; go(y); if (p !== o) { any = true; break } } if (any) continue } vain.set(z.s, (vain.get(z.s) || 0) + 1); if (vain.get(z.s) > 1) hopes.delete(z.s)
    } stat.to = p.T; return p
  }
  /* Attack, Strength and Defence are trained by the same fights, only the attack style differs, and the order matters: Strength first makes every later fight faster. No other move changes the style, because the levels asked for later have to
     change with it. Here a long fight takes the style of a skill that is trained later; what is then missing of the first skill comes from its last fight, from the same fight later or from the first later one of the other skill. The longest fights first */
  /* skill -> attack style that trains it */
  stances() { return this.stances_ ||= Object.fromEntries([['Attack', 'Stab'], ['Strength', 'Slash'], ['Defence', 'Block']].map(([s, a]) => [this.T.skills.indexOf('melvorD:' + s), a])) }
  /* is it worth looking at the order? Goals with two or more of these skills, or a plan that fights for two of them for more than 1 % of its time each (Strength 99 trains Attack on the way) */
  stylish(p = null) {
    const M = this.stances(), t = {}; if (this.goal.xp.filter(z => M[z[0]]).length > 1) return true; if (!p || !p.snap || p.snap.length <= p.genes.length) return false
    p.genes.forEach((x, k) => { const s = x.k === 'do' && x.a !== 'AGI' ? this.styleof(x) : -1; if (M[s]) t[s] = (t[s] || 0) + p.snap[k + 1][0] - p.snap[k][0] }); return Object.values(t).filter(d => d > 0.01 * p.T).length > 1
  }
  restyle(p, secs = 8, stat = this.restyle_ = { from: p.T, tried: 0, ok: 0 }) {
    let w = this.styled_; if (!w || !(Math.abs(p.T / w.T - 1) < 0.01)) w = this.styled_ = { T: p.T, vain: new WeakMap() }; const vain = w.vain      // (another plan by now: everything once more)
    const end = Date.now() + secs * 1000, M = this.stances(), K = Object.keys(M).map(Number), of = x => { if (x.k !== 'do' || x.a === 'AGI') return -1; const s = x.a.slice(x.a.lastIndexOf(':') + 1), b = K.find(b => M[b] === s); return b === undefined ? -1 : b }, to = (x, b) => x.a.slice(0, x.a.lastIndexOf(':') + 1) + M[b]
    const own = p; p = this.bouts(p, 0.002)      // a fight for a fixed time would not get shorter when another one takes over its XP
    for (let n = 0; n < 200 && (Date.now() < end || (this.vied = false)); n++) {
      const g = p.genes, N = g.length, last = p.snap[N][1].xp, dur = k => p.snap[k + 1][0] - p.snap[k][0], l = [], S = g.map(of), own_ = (i, b) => S[i] === b && g[i].u[0] === 'xp' && g[i].u[1] === b ? p.snap[i + 1][1].xp[b] - p.snap[i][1].xp[b] : 0
      for (let k = 0; k < N; k++) { const a = S[k], d = a < 0 ? 0 : dur(k); if (!(d > Math.max(300, 0.001 * p.T))) continue; for (const b of K) { if (b === a) continue; const y = to(g[k], b), w = a === 18 && b === 17 ? 4 : b === 18 && a !== 18 ? 0.25 : a === 17 && b === 16 ? 1 : 2; if (!this.T.tiers[y] || !this.act(y)) continue
        /* the steps for that skill stand BEFORE this fight (Attack first, then 100 h of fights for Prayer with Slash): then they get shorter by what the fight brings in the other style */
        if (this.gXp[b] > 0 && !(g[k].u[0] === 'xp' && g[k].u[1] === a) && !vain.get(g[k])?.has(-b)) { let h = 0, past = 0; for (let i = k - 1; i >= 0; i--) { const m = own_(i, b); if (m > 0) { h += dur(i); past += m } } if (h > 120) l.push({ k, a, b, j: -1, y, past, h: Math.min(d, h), v: Math.min(d, h) * w }) }
        if (!(last[b] > p.snap[k + 1][1].xp[b] + 1) || vain.get(g[k])?.has(b)) continue
        let h = 0, j = -1; for (let i = k + 1; i < N; i++) if (S[i] === b && dur(i) > 60) { h += dur(i); if (j < 0 && dur(i) > 0.05 * d) j = i } if (h > 120) l.push({ k, a, b, j, y, h: Math.min(d, h), v: Math.min(d, h) * w }) } }      // (hitting harder makes all fights after it shorter, defence only saves food)
      if (!l.length) break; l.sort((x, y) => y.v - x.v); const z = l[0], { k, a, b, j, y, past } = z, x = g[k], s0 = p.snap[k][1], s1 = p.snap[k + 1][1]; if (!vain.has(x)) vain.set(x, new Set()); vain.get(x).add(past ? -b : b)
      const act = this.act(y), r = this.bouted(s0, act, undefined, undefined, undefined, null, x.c || 0); if (!r) continue
      const got = this.xpr(act, r, b) * dur(k), want = past || last[b] - s0.xp[b], less = new Map(); let need = past ? Math.min(past, got) : 0, k0 = k; for (let i = k - 1; i >= 0 && need > 1; i--) { const m = own_(i, b), t = Math.min(need, m); if (!(m > 0)) continue; need -= t; k0 = i; less.set(i, m - t > 0.01 * m ? [{ ...g[i], u: ['xp', b, p.snap[i + 1][1].xp[b] - t] }] : []) }
      const u = x.u[0] === 'xp' && x.u[1] === a ? ['xp', b, Math.min(last[b], s0.xp[b] + got)] : x.u, { slims } = this
      /* what makes up for the missing XP: nothing of its own (the last fight of that skill gets longer, what a level is needed for before asks for it), the same fight later, or the later one in the other style */
      const more = j < 0 ? [null] : [null, x.a, ...to(g[j], a) !== x.a && this.T.tiers[to(g[j], a)] && this.act(to(g[j], a)) ? [to(g[j], a)] : []]; let best = null; this.slims = false; if (got > 1.05 * want && u[0] !== 'sec' && u[1] !== b && (this.gXp[a] > 0 || last[a] > s1.xp[a] + 1)) more.push('part')      // (more than that skill needs: only the first part of the fight in the other style)
      try { for (const m of more) { const q = this.clone(p); q.genes = g.flatMap((v, i) => less.has(i) ? less.get(i) : i === k ? m === 'part' ? [{ ...x, a: y, u: ['xp', b, past ? s0.xp[b] : last[b]] }, { ...x }] : [{ ...x, a: y, u }] : i === j && m && m !== 'part' ? [v, m === x.a ? { ...x, u: ['xp', a, p.snap[j + 1][1].xp[a]] } : { ...this.do(this.act(m), ['xp', a, p.snap[j + 1][1].xp[a]]), c: v.c, h: v.h, e: v.e, w: v.w }] : [v]); stat.tried++
        const ok = this.repair(q, best ? best.T : stat.far || p.T, k0, 80); stat.log && stat.log(ok ? q.T : 0, z, q, p, m); if (ok && q.T < (best ? best.T : p.T) - Math.max(1, 1e-5 * p.T)) best = q } } finally { this.slims = slims }
      if (best) { p = best; stat.ok++ }
    } if (!(this.score(p) < this.score(own))) p = own; stat.to = p.T; return p
  }
  /* the skill a fight trains by its style, -1: no fight */
  styleof(x) { const n = x.a.slice(x.a.lastIndexOf(':') + 1), M = this.stances(); if (!/^(combat|dungeon|tasks):/.test(x.a)) return -1; for (const i of Object.keys(M)) if (M[i] === n) return +i; return 19 }
  /* is block x a fight that is not there for experience: for what drops, for GP, for marks? Its style is free then */
  forloot(x) { if (x.k !== 'do' || x.a === 'AGI' || !/^(combat|dungeon|tasks):/.test(x.a)) return false; const u = this.aim(x.u)[0]; return (u === 'have' || u === 'gp' || u === 'marks') && !this.act(x.a).event }
  pick_(l) { return l[Math.floor(this.rng.next() * l.length)] }
  /* the same fight in the other styles */
  guises(a) { const M = this.guises_ ||= new Map(); let l = M.get(a); if (!l) { const h = a.slice(0, a.lastIndexOf(':') + 1); M.set(a, l = Object.keys(this.T.styles).map(s => h + s).filter(y => y !== a && this.T.tiers[y] && this.act(y))) } return l }
  restance(x, a) { const { h: _, pin: __, ...y } = x; return { ...y, a } }
  /* [[action, variant, seconds saved], ..]: the other styles and kinds of attack for the fight of block k, with the gear of that moment */
  postures(p, k) {
    const T = this.T, x = p.genes[k], t = p.snap[k + 1][0] - p.snap[k][0], o = []; if (!(t > Math.max(60, 1e-3 * p.T)) || !this.forloot(x)) return o
    const a = this.act(x.a), st = p.snap[k][1], c = x.c || 0, kind = T.styles[a.style].at, f = (b, n) => { const r = this.bouted(st, b, undefined, undefined, undefined, null, n); return r ? this.worth(b, r, x.u) / (1 + (r.need || 0) * this.cf) : 0 }, v0 = f(a, c); if (!(v0 > 0)) return o
    for (const y of this.guises(x.a)) { const b = this.act(y), at = T.styles[b.style].at, l = at === kind ? [c] : this.pairs(st, at).map(v => this.vary(this.vars[v], { lam: this.vars[c].lam })); let m = null; for (const n of l) { const v = f(b, n); if (v > v0 && !(m && v <= m[1])) m = [n, v] } if (m) o.push([y, m[0], t * (1 - v0 / m[1])]) } return o
  }
  /* A fight for what drops there, for GP or for marks keeps the style it was made with, although a better weapon for another one has come since: every long one is held against its other styles, the most promising first, each made to fit */
  posture(p, secs = 3, stat = null) {
    const end = Date.now() + 1000 * secs, { slims, due } = this, old = this.posture_ ||= new Set(); this.slims = false
    try {
      for (let more = true; more && Date.now() < end;) {
        more = false; const l = [], e = Math.round(100 * Math.log(p.T)); for (let k = 0; k < p.genes.length; k++) for (const [y, c, g] of this.postures(p, k)) if (g > 30) l.push({ k, y, c, g, n: `${e}|${p.genes[k].a}|${p.genes[k].c || 0}|${Math.round(p.snap[k][0] / 600)}|${y}|${c}` })
        l.sort((x, y) => y.g - x.g); for (const z of l) {
          if (Date.now() > end) { this.vied = false; break } if (old.has(z.n)) continue; old.add(z.n); const q = this.clone(p); q.genes[z.k] = { ...this.restance(p.genes[z.k], z.y), c: z.c }; this.due = Math.min(due || Infinity, end + 500, Date.now() + 1000); if (stat) stat.tried = (stat.tried || 0) + 1
          const ok = this.repair(q, p.T + 0.5 * z.g, z.k, 60); this.due = due; const r = ok && q.T > p.T ? this.excess(q, 0.2) : q; if (stat && stat.log) stat.log(z, p, ok ? r : null, q); if (ok && this.score(r) < this.score(p) - 1e-6) { if (stat) stat.ok = (stat.ok || 0) + 1; p = r; more = true; break }
        }
      }
    } finally { this.slims = slims; this.due = due } return p
  }
  /* What the equipment of every long fight would best be chosen for (see WISH) if a hitpoint of food took cf seconds: [{ x: block, c: variant, g: seconds saved }], most saved first */
  wishes(p, cf, end = Infinity) {
    const o = [], A = { xp: [0, 5, 1, 10], loot: [0, 4, 7, 6], kills: [0, 3, 9, 8] }; for (let k = 0; k < p.genes.length && Date.now() < end; k++) {
      const x = p.genes[k], t = p.snap[k + 1][0] - p.snap[k][0]; if (x.k !== 'do' || x.a === 'AGI' || !(t > Math.max(300, 2e-4 * p.T))) continue; const a = this.act(x.a); if (a.kind !== 'combat' || a.event) continue
      const u = this.aim(x.u), c0 = x.c || 0, v = this.vars[c0], st = p.snap[k][1], f = c => { const r = this.fight(this.copy(st), a, undefined, undefined, undefined, undefined, c); return typeof r === 'string' ? 0 : this.worth(a, r, u) / (1 + (r.need || 0) * cf + (r.pp || 0) * Math.min(0.05, this.cb)) }, w0 = f(c0); if (!(w0 > 0)) continue
      let b = 1.002 * w0, m = -1; for (const lam of A[u[0] === 'xp' ? 'xp' : a.tasks === undefined && (u[0] === 'have' || u[0] === 'gp') ? 'loot' : 'kills']) if (lam !== v.lam) { const c = this.vary(v, { lam }), w = f(c); if (w > b) { b = w; m = c } } if (m >= 0) o.push({ x, c: m, g: t * (1 - w0 / b), at: Math.round(p.snap[k][0] / 600) })
    } return o.sort((a, b) => b.g - a.g)
  }
  /* Whether a fight is dressed for speed or for little food was decided by the price of food when it was made, and that is one price for the whole plan. Later the bank may be full of food, and sparing it only costs time. All long fights at once with what suits them best,
     where that does not help in halves: first with food at its price, then as if it cost next to nothing (what is missing then is asked for by the repair) */
  attune(p, secs = 4, stat = null) {
    const end = Date.now() + 1000 * secs, { slims, due } = this, old = this.attuned_ ||= new Set(); this.slims = false
    try {
      for (const cf of [this.cf, 0.05]) {
        if (Date.now() > end) { this.vied = false; break } const e = Math.round(100 * Math.log(p.T))
        const go = (l, n) => {
          if (!l.length || n > 5) return; if (Date.now() > end) { this.vied = false; return } const id = e + l.map(z => z.x.a + '|' + z.c + '|' + z.at).join(), at = new Map(p.genes.map((x, k) => [x, k])); let k0 = -1
          if (!old.has(id)) { const q = this.clone(p); for (const z of l) { const k = at.get(z.x); if (k !== undefined) { q.genes[k] = { ...z.x, c: z.c }; if (k0 < 0 || k < k0) k0 = k } } if (k0 < 0) return; old.add(id); if (stat) stat.tried = (stat.tried || 0) + 1
            this.due = Math.min(due || Infinity, end + 500, Date.now() + Math.max(2000, 4 * p.genes.length)); const ok = this.repair(q, p.T + 3600, k0, 200); this.due = due; const r = ok && q.T > p.T ? this.excess(q, 0.2) : q; if (stat && stat.log) stat.log(l, p, ok ? r : null, q); if (ok && this.score(r) < this.score(p) - 1e-6) { if (stat) stat.ok = (stat.ok || 0) + 1; p = r; return } }
          if (l.length > 1) { const h = l.length >> 1; go(l.slice(0, h), n + 1); go(l.slice(h), n + 1) }
        }; go(this.wishes(p, cf, end).filter(z => z.g > 30), 0)
      }
    } finally { this.slims = slims; this.due = due } return p
  }
  /* Prayers for a step that trains Prayer, as variants of its own one (c): the experience goes with the points that an attack costs, and with the damage. The best three pairs at this level */
  hymns(st, a, c) {
    const at = this.T.styles[a.style].at, L = this.level(st.xp[this.PRAY]), id = at + L; let z = (this.hymns_ ||= new Map()).get(id)
    if (!z) { const l = [], P = this.T.prayers.map((p, n) => { let hit = 0, acc = 0; for (const [m, x] of p.mods) if (m === at + 'MaxHit') hit += x; else if (m === at + 'AccuracyRating') acc += x; else if (m === 'minHitBasedOnMaxHit') hit += 0.6 * x; return [n, p.level > L ? 0 : p.pl || 0, hit, acc] }).filter(z => z[1] > 0)
      P.forEach((a, i) => { for (const b of P.slice(i + 1)) l.push([(a[1] + b[1]) * (1 + (a[2] + b[2]) / 100) * (1 + (a[3] + b[3]) / 250), a[0], b[0]]) }); this.hymns_.set(id, z = l.sort((a, b) => b[0] - a[0]).slice(0, 3).map(z => [z[1], z[2]])) }
    return z.map(pr => this.vary(this.vars[c], { pr }))
  }
  /* The long fights with other prayers, potions or tablets, most promising first: what the faster kills save, less what the prayer points cost (about 0.05 s each, late in a plan they come from the coins of the fights). One change of a variant at random finds them too rarely.
     What did not help is remembered (this.zeal_) as long as the plan is about as long */
  zeal(p, secs = 3, stat = null) {
    const end = Date.now() + 1000 * secs, { slims, due } = this, old = this.zeal_ ||= new Set(); this.slims = false
    try {
      for (let more = true; more && Date.now() < end;) {
        more = false; const l = [], e = Math.round(100 * Math.log(p.T)); p.genes.forEach((x, k) => {
          const own = x.k === 'do' && x.a !== 'AGI' ? this.styleof(x) : -1, t = own < 0 ? 0 : p.snap[k + 1][0] - p.snap[k][0]; if (!(t > 0.01 * p.T)) return; const w0 = this.aim(x.u), s = w0[0] === 'xp' && w0[1] === this.PRAY ? this.PRAY : own
          const a = this.act(x.a), st = p.snap[k][1], f = c => this.bouted(st, a, undefined, undefined, undefined, null, c), w = this.forloot(x), of = r => w ? this.worth(a, r, x.u) : this.xpr(a, r, s), r0 = f(x.c || 0), q0 = r0 ? of(r0) : 0; if (!(q0 > 0)) return
          if (s === this.PRAY) this.hymns(st, a, x.c || 0); for (let c = 0; c < this.vars.length; c++) if (c !== (x.c || 0)) { const r = f(c), q = r ? of(r) : 0; if (!(q > q0)) continue; const u = t * q0 / q, g = t - u - 0.05 * Math.max(0, (r.pp || 0) * u - (r0.pp || 0) * t); if (g > 30) l.push({ k, c, g, n: e + x.a + Math.round(st.xp[s] / 1000) + ' ' + (x.c || 0) + ' ' + c }) }
        }); l.sort((x, y) => y.g - x.g)
        for (const z of l) {
          if (Date.now() > end) { this.vied = false; break } if (old.has(z.n)) continue; old.add(z.n); const q = this.clone(p); q.genes[z.k] = { ...p.genes[z.k], c: z.c }; this.due = Math.min(due || Infinity, end + 500, Date.now() + 1000); if (stat) stat.tried++
          const ok = this.repair(q, p.T + 0.5 * z.g, z.k, 60); this.due = due; const r = ok && q.T > p.T ? this.excess(q, 0.2) : q; if (stat && stat.log) stat.log(z, p, ok ? r : null, q); if (ok && this.score(r) < this.score(p) - 1e-6) { if (stat) stat.ok++; p = r; more = true; break }
        }
      }
    } finally { this.slims = slims; this.due = due }
    return p
  }
  /* gives up a side skill as a whole: all its blocks go, money comes from anything else (barred), and what the lost money paid for has to be worth it again (forgo). The skill that earns the most hours first, again only when
     the plan is 3 % shorter than at the last try. What comes close goes on as a line of its own */
  /* skills that goal does not ask for and that earn money in plan p: [skill, seconds, seconds of blocks for money], more than share f of the plan */
  sidework(p, f = 0.01) {
    const T = this.T, G = this.goal, of = x => { if (x.k !== 'do' || x.a === 'AGI') return -1; const a = this.act(x.a); return a.kind === 'combat' ? -1 : a.skill }, asked = new Set([...G.xp.map(z => z[0]), ...G.mxp.map(z => T.mskill[z[0]]), ...(G.fill || []).map(z => z[0])]), h = new Map()
    for (const x of p.genes) if (x.k === 'do' && x.u[0] === 'have' && G.items.some(z => z[0] === x.u[1])) asked.add(of(x)); p.genes.forEach((x, k) => { const s = of(x), t = p.snap[k + 1][0] - p.snap[k][0]; if (s < 0 || asked.has(s) || !(t > 0)) return; const e = h.get(s) || [0, 0]; e[0] += t; if (this.earns(x.u)) e[1] += t; h.set(s, e) })
    return [...h].map(([s, z]) => [s, ...z]).filter(z => z[2] > f * p.T).sort((a, b) => b[2] - a[2])
  }
  /* plan p without skill s: the money comes from somewhere else (barred), what only the lost money paid for goes, too. A polished plan or null */
  abandon(p, s, end, note = []) {
    const G = this.goal, of = x => { if (x.k !== 'do' || x.a === 'AGI') return -1; const a = this.act(x.a); return a.kind === 'combat' ? -1 : a.skill }, k = p.genes.findIndex(x => of(x) === s), q = this.clone(p), left = () => (end - Date.now()) / 1000, due = this.due, slims = this.slims, T0 = this.tariffs_, P0 = this.priced(); let ok = false; q.genes = p.genes.filter(x => of(x) !== s)
    const had = new Set(p.genes.filter(x => /^(buy|item|glove)$/.test(x.k) && !(x.k === 'item' ? G.items.some(z => z[0] === x.i) : x.k === 'buy' && (G.own || []).includes(x.g))))
    this.slims = false; this.tariffs_ = []; this.barred = s; this.due = Math.min(due || Infinity, Date.now() + 5000); this.part = (pl, z) => { const y = pl.genes[z.k]; return z.kind === 'gp' && had.delete(y) }      // what the lost money paid for goes with it, what pays anyway comes back afterwards
    try { ok = this.repair(q, 1.3 * p.T, Math.min(k, q.snap.length - 1), 150, { kept: [], far: 0.3, least: 7200 }) } finally { this.barred = undefined; this.tariffs_ = T0; this.priced(P0); this.part = null; this.slims = slims; this.due = due }
    note.push(ok ? Math.round(q.T) : 'no ' + (this.why && this.why.kind)); if (!ok || q.T > 1.2 * p.T) return null
    let e = this.excess(q, 0.4); note.push(Math.round(e.T)); if (e.T > 1.12 * p.T) return null; e = this.vend(e, Math.max(0.5, Math.min(1, left()))); note.push(Math.round(e.T)); e = this.forgo(e, Math.max(0.7, Math.min(2, left())), () => {}, 2e-3).p; e = this.outfitting(this.hoist(e, 0.7), 0.7); note.push(Math.round(e.T)); return e
  }
  /* Gives up a side skill as a whole (barred in planner.js): the money comes from what is trained anyway or from fights. Training and the money made with it later justify each other, so no single change shows it: a stored plan for a new character makes Herblore potions for money, in a game with a good fighter or fisher a week of Herblore is lost. A result that is only near goes on as a line of its own */
  renounce(p, secs = 6, stat = this.renounced = { tried: 0, ok: 0, list: [] }) {
    const end = Date.now() + 1000 * secs, S = this.offer(), mem = S.barred ||= new Map()
    while (Date.now() < end - 300) {
      const l = this.sidework(p).filter(z => !(p.T > 0.97 * mem.get(z[0]))); if (!l.length) break; const s = l[0][0], note = [this.T.skills[s], Math.round(l[0][1])]; mem.set(s, p.T); stat.tried++; stat.list.push(note); const e = this.abandon(p, s, end, note); if (!e) continue
      if (this.score(e) < this.score(p) - 1e-6) { p = e; stat.ok++ } else if (this.score(e) < 1.06 * this.score(p)) S.side.push({ p: e, n: 'renounce', t: 2, s: this.score(e) })
    } return p
  }
  /* the fights of an attack style: [block key, ..] */
  /* Equipment for all fights of a plan together: every piece that would save more over the long fights than it costs, the best first. A single fight rarely pays for a cape or a body, and the random tries (arm) look at one kind of weapon at a time */
  armour(p, secs = 8, stat = null) {
    const T = this.T, end = Date.now() + 1000 * secs, { slims, due } = this; const old = this.armed ||= new Set(); this.slims = false; const seen = new Map()      // style -> [pieces looked at, those that help]: after a success only these and what is newly allowed are looked at again
    try { for (let more = true, rnd = 0; more && rnd < 6 && Date.now() < end; rnd++) {
      more = false; const g = p.genes, S = p.snap, N = g.length, sum = new Map(), F = []; for (let k = 0; k < N; k++) { const x = g[k], t = S[k + 1][0] - S[k][0]; if (x.k === 'do' && x.a !== 'AGI' && t > Math.max(300, 0.003 * p.T) && this.act(x.a).kind === 'combat') F.push([t, k]) } F.sort((a, b) => b[0] - a[0])
      const stop = Date.now() + 0.4 * (end - Date.now()); for (const [t, k] of F) { if (Date.now() > stop) { this.vied = false; break } const x = g[k], st = S[k][1], a = this.tier(st, x.a), lv = [...this.levels(st)], eq = [...this.worn(st)], r = this.bouted(st, a, lv, eq, eq.join(), HERE, x.c || 0); if (!r) continue; const w = this.aim(x.u), was = this.priced(); this.quote(st, 20, 0.35); const cf = this.cf, near = T.eq.map(e => st.items[e.i] >= 1 - 1e-9 || this.shop.has(e.i) || this.unit(e.i) < 1e15); this.priced(was)      // (near: can be had at that time)
        const any = this.forloot(x), kind = T.styles[a.style].at, same = any ? this.guises(x.a).filter(y => T.styles[this.act(y).style].at === kind) : NONE, rate = (r, b) => w[0] === 'xp' ? this.xpr(b, r, w[1]) : any ? this.worth(b, r, x.u) : r.aps, cost = (r, b = a) => (1 + (r.need || 0) * cf) / rate(r, b), c0 = cost(r); if (!(c0 > 0)) continue; const has = new Set(eq), T0 = t * (1 + (r.need || 0) * cf)
        const sy = any ? kind : x.a.slice(x.a.lastIndexOf(':')), M = (seen.get(sy) || seen.set(sy, [new Set(), new Set()]).get(sy)); for (let n = 0; n < T.eq.length; n++) {
          const e = T.eq[n], at = s => this.cs.indexOf(s), lack = e.reqs.filter(([s, q]) => q > (lv[at(s)] ?? 1)), id = lack.length ? n + T.eq.length : n; if (!near[n] || has.has(n) && !lack.length || M[0].has(id) && !M[1].has(id) || lack.length > 2 || !lack.every(([s, q]) => at(s) >= 0 && s !== this.HP && q - lv[at(s)] < 26)) continue      // lack: levels that it asks for and that are still missing: they come first
          let l2 = lv; if (lack.length) { l2 = lv.slice(); for (const [s, q] of lack) l2[at(s)] = q } const e2 = has.has(n) ? eq : [...eq, n], k2 = e2.join(), r2 = this.bouted(st, a, l2, e2, k2, HERE, x.c || 0); let c2 = r2 ? cost(r2) : Infinity, turn = null; M[0].add(id); if (any && e.slot === 'Weapon') for (const y of same) { const b = this.act(y), r3 = this.bouted(st, b, l2, e2, k2, HERE, x.c || 0), c3 = r3 ? cost(r3, b) : Infinity; if (c3 < 0.999 * c2) { c2 = c3; turn = y } } if (!(c2 < Infinity)) continue; const s = T0 * (1 - c2 / c0); if (s > 30) { M[1].add(id); const o = sum.get(n) || { s: 0, k, l: [] }; o.s += s; o.k = Math.min(o.k, k); o.l.push([k, s, lack, turn]); sum.set(n, o) } } }
      const L = []; this.goods(p); for (const [n, o] of [...sum].sort((a, b) => b[1].s - a[1].s).slice(0, 30)) {
        const i = T.eq[n].i; o.l.sort((a, b) => a[0] - b[0]); let rest = o.s, best = null; for (const [k, s, lack] of o.l) {
          const st = S[k][1], was = this.priced(); this.quote(st, 20, 0.35); let c = 1e18; try { c = st.items[i] >= 1 - 1e-9 ? 0 : this.now(st, i, 1); for (const [s, q] of lack) { const y = this.X(q) + 1 - st.xp[s], l = this.src(st, 'xp', s), b = l.length ? this.choose(st, l, y) : null; c += b ? Math.max(0, b[1] * y + this.ulock(st, b[2] || []) - this.eased(p, k, s, y)) : 1e18 } } catch {} this.priced(was)      // (what is trained for a level need not be trained later on)
          if (rest - c > (best ? best[0] : Math.max(120, 0.0002 * p.T))) best = [rest - c, i, k, rest, c, lack, o.l]; rest -= s; if (best && rest < best[0]) break } if (best) L.push(best) } L.sort((a, b) => b[0] - a[0]); if (stat && stat.say) stat.say(L.slice(0, 8), p)
      let best = null, top = 0, put = null; for (const [v, i, k, s, c, lack, on] of L) { const turns = new Map(on.filter(z => z[3] && z[0] >= k).map(z => [z[0], z[3]]));      // (the pieces that promise about as much are tried as well: two weapons for the same fight)
        if (best && !(v > 0.85 * top)) break; if (Date.now() > end) { this.vied = false; break } const id = `${i}|${Math.round(S[k][0] / 3600)}|${Math.round(p.T / 1800)}`; if (old.has(id)) continue; old.add(id); const st = S[k][1]; let y = null; if (st.items[i] >= 1 - 1e-9) y = undefined; else if (this.shop.has(i)) y = { k: 'item', i }; else { const q = this.src(st, 'item', i), b = q.length ? this.choose(st, q, 1) : null; if (b) y = this.do(b, ['have', i, 1]) } if (y === null) continue
        const ways = []; if (!lack.length) ways.push([]); else {      // the missing levels: with the foe that is best at that time, or with the foe of this fight in the style of the later training
          const l = lack.map(([s, q]) => { const z = this.src(st, 'xp', s), b = z.length ? this.choose(st, z, this.X(q) + 1 - st.xp[s]) : null; return b && this.do(b, ['xp', s, this.X(q) + 1]) }); if (l.every(z => z)) ways.push(l)
          if (lack.length === 1) { const [[s, q]] = lack, j = g.findIndex((z, n) => n >= k && z.k === 'do' && z.a !== 'AGI' && z.u[0] === 'xp' && z.u[1] === s && this.act(z.a).kind === 'combat'), key = j < 0 ? '' : g[k].a.slice(0, g[k].a.lastIndexOf(':')) + g[j].a.slice(g[j].a.lastIndexOf(':')); if (T.tiers[key]) { const { h: _, pin: __, ...z } = g[k]; ways.push([{ ...z, a: key, u: ['xp', s, this.X(q) + 1] }]) } }
        }
        for (const w of ways) {
          const q = this.clone(p); q.genes = [...g.slice(0, k), ...w, ...(y ? [y] : []), ...g.slice(k).map((z, n) => turns.has(k + n) ? this.restance(z, turns.get(k + n)) : z)]; this.due = Math.min(due || Infinity, end + 1000, Date.now() + 4000); if (stat) stat.tried = (stat.tried || 0) + 1; const ok = this.repair(q, (best || p).T + 0.3 * v, k, 80), r = ok ? this.excess(q, 0.6) : q; this.due = due; if (stat && stat.log) stat.log({ v, i, k, s, c, ok, lack, w, T: ok ? r.T : null, why: ok ? null : q.why }, p)
          if (ok && this.score(r) < this.score(best || p) - 1e-6) { best = r; top ||= v; put = [g[k], [...w, ...(y ? [y] : [])]] } }
      } if (best) { if (stat) { stat.ok = (stat.ok || 0) + 1; if (stat.put) stat.put.push(put) } p = best; more = true }
    } } finally { this.slims = slims; this.due = due } return p
  }
  /* Better variants of what the plan does anyway that are closed so far: tablets whose synergy asks for marks that are still missing, or tablets and potions that need a higher level of Summoning or Herblore. What opens them never
     pays for one block alone. So what a variant saves is added up over all long blocks, and from some point of the plan on all of them change at once (blocks for money and for experience may also change what they do). Called again
     it goes on where it stopped. The best plan comes back */
  vista(p, secs) {
    const S = this.vista_ ||= { run: null, done: new Map(), any: false, p: null, until: 0, log: null, stat: { rounds: 0, offers: 0, tried: 0, ok: 0 } }, end = Date.now() + 1000 * secs, { slims, temp, leash } = this; S.p = p; S.until = end; this.slims = false; this.leash = 0
    try { do { S.run ||= this.vistas(S); if (S.run.next().done) { S.run = null; if (!S.any) break } } while (Date.now() < end) } finally { this.slims = slims; this.temp = temp; this.leash = leash } return S.p
  }
  *vistas(S) {
    const T = this.T, SM = this.SUM, HB = T.skills.indexOf('melvorD:Herblore'), NOG = [], late = () => Date.now() > S.until; S.any = false; S.stat.rounds++; let p = S.p, g = p.genes, W = p.snap; const N = g.length, dur = k => W[k + 1][0] - W[k][0], least = Math.max(300, 1e-3 * p.T)
    const B = []; for (let k = 0; k < N; k++) { const x = g[k]; if (x.k !== 'do' || x.a === 'AGI' || x.u[0] === 'marks' || !(dur(k) > least)) continue; const a = this.act(x.a); if (a.kind !== 'combat' && a.combos && a.combos.length > 1 && !a.turns) B.push(k) } if (!B.length) return
    // what tablets, potions and materials cost later on: at the end of the plan, with the other skills at 75 and marks for every synergy of two
    const was = this.priced(), far = this.copy(W[N][1]), X = this.X(75), price = new Float64Array(this.nI); T.skills.forEach((_, z) => { if (!this.cs.includes(z) && far.xp[z] < X) far.xp[z] = X }); for (let f = 0; f < far.marks.length; f++) if (T.fam[f] && T.fam[f].xp <= X && far.marks[f] < 31) far.marks[f] = 31
    far.cm = undefined; far.ok = 0; this.sync(far); this.quote(far, 5, 0.1); for (let i = 0; i < this.nI; i++) price[i] = Math.min(1e9, this.unit(i)); this.priced(was); for (const i of this.tabOf) if (i >= 0) price[i] = Math.min(2, price[i])
    const rate = (r, gp, u) => { let w = 1; for (const n of r.neg) { const i = r.it[n]; if (n === r.fd) w += (r.need || 0) * this.cf; else if (!this.glove.has(i)) w -= r.iq[n] * Math.min(price[i], this.ci[i] >= 0 ? this.ci[i] : 1e9) } const v = gp ? this.value(r) : u[0] === 'xp' ? r.xp : u[0] === 'have' ? this.item(r, u[1]) : u[0] === 'mxp' || u[0] === 'pool' ? r.mxp + r.pool : r.xp; return v / w }
    const brewed = (s, i) => s.items[i] >= 1 || this.makers(i).some(a => a.reqs.every(q => q[0] === 0 && q[1] === HB || this.has(s, q)))      // (a higher tier of a potion asks for its mastery)
    const by = new Map(), many = new Set(this.goal.mxp.map(z => T.mskill[z[0]])); this.goods(p); for (const k of B) {
      const s = W[k][1], e = W[k + 1][1], x = g[k], a0 = this.tier(s, x.a), u = this.aim(x.u), gp = this.earns(x.u) && x.u.length < 5; this.prices(s); const gear = this.gearFor(s, a0, x.c || 0, x.u), r0 = this.rec(s, a0, x.c || 0, gear), v0 = r0 ? rate(r0, gp, u) : 0; if (!(v0 > 0)) continue
      // how long the block takes, without the later training that a block for money saves
      let c0 = dur(k); const gain = gp ? this.funds(e) - this.funds(s) : 0; if (gp) { if (!(gain > 0)) continue; for (let z = 0; z < T.skills.length; z++) if (e.xp[z] > s.xp[z] + 1) c0 -= this.eased(p, k, z, e.xp[z] - s.xp[z]); if (!(c0 > 0.3 * least)) continue }
      const net = (r, a) => { const v = rate(r, gp, u); if (!(v > 0)) return Infinity; if (!gp) return c0 * v0 / v; let t = gain / v; const n = gain / this.value(r); for (const [z, y] of [[a.skill, r.xp], ...r.xp2]) if (y > 0) t -= this.eased(p, k, z, y * n); return t }
      const own = !gp && !(u[0] === 'xp' && u[1] === a0.skill && !many.has(a0.skill) && !(a0.inp && a0.inp.length)), rows = new Map(); for (const q of own ? [x.a] : this.keys) { const a = own ? a0 : this.tier(s, q); if (a.kind === 'combat' || !a.combos || a.turns || !gp && a.skill !== a0.skill || !a.reqs.every(z => this.has(s, z))) continue
        for (let c = 1; c < a.combos.length; c++) { const z = a.combos[c]; if (z.gl || !z.tabs.length && !z.pot || z.pot && !brewed(s, z.pot[0])) continue; let no = 0, bad = false; for (const y of z.reqs) if (!this.has(s, y)) { if (y[0] === 3 || y[0] === 0 && (y[1] === SM || y[1] === HB)) no++; else { bad = true; break } } if (bad) continue
          for (const y of z.tabs) { const f = this.tabOf.indexOf(y[0]); if (f >= 0 && (T.fam[f].xp > s.xp[SM] || s.marks[f] < 1)) no++ } if (!no) continue; const r = this.rec(s, a, c, a === a0 ? gear : NOG); if (!r) continue; const v = net(r, a), o = rows.get(z.name); if (!o || v < o[0]) rows.set(z.name, [v, a, c]) } }
      const l = [...rows].sort((y, z) => y[1][0] - z[1][0]).slice(0, 12); for (const [name, z] of l) { if (z[1] !== a0) { const r = this.rec(s, z[1], z[2], this.gearFor(s, z[1], z[2], x.u)); if (r) z[0] = Math.min(z[0], net(r, z[1])) } const w = c0 - z[0]; if (!(w > 0.03 * c0)) continue; let o = by.get(name); if (!o) by.set(name, o = { name, win: 0, l: [] }); o.win += w; o.l.push({ x, k, w, a: z[1], c: z[2] }) }
      if (late()) { yield; if (S.p !== p) { p = S.p; g = p.genes; W = p.snap; return void (S.any = true) } }
    }
    const L = [...by.values()].filter(o => o.win > Math.max(900, 1e-3 * p.T)).sort((a, b) => b.win - a.win).slice(0, 10), offers = []; for (const o of L) {      // from where on, and what it takes to open it there
      let t = o.win, last = Infinity; const at = []; for (const z of o.l) { if (t < 0.9 * last) { at.push([z, t]); last = t } t -= z.w } const n = at.length; for (const j of new Set(n > 5 ? [0, n >> 3, n >> 2, n >> 1, (3 * n) >> 2] : at.keys())) { const [z, win] = at[j], s = W[z.k][1], cb = z.a.combos[z.c], no = cb.reqs.filter(q => !this.has(s, q)); for (const y of cb.tabs) { const f = this.tabOf.indexOf(y[0]); if (f < 0) continue; if (T.fam[f].xp > s.xp[SM]) no.push([0, SM, T.fam[f].xp]); if (s.marks[f] < 1 && !no.some(q => q[0] === 3 && q[1] === f)) no.push([3, f, 1]) }
        this.quote(s, 5, 0.2); const cost = this.ulock(s, no); this.priced(was); if (win > 0.7 * cost) offers.push({ o, x: z.x, at: W[z.k][0], win, cost, net: win - cost }); if (late()) { yield; if (S.p !== p) return void (S.any = true) } }
    }
    offers.sort((a, b) => b.net - a.net); S.stat.offers = offers.length; if (S.log) S.log('round', S.stat.rounds, B.length, 'blocks', L.slice(0, 6).map(o => `${o.name} ${(o.win / 3600).toFixed(1)}`).join(', '), '| offers', offers.slice(0, 8).map(z => `${z.o.name} h${(z.at / 3600).toFixed(0)} ${(z.win / 3600).toFixed(1)}-${(z.cost / 3600).toFixed(1)}`).join(', ')); for (const o of L) for (const z of o.l) z.k = -1; p = g = W = null; by.clear();
    for (const { o, x, at, win, cost } of offers.slice(0, 24)) {
      const p = S.p, g = p.genes, id = o.name + '@' + Math.round(12 * at / p.T), from = g.indexOf(x); if (from < 0 || (S.done.get(id) || 0) > 1) continue; S.done.set(id, (S.done.get(id) || 0) + 1); S.stat.tried++; const pos = new Map(); g.forEach((y, k) => pos.set(y, k)); let raw = null
      const top = p.T + Math.min(0.12 * p.T, 1.5 * win + 7200), lim = p.T + Math.min(0.25 * p.T, 3 * win + 14400); for (const [t, fresh] of [[16, 1], [4, 1], [16, 0]]) {
        const h = g.slice(); let n = 0; for (const z of o.l) { const k = pos.get(z.x); if (k >= from) { h[k] = this.do([z.a, 1, [], z.c], z.x.u, z.x); n++ } } if (!n) break; const q = this.clone(p); q.genes = h; this.temp = t; const ok = this.repair(q, lim, from, Math.max(600, 1.5 * g.length), fresh ? { kept: [], far: 3 } : false); if (S.log) S.log('  ', o.name, 'from', from, 'h' + (at / 3600).toFixed(0), n, 'blocks', fresh ? 'fresh' : 'close', t, ok ? (q.T / 3600).toFixed(2) : 'no ' + (q.why && q.why.kind), 'of', (p.T / 3600).toFixed(2), 'win', (win / 3600).toFixed(1), 'cost', (cost / 3600).toFixed(1))
        if (ok && (!raw || q.T < raw.T)) raw = q; if (!ok || q.T > top || late()) break
      }
      if (raw && raw.T < top) { let y = raw; const f = Math.min(1, 0.15 + g.length / 500); for (const [m, z] of [['excess', 2], ['forgo', 2], ['omit', 1.5], ['excess', 1], ['forgo', 1.5]]) { let o = this[m](y, z * f); if (o && o.p) o = o.p; if (o && o.T < y.T) y = o; if (Date.now() > S.until + 8000) break } if (S.log) S.log('     raw', (raw.T / 3600).toFixed(2), 'worked over', (y.T / 3600).toFixed(2)); if (this.score(y) < this.score(p) - 5) { S.p = y; S.any = true; S.stat.ok++; S.done.delete(id); yield; return } }
      yield
    }
  }
  /* Potions that lie in the bank and that nothing takes in the rest of the plan: for each kind and tier from every block on how many there are to spare (null: none). Their levels do not matter, who has a potion can drink it */
  spare_(p) {
    const W = p.snap, N = p.genes.length, pots = this.pots_ ||= (() => { const l = new Set(); for (const a of this.T.acts) if (a.combos && a.kind !== 'combat') for (const c of a.combos) if (c.pot) l.add(c.pot[0]); return [...l] })(), out = new Map()
    for (const i of pots) { if (!(W[N][1].items[i] - this.gItem[i] >= 1)) continue; const l = new Float64Array(N + 1); let m = Infinity; for (let k = N; k >= 0; k--) l[k] = m = Math.min(m, W[k][1].items[i] - this.gItem[i]); if (l[N] >= 1) out.set(i, l) } return out.size ? out : null
  }
  /* They go to the steps where one piece saves the most time, which carry them only as long as they last (e). GP steps leave them alone (they may only use up what they bring themselves). With all of them first, then one kind after the other, then step by step.
     A search for a single goal found that by chance within seconds, one for several goals after minutes or not at all: 60 Gentle Hands Potions IV with Attack 60, Thieving 75 and Mining 60 */
  quaff(p, tries = 6) {
    const D = this.spare_(p); if (!D) return p; const W = p.snap, g = p.genes, N = g.length, NOG = [], L = [], like = a => { const M = this.alike_ ||= new Map(); let o = M.get(a); if (!o) M.set(a, o = a.combos.map(y => JSON.stringify([y.tabs, y.gl, y.cons]))); return o }; this.goods(p)
    for (let k = 0; k < N; k++) {
      const x = g[k], d = W[k + 1][0] - W[k][0]; if (x.k !== 'do' || x.a === 'AGI' || x.u[0] === 'marks' || !(d > 60) || this.apart(x)) continue; const s = W[k][1], a = this.tier(s, x.a); if (a.kind === 'combat' || !a.combos || a.combos.length < 2 || a.turns) continue
      const c0 = x.c || 0, o = a.combos[c0], id = like(a), u = this.aim(x.u); if (!o) continue; let gear = null, v0 = 0
      for (let c = 0; c < a.combos.length; c++) {
        const y = a.combos[c]; if (c === c0 || !y.pot || id[c] !== id[c0] || o.pot && o.pot[0] === y.pot[0]) continue; const l = D.get(y.pot[0]); if (!l || !(l[k] >= 1)) continue; if (!gear) { this.prices(s); gear = this.gearFor(s, a, c0, x.u) || NOG; const r = this.rec(s, a, c0, gear); v0 = r ? this.worth(a, r, u) : 0 } if (!(v0 > 0)) break
        const r = this.rec(s, a, c, gear), v = r ? this.worth(a, r, u) : 0; if (!(v > 1.003 * v0)) continue; let q = 0; for (const j of r.neg) if (r.it[j] === y.pot[0]) q -= r.iq[j]; if (!(q > 0)) continue; const n = q * d * v0 / v; L.push({ k, c, i: y.pot[0], n, w: d * (1 - v0 / v), f: v0 / v })
      }
    } if (!L.length) return p; L.sort((a, b) => b.w / b.n - a.w / a.n)
    const pick = l => { const left = new Map([...D].map(([i, v]) => [i, v.slice()])), P = new Map(); for (const z of l) { if (P.has(z.k)) continue; const v = left.get(z.i), h = Math.min(1, v[z.k] / z.n); if (!(h > 0.05)) continue; for (let k = 0; k <= N; k++) v[k] -= h * z.n; P.set(z.k, { ...z, h }) } return P }
    const go = P => { if (!P.size) return null; const q = this.clone(p), k0 = Math.min(...P.keys()); let w = 0; q.genes = g.map((x, k) => { const z = P.get(k); if (!z) return x; w += z.h * z.w; const y = { ...x, c: z.c, e: 1 }; if (x.u[0] === 'sec') y.u = [x.u[0], x.u[1], x.u[2] * (1 - z.h * (1 - z.f)), ...x.u.slice(3)]; return y }); return this.repair(q, p.T - 1, k0, 300, { kept: [], far: 3 }) && this.score(q) < this.score(p) - 1 ? q : null }
    const temp = this.temp, bold = this.bold, S = this.quaffs_ = { offers: L.length, ways: 0, was: p.T, now: p.T }; this.temp = 4; this.bold = true
    try {
      const all = pick(L); S.ways++; let b = go(all); const kinds = [...new Set(L.map(z => z.i))]; if (!b && kinds.length > 1) for (const i of kinds.slice(0, tries)) { S.ways++; const q = go(pick(L.filter(z => z.i === i))); if (q && (!b || this.score(q) < this.score(b))) b = q }
      if (!b && all.size > 1) for (const z of [...all.values()].sort((a, b) => b.h * b.w - a.h * a.w).slice(0, tries)) { S.ways++; const q = go(new Map([[z.k, z]])); if (q && (!b || this.score(q) < this.score(b))) b = q }
      if (b) S.now = b.T; return b || p
    } finally { this.temp = temp; this.bold = bold }
  }
  /* Potions the plan does without although many steps gain by them. A tier asks for a level of Herblore and for the mastery of that potion (20, 50 and 90 for tiers II, III and IV: 195, 1'120 and 26'000 brews), which never pays for one step alone, and
     hardly for one mix of potion and tablets (vista). So what one tier of one potion saves is added up over all steps from some point of the plan on, whatever tablets they use, less its materials (none for what lies there to the end of the plan:
     Strawberry Seeds from Bob the Farmer), and held against what opens it there, less what the plan brews later on anyway. The best offers are played. Called again it goes on where it stopped. The best plan comes back */
  tonics(p, secs) {
    const S = this.tonics_ ||= { run: null, done: new Map(), T: 0, any: false, p: null, until: 0, log: null, stat: { rounds: 0, offers: 0, tried: 0, ok: 0 } }, end = Date.now() + 1000 * secs, { slims, temp, leash, bold } = this; S.p = p; S.until = end; this.slims = false; this.leash = 0
    try { do { if (!(Math.abs(S.p.T / S.T - 1) < 0.02)) { S.T = S.p.T; S.done.clear() } S.run ||= this.tonicked(S); if (S.run.next().done) { S.run = null; if (!S.any) break } } while (Date.now() < end) } finally { this.slims = slims; this.temp = temp; this.leash = leash; this.bold = bold } return S.p
  }
  *tonicked(S) {
    const T = this.T, HB = T.skills.indexOf('melvorD:Herblore'), NOG = [], late = () => Date.now() > S.until; S.any = false; S.stat.rounds++; S.t0 = Date.now(); if (HB < 0) return; let p = S.p, g = p.genes, W = p.snap; const N = g.length, dur = k => W[k + 1][0] - W[k][0], most = (l, k, i = 1) => l.reduce((m, q) => q[0] === k && (k || q[1] === i) ? Math.max(m, q[2]) : m, 0)
    // the potions: what level they ask for, their tiers and what mastery those ask for
    const K = this.kinds_ ||= this.keys.map(key => [key, T.tiers[key].map(n => T.acts[n])]).filter(([, l]) => l[0].skill === HB && l[0].kind !== 'combat' && l[0].out && l[0].out.length).map(([key, l]) => ({ key, m: l[0].m, lv: most(l[0].reqs, 0, HB), l: l.map(a => ({ a, i: a.out[0][0], x: most(a.reqs, 1) })) })), of = new Map(); for (const z of K) z.l.forEach((y, t) => of.set(y.i, [z, t]))
    const like = a => { const M = this.like_ ||= new Map(); let o = M.get(a); if (!o) { M.set(a, o = { id: a.combos.map(y => JSON.stringify([y.tabs, y.gl || 0, y.cons])), by: new Map() }); a.combos.forEach((y, c) => { if (!y.pot || !of.has(y.pot[0])) return; const l = o.by.get(o.id[c]); if (l) l.push(c); else o.by.set(o.id[c], [c]) }) } return o }      // (the variants that only differ in the potion)
    // what materials cost later on (as in vistas), and with that a potion of each tier: all of it (t), and without materials that are not herbs (b); how many there are to a tier (pm: pieces per mastery experience): then the recipe gives the next one
    const was = this.priced(), far = this.copy(W[N][1]), X = this.X(75), price = new Float64Array(this.nI), cost = new Map(); T.skills.forEach((_, z) => { if (!this.cs.includes(z) && far.xp[z] < X) far.xp[z] = X }); far.cm = undefined; far.ok = 0; this.sync(far); this.quote(far, 5, 0.1); for (let i = 0; i < this.nI; i++) price[i] = Math.min(1e9, this.unit(i), this.ci[i] >= 0 ? this.ci[i] : 1e9)
    for (const z of K) z.l.forEach((y, j) => { const s = this.copy(far), end = j + 1 < z.l.length ? z.l[j + 1].x : Infinity, at = x => { s.mxp[z.m] = x; s.cm = undefined; s.ok = 0; this.sync(s); return this.rec(s, y.a, 0, NOG) }, r = at(Math.max(y.x + 1e-3, Math.min(far.mxp[z.m], end - 1))), q = r ? this.item(r, y.i) : 0; if (!(q > 0)) return; let t = 1, b = 1; const mat = [], herb = []; for (const n of r.neg) { const i = r.it[n], w = -r.iq[n], v = this.leaf[i] && this.farm !== null && this.farm.of.has(i) ? 0 : price[i]; t += w * v; if (this.leaf[i]) { b += w * v; herb.push([i, w / q]) } else mat.push([i, w / q]) }      // (herbs of the own plots: free as far as these give them, see plots)
      const o = { t: t / q, b: b / q, mat, herb, xm: r.mxp > 0 ? r.xp / r.mxp : 0, mx: r.mxp > 0 ? 1 / r.mxp : 0, pm: 0, end }; cost.set(y.i, o); if (end < Infinity) { const l = [y.x + 1e-3, end - 1].map(at).map(r => r && this.item(r, y.i) > 0 ? r.mxp / this.item(r, y.i) : 0); o.pm = l[0] + l[1] > 0 ? 2 / (l[0] + l[1]) : 0 } }); const cf = Math.min(0.05, this.cf); this.priced(was)
    const dear = price.map((v, i) => W[N][1].items[i] - this.gItem[i] > 1 ? 0 : v)      // (nothing is saved with less of what lies there to the end)
    const rate = (r, gp, u) => { let w = 1; for (const n of r.neg) { const i = r.it[n]; if (n === r.fd) w += (r.need || 0) * cf; else if (!this.glove.has(i)) w -= r.iq[n] * (cost.has(i) ? cost.get(i).t : dear[i]) } const v = gp ? this.value(r) : u[0] === 'xp' ? r.xp : u[0] === 'have' ? this.item(r, u[1]) : u[0] === 'mxp' || u[0] === 'pool' ? r.mxp + r.pool : r.xp; return [v / w, v] }
    // for each step what each potion and tier saves: w with all of its price, f when its materials are there; n pieces
    const by = new Map(); this.goods(p); for (let k = 0; k < N; k++) {
      const x = g[k]; if (x.k !== 'do' || x.u[0] === 'marks' || !(dur(k) > 120)) continue; const s = W[k][1], a = x.a === 'AGI' ? this.course : this.tier(s, x.a); if (x.a === 'AGI' && !this.lap(s)) continue; if (a.kind === 'combat' || !a.combos || a.combos.length < 2 || a.turns) continue; const o = a.combos[x.c || 0], m = like(a), l = m.by.get(m.id[x.c || 0]); if (!l || !o) continue
      const e = W[k + 1][1], u = this.aim(x.u), gp = this.earns(x.u) && x.u.length < 5; this.prices(s); const gear = this.gearFor(s, a, x.c || 0, x.u), r0 = this.rec(s, a, x.c || 0, gear), v0 = r0 ? rate(r0, gp, u) : [0, 0]; if (!(v0[0] > 0)) continue; const has = o.pot ? of.get(o.pot[0]) : null
      let c0 = dur(k); const gain = gp ? this.funds(e) - this.funds(s) : 0; if (gp) { if (!(gain > 0)) continue; c0 = gain / v0[0]; const n = gain / v0[1]; for (const [z, y] of [[a.skill, r0.xp], ...r0.xp2]) if (y > 0) c0 -= this.eased(p, k, z, y * n); if (!(c0 > 30)) continue }      // (time and what it uses up, without the later training that a block for money saves)
      const ap = this.apart(x), own = new Map(), sec = x.u[0] === 'sec'; for (const c of l) {
        const y = a.combos[c], i = y.pot[0], [z, t] = of.get(i), q = cost.get(i); if (!q || has && has[0] === z && has[1] >= t || y.reqs.some(q => !this.has(s, q) && !(q[0] === 0 && q[1] === HB))) continue; const cash = ap && !this.trappings({ ...x, c }); if (cash && this.farm) continue; const r = this.rec(s, a, c, gear); if (!r) continue; const [w1, v1] = rate(r, gp, u); if (!(w1 > 0)) continue
        let w; if (!gp) { const c1 = c0 * v0[1] / v1; w = c0 * v0[1] * (1 / v0[0] - 1 / w1); for (const [z, y] of [[a.skill, r0.xp], ...r0.xp2]) { if (u[0] === 'xp' && u[1] === z) continue; const d = y * c0 - this.xpr(a, r, z) * c1; if (d > 1) w -= this.eased(p, k, z, d, true) } } else {      // (a quicker step brings less experience with its tablets: that comes by the hour)
          let t = gain / w1; const n = gain / v1; for (const [z, y] of [[a.skill, r.xp], ...r.xp2]) if (y > 0) t -= this.eased(p, k, z, y * n); w = c0 - t }
        let n = 0; for (const j of r.neg) if (r.it[j] === i) n = -r.iq[j] * dur(k) * Math.min(1, v0[1] / v1); const f = cash ? w : w + n * (q.t - q.b); if (!(Math.max(w, f) > 0.003 * c0)) continue; let v = own.get(z); if (!v) own.set(z, v = []); v[t] = { c, w, f, n, cash, s: sec ? Math.min(1, v0[1] / v1) : 1 }
      }
      for (const [z, v] of own) { let b = by.get(z); if (!b) by.set(z, b = { z, l: [] }); b.l.push({ x, k, v }) }
      if (late()) { yield; if (S.p !== p) return void (S.any = true) }
    }
    // from each of some points of the plan on, beginning with each tier: which steps, with how many potions, what they save, and what opens the tier there
    const low = i => { const l = new Float64Array(N + 1); let m = Infinity; for (let k = N; k >= 0; k--) l[k] = m = Math.min(m, W[k][1].items[i]); return l }, lows = new Map(), offers = [], least = Math.max(240, 1e-4 * p.T)
    for (const { z, l: L } of by.values()) {
      let bed = null; const Q = z.l.map(y => cost.get(y.i)), m = z.m, mats = (Q.find(q => q) || { mat: [] }).mat; for (const [i] of mats) if (!lows.has(i)) lows.set(i, low(i)); const free = k => mats.reduce((n, [i, w]) => Math.min(n, (lows.get(i)[k] - (this.gItem[i] || 0)) / w), Infinity), grown = new Map(), plots = k => { if (!this.farm) return Infinity; const M = bed ? bed.g : grown; let v = M.get(k); if (v === undefined) { v = Infinity; for (const [i, w] of (Q.find(q => q) || { herb: [] }).herb) { const s = this.copy(W[k][1]); if (bed && W[k][0] > bed.t) { const f = this.farm.of.get(i), n = s.items[f.seed] += bed.n; s.fm = { ...s.fm, s: s.fm.s.map((l, j) => j === f.j ? [bed.t + this.past, n - this.saved(f)] : l) } } this.reap(s, i, 1e7, W[k][0] + this.past); v = Math.min(v, s.items[i] / w) } M.set(k, v) } return v }, pieces = (j, x) => Q[j] && Q[j].end < Infinity ? Math.max(0, Q[j].end - Math.max(x, z.l[j].x)) * Q[j].pm : Infinity; let all = 0; for (const y of L) all += y.v.reduce((m, v) => v ? Math.max(m, v.f) : m, 0); if (!(all > least)) continue
      const from = (k0, t0) => {
        const s = W[L.find(y => y.k >= k0).k][1], x = s.mxp[m]; let t = z.l.length - 1; while (t > 0 && x < z.l[t].x) t--; if (t > t0) return null; const stock = z.l.map(() => 0); let used = 0, win = 0; while (t < t0) { const n = pieces(t, x); stock[t] += n; used += n; t++ } let left = pieces(t, x); const l = [], sum = z.l.map(() => 0)
        for (const y of L) {
          if (y.k < k0) continue; let pick = null; y.v.forEach((v, j) => { if (!v || v.cash || !Q[j] || !(stock[j] >= 0.95 * v.n)) return; const g = v.w + v.n * Q[j].t; if (g > 0 && (!pick || g > pick.g)) pick = { j, g, n: v.n, old: true, part: false } })      // what the mastery gave on the way
          for (;;) {
            const v = y.v[t], q = Q[t]; if (!v || !q) break; const f = v.cash ? 0 : Math.max(0, free(y.k) - used), z1 = Math.max(0, plots(y.k) - used) / v.n, h0 = Math.min(1, z1, v.w > 0 ? 1 : f / v.n), h = v.f > 0 && h0 > 0.2 ? h0 : 0; if (!h) break;      // (the plots of SEMI Auto Farming give so many herbs until then)
            const n = v.n * h; if (n > left) { if (!(left < 0.3 * (n + sum[t])) || t + 1 >= z.l.length || !y.v[t + 1]) { if (left > 0.2 * v.n && v.f > 0) { const h = left / v.n, own = Math.min(f, left), g = (v.w > 0 ? v.w : v.f) * h + (v.w > 0 ? own * (q.t - q.b) : 0); if (!pick || g > pick.g) pick = { j: t, g, n: left, own, part: true } } break } stock[t] += left; used += left; win -= left * (f >= left ? q.b : q.t); t++; left = pieces(t, 0); continue }      // (the recipe gives the next tier from there on)
            const own = Math.min(f, n), g = v.w > 0 ? v.w * h + own * (q.t - q.b) : v.f * h; if (!pick || g > pick.g) pick = { j: t, g, n, own, part: h < 1, dear: v.w > 0 && h === 1, free: f, herbs: z1 * v.n }; break
          }
          if (!pick || !(pick.g > 0)) continue; if (pick.old) stock[pick.j] -= pick.n; else { left -= pick.n; used += pick.n; sum[t] += pick.n } win += pick.g; l.push({ x: y.x, k: y.k, c: y.v[pick.j].c, t: pick.j, n: pick.n, part: pick.part, old: !!pick.old, cash: y.v[pick.j].cash, s: 1 - Math.min(1, pick.n / y.v[pick.j].n) * (1 - y.v[pick.j].s), dear: !!pick.dear, g: pick.g, free: pick.free, herbs: pick.herbs })
        } return { l, win }
      }
      const n = L.length, at = new Set([0, n >> 3, n >> 2, n >> 1, (3 * n) >> 2].map(j => L[j].k)); for (const y of z.l) { const k = W.findIndex(q => q[1].mxp[m] >= y.x && q[1].xp[HB] >= z.lv); if (k >= 0 && L[n - 1].k >= k) at.add(k) }
      const beds = [null], hb = (Q.find(q => q) || { herb: [] }).herb; if (this.farm !== null && hb.length === 1 && this.farm.of.has(hb[0][0])) {
        const f = this.farm.of.get(hb[0][0]), w = hb[0][1]; let n1 = 0; for (const y of L) n1 += y.v.reduce((m, v) => v && v.f > 0 ? Math.max(m, v.n) : m, 0); n1 = Math.min(40000, w * (n1 + pieces(0, 0) + (pieces(1, 0) < 1e5 ? pieces(1, 0) : 0))); if (plots(L[n - 1].k) * w < 0.9 * n1) for (const x of [0, 0.1, 0.3, 0.6]) {
          let k = 0; while (k < L[n - 1].k && W[k][0] < x * W[L[n - 1].k][0]) k++; const s = W[k][1], y = Math.ceil(this.seedling(f, s, n1) + this.saved(f)) - Math.floor(s.items[f.seed]); if (!(y > 0) || beds.some(b => b && b.k === k)) continue; this.glance(p, k); const c = y * this.ci[f.seed]; this.priced(was); if (c < all) beds.push({ k, t: W[k][0], n: y, c, i: f.seed, g: new Map() }) } }
      const seen = new Set(); for (const b of beds) for (const k0 of [...at].sort((a, b) => a - b)) for (let t0 = 0; t0 < z.l.length; t0++) {
        bed = b; const o = from(k0, t0); if (!o || !o.l.length || !(o.win > least) || b && !(o.win > b.c)) continue; const id = (b ? b.k : '-') + ' ' + t0 + ' ' + o.l.length + ' ' + o.l[0].k; if (seen.has(id)) continue; seen.add(id); const k = o.l[0].k, s = W[k][1], no = s.xp[HB] < z.lv ? [[0, HB, z.lv]] : [], left = Math.max(0, z.l[t0].x - s.mxp[m]), q = Q[t0]; if (!q) continue; let c = 0
        if (no.length || left) { this.quote(s, 5, 0.2); const soon = no.length > 0 && W[N][1].xp[HB] >= z.lv; let t = left ? this.ulock(s, [[1, m, z.l[t0].x]]) : 0; if (left && this.farm !== null) { let y = 0; for (let j = 0; j < t0; j++) if (s.mxp[m] < z.l[j + 1].x) y += Q[j] ? pieces(j, s.mxp[m]) * Q[j].t : Infinity; t = Math.min(t, y) } c = (no.length && !soon ? this.ulock(s, no) : 0) + Math.max(0, t - q.mx * Math.min(left, Math.max(0, W[N][1].mxp[m] - s.mxp[m]))); this.priced(was); c = Math.max(0, c - this.eased(p, k, HB, (soon ? 0 : Math.max(0, z.lv - s.xp[HB])) + left * q.xm)) }      // (less what the plan brews later on anyway)
        if (b) c += b.c; if (o.win > 0.7 * c) offers.push({ z, t0, l: o.l, at: W[k][0], win: o.win, cost: c, net: o.win - c, bed: b && { i: b.i, n: b.n, x: g[b.k], c: b.c, t: b.t } }); if (late()) { yield; if (S.p !== p) return void (S.any = true) }
      }
    }
    offers.sort((a, b) => b.net - a.net); S.stat.offers = offers.length; S.stat.made = Date.now() - S.t0; const nm = o => T.items[o.z.l[o.t0].i].split(':')[1], h1 = t => (t / 3600).toFixed(1); if (S.log) S.log('round', S.stat.rounds, (S.stat.made / 1000).toFixed(1) + ' s', 'potions', by.size, '| offers', offers.slice(0, 12).map(o => `${nm(o)} h${(o.at / 3600).toFixed(0)} ${o.l.length} steps ${h1(o.win)}-${h1(o.cost)}`).join(', '))
    if (S.log && S.deep) for (const o of offers.slice(0, S.deep)) { S.log(nm(o), o.z.l.map(y => { const q = cost.get(y.i); return q ? `${q.t.toFixed(0)}/${q.b.toFixed(1)} s, ${Math.round((q.end - y.x) * q.pm)}` : '-' }).join(' | ')); for (const z of o.l) S.log('      ', 'h' + h1(W[z.k][0]), h1(dur(z.k)), z.x.a.split(':')[1], JSON.stringify(z.x.u).slice(0, 40), 'tier', z.t + 1, 'saves', h1(z.g), 'n', Math.round(z.n), z.old ? 'old' : '', z.part ? 'part' : '', z.dear ? 'dear' : '', 'free', Math.round(z.free), 'herbs', Math.round(z.herbs)) }
    for (const b of by.values()) for (const z of b.l) z.k = -1; for (const o of offers) for (const z of o.l) z.k = -1; p = g = W = null; by.clear(); lows.clear()
    for (const { z, t0, l, at, win, cost: c, bed } of offers.slice(0, 16)) {
      const p = S.p, g = p.genes, id = z.m + ' ' + t0 + '@' + Math.round(12 * at / p.T) + (bed ? 's' + Math.round(6 * bed.t / p.T) : ''); if ((S.done.get(id) || 0) > 1 || S.done.get(z.m) > 3) continue; for (const n of [id, z.m]) S.done.set(n, (S.done.get(n) || 0) + 1); const pos = new Map(); g.forEach((y, k) => pos.set(y, k)); if (bed && !pos.has(bed.x)) continue; const L = l.filter(y => pos.has(y.x)).map(y => ({ ...y, k: pos.get(y.x) })).sort((a, b) => a.k - b.k); if (!L.length) continue; S.stat.tried++
      const add = new Map(), put = (k, u, h) => { const o = add.get(k) || []; o.push({ k: 'do', a: z.key, c: 0, u, p: 1, ...(h ? { h: 1 } : {}) }); add.set(k, o) }, from = L[0].k, s = p.snap[from][1], idle = z.l.map(y => { let m = Infinity; for (let k = from; k <= g.length; k++) m = Math.min(m, p.snap[k][1].items[y.i]); return m }), have = idle.slice(), due = z.l.map(() => 0); let got = s.mxp[z.m]; for (const y of L) if (y.dear && !y.cash) due[y.t] += y.n
      const open = (k, t) => { if (got >= z.l[t].x) return; put(k, ['mxp', z.m, z.l[t].x + 1e-3]); got = z.l[t].x }; open(from, t0)      // (what other steps need of such potions stays theirs: idle)
      for (const y of L) { if (y.cash) { open(y.k, y.t); put(y.k, ['have', z.l[y.t].i, Math.ceil(1.02 * y.n)], 1); continue } if (!y.old) { open(y.k, y.t); if (have[y.t] < 0.95 * y.n) { const i = z.l[y.t].i, n = Math.max(y.n - have[y.t], y.dear ? 1.02 * due[y.t] - have[y.t] : 0); if (n >= 1) { put(y.k, ['have', i, Math.ceil(p.snap[y.k][1].items[i] - idle[y.t] + have[y.t] + n)]); have[y.t] += n } } have[y.t] = Math.max(0, have[y.t] - y.n) } if (y.dear) due[y.t] -= y.n }
      const h = [], swap = new Map(L.map(y => [y.k, y])); g.forEach((x, k) => { const o = add.get(k), y = swap.get(k); if (bed && x === bed.x) h.push({ k: 'sow', i: bed.i, n: Math.ceil(p.snap[k][1].items[bed.i]) + bed.n }); if (o) h.push(...o); if (y) { const v = { ...x, c: y.c }; if (y.s < 0.999) v.u = [x.u[0], x.u[1], x.u[2] * y.s, ...x.u.slice(3)]; if (y.part || y.old) v.e = 1; h.push(v) } else h.push(x) }); const top = p.T + Math.min(0.03 * p.T, win + 3600), lim = p.T + Math.min(0.2 * p.T, 2 * win + 2 * c + 7200), q = this.clone(p); q.genes = h; this.temp = 4; this.bold = true; let q1 = q, ok = this.repair(q, lim, bed ? Math.min(from, pos.get(bed.x)) : from, Math.max(600, 1.5 * g.length), { kept: [], far: 3 }); if (ok && bed) { q1 = this.plan(q.genes.filter(x => x.k !== 'sow')); ok = this.repair(q1, lim, 0, 200) } this.bold = false
      if (S.log) S.log('  ', nm({ z, t0 }), 'h' + (at / 3600).toFixed(0), L.length, 'steps', [...add.values()].reduce((n, o) => n + o.length, 0), 'brewings', Math.round(L.reduce((n, y) => n + y.n, 0)), 'potions', bed ? 'seeds ' + bed.n + ' at h' + (bed.t / 3600).toFixed(0) + ' for ' + h1(bed.c) : '', ok ? (q1.T / 3600).toFixed(2) : 'no ' + (q1.why && q1.why.kind), 'of', (p.T / 3600).toFixed(2), 'win', h1(win), 'cost', h1(c)); if (!ok || q1.T > top) { yield; continue }
      let v = q1; const f = Math.min(1, 0.15 + g.length / 500); for (const [m, w] of [['excess', 2], ['vend', 1.5], ['forgo', 2], ['curb', 1], ['excess', 1], ['forgo', 1.5]]) { let o = this[m](v, w * f); if (o && o.p) o = o.p; if (o && o.T < v.T) v = o; if (Date.now() > S.until + 8000) break } if (S.log) S.log('     raw', (q1.T / 3600).toFixed(2), 'worked over', (v.T / 3600).toFixed(2)); if (this.score(v) < this.score(p) - 5) { S.p = v; S.any = true; S.stat.ok++; S.done.delete(id); S.done.delete(z.m); yield; return }
      yield
    }
  }
  /* Slayer tasks of a whole tier: which monsters are kept, and in what clothes, for all long steps of this kind at once and then for each alone. The monsters with the most experience are not the best choice when a good part of
     the time goes into their food. A list that eats less often makes the plan no shorter by itself: what it saves pays for better prayers and quicker foes elsewhere. So the best few of them are worked over (zeal, forgo) before
     they are judged. What was tried is remembered as long as the plan is about as long; it goes on where it stopped */
  menus(p, secs = 3) {
    const S = this.menus_ ||= { run: null, T: 0, seen: new Set(), any: false, p: null, until: 0, log: null, stat: { rounds: 0, tried: 0, over: 0, ok: 0 } }, end = Date.now() + 1000 * secs, { slims } = this
    if (!p.genes.some(x => x.k === 'do' && x.a.startsWith('tasks:'))) return p; if (S.p !== p && S.p && S.run) S.any = true; S.p = p; S.until = end; this.slims = false
    try { do { if (!(Math.abs(S.p.T / S.T - 1) < 0.01)) { S.T = S.p.T; S.seen.clear() } S.run ||= this.menued(S); if (S.run.next().done) { S.run = null; if (!S.any) break } } while (Date.now() < end) } finally { this.slims = slims } if (S.run) this.vied = false; return S.p
  }
  *menued(S) {
    S.any = false; S.stat.rounds++; const p = S.p, b = this.bouts(p, 0.002), g = b.genes, L = []; g.forEach((x, k) => { if (x.k === 'do' && x.a.startsWith('tasks:') && b.snap[k + 1][0] - b.snap[k][0] > 0.003 * b.T && this.vars[x.c || 0].acc !== -1) L.push(k) })      // (tasks for their coins stay as they are)
    const gone = () => S.p !== p && (S.any = true); for (const K of [...L.length > 1 ? [L] : [], ...L.map(k => [k])]) {
      const rows = []; for (const lam of [1, 2, 0]) for (const acc of [-15, -12, -20, -30, 0]) {
        const h = g.slice(); let n = 0, id = lam + ' ' + acc; for (const k of K) { const x = g[k], c = this.vary(this.vars[x.c || 0], { acc, lam }); id += '|' + Math.round(100 * b.snap[k][0] / b.T) + x.a; if (c !== (x.c || 0)) { h[k] = { ...x, c }; n++ } } if (!n || S.seen.has(id)) continue; S.seen.add(id)
        const q = this.clone(b); q.genes = h; S.stat.tried++; if (this.repair(q, 1.02 * p.T, K[0], 100)) { const y = this.excess(q, Math.min(1, 0.1 + g.length / 1000)); if (this.score(y) < 1.015 * this.score(p)) rows.push([this.score(y), y, id]) } yield; if (gone()) return
      }
      rows.sort((x, y) => x[0] - y[0]); for (const [, q, id] of rows.slice(0, K.length > 1 || L.length < 2 ? 4 : 2)) {
        let y = q; S.stat.over++; for (let n = 0; n < 5; n++) { const t = this.score(y); y = this.zeal(y, 1.5); yield; if (gone()) return; if (!(this.score(y) < 0.999 * t)) break } y = this.forgo(y, Math.min(2, 0.5 + g.length / 400)); y = y.p || y; if (S.log) S.log(id.slice(0, 60), (p.T / 3600).toFixed(2), 'raw', (q.T / 3600).toFixed(2), 'worked over', (y.T / 3600).toFixed(2))
        if (this.score(y) < this.score(p) - 1) { S.p = y; S.any = true; S.stat.ok++; return } yield; if (gone()) return
      }
    }
  }
  /* Move m on plan p. When it breaks off with a fault of its own, it found nothing (that is said once), and the search goes on with the other moves */
  attempt(m, p, f) {
    const K = ['slims', 'loot', 'temp', 'ease', 'under', 'upto', 'leash', 'whole_', 'fresh_', 'until', 'pre_', 'hear_', 'cg_', 'usl', 'due', 'goal', 'close'], w = K.map(k => this[k])
    try { return f() } catch (e) { K.forEach((k, j) => { this[k] = w[j] }); const F = this.faults ||= new Set(); if (!F.has(m)) { F.add(m); console.warn('[Goal Planner] move', m, 'failed', e && (e.stack || e.kind) || e) } return p }
  }
  /* The passes for the fights in turn: other monsters for all of them together, another monster for one, another style, other prayers and potions, sharing out bones and potions. Each opens something for the others, so on until all of them in a row found nothing (S.still) or the time is over */
  fray(p, secs) {
    const S = this.offer(), end = Date.now() + 1000 * secs, W = [['restyle', 4], ['zeal', 2], ['armour', 3], ['campaign', 4], ['rival', 4], ['menus', 3], ['ration', 1]]
    for (S.still ??= 0; S.still < W.length;) {
      const t = Date.now(), left = (end - t) / 1000; if (!(left > 0.2)) break; const [m, d] = W[S.vie = ((S.vie ?? (this.mate || 0) - 1) + 1 + W.length) % W.length], was = this.score(p); this.vied = true; const q = this.attempt(m, p, () => this[m](p, Math.min(d, left))), s = this.score(q)
      if (s < was * 0.9999) { S.still = 0; if (!this.vied && s < was * 0.998) S.vie-- } else S.still += this.vied ? 1 : 0.5; if (s < was - 1e-6) p = q
    } return p
  }
  /* The foes of all long fights together, in the order they are fought: a foe may drop the weapon or the food that makes the fights after it quicker, and no change of one fight alone shows that. A fight of many hours may be shared by two or three foes. Each part is worked out with the gear that the ones before it have brought; food beyond what the plan eats there costs what it costs at that time, unless a foe before has brought more than was eaten. The best few lists of foes are tried */
  campaign(p, secs = 5, stat = null) {
    const T = this.T, end = Date.now() + 1000 * secs, { slims, due } = this, old = this.fought ||= new Set(), near = this.near_ ||= new Map(), C = T.coins, gear = this.worns_ ||= new Map(T.eq.map((e, n) => [e.i, n])), bone = this.bones_ ||= new Map(T.bonepts); this.slims = false; this.vied = true
    try { for (let more = true, rnd = 0; more && rnd < 6 && Date.now() < end; rnd++) {
      more = false; p = this.bouts(p, 0.002); const g = p.genes, S = p.snap, N = g.length, F = [], stop = Date.now() + 0.8 * (end - Date.now()), coin = new Float64Array(N + 1), late = () => Date.now() > stop && !(this.vied = false); let c0 = Infinity; for (let k = N; k >= 0; k--) coin[k] = c0 = Math.min(c0, S[k][1].items[C] || 0)
      for (let k = 0; k < N; k++) { const x = g[k], t = S[k + 1][0] - S[k][0]; if (x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'xp' && this.styleof(x) >= 0 && t > Math.max(1200, 0.01 * p.T)) F.push({ k, x, t }) } if (!F.length) return p
      if (F.length > 12) { F.sort((a, b) => b.t - a.t); F.length = 12; F.sort((a, b) => a.k - b.k) }
      { const l = S[N][1].items.slice(), at = new Map(F.map(o => [o.k, o])); for (let k = N - 1; k >= 0; k--) { const o = at.get(k), it = S[k + 1][1].items; for (let i = 0; i < l.length; i++) if (it[i] < l[i]) l[i] = it[i]; if (o) o.rest = l.slice() } }      // (what is never used of the stock after the fight)
      for (const o of F) {
        const { k, x, t } = o, st = S[k][1], sk = x.u[1], eq = [...this.worn(st)]; o.st = st; o.sk = sk; o.eq = eq; o.has = new Set(eq); o.lv = [...this.levels(st)]; o.end = [...this.levels(S[k + 1][1])]; o.memo = new Map(); o.from = st.xp[sk]; o.xp = S[k + 1][1].xp[sk] - o.from; o.own = [x.a, x.c || 0]
        o.aid = new Map(); const was = this.priced(); this.quote(st, Infinity, 0.5); o.cf = this.cf; o.cc = C ? Math.min(0.4, Math.max(0.05, 0.7 * this.unit(C))) : 0
        o.lost = new Map(); o.mine = new Map(); const i0 = st.items, i1 = S[k + 1][1].items; for (let i = 0; i < i0.length; i++) {      // what else it drops and a later step uses: pieces and seconds per piece
          const d = i1[i] - i0[i]; if (!(d > 0) || i === C || this.foodHeal[i] > 0 || bone.has(i)) continue; const e = gear.get(i); if (e !== undefined && !(i0[i] >= 1) && i1[i] >= 1 && F.some(y => y.k > k && this.worn(S[y.k][1]).includes(e))) { o.mine.set(e, d); continue } const n = Math.min(d, d - o.rest[i]), c = n > 0 ? this.unit(i) : 0
          if (n * c > 1) o.lost.set(i, [n, Math.min(c, t / n)])
        }
        this.priced(was); if (late()) return p
      }
      // one foe in fight o with the pieces G (sorted) on top of the gear of that time and without the pieces M: XP, food eaten less food dropped, coins, prayer points per second and the pieces it drops
      const look = (o, y, c, G, M = NONE) => {
        const id = y + '|' + c + '|' + G.join() + (M.length ? '|' + M.join() : ''), has = e => o.has.has(e) && !M.includes(e), h = o.memo.get(id); if (h !== undefined) return h; const b = this.act(y), l = G.filter(n => !has(n) && T.eq[n].reqs.every(([s, q]) => q <= (o.end[this.cs.indexOf(s)] ?? 1))), eq = l.length || M.length ? [...M.length ? o.eq.filter(has) : o.eq, ...l] : o.eq, r = this.bouted(o.st, b, o.lv, eq, eq.join(), null, c, 1), q = r ? this.xpr(b, r, o.sk) : 0; let z = null
        if (q > 0) { let d = 0, bn = -(r.pp || 0); const drop = [], meals = [], gets = [], on = new Set((r.worn || []).map(i => gear.get(i))); for (let n = 0; n < r.n; n++) { const i = r.it[n], v = r.iq[n], e = gear.get(i); if (!(v > 0)) continue; if (o.lost.has(i)) gets.push([i, v]); if (bone.has(i)) bn += v * bone.get(i); if (this.foodHeal[i] > 0) { d += v * this.foodHeal[i]; meals.push([i, v * this.foodHeal[i]]) } if (e !== undefined && !has(e) && (!(o.st.items[i] >= 1) || M.includes(e)) && !G.includes(e)) drop.push([1 / v, e]) } drop.sort((a, b) => a[0] - b[0]); z = { q, f: (r.need || 0) - d, need: r.need || 0, meals, c: this.item(r, C), b: bn, p: r.pp || 0, drop, gets, on } }
        o.memo.set(id, z); return z
      }
      // a piece counts when one of the fights is clearly better with it (the longest first), and only in those
      const long = F.slice().sort((a, b) => b.t - a.t).slice(0, 8)
      const good = new Map(F.flatMap(o => [...o.mine.keys()].map(e => [e, true]))), aids = (o, e) => { let h = o.aid.get(e); if (h === undefined) { const a = look(o, ...o.own, NONE), b = a && !o.has.has(e) && look(o, ...o.own, [e]); h = !!b && (1 + Math.max(0, b.f) * o.cf) / b.q < 0.995 * (1 + Math.max(0, a.f) * o.cf) / a.q; o.aid.set(e, h) } return h }, helps = e => { let h = good.get(e); if (h === undefined) { h = long.some(o => aids(o, e)); good.set(e, h) } return h }
      // so much XP against one foe: how long it takes, what it eats, and the pieces that are there afterwards
      const fight = (o, y, c, G, x, M = NONE) => {
        const w0 = M.length ? look(o, y, c, NONE) : null, m = w0 ? M.filter(e => w0.on.has(e)) : M, mine = G => { const l = G.filter(e => aids(o, e) || m.includes(e)); return l.length ? l : NONE }; let z = look(o, y, c, mine(G), m), u = 0, f = 0, cn = 0, pp = 0, bn = 0, H = G; if (!z) return null
        for (let n = 0; ; n++) { const d = n < 4 ? z.drop.find(d => !H.includes(d[1]) && u < d[0] && d[0] < u + x / z.q && helps(d[1])) : undefined, dt = d ? d[0] - u : x / z.q; u += dt; x -= dt * z.q; f += dt * z.f; cn += dt * z.c; pp += dt * z.p; bn += dt * z.b; if (!d) break; H = [...H, d[1]].sort((a, b) => a - b); const w = look(o, y, c, mine(H), m); if (w) z = w }
        return { u: u * o.fit, f: f * o.fit, c: cn * o.fit, p: pp * o.fit, b: bn * o.fit, G: H, z }
      }
      const W = []; for (const o of F) {
        o.fit = 1; const z = fight(o, ...o.own, [], o.xp); o.fit = z ? o.t / z.u : 0; if (!(o.fit > 0.5 && o.fit < 2)) continue      // (fit: what the estimate leaves out, levels that rise)
        const style = o.x.a.slice(o.x.a.lastIndexOf(':') + 1), lv = o.lv, chant = o.sk === this.PRAY ? o.own[1] : 0, nk = `${style}|${o.sk}|${this.cs.map((q, n) => q === this.SLAY ? Math.floor(lv[n] / 10) : q === this.HP || q === this.PRAY || q === 18 ? 0 : Math.round(lv[n] / 6)).join()}${chant ? '|' + chant : ''}`; let top = near.get(nk)
        if (!top) { top = []; const ek = o.eq.join(); for (const y of chant ? this.kindred(style) : this.foes(style)) { const b = this.act(y); if (b.event) continue; const r = this.bouted(o.st, b, lv, o.eq, ek, HERE, chant, 2), m = r ? this.xpr(b, r, o.sk) : 0; if (m > 0) top.push([m, y]) } top.sort((a, b) => b[0] - a[0]); if (near.size > 400) near.clear(); near.set(nk, top) }
        const m0 = (top.find(z => z[1] === o.x.a) || [0])[0]; o.l = [o.own]; let seen = 0; for (const [m, y] of top) { if (m < 0.7 * m0 || seen >= 20) break; if (!(this.act(y).reqs || []).every(q => this.has(o.st, q))) continue; if (y !== o.x.a) seen++; for (const c of chant ? [chant] : o.x.c ? [o.x.c, 0] : [0]) if (y !== o.x.a || c !== o.own[1]) o.l.push([y, c]) }
        const n = o.t > 0.1 * p.T ? 4 : o.t > 0.05 * p.T ? 3 : o.t > 0.02 * p.T ? 2 : 1; for (let i = 0; i < n; i++) W.push({ o, i, n, x: o.xp / n, old: null }); if (late()) return p
      }
      if (!W.length) return p; let f0 = Infinity; for (let k = N; k >= W[0].o.k; k--) { const it = S[k][1].items; let f = 0; for (const [i] of T.food) f += it[i] * this.foodHeal[i]; f0 = Math.min(f0, f) }      // (food that nobody ever needs)
      // forward over the fights: the best lists so far by time, with the food that was gained or lost against the plan
      let eat = 0; for (let i = W.length - 1; i >= 0; i--) { const w = W[i], { o } = w; w.later = eat; w.old = fight(o, ...o.own, [], w.x); let m = 0; for (const y of o.l) { const z = fight(o, ...y, [], w.x); if (z && z.u < w.old.u) m = Math.max(m, z.f - w.old.f) } eat += m }      // later: so much more food the fights after it could use at most
      let B = [{ t: 0, s: f0, m: coin[W[0].o.k], b: 0, G: NONE, M: NONE, own: 0, gs: [], l: [], n: 0 }], base = 0; for (const w of W) {
        const { o } = w, Q = [], z0 = w.old; base += z0.u; for (const b of B) for (let n = 0; n < o.l.length; n++) { let z = fight(o, ...o.l[n], b.G, w.x, b.M); if (!z) continue; if (z.p > 1.03 * z0.p + 100 && o.l[n][1]) { const y = fight(o, o.l[n][0], 0, b.G, w.x, b.M), h = (z0.p + 100) / z.p; if (!y) continue; z = { ...z, u: h * z.u + (1 - h) * y.u, f: h * z.f + (1 - h) * y.f, c: h * z.c + (1 - h) * y.c, b: h * z.b + (1 - h) * y.b, p: z0.p } } let s = b.s + z0.f - z.f, m = b.m + z.c - z0.c, h = b.b + z.b - z0.b, c = 0; if (n) for (const [i, [q, u]] of o.lost) { const y = z.z.gets.find(y => y[0] === i), v = q / w.n - (y ? y[1] * z.u : 0); if (v > 0) c += v * u }
          let M = b.M; const own = (w.i ? b.own : 0) + (n ? 0 : 1); if (w.i === w.n - 1 && own < w.n) for (const [e, d] of o.mine) if (d * own / w.n < 1 && !z.G.includes(e)) M = [...M, e].sort((a, b) => a - b)      // (the pieces that nobody drops now)
          if (s < 0) { c -= s * o.cf; s = 0 } if (m < 0) { c -= m * o.cc; m = 0 } if (h < 0) { c -= 0.12 * h; h = 0 } Q.push({ t: b.t + z.u + c, s, m, b: h, G: z.G, M: M.length ? M.filter(e => !z.G.includes(e)) : M, own, gs: [...b.gs, b], l: [...b.l, n], n: b.n + (n > 0) }) }
        for (const z of Q) z.v = z.t + 20 * z.n - 0.3 * o.cf * Math.min(z.s, w.later); Q.sort((a, b) => a.v - b.v); const kept = new Map(); B = []; for (const z of Q) { const id = z.G.join() + '|' + z.M.join() + '|' + (o.mine.size && w.i < w.n - 1 ? z.own : '') + '|' + Math.round(Math.min(z.s, w.later) / 1e4), m = kept.get(id) || 0; if (m >= 3) continue; kept.set(id, m + 1); B.push(z); if (B.length >= 400) break } if (late()) return p
      }
      B = B.filter(z => z.n && z.t < base - 60).sort((a, b) => a.t + 20 * a.n - b.t - 20 * b.n)
      if (stat && stat.show && B[0]) { let s = f0; stat.show(W.map((w, i) => { const { o } = w, { G: G0, M } = B[0].gs[i], z = fight(o, ...o.l[B[0].l[i]], G0, w.x, M), G = z.G, f = v => (v / 3600).toFixed(2); s = Math.max(0, s + w.old.f - z.f); return [o.k, w.i, f(w.old.u), o.own.join(), B[0].l[i] ? '-> ' + f(z.u) + ' ' + o.l[B[0].l[i]].join() : '', 'food', w.old.f | 0, z.f | 0, s | 0, 'coins', w.old.c | 0, z.c | 0, 'at', o.cc.toFixed(2), 'bones', w.old.b | 0, z.b | 0, 'lost', ((B[0].l[i] ? [...o.lost.values()].reduce((t, z) => t + z[0] * z[1], 0) / w.n : 0) / 3600).toFixed(2), G.map(n => T.items[T.eq[n].i]).join(), M.length ? 'without ' + M.map(n => T.items[T.eq[n].i]).join() : ''].join(' ') })) } if (stat && stat.say) stat.say(B.slice(0, 6).map(z => ({ gain: (base - z.t) / 3600, n: z.n, G: z.G.map(n => T.items[T.eq[n].i]) })), p)
      let tries = 0; for (const z of B) {
        if (tries >= 5) break; if (tries && Date.now() > end) { this.vied = false; break } const id = Math.round(100 * Math.log(p.T)) + z.l.map((n, i) => n ? W[i].o.sk + W[i].o.l[n].join() + W[i].i + Math.round(W[i].o.from / 1e4) : '').join(); if (old.has(id)) continue; old.add(id); tries++
        const q = this.clone(p), left = new Map(), put = new Map(); for (let i = 0; i < W.length; i++) { const { o, n } = W[i]; if (!put.has(o)) put.set(o, []); const l = put.get(o), y = z.l[i], e = l[l.length - 1], w = fight(o, ...o.l[y], z.gs[i].G, W[i].x, z.gs[i].M); if (e && e.y === y) { e.to++; e.u += w.u; e.z = w.z } else l.push({ y, to: (e ? e.to : 0) + 1, n, u: w.u, z: w.z }) }
        const pool = new Map()      // the food that the new foes drop, and what the ones before them would have eaten
        q.genes = []; let first = N; for (let k = 0; k < N; k++) {
          const o = F.find(o => o.k === k), l = o && put.get(o); if (!l || l.length === 1 && !l[0].y) { q.genes.push(g[k]); continue } first = Math.min(first, k); let a = o.from; const same = l.reduce((t, e, m) => t + (e.y ? 0 : e.to - (m ? l[m - 1].to : 0)), 0) / l[0].n, i0 = S[k][1].items, i1 = S[k + 1][1].items; for (const [i] of T.food) { const v = (i0[i] - i1[i]) * this.foodHeal[i] * (1 - same); if (v > 0) pool.set(i, (pool.get(i) || 0) + v) }
          const top = o.from + o.xp, full = top < o.x.u[2] - 1 ? ['xp', o.sk, top >= this.gXp[o.sk] - 1 && this.gXp[o.sk] > o.from ? this.gXp[o.sk] : top] : o.x.u      // (the last fight of a plan stops where the goal is reached)
          l.forEach((e, m) => { const u = m < l.length - 1 ? ['xp', o.sk, o.from + o.xp * e.to / e.n] : e.y ? full : o.x.u, [y, c] = o.l[e.y]; if (!e.y) q.genes.push({ ...o.x, u }); else {
              const own = e.z.meals.reduce((t, z) => t + z[1], 0), x = { ...o.x, a: y, c, u, f: undefined, fed: undefined }, most = e.z.meals.reduce((b, z) => z[1] > (b ? b[1] : 0) ? z : b, null)
              if (own >= e.z.need) { for (const [i, v] of e.z.meals) pool.set(i, (pool.get(i) || 0) + (v - e.z.need * v / own) * e.u); q.genes.push(most ? { ...x, f: most[0] } : x) }
              else {
                let D = (e.z.need - own) * e.u, from = a; for (const [i, h] of [...pool].sort((a, b) => b[1] - a[1])) { if (D <= 0 || h < 0.1 * D) break; const share = Math.min(1, h / D), to = share > 0.97 ? u[2] : from + (u[2] - from) * share; q.genes.push({ ...x, u: ['xp', o.sk, to], f: i }); pool.set(i, h - D * share); D -= D * share; from = to; if (share > 0.97) { D = 0; break } }
                if (D > 0) { const st = this.copy(o.st); st.xp[o.sk] = Math.max(st.xp[o.sk], from); st.cm = undefined; q.genes.push(...this.dine(p, S[k][0], st, x, left)) }
              }
            } a = u[2] })
        }
        const v = base - z.t, l0 = stat && stat.log && q.genes.slice(); this.due = Math.min(due || Infinity, end + 1000, Date.now() + 3000); if (stat) stat.tried = (stat.tried || 0) + 1; const ok = this.repair(q, p.T + Math.max(0.5 * v, 600), first, 120), r = ok ? this.excess(q, 0.5) : q; this.due = due; if (stat && stat.log) stat.log({ v, n: z.n, ok, T: ok ? r.T : null, why: ok ? null : q.why, l0, first }, p)
        if (ok && this.score(r) < this.score(p) - 1e-6) { if (stat) stat.ok = (stat.ok || 0) + 1; p = r; more = true; break }
      }
    } } finally { this.slims = slims; this.due = due } return p
  }
  /* a fight as the passes for the fights see it (blur, see rank in core.js): the record or null */
  bouted(st, a, lv, eq, ek, free, c, blur = 1) { const b = this.blur; this.blur = blur; try { const r = this.fight(st, a, lv, eq, ek, free, c); return !r || typeof r === 'string' ? null : r } finally { this.blur = b } }
  /* the same for all melee styles when it is one of them (Prayer is trained with any) */
  kindred(style) { const M = Object.values(this.stances()); return M.includes(style) ? M.flatMap(z => this.foes(z)) : this.foes(style) }
  foes(style) { if (!this.foes_) { this.foes_ = {}; for (const k in this.T.tiers) if (/^(combat|dungeon|tasks):/.test(k)) (this.foes_[k.slice(k.lastIndexOf(':') + 1)] ||= []).push(k) } return this.foes_[style] || [] }
  /* Long fights for experience against another monster. The search looks for a monster with the prices of the start, where food is dear, and so it stays with one that hardly hits although food for thousands of hours lies in the bank later on.
     Here every long fight is held against the others of its style at that moment: food that nobody eats until the end costs nothing, slayer coins that stay until the end neither. The most promising first, each made to fit.
     Which monsters are worth a look is found out roughly and kept for all states with about the same levels and the same equipment (this.near_): blow by blow for all of them would take seconds for every new plan */
  rival(p, secs = 4, stat = null) {
    const T = this.T, end = Date.now() + 1000 * secs, { slims, due } = this, old = this.rival_ ||= new Set(), near = this.near_ ||= new Map(), C = T.coins; this.slims = false; this.vied = true
    try {
      p = this.bouts(p, 0.002)
      for (let more = true; more && Date.now() < end;) {
        more = false; const N = p.genes.length, l = [], ks = [], e = Math.round(100 * Math.log(p.T)), food = new Float64Array(N + 1), coin = new Float64Array(N + 1), stop = Date.now() + 0.6 * (end - Date.now()); let a0 = Infinity, b0 = Infinity
        for (let k = N; k >= 0; k--) { const it = p.snap[k][1].items; let s = 0; for (const [i] of T.food) s += it[i] * this.foodHeal[i]; food[k] = a0 = Math.min(a0, s); coin[k] = b0 = Math.min(b0, it[C] || 0) }
        for (let k = 0; k < N; k++) { const x = p.genes[k], t = x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'xp' && this.styleof(x) >= 0 ? p.snap[k + 1][0] - p.snap[k][0] : 0; if (t > Math.max(300, 0.001 * p.T)) ks.push([t, k]) } ks.sort((a, b) => b[0] - a[0])
        for (const [t, k] of ks) {
          if (Date.now() > stop) { this.vied = false; break }
          const x = p.genes[k], c = x.c || 0, st = p.snap[k][1], lv = this.levels(st), eq = this.worn(st), ek = eq.k ?? eq.join(), f = (a, c, free = null) => this.bouted(st, a, lv, eq, ek, free, c, free ? 2 : 1), sk = x.u[1], a = this.act(x.a), r0 = f(a, c), q0 = (p.snap[k + 1][1].xp[sk] - st.xp[sk]) / t; if (!r0 || !(q0 > 0)) continue
          const style = x.a.slice(x.a.lastIndexOf(':') + 1), chant = sk === this.PRAY ? c : 0, nk = `${style}|${sk}|${this.cs.map((q, n) => q === this.SLAY ? Math.floor(lv[n] / 10) : q === this.HP || q === this.PRAY || q === 18 ? 0 : Math.round(lv[n] / 6)).join()}${chant ? '|' + chant : ''}`; let top = near.get(nk)      // (chant: without prayers no monster gives Prayer experience)
          if (!top) { top = []; for (const y of chant ? this.kindred(style) : this.foes(style)) { const b = this.act(y); if (b.event) continue; const r = f(b, chant, HERE), m = r ? this.xpr(b, r, sk) : 0; if (m > 0) top.push([m, y]) } top.sort((a, b) => b[0] - a[0]); if (near.size > 400) near.clear(); near.set(nk, top) }
          const eats = Math.max(0, food[k + 1]), c0 = r0.n ? this.item(r0, C) : 0, z = [], m0 = (top.find(z => z[1] === x.a) || [0])[0]; let seen = 0
          for (const [m1, y] of top) {
            if (m1 < 0.8 * m0) break; if (y === x.a) continue; const b = this.act(y); if (!(b.reqs || []).every(q => this.has(st, q))) continue; if (++seen > (chant ? 24 : 12)) break; let best = null
            for (const n of chant ? [c] : c ? [c, 0] : [0]) { const r = f(b, n), q = r ? this.xpr(b, r, sk) : 0; if (!(q > 1.02 * q0)) continue; const u = t * q0 / q, m = Math.max(0, r.need * u - eats - r0.need * t); const w = Math.max(0, c0 * t - this.item(r, C) * u - coin[k + 1]), g = t - u - 0.08 * w - 0.05 * Math.max(0, (r.pp || 0) * u - (r0.pp || 0) * t); if (g > 60 && (!best || g > best.g)) best = { k, y, c: n, g, m } }
            if (best) z.push(best)
          }
          z.sort((u, v) => v.g - u.g); for (const b of z.slice(0, 4)) l.push(b)
        }
        l.sort((x, y) => y.g - x.g); for (let n = 0, was = null; n < l.length && n < 12; n++) { const z = l[n]; if (!(z.m > 0)) continue; was ||= this.priced(); this.quote(p.snap[z.k][1], 20, 0.35); z.g -= z.m * this.cf; z.m = 0; if (n === l.length - 1 || n === 11 || Date.now() > stop) { this.priced(was); was = null; break } if (was && !l.slice(n + 1, 12).some(z => z.m > 0)) { this.priced(was); was = null } }      // food that is missing costs what it costs at that time
        for (let n = l.length - 1; n >= 0; n--) if (!(l[n].g > 60) || l[n].m > 0) l.splice(n, 1); l.sort((x, y) => y.g - x.g)
        for (const z of l) {
          if (Date.now() > end) { this.vied = false; break } const x = p.genes[z.k], n = e + x.a + Math.round(p.snap[z.k][1].xp[x.u[1]] / 1000) + z.y + z.c; if (old.has(n)) continue; old.add(n); const q = this.clone(p); q.genes = p.genes.slice(); q.genes.splice(z.k, 1, ...this.dine(p, p.snap[z.k][0], p.snap[z.k][1], { ...x, a: z.y, c: z.c, f: undefined, fed: undefined }))      // (it eats what would be left over)
          this.due = Math.min(due || Infinity, end + 500, Date.now() + 1500); if (stat) stat.tried++; const ok = this.repair(q, p.T + 0.5 * z.g, z.k, 80); this.due = due; const r = ok && q.T > p.T - 0.5 * z.g ? this.excess(q, 0.3) : q; if (stat && stat.log) stat.log(z, p, ok ? r : null, q)
          if (ok && this.score(r) < this.score(p) - 1e-6) { if (stat) stat.ok++; p = r; more = true; break }
        }
      }
    } finally { this.slims = slims; this.due = due }
    return p
  }
  /* What one part of a list for several goals opens for the others: a level that is reached there allows a cape, a tool or an upgrade that makes later steps faster, and no list made for one goal knows of it. Each is bought where its
     levels are reached, if it saves clearly more than it costs. The list is played on credit for that */
  fitout(genes, most = 6, few = 14, stat = null) {
    const p = this.loan(genes), B = p && p.from; if (!B) return genes; const T = this.T, g = B.genes, put = [], was = this.priced(); let tries = 0; this.look(B)
    for (const e of this.tardy(B, few)) {
      if (e.j >= 0) continue; const { o, i } = e.z, reqs = o !== undefined ? [...T.boosts[o].anc, o].flatMap(b => T.boosts[b].reqs) : []; if (i !== undefined) { const w = this.shop.get(i); if (!w) continue; reqs.push(...w.reqs || []) }
      const met = st => reqs.every(q => q[0] === 4 || this.has(st, q)) && (i === undefined || this.allows(st, i)), at = e.at.filter(([k]) => met(B.snap[k][1])); if (!at.length || met(this.start_)) continue
      const k = at[0][0], save = at.reduce((t, y) => t + y[1], 0), s = B.snap[k][1]; if (save < 600) break; if (++tries > 8) break; this.quote(s); const c = o !== undefined ? this.price(o, s) : this.now(s, i, 1); stat && stat.push([o !== undefined ? T.boosts[o].key : T.items[i], k, save, c]); if (save > 1.5 * c + 300) put.push({ k, y: o !== undefined ? { k: 'buy', g: o } : { k: 'item', i }, v: save - c })
    } this.priced(was); put.sort((a, b) => b.v - a.v); put.length = Math.min(put.length, most); if (!put.length) return genes; const at = new Map(); for (const z of put) { if (!at.has(z.k)) at.set(z.k, []); at.get(z.k).push(z.y) } return g.flatMap((x, k) => [...(at.get(k) || []), ...x.k === 'loan' ? [] : [x]])
  }
  /* may the thing i be worn with the levels of st */
  allows(st, i) { let w = (this.wearq_ ||= new Map()).get(i); if (!w) { w = []; for (const a of this.T.acts) { const q = (a.gear || []).find(z => z[0] === i); if (q) { w = q[3].filter(y => y[0] !== 2); break } } this.wearq_.set(i, w) } return w.every(q => this.has(st, q)) }
  /* the changes that plan(p, blocks) proposes ({m: blocks and what takes their place, hope: seconds}): all at once, and when that gains nothing, one half and then the other. A result that is a little longer first is cleaned up: what is not needed any more is still gathered in it */
  tryout(p, end, stat, only, plan) {
    const work = may => {
      if (Date.now() > end) return; const z = plan(p, may); if (!z || !(z.hope > 45)) return; const { m, old } = z, q = this.clone(p); q.genes = this.drained(p, m, z.took, old); stat.tried++; if (!may) stat.hoped = z.hope
      const slims = this.slims; let ok; this.slims = false; try { ok = this.repair(q, p.T + 0.3 * z.hope, p.genes.findIndex(x => m.has(x) || old && old.has(x)), 80) } finally { this.slims = slims } let r = q; if (ok && q.T > p.T - 0.3 * z.hope) r = this.excess(q, Math.min(4, Math.max(0.5, (end - Date.now()) / 1000))); stat.log && stat.log(ok ? r.T : 0, z, q, p)
      if (ok && r.T < p.T - 1) { p = r; stat.ok++; return } const l = [...m.keys()].filter(x => !may || may.has(x)); if (l.length < 2) return; const n = l.length >> 1; work(new Set(l.slice(0, n))); work(new Set(l.slice(n)))      // (only steps that were asked for: the ones that gather for them come along by themselves, and a single step would be tried without end)
    }; work(only); stat.to = p.T; return p
  }
  fightuse(p, k) { let s = 0; const a = p.snap[k][1].items, b = p.snap[k + 1][1].items; for (const [i, h] of this.T.bonepts) s += Math.max(0, a[i] - b[i]) * h; return s }
  /* seconds for a point of experience in the masteries or the pool of skill s after block k: in the longest block after k that is there for it */
  mprice(p, k, s) {
    let o = this.mp_; if (!o || o.p !== p) { o = this.mp_ = { p, m: new Map() }; p.genes.forEach((x, n) => { if (x.k !== 'do' || x.a === 'AGI' || !this.T.tiers[x.a]) return; const w = this.aim(x.u)[0]; if (w !== 'mxp' && w !== 'pool') return; const D = p.snap[n + 1][0] - p.snap[n][0], a = this.act(x.a); if (!o.m.has(a.skill)) o.m.set(a.skill, []); if (D > 60) o.m.get(a.skill).push([n, D, x]) }); for (const l of o.m.values()) l.sort((a, b) => b[1] - a[1]) }
    const z = (o.m.get(s) || []).find(z => z[0] > k); if (!z) return 0; if (z[3] === undefined) { const st = p.snap[z[0]][1], a = this.tier(st, z[2].a), r = this.rec(st, a, z[2].c || 0, this.gearFor(st, a, z[2].c || 0, z[2].u)); const v = r ? this.mxpall(r) : 0; z[3] = v > 0 ? 1 / v : 0 } return z[3]
  }
  /* the same for a point of experience in skill s */
  xprice(p, k, s) {
    const z = this.pr_.l.get(s); if (!z || z[1] <= k) return 0; const m = this.pr_.v ||= new Map(); let v = m.get(s); if (v === undefined) { const x = p.genes[z[1]], st = p.snap[z[1]][1], a = this.tier(st, x.a), r = this.rec(st, a, x.c || 0, this.gearFor(st, a, x.c || 0, x.u)), y = r ? this.xpr(a, r, s) : 0; m.set(s, v = y > 0 ? 1 / y : 0) } return v
  }
  mxpall(r) { return r.pool + (r.per && r.per.length ? r.per.reduce((s, [, q]) => s + q, 0) : r.mxp) }
  /* the last block that uses item i, -1: none */
  lastuse(p, i) { let m = p.last_; if (!m) { m = p.last_ = new Map(); for (let n = 0; n < p.genes.length; n++) for (const j of p.uses[n] || []) m.set(j, n) } return m.get(i) ?? -1 }
  /* What lies there to the end can be the material for another recipe of the same skill: whoever has trained Woodcutting to 99 has Yew Logs for Firemaking and needs no Oak cut for it. For every longer step that is there for experience: its time and what its
     material took to gather (less what the experience of that gathering is worth), against the recipes whose material nobody asks for any more. The gathering before it gets as much smaller */
  leavings(p, secs = 3, stat = this.leavings_ = { from: p.T, tried: 0, ok: 0, hoped: 0 }, only = null) {
    const end = Date.now() + 1000 * secs, least = Math.max(600, 1e-3 * p.T), known = new Map(), G = this.goal.xp.map(z => z[0]); let low = new Map(), of = null; const spare = (p, i, k) => { if (of !== p) { of = p; low.clear() } let A = low.get(i); if (!A) { const N = p.genes.length; A = new Float64Array(N + 1); let g = 0; for (const [j, q] of this.goal.items) if (j === i) g = q; for (let n = N, m = Infinity; n >= 0; n--) A[n] = m = Math.min(m, p.snap[n][1].items[i] - g); low.set(i, A) } return A[k + 1] }
    const memo = new Map(); let at = null; const net = (p, i, n) => {      // seconds that a piece of i took in p, with what it was made of and less what the experience on the way is worth. 0: no step is there for it
      if (at !== p) { at = p; memo.clear(); this.costof(p, i) } let c = memo.get(i); if (c !== undefined) return c; memo.set(i, 0); const by = p.cost_.by.get(i); if (!by) return 0; let t = 0, m = 0
      for (const j of by) { const a = p.snap[j][1], b = p.snap[j + 1][1]; m += b.items[i] - a.items[i]; t += p.snap[j + 1][0] - p.snap[j][0]; for (const y of G) if (b.xp[y] > a.xp[y]) t -= (b.xp[y] - a.xp[y]) * this.xprice(p, j, y); if (n < 4) for (const h of p.uses[j] || []) if (h !== i && a.items[h] - b.items[h] > 1e-6) t += (a.items[h] - b.items[h]) * net(p, h, n + 1) }
      memo.set(i, c = m > 0 ? Math.max(0, t / m) : 0); return c }
    const look = (p, k) => {
      const x = p.genes[k]; let o = known.get(x); if (o !== undefined) return o; known.set(x, null); const A = p.snap[k][1], B = p.snap[k + 1][1], D = p.snap[k + 1][0] - p.snap[k][0]; if (x.k !== 'do' || !(D > (x.u[0] === 'have' ? 60 : least)) || x.a === 'AGI' || !this.T.tiers[x.a] || x.f >= 0) return null
      const [w, s] = this.aim(x.u), th = w === 'have', mx = w === 'mxp'; if (w !== 'xp' && !mx && !(th && x.u[0] === 'have')) return null; const st = this.copy(A); st.cm = undefined; st.ok = 0; this.sync(st); const a = this.tier(st, x.a); if (!a || a.kind === 'combat' || a.kind === 'course' || (th ? !(a.inp && a.inp.length) || !a.out.length || a.out[0][0] !== s : mx ? a.m !== s || a.two || a.turns : a.skill !== s)) return null; const dx = th ? B.items[s] - A.items[s] : mx ? B.mxp[s] - A.mxp[s] : B.xp[s] - A.xp[s], same = th ? s : mx && a.out && a.out.length ? a.out[0][0] : -1; if (!(dx > (th ? 0.5 : 1))) return null
      const r0 = this.rec(st, a, x.c || 0, this.gearFor(st, a, x.c || 0, x.u)), own = []; let cost = D; for (const n of r0.neg) { if (n === r0.fd) continue; const i = r0.it[n], q = A.items[i] - B.items[i]; if (!(q > 0)) continue; const c = net(p, i, 0); if (!(c > 0)) continue; own.push([i, q]); cost += q * c } if (!own.length) return null; let most = 1; for (let n = 0; n < r0.n; n++) if (r0.iq[n] > 0 && r0.it[n] !== same) { const i = r0.it[n], h = B.items[i] - A.items[i]; if (h > 1e-6) most = Math.min(most, Math.max(0, spare(p, i, k)) / h) } if (most < 0.05) return null      // (what later steps use of the things it makes has to be made all the same)
      const l = [], seen = new Set(); for (const z of mx ? this.T.acts.filter(b => b.m === s && !b.two && !b.turns && b.reqs).map(b => [b, 0, b.reqs, 0]) : (th ? this.src_.item : this.src_.xp).get(s) || []) {
        const b = z[0], c = mx ? x.c || 0 : z[3] || 0, id = b.key + '|' + c; if (b.kind === 'combat' || b.kind === 'course' || !(b.inp && b.inp.length) || b.key === a.key || seen.has(id)) continue; seen.add(id); if (!z[2].every(q => this.has(st, q))) continue
        const r = this.rec(st, b, c, this.gearFor(st, b, c, x.u)), v = !r || typeof r === 'string' ? 0 : th ? this.item(r, s) : mx ? r.mxp : this.xpr(b, r, s); if (!(v > 0)) continue; let t = most * dx / v, paid = 0; const uses = []; for (const n of r.neg) { if (n === r.fd) continue; const i = r.it[n], q = -r.iq[n], h = Math.max(0, B.items[i] - A.items[i]), S = spare(p, i, k) - h; if (S > 0.05 * q * dx / v) { t = Math.min(t, 0.97 * S / q); uses.push([i, q, h]) } else paid += q * this.each_(i) }
        if (!uses.length) continue; const f = v * t / dx, hope = f * cost - t * (1 + paid); if (f > 0.03 && hope > 120) l.push([hope, b, c, uses.map(([i, q, h]) => [i, q * t, h]), t, f])
      } if (!l.length) return null; l.sort((x, y) => y[0] - x[0]); o = { s, dx, th, w, x0: th ? A.items[s] : mx ? A.mxp[s] : A.xp[s], own, l: l.slice(0, 12) }; known.set(x, o); return o
    }
    const plan = (p, may) => {
      if (this.pr_?.p !== p.genes) this.costs(p, 0); const N = p.genes.length, left = new Map(), room = (i, k) => { let A = left.get(i); if (!A) { A = new Float64Array(N + 1); for (let n = 0; n <= N; n++) A[n] = p.snap[n][1].items[i]; left.set(i, A) } let q = Infinity; for (let n = k + 1; n <= N; n++) if (A[n] < q) q = A[n]; return Math.max(0, q) }
      const L = []; p.genes.forEach((x, k) => { if (may && !may.has(x)) return; const o = look(p, k); if (o) for (const z of o.l) L.push([z[0] * (may ? 0.5 + this.rng.next() : 1), k, z, o]) }); L.sort((a, b) => b[0] - a[0]); const m = new Map(), old = new Map(), took = new Map(), cut = new Map(); let hope = 0
      for (const [, k, [gain, b, c, uses, t, f], o] of L) {
        const x = p.genes[k]; if (m.has(x)) continue; let g = 1; for (const [i, q, h] of uses) g = Math.min(g, 0.97 * (room(i, k) - h) / q); const F = f * g; if (!(g > 0.1) || !(gain * g > 120)) continue; hope += gain * g
        for (const [i, q] of uses) { room(i, N); const A = left.get(i); for (let n = k + 1; n <= N; n++) A[n] -= g * q; if (!took.has(i)) took.set(i, []); took.get(i).push([k, g * q]) }
        const y = { k: 'do', a: b.key, c, p: 1, u: x.u[0] === 'xp' || x.u[0] === 'mxp' || o.th ? [x.u[0], o.s, F > 0.97 ? x.u[2] : o.x0 + F * o.dx] : ['sec', 0, Math.max(1, t * g), o.w, o.s] }; m.set(x, F > 0.97 ? [y] : [y, x.u[0] === 'sec' ? { ...x, u: [...x.u.slice(0, 2), Math.max(1, x.u[2] * (1 - F)), ...x.u.slice(3)] } : x])
        for (const [i, q] of o.own) { let w = 0.98 * Math.min(1, F) * q; for (let j = k - 1; j >= 0 && w > 1e-6; j--) { const z = p.genes[j]; if (z.k !== 'do' || z.u[0] !== 'have' || z.u[1] !== i) continue; const e = Math.min(w, p.snap[j + 1][1].items[i] - p.snap[j][1].items[i] - (cut.get(z) || 0)); if (e > 0) { cut.set(z, (cut.get(z) || 0) + e); w -= e } } }
      }
      if (!m.size) return null; const less = new Map(); for (let j = 0; j < N; j++) { const z = p.genes[j]; if (z.k !== 'do' || z.u[0] !== 'have') continue; const i = z.u[1], e = cut.get(z) || 0; if (!e && !less.get(i)) continue; const s = (less.get(i) || 0) + e; less.set(i, s); if (e >= 0.98 * (p.snap[j + 1][1].items[i] - p.snap[j][1].items[i])) m.set(z, []); else old.set(z, { ...z, u: ['have', i, Math.max(1e-3, z.u[2] - s)] }) }
      return { m, hope, old, took }
    }
    return this.tryout(p, end, stat, only, plan)
  }
  /* The same with material that is only there later: Firemaking to level 70 with Teak that was cut for it, and a hundred hours later Woodcutting leaves thousands of Yew Logs that burn faster; Cooking with fish that were caught for it, and
     the thief brings 5'000 Raw Crab afterwards (full version test of 27.12.). The last part of such a training waits until the material lies there and nobody else asks for it. What was gathered for it gets as much less. Who needs the level
     or what is made earlier than that asks for it again (repair), and then it only stays when it is shorter all the same */
  tarry(p, secs = 3, stat = this.tarried_ = { from: p.T, tried: 0, ok: 0, hoped: 0 }) {
    const end = Date.now() + 1000 * secs, no = this.tarry_ ||= new WeakMap(); if (!(p.snap.length > p.genes.length)) return p
    for (let turn = 0; turn < 12 && Date.now() < end; turn++) {
      const g = p.genes, N = g.length, S = p.snap, E = S[N][1], G = this.goal.xp.map(z => z[0]), least = Math.max(600, 1e-3 * p.T), lows = new Map(), cand = [], dur = k => S[k + 1][0] - S[k][0]; if (this.pr_?.p !== p.genes) this.costs(p, 0)
      const low = i => { let A = lows.get(i); if (!A) { A = new Float64Array(N + 1); let q = 0; for (const [j, n] of this.goal.items) if (j === i) q = n; for (let n = N, m = Infinity; n >= 0; n--) A[n] = m = Math.min(m, S[n][1].items[i] - q); lows.set(i, A) } return A }, memo = new Map()      // what of it nobody uses from each point on
      const dug = (i, n) => { let c = memo.get(i); if (c !== undefined) return c; memo.set(i, 0); this.costof(p, i); const by = p.cost_.by.get(i); if (!by) return 0; let t = 0, m = 0; for (const j of by) { const a = S[j][1], b = S[j + 1][1]; m += b.items[i] - a.items[i]; t += dur(j); for (const y of G) if (b.xp[y] > a.xp[y]) t -= (b.xp[y] - a.xp[y]) * this.xprice(p, j, y); if (n < 4) for (const h of p.uses[j] || []) if (h !== i && a.items[h] - b.items[h] > 1e-6) t += (a.items[h] - b.items[h]) * dug(h, n + 1) } memo.set(i, c = m > 0 ? Math.max(0, t / m) : 0); return c }      // seconds a piece took (see leavings)
      g.forEach((x, k) => {
        if (x.k !== 'do' || x.a === 'AGI' || !this.T.tiers[x.a] || x.f >= 0 || !(dur(k) > least)) return; const [w, s] = this.aim(x.u); if (w !== 'xp' || !G.includes(s)) return; const A = S[k][1], B = S[k + 1][1], a = this.tier(A, x.a); if (!a || a.kind === 'combat' || a.kind === 'course' || a.skill !== s || !(a.inp && a.inp.length)) return
        const dx = B.xp[s] - A.xp[s]; if (!(dx > 1)) return; const own = []; let cost = dur(k); for (const i of p.uses[k] || []) { const q = A.items[i] - B.items[i]; if (!(q > 0.5)) continue; const c = dug(i, 0); if (c > 0) { own.push([i, q]); cost += q * c } }
        const seen = new Set(), was = no.get(x); for (const z of this.src_.xp.get(s) || []) {
          const b = z[0], c = z[3] || 0; if (b.kind === 'combat' || b.kind === 'course' || !(b.inp && b.inp.length) || seen.has(b.key + c)) continue; seen.add(b.key + c); const x1 = Math.max(A.xp[s], b.level > 1 ? this.X(b.level) + 1e-3 : 0); if (!(B.xp[s] > x1 + 0.03 * dx)) continue; if (was && p.T > 0.98 * was.get(b.key + c)) continue
          let some = false; for (const [i] of b.inp) if (low(i)[N] > low(i)[k + 1] + 20) some = true; if (!some) continue      // (what lies there already is the matter of leavings)
          const st = E, r = z[2].every(q => this.has(st, q)) ? this.rec(st, b, c, this.gearFor(st, b, c, x.u)) : null, v = r ? this.xpr(b, r, s) : 0; if (!(v > 0)) continue; let t = (B.xp[s] - x1) / v, paid = 0; const uses = []; for (const n of r.neg) { if (n === r.fd) continue; const i = r.it[n], q = -r.iq[n], h = low(i)[N]; if (h > 0.05 * q * t) { t = Math.min(t, 0.97 * h / q); uses.push([i, q]) } else paid += q * this.each_(i) } if (!uses.length) continue
          const f = v * t / dx, hope = f * cost - t * (1 + paid); if (!(f > 0.03) || !(hope > Math.max(120, 2e-4 * p.T))) continue; let m = k + 1; while (m < N && !uses.every(([i, q]) => low(i)[m] >= q * t)) m++; cand.push({ hope, k, x, b, c, f, m, own, end: B.xp[s], dx, s })
        }
      }); if (!cand.length) break; cand.sort((a, b) => b.hope - a.hope); let won = false; stat.hoped = Math.max(stat.hoped, cand[0].hope)
      for (const { hope, k, x, b, c, f, m, own, end: xe, dx, s } of cand.slice(0, 5)) {
        if (Date.now() > end) break; const h = g.slice(), y = { k: 'do', a: b.key, c, p: 1, u: ['xp', s, xe] }, q = this.clone(p); let from = k; h.splice(m, 0, y)      // (from behind to the front: the places before it stay)
        h[k] = f > 0.97 ? null : { ...x, u: ['xp', s, xe - f * dx] }; for (const [i, n] of own) { let w = 0.98 * Math.min(1, f) * n; for (let j = k - 1; j >= 0 && w > 1e-6; j--) { const z = h[j]; if (!z || z.k !== 'do' || z.u[0] !== 'have' || z.u[1] !== i) continue; const e = Math.min(w, S[j + 1][1].items[i] - S[j][1].items[i]); if (!(e > 0)) continue; w -= e; from = j; for (let n = j; n < k; n++) { const y = h[n]; if (y && y.k === 'do' && y.u[0] === 'have' && y.u[1] === i) h[n] = { ...y, u: ['have', i, Math.max(1e-3, y.u[2] - e), ...y.u.slice(3)] } } if (e >= 0.98 * (S[j + 1][1].items[i] - S[j][1].items[i])) h[j] = null } }
        q.genes = h.filter(z => z); stat.tried++; const slims = this.slims, leash = this.leash; let ok = false; this.slims = false; this.leash = 0; try { ok = this.repair(q, p.T + 0.3 * hope, from, 60) } finally { this.slims = slims; this.leash = leash }
        let z = q; if (ok && q.T > p.T - 0.3 * hope) z = this.excess(q, Math.min(1, Math.max(0.2, (end - Date.now()) / 1000))); stat.log && stat.log(ok ? z.T : 0, { hope, k, b: b.key, f, m }, q, p); if (ok && z.T < p.T - 1) { p = z; stat.ok++; won = true; break } const M = no.get(x) || new Map(); M.set(b.key + c, p.T); no.set(x, M)
      } if (!won) break
    } stat.to = p.T; return p
  }
  /* Training that waits for better goods. The plan for all skills 80 brought Smithing to 79 with 45'000 iron bars at hour 150: five hours of ore and a day at the anvil. A hundred and fifty hours later the bars for adamant or mithril come out of Superheat on the way, Cooking has left the coal
     for them, and the same experience takes a third of the time. Place, product and material change at once, so nothing that changes one of them gets there. For every skill that is trained with goods: what is above the level a product needs goes, with all that was gathered or made for it,
     and this product is made later, in front of one of the longest steps or at the end. Its material is reckoned at the prices of that moment (the static ones know mithril as something for a beginner); what nobody uses from there on is free. Returns the list, the ones with the most to gain first */
  riper(p, vain) {
    const T = this.T, S = p.snap, N = p.genes.length, SX = this.SUM, dur = k => S[k + 1][0] - S[k][0], least = Math.max(300, 5e-4 * p.T), lows = new Map(), make = new Map(), train = new Map(), acts = new Array(N).fill(null); this.look(p); this.costs(p, 0)
    p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI' || !T.tiers[x.a] || x.f >= 0) return; const a = this.tier(S[k][1], x.a); if (!a || a.kind === 'combat' || a.kind === 'course') return; acts[k] = a; if (x.u[0] === 'have') { if (!make.has(x.u[1])) make.set(x.u[1], []); make.get(x.u[1]).push(k) } const [w, s] = this.aim(x.u); if (w === 'xp' && s === a.skill && s !== SX && a.inp && a.inp.length) { if (!train.has(s)) train.set(s, []); train.get(s).push(k) } })
    const low = i => { let A = lows.get(i); if (!A) { A = new Float64Array(N + 1); let q = 0; for (const [j, n] of this.goal.items) if (j === i) q = n; for (let n = N, m = Infinity; n >= 0; n--) A[n] = m = Math.min(m, S[n][1].items[i] - q); lows.set(i, A) } return A }
    const own = new Map(), bred = (i, s) => { const id = i + ',' + s; let v = own.get(id); if (v === undefined) { let x = 0, n = 0; for (const k of make.get(i) || []) { n += Math.max(0, S[k + 1][1].items[i] - S[k][1].items[i]); if (acts[k].skill === s) x += S[k + 1][1].xp[s] - S[k][1].xp[s] } own.set(id, v = n > 0 ? x / n : 0) } return v }      // the experience in s that came with making a piece of i
    const long = []; for (let k = 0; k < N; k++) if (p.genes[k].k === 'do' && dur(k) > 1e-3 * p.T) long.push(k); long.sort((a, b) => dur(b) - dur(a)); const spots = k0 => { const l = []; for (const k of long) { if (l.length > 9) break; if (k >= k0 && !l.some(m => Math.abs(S[m][0] - S[k][0]) < 0.02 * p.T)) l.push(k) } l.push(N); return l }
    /* the plan without what brings skill s above x1 before block m, from behind: genes, seconds saved, the first block that changed. What is left ends at x1 */
    const without = (s, x1, m) => {
      const h = p.genes.slice(), gone = new Map(), left = new Map(); let cost = 0, from = N, R = S[m][1].xp[s] - x1; const less = (k, f) => { const A = S[k][1], B = S[k + 1][1], D = dur(k); from = Math.min(from, k); for (const [i] of acts[k].inp || []) { const q = (A.items[i] - B.items[i]) * f; if (q > 0.5) gone.set(i, (gone.get(i) || 0) + q) } let w = 1; for (const y of train.keys()) if (y !== s && B.xp[y] > A.xp[y]) w -= (B.xp[y] - A.xp[y]) * this.xprice(p, k, y) / Math.max(1, D); cost += f * D * Math.max(0, w) }
      const l = train.get(s); for (let n = l.length - 1; n >= 0 && R > 1; n--) { const k = l[n]; if (k >= m) continue; const A = S[k][1], B = S[k + 1][1]; if (!(B.xp[s] > x1 + 1)) break; let x = B.xp[s] - A.xp[s]; if (!(x > 0)) continue; for (const [i] of acts[k].inp) x += Math.max(0, A.items[i] - B.items[i]) * bred(i, s); const f = Math.min(1, R / x); R -= f * x; less(k, f); h[k] = f > 0.99 ? null : { ...p.genes[k], u: ['xp', s, x1] } }
      if (!cost) return null; for (let r = 0; r < 60 && gone.size; r++) {      // what was made for it, the last of it first
        const [i, q] = gone.entries().next().value, l = make.get(i) || []; gone.delete(i); let w = 0.98 * q; for (let n = l.length - 1; n >= 0 && w > 1e-6; n--) { const j = l[n]; if (j >= m || !h[j]) continue; const got = S[j + 1][1].items[i] - S[j][1].items[i], had = left.get(j) ?? got, e = Math.min(w, had); if (!(e > 0)) continue; w -= e; left.set(j, had - e); less(j, e / got); for (const o of l) if (o >= j && o < m && h[o]) h[o] = { ...h[o], u: ['have', i, Math.max(1e-3, h[o].u[2] - e), ...h[o].u.slice(3)] }; if (had - e < 0.02 * got) h[j] = null }
      } return { h, cost, from }
    }
    /* seconds for a piece of i at block m (n0 of them): with the tools, levels and bonuses of then, less what the experience is worth that comes with it as far as it is wanted later */
    const later = new Map(), want = m => { let c = later.get(m); if (!c) { const t = new Map(); for (let k = m; k < N; k++) { const x = p.genes[k]; if (x.k !== 'do' || x.a === 'AGI') continue; const [w, y] = this.aim(x.u); if (w !== 'xp') continue; const g = S[k + 1][1].xp[y] - S[k][1].xp[y]; if (!(g > 0)) continue; const e = t.get(y) || [0, 0]; e[0] += dur(k); e[1] += g; t.set(y, e) } later.set(m, c = new Map([...t].map(([y, e]) => [y, 0.8 * e[0] / e[1]]))) } return c }, prices = new Map()
    const fair = (m, i, d, n0) => { let M = prices.get(m); if (!M) prices.set(m, M = new Map()); return this.todays(S[m][1], i, n0, d, M, want(m)) }
    const out = []; for (const s of train.keys()) {
      const seen = new Set(), all = [], cuts = new Map(); for (const z of this.src_.xp.get(s) || []) {
        const b = z[0], c = z[3] || 0; if (b.kind === 'combat' || b.kind === 'course' || !(b.inp && b.inp.length) || seen.has(b.key + c)) continue; seen.add(b.key + c); const x1 = b.level > 1 ? this.X(b.level) + 1e-3 : 0; if (!(S[N][1].xp[s] > 1.05 * x1)) continue; const k0 = S.findIndex(z => z[1].xp[s] > x1); if (k0 < 0) continue
        for (const m of spots(k0)) {
          const st = S[m][1], top = st.xp[s]; if (!z[2].every(q => this.has(st, q))) continue; const id = x1 + ',' + m; let o = cuts.get(id); if (o === undefined) cuts.set(id, o = without(s, x1, m)); if (!o || !(o.cost > 2 * least)) continue
          const t2 = this.tier(st, b.key) || b, r = this.rec(st, t2, c, this.gearFor(st, t2, c, ['xp', s, top])), v = r ? this.xpr(t2, r, s) : 0; if (!(v > 0)) continue; const t = (top - x1) / v; let paid = 0; for (const n of r.neg) { if (n === r.fd) continue; const i = r.it[n], q = -r.iq[n] * t; paid += fair(m, i, 5, q) * Math.max(0, q - Math.max(0, low(i)[m])) }
          const hope = o.cost - t - 0.5 * paid; if (hope > least) all.push({ hope, s, a: b.key, c, m, x1, top, o, i: b.inp[0][0], id: s + ':' + b.key + '+' + c })      // (half of it: the repair finds cheaper ways, and tries cost little)
        }
      }
      all.sort((a, b) => b.hope - a.hope); const by = new Map(), kinds = new Map(); for (const z of all) {      // five materials for a skill, the best two products of each, four places for each of them
        const l = by.get(z.a) || [], of = kinds.get(z.i) || 0; if (l.length > 3 || !l.length && (of > 1 || !of && kinds.size > 4) || l.some(m => Math.abs(S[m][0] - S[z.m][0]) < 0.03 * p.T)) continue; if (!l.length) kinds.set(z.i, of + 1); l.push(z.m); by.set(z.a, l); const no = vain.at.get(z.m < N ? p.genes[z.m] : this); if (!(no && p.T > 0.98 * no.get(z.id))) out.push(z)
      }
    } return out
  }
  /* The changes of riper, each with the whole plan repaired; what turns out not to be needed any more (iron ore, steps that were there for the old training) goes before the comparison. The first one that helps is seldom the one that helps most (an hour with mithril, eight with adamant), so up to
     eight are tried before the best of them is taken. vain: what did not help where, and how often a product failed */
  ripen(p, secs = 10, vain = { at: new WeakMap(), n: new Map(), p: null, l: null }, stat = this.ripened_ = { tried: 0, ok: 0, from: p.T, to: p.T, log: null }) {
    const end = Date.now() + 1000 * secs, { slims, leash } = this, least = Math.max(300, 5e-4 * p.T), val = z => z.hope * 0.75 ** (vain.n.get(z.id) || 0); while (Date.now() < end) {
      if (vain.p !== p) { vain.l = this.riper(p, vain); vain.p = p } let best = null; for (let n = 0; n < 8 && Date.now() < end; n++) {
        vain.l.sort((a, b) => val(b) - val(a)); const z = vain.l[0]; if (!z || val(z) < least || best && val(z) < p.T - best.T) break; vain.l.shift()
        const { hope, s, a, c, m, top, o, id } = z, q = this.clone(p), h = o.h.slice(), at = m < p.genes.length ? p.genes[m] : this; h.splice(m, 0, { k: 'do', a, c, p: 1, u: ['xp', s, top] }); q.genes = h.filter(x => x); stat.tried++; let ok = false, e = q; this.slims = false; this.leash = 0
        try { ok = this.repair(q, p.T + hope, Math.min(o.from, m), 300) } finally { this.slims = slims; this.leash = leash } if (ok && q.T - 1.5 * this.spilt(q) < (best || p).T) e = this.excess(q, Math.max(0.5, Math.min(5, 1e-5 * p.T, (end - Date.now()) / 1000 + 1))); if (stat.log) stat.log(z, p, ok ? q.T : 0, e.T, q)
        if (ok && this.score(e) < this.score(p) - 1) { vain.n.delete(id); if (!best || this.score(e) < this.score(best)) best = e; continue } vain.n.set(id, (vain.n.get(id) || 0) + 1); const no = vain.at.get(at) || new Map(); no.set(id, p.T); vain.at.set(at, no)
      } if (!best) { if (!vain.l.length || val(vain.l[0]) < least) break; continue } p = best; stat.ok++
    } stat.to = p.T; return p
  }
  /* A cape, or a tool with a level, helps only once its level is reached, and no other kind of work looks at it before that. When steps that are there for something else would be much faster with it (the coal for Smithing with the Mining
     Skillcape: twice as much), the training of that skill goes in front of them. Pieces that are not reached at all count too, when what they save is clearly more than the training */
  capes(p, secs = 4, stat = this.capes_ = { from: p.T, tried: 0, ok: 0 }) {
    const T = this.T, end = Date.now() + 1000 * secs, vain = this.capeoff ||= new Map(); for (let turn = 0; turn < 4 && Date.now() < end; turn++) {
      const by = new Map(), L = []; p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI') return; const d = p.snap[k + 1][0] - p.snap[k][0]; if (d > Math.max(300, 2e-3 * p.T)) L.push([d, k]) }); L.sort((x, y) => y[0] - x[0]); L.length = Math.min(L.length, 50)
      for (const [d, k] of L) {
        const x = p.genes[k], st = this.copy(p.snap[k][1]), a = this.tier(st, x.a), c = x.c || 0; if (!a || a.kind === 'combat' || a.kind === 'course') continue; const b = { u: x.u, a, c }, gear = this.gearFor(st, a, c, x.u), v0 = this.gain(b, st, gear), [w, q] = this.aim(x.u); if (!(v0 > 0)) continue
        const add = (n, z, reqs, worn) => {
          let s = -1, y = 0; for (const r of reqs) { if (r[0] === 4 || this.has(st, r)) continue; if (r[0] !== 0 || s >= 0 && s !== r[1]) return; s = r[1]; y = Math.max(y, r[2]) } if (s < 0 || w === 'xp' && q === s) return
          const back = this.lend(st, z), v = this.gain(b, st, worn); back(); if (!(v > 1.02 * v0)) return; const id = n + '|' + s; let e = by.get(id); if (!e) by.set(id, e = { n, z, s, y, at: [], all: 0 }); e.y = Math.max(e.y, y); e.at.push([k, d * (1 - v0 / v)]); e.all += d * (1 - v0 / v)
        }
        for (const g of a.gear || []) if (st.items[g[0]] < 1 - 1e-9 && this.shop.has(g[0]) && !(a.combos && a.combos[c] && a.combos[c].gl && g[1] === 'Gloves')) add('i' + g[0], { i: g[0] }, g[3].filter(y => y[0] !== 2), [...gear.filter(y => y[1] !== g[1]), g])
        for (const o of this.boostList(a)) { const y = T.boosts[o]; if (!st.own[o] && !(st.bt[o] & 128) && y.ok && !this.noBuy[o] && y.kind !== 'agility' && !y.key.startsWith('astro:')) add('o' + o, { o }, [...y.anc, o].flatMap(b => T.boosts[b].reqs), gear) }
      }
      let any = false; for (const e of [...by.values()].filter(e => e.all > Math.max(900, 5e-3 * p.T)).sort((x, y) => y.all - x.all).slice(0, 6)) {
        if (Date.now() > end) break; e.at.sort((x, y) => x[0] - y[0]); const N = p.genes.length, last = p.snap[N][1], never = last.xp[e.s] < e.y - 0.5 ? this.train_t(last, e.s, e.y) : 0, B = e.at.map(([k, t]) => [p.genes[k], t, p.snap[k][0]]); let rest = e.all, best = null, tried = 0
        for (const [x, t, at] of B) {
          if (tried > 2 || Date.now() > end) break; const k = p.genes.indexOf(x), all = rest; rest -= t; if (k < 0 || t < 0.08 * e.all) continue; const w = e.z.o !== undefined ? this.bill(p.snap[k][1], e.z.o) : { gp: this.shop.get(e.z.i)[1], cost: this.shop.get(e.z.i)[4] || [] }, cost = w.gp * Math.min(this.cg, this.costs(p, k).gp) + w.cost.reduce((s, [i, q]) => s + this.unit(i) * q, 0) + never, hope = all - cost; if (!(hope > Math.max(600, 0.25 * all))) break
          const id = e.n + '|' + Math.round(50 * at / p.T); if (Math.abs((vain.get(id) || 0) / p.T - 1) < 0.02) continue; tried++; stat.tried++
          for (const how of [0, 1]) {      // 1: with the steps that earn money with that skill, what they teach is wasted once the level is there
            const l = [], g = []; let coin = 0, by = null; for (let j = 0; j < N; j++) {
              const y = p.genes[j], A = p.snap[j][1], open = j >= k && y.k === 'do' && A.xp[e.s] < e.y - 0.5; if (how && j >= k && y.k === 'do' && y.u[0] === 'gp' && y.a !== 'AGI' && this.act(y.a).skill === e.s) { by ||= y; coin += Math.max(0, this.funds(p.snap[j + 1][1]) - this.funds(A)) } else if (open && y.u[0] === 'xp' && y.u[1] === e.s) { l.push(y.u[2] > e.y + 0.5 ? { ...y, u: ['xp', e.s, e.y] } : y); if (y.u[2] > e.y + 0.5) g.push(y) } else g.push(y)
            }
            if (how && !by) break; if (by) l.unshift({ ...by, u: ['gp', 0, this.funds(p.snap[k][1]) + coin] }); g.splice(k, 0, ...l, e.z.o !== undefined ? { k: 'buy', g: e.z.o } : { k: 'item', i: e.z.i }); const q = this.clone(p), slims = this.slims; q.genes = g; q.snap.length = Math.min(q.snap.length, k + 1); let ok; this.slims = false; try { ok = this.repair(q, p.T + 0.5 * hope, k, 120) } finally { this.slims = slims }
            let r = q; if (ok && this.score(q) > this.score(p) - 0.5 * hope) r = this.excess(q, Math.min(4, Math.max(0.5, (end - Date.now()) / 1000))); stat.log && stat.log(e, k, hope, ok ? q.T : 0, ok ? r.T : 0, how, q); if (ok && this.score(r) < this.score(p) - 1 && (!best || this.score(r) < this.score(best))) best = r
          } if (!best) vain.set(id, p.T)
        }
        if (best) { p = best; any = true; stat.ok++; break }
      } if (!any) break
    } stat.to = p.T; return p
  }
  /* Tools and bonuses for the longest steps, right after a plan was put together: a part that the repair has added knows nothing of them */
  outfitting(p, secs = 2, most = 5, least = 0.03) {
    const end = Date.now() + 1000 * secs, vain = new Map(); for (let n = 0; n < 0.48 / least && Date.now() < end; n++) {
      let j = -1, d = least * p.T; p.genes.forEach((x, k) => { if (x.k !== 'do' || vain.get(x) > 1 || x.a !== 'AGI' && this.act(x.a).kind === 'combat') return; const z = (p.snap[k + 1][0] - p.snap[k][0]) / (1 + (vain.get(x) || 0)); if (z > d) { d = z; j = k } }); if (j < 0) break; const x = p.genes[j]; vain.set(x, (vain.get(x) || 0) + 1)
      const w = this.invest(p, j, most); if (!w) continue; const q = this.clone(p); q.genes.splice(j, 0, ...w); if (this.repair(q, p.T - 1, j, 40)) p = q } return p
  }
  /* Potions, tablets and consumables that lie there to the end: for the training steps that could use them, all at once. An easy step (e) goes on without them when they are gone, and leaves what later steps ask for (b) */
  unspent(p, secs = 8, stat = this.unspent_ = { from: p.T, tried: 0, ok: 0, hoped: 0 }, only = null) {
    const end = Date.now() + 1000 * secs, least = Math.max(300, 3e-5 * p.T), known = new Map(); let low = new Map(), of = null; const spare = (i, k) => { if (of !== p) { of = p; low.clear() } let A = low.get(i); if (!A) { const N = p.genes.length; A = new Float64Array(N + 1); for (let n = N, m = Infinity; n >= 0; n--) A[n] = m = Math.min(m, p.snap[n][1].items[i]); low.set(i, A) } return A[k + 1] }      // pieces of i that nobody uses from block k on
    const look = (p, k) => {
      const x = p.genes[k]; let o = known.get(x); if (o !== undefined) return o; known.set(x, null); const D = p.snap[k + 1][0] - p.snap[k][0]; if (x.k !== 'do' || !(D > least) || x.a === 'AGI' || !this.T.tiers[x.a] || this.earns(x.u) || x.u[0] === 'goal' || x.u[0] === 'empty' || x.u[0] === 'sec' && x.u.length < 4) return null
      const st = this.copy(p.snap[k][1]); st.cm = undefined; st.ok = 0; this.sync(st); const a = this.tier(st, x.a); if (!a || a.kind === 'combat' || a.kind === 'course' || !a.combos || a.combos.length < 2) return null; const end = p.snap[k + 1][1].items, c0 = x.c || 0, own = this.supplies(a, c0); if (x.e && own.some(i => !(end[i] > 1e-6))) return null      // (some of it ran out: how long it helped is not known)
      const gear = this.gearFor(st, a, c0, x.u), w0 = this.aim(x.u), need = q => st.xp[q] < this.xpt[98] ? this.xprice(p, k, q) : 0, wage = Math.min(this.cg, this.pr_.gp[k] > 0 ? 1 / this.pr_.gp[k] : Infinity), side = w0[0] === 'xp' && w0[1] === a.skill ? 0 : need(a.skill), rate = c => { const r = this.rec(st, a, c, gear), v = r ? this.worth(a, r, x.u) : 0; if (!(v > 0)) return null; let w = 1 + (r.need > 0 ? r.need * this.cf : 0) - r.xp * side - r.gp * wage; for (const [q, y] of r.xp2) w -= y * need(q); for (const z of r.neg) if (a.inp.some(q => q[0] === r.it[z])) w -= r.iq[z] * Math.min(this.unit(r.it[z]), 1e9) ; return [v, w, r, this.mxpall(r)] }      // (the record is used again for other states: what it says now)
      const mp = this.mprice(p, k, a.skill), now = rate(c0); if (!now) return null; const lost = ([, , r, y], t) => { let q, s = (D * now[3] - t * y) * mp; for (let n = 0; n < now[2].n; n++) if (now[2].iq[n] > 0) { const i = now[2].it[n]; if (w0[0] === 'have' && w0[1] === i) continue; q = D * now[2].iq[n] - t * Math.max(0, this.item(r, i)) - spare(i, k); if (q > 0) s += q * Math.min(this.unit(i), 1 / now[2].iq[n]) } return s }, bf = a.combos[c0].bf || 0, uses = (r, l, t) => l.map(i => [i, -this.item(r, i) * t]).filter(z => z[1] > 0), l = []
      a.combos.forEach((z, c) => { if (c === c0 || (z.bf || 0) !== bf || !z.reqs.every(q => this.has(st, q))) return; const s = this.supplies(a, c); if (s.some(i => this.glove.has(i) || !own.includes(i) && !(spare(i, k) > 20))) return; const y = rate(c); if (!y || !(y[0] > 1.002 * now[0])) return; const t = D * now[0] / y[0], gain = D * now[1] - t * y[1] - lost(y, t); if (!(gain > 0.002 * D && gain > 30)) return; let more = 0; for (let n = 0; n < y[2].n; n++) { const i = y[2].it[n], q = y[2].iq[n] * t; if (q > 0 && !this.stays(i, end[i]) && this.stays(i, end[i] + q)) more++ } if (gain > 3600 * more + 30) l.push([c, Math.min(gain, D - t) - 3600 * more, uses(y[2], s, t), t]) })      // (more: kinds of things that would come into the bank on the side and take a slot)
      if (!l.length) return null; l.sort((a, b) => b[1] - a[1]); o = { D, own: uses(now[2], own, D), l: l.slice(0, 40) }; known.set(x, o); return o
    }
    const plan = (p, may) => {
      if (this.pr_?.p !== p.genes) this.costs(p, 0); const N = p.genes.length, left = new Map(), room = (i, k) => { let A = left.get(i); if (!A) { A = new Float64Array(N + 1); for (let n = 0; n <= N; n++) A[n] = p.snap[n][1].items[i]; left.set(i, A) } let q = Infinity; for (let n = k + 1; n <= N; n++) if (A[n] < q) q = A[n]; return Math.max(0, q) }, take = (i, k, q) => { room(i, N); const A = left.get(i); for (let n = k + 1; n <= N; n++) A[n] -= q }
      const L = []; p.genes.forEach((x, k) => { if (may && !may.has(x)) return; const o = look(p, k); if (o) for (const z of o.l) L.push([z[1] * (may ? 0.5 + this.rng.next() : 1), k, z, o]) }); L.sort((a, b) => b[0] - a[0]); const m = new Map(), kept = new Set(), took = new Map(), note = (i, k, q) => { if (!took.has(i)) took.set(i, []); took.get(i).push([k, q]) }; let hope = 0      // (kept: what had no use until now takes a slot of the bank from when it was made on)
      for (const [, k, [c, gain, uses, t], o] of L) { const x = p.genes[k]; if (m.has(x)) continue; let f = 1, slots = 0; for (const [i, q] of uses) { const had = o.own.find(z => z[0] === i), r = room(i, k) + (had ? had[1] : 0); f = Math.min(f, 0.96 * r / q); if (this.lastuse(p, i) < k && !kept.has(i)) slots++ } if (!(f > 0.25) || !(f * gain > 30 + 3600 * slots)) continue; for (const [i] of uses) kept.add(i); for (const [i, q] of o.own) { take(i, k, -q); note(i, k, -q) } for (const [i, q] of uses) { take(i, k, f * q); note(i, k, f * q) } const { e: _, ...y } = { ...x, c }; if (f < 0.999 || x.e) y.e = 1; if (x.u[0] === 'sec') y.u = [...x.u.slice(0, 2), Math.max(1, x.u[2] * (1 - f + f * t / o.D)), ...x.u.slice(3)]; m.set(x, [y, k, uses]); hope += f * gain }
      if (!m.size) return null; for (const [y, k, uses] of m.values()) { const b = []; for (const [i] of uses) { const A = left.get(i), q = A[k + 1] - room(i, k); if (q > 0.5) b.push([i, Math.ceil(1.01 * q)]) } if (b.length) y.b = b; else delete y.b } return { m: new Map([...m].map(([x, z]) => [x, [z[0]]])), hope, old: new Map(), took }
    }
    return this.tryout(p, end, stat, only, plan)
  }
  /* Fights share what there is of prayer points (bones) and potions, and use tablets that would lie there to the end. A single change hardly ever finds that: another fight has to give up something first. For every longer fight what it takes with each choice of prayers; then the points go where one of them saves the most time, as long as there are enough of them at every later time, too; the same with the potions. A fight may change over on the way (it is cut in parts) */
  ration(p, secs = 8, stat = this.rationed = { from: p.T, tried: 0, ok: 0, hoped: 0 }, only = null) {
    const T = this.T, end = Date.now() + 1000 * secs, bones = T.bonepts, known = new Map(), least = Math.max(300, 1e-4 * p.T), PR = this.cs.indexOf(this.PRAY), pay = st => { let s = 0; for (const [i, h] of bones) s += st.items[i] * h; return s }
    const drunk = (r, i) => { let q = 0; for (const n of r.neg) if (r.it[n] === i) q -= r.iq[n]; return q }
    let fed = null; const feed = p => { if (fed && fed.p === p) return fed.l; const l = new Array(p.snap.length); let m = Infinity; for (let k = p.genes.length; k >= 0; k--) { const it = p.snap[k][1].items; let s = 0; for (const [i] of T.food) s += it[i] * this.foodHeal[i]; l[k] = m = Math.min(m, s) } fed = { p, l }; return l }      // hitpoints in food that stay to the end
    /* fight k: rate(prayers, potion, familiars) = [what it brings per second, food counted, record, variant] */
    const open = (p, k) => { const D = p.snap[k + 1][0] - p.snap[k][0], food = feed(p)[k + 1], x = p.genes[k], a = this.act(x.a), s = p.snap[k][1], lv = this.levels(s), eq = this.worn(s), ek = eq.join(','), v = this.vars[x.c || 0], r0 = this.bouted(s, a, lv, eq, ek, HERE, x.c || 0), n0 = r0 && r0.need > 0 ? r0.need : 0; return (pr, pot, fam) => { const c = this.vary(v, { pr, pot, fam, apart: this.unlinked(s, fam) }), r = this.bouted(s, a, lv, eq, ek, HERE, c); if (!r) return null; const y = this.worth(a, r, x.u) / (1 + ((r.need - n0) * D > 0.3 * food ? (r.need - n0) * this.cf : 0)); return y > 0 ? [y, r, c] : null } }      // (more food than now costs only where there is not enough that nobody eats)
    const look = (p, k) => {
      const x = p.genes[k]; let o = known.get(x); if (o !== undefined) return o; known.set(x, null); const a = this.act(x.a); if (!a || a.kind !== 'combat' || a.parts || a.event || x.u[0] !== 'xp' && x.u[0] !== 'have' && x.u[0] !== 'marks') return null
      const D = p.snap[k + 1][0] - p.snap[k][0], v = this.vars[x.c || 0], rate = open(p, k), now = rate(v.pr, v.pot, v.fam); if (!now) return null; const s0 = p.snap[k][1], s1 = p.snap[k + 1][1]
      /* An easy fight goes on without its prayers and its potion when they have run out. What did it use, and for how much of its time? Bones: what the monsters left (as many as experience in hitpoints tells) less what is there more afterwards */
      const hp = this.xpr(a, now[1], this.HP), T0 = hp > 0 ? (s1.xp[this.HP] - s0.xp[this.HP]) / hp : D, uses = bones.map(([i]) => { if (!v.pr.length) return 0; let q = s0.items[i] - s1.items[i]; for (let n = 0; n < now[1].n; n++) if (now[1].it[n] === i && now[1].iq[n] > 0) q += now[1].iq[n] * T0; return Math.max(0, q) }), used = uses.reduce((s, q, z) => s + q * bones[z][1], 0), sips = v.pot >= 0 ? Math.max(0, s0.items[T.cpots[v.pot].i] - s1.items[T.cpots[v.pot].i]) : 0, on = v.pr.length ? Math.min(1, used / Math.max(1e-9, now[1].pp * D)) : 0, wet = v.pot >= 0 ? Math.min(1, sips / Math.max(1e-9, drunk(now[1], T.cpots[v.pot].i) * D)) : 0
      const at = (a, b) => { const z = rate(a ? v.pr : [], b ? v.pot : -1, v.fam); return z ? z[0] : 0 }, W = D * (Math.min(on, wet) * now[0] + Math.max(0, on - wet) * (v.pot >= 0 ? at(1, 0) : now[0]) + Math.max(0, wet - on) * at(0, 1) + (1 - Math.max(on, wet)) * (v.pr.length || v.pot >= 0 ? at(0, 0) : now[0])), L = this.levels(s0)[PR] ?? 1, l = [], out = [], hx = s1.xp[this.HP] - s0.xp[this.HP], pious = z => { const h = this.xpr(a, z[1], this.HP); return h > 0 ? hx * this.xpr(a, z[1], this.PRAY) / h : 0 }, add = (pr, z) => { if (z) out.push([pr, W / z[0], z[1].pp * W / z[0], pious(z)]) }, pot = wet > 0.5 ? v.pot : -1, z0 = rate([], pot, v.fam), y0 = z0 ? z0[0] : 0; add([], z0); add(v.pr, rate(v.pr, pot, v.fam))
      T.prayers.forEach((q, n) => { if (q.level > L) return; const z = rate([n], pot, v.fam); if (z && z[0] > y0) { l.push([n, z[0], z[1].pp]); add([n], z) } })
      const few = [...new Set([...l.sort((a, b) => b[1] - a[1]).slice(0, 5), ...l.slice().sort((a, b) => (b[1] - y0) / (b[2] + 1e-6) - (a[1] - y0) / (a[2] + 1e-6)).slice(0, 3)].map(z => z[0]))]; for (let i = 0; i < few.length; i++) for (let j = i + 1; j < few.length; j++) { const pr = [few[i], few[j]]; add(pr, rate(pr, pot, v.fam)) }
      out.sort((a, b) => a[2] - b[2] || a[1] - b[1]); const hull = []; for (const z of out) { if (hull.length && !(z[1] < hull[hull.length - 1][1] - 1e-9)) continue; while (hull.length > 1) { const a = hull[hull.length - 2], b = hull[hull.length - 1]; if ((a[1] - b[1]) * (z[2] - b[2]) < (b[1] - z[1]) * (b[2] - a[2])) hull.pop(); else break } if (hull.length === 1 && z[2] <= hull[0][2] + 1e-9) hull.pop(); hull.push(z) }
      o = { D, W, hull, used, uses, pot: v.pot, sips, fam: v.fam, y: now[0], on, wet, px: s1.xp[this.PRAY] - s0.xp[this.PRAY] }; o.few = x.u[0] !== 'xp' && (x.u[0] === 'have' ? s1.items[x.u[1]] - s0.items[x.u[1]] : s1.marks[x.u[1]] - s0.marks[x.u[1]]) < 10; known.set(x, o); return o
    }
    /* what lies there after each of the fights in F, as long as none of them takes more than now: m(state) */
    const course = (p, F, m, used) => { const g = p.genes, N = g.length; let u = 0; return F.map((f, j) => { let q = Infinity; const to = j + 1 < F.length ? F[j + 1].k : N; for (let i = f.k + 1; i <= to; i++) q = Math.min(q, m(p.snap[i][1])); u += used(f); return 0.985 * (q + u) }) }, room = (S, j) => { let q = Infinity; for (let i = j; i < S.length; i++) q = Math.min(q, S[i]); return Math.max(0, q) }, take = (S, j, q) => { for (let i = j; i < S.length; i++) S[i] -= q }
    /* bones, kind by kind: X = what would lie there if the fights of F used none, A = what of it nobody ever needs (the least of X from there on): X - A stays for recipes (and for small fights) */
    const vault = (p, F) => { const N = p.genes.length; return bones.map(([i, h], z) => { const X = new Float64Array(N + 1); let u = 0, j = 0; for (let n = 0; n <= N; n++) { while (j < F.length && F[j].k < n) u += F[j++].uses[z]; X[n] = p.snap[n][1].items[i] + u } const A = X.slice(); for (let n = N - 1; n >= 0; n--) A[n] = Math.min(A[n], A[n + 1]); return { i, h, X, A } }) }, leaves = (V, k) => { const l = []; for (const { i, X, A } of V) { const q = X[k + 1] - A[k + 1]; if (q > 1) l.push([i, Math.ceil(1.01 * q)]) } return l }
    /* the plan p with the fights of `may` (gene objects, null: all) as they do best */
    const plan = (p, may, no = new Set(), deep = 0) => {
      const g = p.genes, F = []; g.forEach((x, k) => { if (x.k !== 'do' || !(p.snap[k + 1][0] - p.snap[k][0] > least) || may && !may.has(x) || no.has(x)) return; const o = look(p, k); if (o && o.hull.length) F.push({ ...o, k, x, at: 0, q: 0, pots: [], fams: o.fam }) }); if (!F.length) return null
      const V = vault(p, F), S = F.map(f => 0.985 * V.reduce((s, { h, A }) => s + h * A[f.k + 1], 0)), E = []; F.forEach((f, j) => { take(S, j, f.hull[0][2]); for (let h = 1; h < f.hull.length; h++) { const a = f.hull[h - 1], b = f.hull[h]; E.push([(a[1] - b[1]) / Math.max(1e-9, b[2] - a[2]), j, h, b[2] - a[2]]) } }); E.sort((a, b) => b[0] - a[0])
      for (const [, j, h, n] of E) { const f = F[j]; if (f.at !== h - 1 || f.q) continue; const q = Math.min(1, room(S, j) / n); if (q > 0.97 || f.few && q > 0.6 && !f.hull[h - 1][0].length) { take(S, j, q * n); f.at = h } else if (q > 0.05 && !f.few) { take(S, j, q * n); f.q = q } }
      /* prayers that are used less bring less experience: is the level that later prayers (or the goal) ask for still there in time? If not, those before it that give up the most stay as they are */
      { const px = f => { const a = f.hull[f.at], b = f.hull[f.at + 1]; return a[3] * (1 - f.q) + (f.q ? b[3] * f.q : 0) }, asks = pr => Math.max(1, ...pr.map(n => T.prayers[n].level)), mine = new Map(F.map(f => [f.k, f])); let d = 0; const lost = []
        for (let k = 0; k <= g.length; k++) { const f = mine.get(k), have = p.snap[k][1].xp[this.PRAY] + d; let ask = 1; if (f) ask = asks([...f.hull[f.at][0], ...(f.q ? f.hull[f.at + 1][0] : [])]); else if (k < g.length && g[k].k === 'do' && this.vars[g[k].c || 0] && this.act(g[k].a)?.kind === 'combat') ask = asks(this.vars[g[k].c || 0].pr); const must = k === g.length ? Math.min(p.snap[k][1].xp[this.PRAY], this.gXp[this.PRAY] || 0) : ask > 1 ? this.X(ask) : 0
          if (d < 0 && have < must && deep < 9) { lost.sort((a, b) => a[0] - b[0]); for (const [, x] of lost.slice(0, Math.max(1, lost.length >> 1))) no.add(x); return plan(p, may, no, deep + 1) } if (f) { const y = px(f) - f.px; d += y; if (y < 0) lost.push([y, f.x]) } } }
      const best = f => f.q > 0.5 ? f.at + 1 : f.at, kinds = T.cpots.map((z, n) => n).filter(n => { const i = T.cpots[n].i; return F.some(f => f.pot === n || p.snap[f.k + 1][1].items[i] > 5) }), R = new Map(kinds.map(n => [n, course(p, F, s => s.items[T.cpots[n].i], f => f.pot === n ? f.sips : 0)])), l = []
      F.forEach((f, j) => { const rate = open(p, f.k), pr = f.hull[best(f)][0], z = rate(pr, -1, f.fam); f.left = 1; if (!z) return; f.t = f.W / z[0]; for (const n of kinds) { if (!(room(R.get(n), j) > 5)) continue; const y = rate(pr, n, f.fam); if (!y || !(y[0] > 1.004 * z[0])) continue; const m = y[0] / z[0], need = drunk(y[1], T.cpots[n].i) * f.t / m; if (need > 0) l.push({ j, n, m, need, save: f.t * (1 - 1 / m) }) } })
      const top = new Map(); for (const z of l) top.set(z.n, Math.max(top.get(z.n) || 0, z.m)); l.sort((a, b) => top.get(b.n) - top.get(a.n) || a.n - b.n || b.save / b.need - a.save / a.need)
      for (const z of l) { const f = F[z.j], S = R.get(z.n), q = Math.min(f.left, room(S, z.j) / z.need); if (!(q > 0.03) || !(q * z.save > 20) || f.few && (f.pots.length || q < 0.3)) continue; const w = f.few || f.left - q < 0.03 ? f.left : q; take(S, z.j, q * z.need); f.pots.push([z.n, w, q * z.need]); f.left -= w }
      const Q = new Map(), lying = i => { let q = Q.get(i); if (!q) Q.set(i, q = course(p, F, s => s.items[i], () => 0)); return q }      // tablets: only those that nobody needs
      F.forEach((f, j) => { if (f.fam.some(n => !(room(lying(T.cfam[n].i), j) > 0))) return; const rate = open(p, f.k), pr = f.hull[best(f)][0], pot = f.pots.length ? f.pots[0][0] : -1, z = rate(pr, pot, f.fam); if (!z) return; let b = null; for (const fam of [...T.cfam.map((_, n) => [n]), ...T.cfam.flatMap((_, a) => T.cfam.slice(a + 1).map((_, n) => [a, a + 1 + n]))]) { if (fam.some(n => !(room(lying(T.cfam[n].i), j) > 50))) continue; const y = rate(pr, pot, fam); if (!y || !(y[0] > 1.01 * (b ? b[0] : z[0]))) continue; const t = f.W / y[0]; if (fam.every(n => drunk(y[1], T.cfam[n].i) * t < room(lying(T.cfam[n].i), j))) b = [y[0], fam, y[1], t] } if (b) { f.fams = b[1]; for (const n of b[1]) take(lying(T.cfam[n].i), j, drunk(b[2], T.cfam[n].i) * b[3]) } })
      const small = [], m = new Map(); let hope = 0; for (const f of F) {      // and as steps: a fight changes its prayers and its potion on the way
        const cuts = [1], a = f.hull[f.at], b = f.hull[f.at + 1]; if (f.q) cuts.push(f.q); let u = 0; for (const [, w] of f.pots) { u += w; if (u < 0.999) cuts.push(u) } cuts.sort((a, b) => a - b); const L = []; let from = 0, t = 0; const rate = open(p, f.k)
        for (const to of cuts) { if (to - from < 0.02 && to < 1) continue; const mid = (from + to) / 2, pr = f.q && mid < f.q ? b[0] : a[0]; let pot = -1, u = 0; for (const [n, w] of f.pots) { if (mid < u + w) { pot = n; break } u += w } const z = rate(pr, pot, f.fams); if (!z) { L.length = 0; break } t += (to - from) * f.W / z[0]; L.push([z[2], to]); from = to }
        if (!L.length || L.length === 1 && L[0][0] === (f.x.c || 0)) continue; if (Math.abs(f.D - t) < 0.7 * least) small.push(f.x); hope += f.D - t; const s0 = p.snap[f.k][1], s1 = p.snap[f.k + 1][1], [kind, i] = f.x.u, val = s => kind === 'xp' ? s.xp[i] : kind === 'marks' ? s.marks[i] : s.items[i]
        m.set(f.x, L.map(([c, to]) => { const v = this.vars[c], y = { ...f.x, c, u: to > 1 - 1e-9 ? f.x.u : [kind, i, kind === 'xp' ? val(s0) + (val(s1) - val(s0)) * to : Math.round(val(s0) + (val(s1) - val(s0)) * to)] }; if (v.pr.length || v.pot >= 0 || v.fam.length) y.e = 1; return y }))
      } if (small.length && deep < 9) { for (const x of small) no.add(x); return plan(p, may, no, deep + 1) } if (!m.size) return null      // (what brings hardly anything stays as it is, and the others share the rest once more)
      const some = F.filter(f => m.has(f.x)), W = some.length < F.length ? vault(p, some) : V, same = (a, b) => !a && !b.length || a && a.length === b.length && a.every(([i, n], z) => b[z][0] === i && Math.abs(b[z][1] - n) < 0.005 * n + 1), old = new Map(), points = f => { const a = f.hull[f.at][2]; return f.q ? a + f.q * (f.hull[f.at + 1][2] - a) : a }, spare = k => { let s = 0; for (const { h, A } of W) s += h * A[k + 1]; for (const f of some) if (f.k < k) s -= points(f); return s }      // every fight with prayers leaves what recipes ask for later
      g.forEach((x, k) => { if (x.k !== 'do' || !(this.vars[x.c || 0]?.pr.length || m.has(x)) || this.act(x.a)?.kind !== 'combat' || this.earns(x.u)) return; const b = leaves(W, k), l = m.get(x); if (l) { for (const y of l) if (this.vars[y.c].pr.length && b.length) y.b = b; else delete y.b } else if (k > g.indexOf(some[0].x) && !same(x.b, b) && spare(k) > 0.05 * this.fightuse(p, k) + 10) { const { b: _, ...y } = x; if (b.length) y.b = b; old.set(x, y) } })
      /* what is taken from the stock and what is not any more: bones by kind (a fight buries the kind that is worth the most first), potions, tablets */
      const took = new Map(), note = (i, k, q) => { if (!took.has(i)) took.set(i, []); took.get(i).push([k, q]) }, gone = bones.map(() => 0); for (const f of some) {
        const q = points(f), b = new Map(leaves(W, f.k)), y = W.map(({ i, h, X }, z) => Math.max(0, h * (X[f.k + 1] - gone[z] - (b.get(i) || 0)))), o = y.slice().sort((a, b) => b - a); let L = 0, s = 0; for (let n = 0; n < o.length; n++) { s += o[n]; L = (s - q) / (n + 1); if (n + 1 === o.length || L >= o[n + 1]) break }
        y.forEach((v, z) => { const n = Math.max(0, v - Math.max(0, L)) / bones[z][1]; gone[z] += n; if (Math.abs(n - f.uses[z]) > 0.5) note(bones[z][0], f.k, n - f.uses[z]) })
        if (f.pot >= 0 && f.sips) note(T.cpots[f.pot].i, f.k, -f.sips); for (const [n, , q] of f.pots) note(T.cpots[n].i, f.k, q)
      } return { m, hope, old, took }
    }
    return this.tryout(p, end, stat, only, plan)
  }
  /* Some steps bring the seeds that everything later grows from, but end by something else (a fight for Attack experience with 47 Poraxx Seeds by the way, and 743 crops from those). They end when the seeds are there: the plan plays the same, but with fewer drops than expected, or
     when that experience comes from somewhere else, the seeds are no longer missing for the rest of it */
  seeded(p) {
    const F = this.farm; if (F === null || !(p.snap.length > p.genes.length)) return p; const S = p.snap, g = p.genes, E = S[g.length][1], G = this.gXp, to = new Map(), known = this.seeded_ ||= new WeakMap(); if (!E.fm) return p
    g.forEach((x, k) => {
      if (x.k !== 'do' || x.a === 'AGI' || x.h === 1 || x.tl || Math.abs(known.get(x) / p.T - 1) < 0.03) return; const u = x.u, xp = u[0] === 'xp', blind = u[0] === 'sec' && !u[1] && (u.length < 4 || u[3] === 'xp'); if (!xp && !blind || xp && G[u[1]] > 0 && u[2] >= G[u[1]] - 1) return
      if (this.act(x.a).skill === this.brewer) return; const A = S[k][1], B = S[k + 1][1]; let b = null; for (const f of F.of.values()) { const n = B.items[f.seed], d = n - A.items[f.seed]; if (!(d > 2) || !(d > 0.2 * n)) continue; const c = E.fm.n[f.j] - B.fm.n[f.j], w = c * d / n; if (!(w > 5) || b && !(w > b[0])) continue; if (f.Y.length <= E.fm.n[f.j]) this.tended(f, E.fm.n[f.j]); const m = this.saved(f) + this.seedling(f, B, f.Y[E.fm.n[f.j]] - f.Y[B.fm.n[f.j]] - 1e-6); if (A.items[f.seed] < m - 1e-6 && n < 1.5 * m) b = [w, f.seed, n, d] }
      if (!b) return; known.set(x, p.T); this.glance(p, k); if (b[3] * Math.min(1e6, this.ci[b[1]]) > 0.5 * (S[k + 1][0] - S[k][0])) to.set(k, ['have', b[1], b[2]]) }); if (!to.size) return p      // (four seeds in six hours of Slayer are not what those are for)
    const slims = this.slims, given = this.given_, upto = this.upto; this.slims = false; this.given_ = true; let q = p; try { for (const [k, u] of to) { const r = this.clone(p); r.genes = g.map((x, j) => j === k ? { ...x, u } : x); this.upto = 0; try { this.simulate(r, k, Infinity) } catch (e) { if (!(e instanceof Short)) throw e } finally { this.upto = upto } const o = r.snap.length > k + 1 ? r.snap[k + 1][1].items[u[1]] - u[2] : 0; if (o > 0 && o < 0.3 * u[2]) to.set(k, ['have', u[1], u[2] - o]) } } finally { this.slims = slims; this.given_ = given }      // (such a step takes one kill more than it needs)
    this.slims = false; this.given_ = true; const go = L => { if (!L.length) return; const r = this.clone(q); r.genes = q.genes.map((x, k) => L.includes(k) ? { ...x, u: to.get(k) } : x); let ok = false; try { this.simulate(r, L[0], q.T + 60); ok = Math.abs(r.T - q.T) < 1 && r.genes.length === q.genes.length } catch (e) { if (!(e instanceof Short)) throw e } if (ok) q = r; else if (L.length > 1) { const h = L.length >> 1; go(L.slice(0, h)); go(L.slice(h)) } }
    try { go([...to.keys()]) } finally { this.slims = slims; this.given_ = given } return q
  }
  /* Some steps make what later steps use (tablets, runes, bars), but end at an XP value that is neither a level nor a goal, because a search let them end there. For the player they end with the number of pieces: the plan plays the same, but planned again in the middle of the game, with a little more or less XP than
     thought, it still makes what the steps behind it use, and the training behind it brings the XP */
  pieced(p) {
    const N = p.genes.length, S = p.snap, g = p.genes, to = new Map(), memo = this.pieced_ ||= new WeakMap(), no = this.unpieced_ ||= new WeakSet(); if (!(S.length > N)) return p; const old = memo.get(p); if (old) return old
    const level = (s, v) => [this.level(v - 3), this.level(v + 3)].some(L => Math.abs(this.X(L) - v) < 3) || this.goal.xp.some(z => z[0] === s && Math.abs(z[1] - v) < 3)
    g.forEach((x, k) => {
      if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'xp' || x.tl || no.has(x) || level(x.u[1], x.u[2])) return; const a = S[k][1].items, b = S[k + 1][1].items; let i = -1, m = 1, used = 0; for (const z of this.mains(x.a)) if (b[z] - a[z] > m) { i = z; m = b[z] - a[z] }      // (what it makes the most of)
      if (i < 0) return; for (let j = k + 1; j < N; j++) { const u = S[j][1].items[i], v = S[j + 1][1].items[i]; if (v > u + 1e-6 && g[j].k === 'do' && g[j].a !== 'AGI' && this.mains(g[j].a).has(i)) break; if (v < u && p.uses[j] && p.uses[j].includes(i)) used += u - v }
      if (used > 0.5 * m) to.set(k, ['have', i, b[i] - (x.h ? this.heldof(S[k][1], i) : 0)]) })      // (used, not sold, before more of it is made)
    const slims = this.slims, given = this.given_; this.slims = false; this.given_ = true; let q = p; const go = L => { if (!L.length) return; const r = this.clone(q); r.genes = q.genes.map((x, k) => L.includes(k) ? { ...x, u: to.get(k) } : x); let ok = false; try { this.simulate(r, L[0], q.T + 60); ok = Math.abs(r.T - q.T) < 1 && r.genes.length === q.genes.length } catch (e) { if (!(e instanceof Short)) throw e } if (ok) q = r; else if (L.length > 1) { const h = L.length >> 1; go(L.slice(0, h)); go(L.slice(h)) } else no.add(g[L[0]]) }
    try { go([...to.keys()]) } finally { this.slims = slims; this.given_ = given } memo.set(p, q); return q
  }
  /* the same plan, but every step names only the potion and the tablets that are there when it begins: it would go on without them anyway (e), and the player's list should not show what nobody has made */
  honest(p) {
    if (!(p.snap.length > p.genes.length)) return p; p = this.seeded(p); const T = this.T, S = p.snap, none = new Set(), l = new Map(); p.genes.forEach((x, k) => {
      if (x.k !== 'do' || x.a === 'AGI' || !x.c || !x.e) return; const a = this.act(x.a), st = S[k][1]; let c = x.c; if (!a) return
      if (a.kind === 'combat') { let v = this.vars[c]; if (v.pot >= 0 && !(st.items[T.cpots[v.pot].i] > 1e-9)) v = this.vars[c = this.vary(v, { pot: -1 })]; if (v.fam.length && v.fam.some(f => !(st.items[T.cfam[f].i] > 1e-9))) c = this.vary(v, { fam: v.fam.filter(f => st.items[T.cfam[f].i] > 1e-9) }) } else if (a.combos && a.combos[c] && this.supplies(a, c).some(i => !(st.items[i] > 1e-9))) c = this.what(st, a, c, none, x.u)
      if (c !== x.c) l.set(k, c) }); if (!l.size) return p
    const slims = this.slims, given = this.given_; this.slims = false; this.given_ = true; let q = p; const go = L => { if (!L.length) return; const r = this.clone(q); r.genes = q.genes.map((x, k) => L.includes(k) ? { ...x, c: l.get(k) } : x); let ok = false; try { this.simulate(r, L[0], q.T + 60); ok = Math.abs(r.T - q.T) < 1 } catch (e) { if (!(e instanceof Short)) throw e } if (ok) q = r; else if (L.length > 1) { const h = L.length >> 1; go(L.slice(0, h)); go(L.slice(h)) } }
    try { go([...l.keys()]) } finally { this.slims = slims; this.given_ = given } return q
  }
  /* with plots: what a timed step asks them for depends on its length, and what it leaves there is missing or left for later steps. So a stored plan gets the lengths that its steps really take (a hundredth more: `whole_` in play asks for what is missing from two hundredths on) only where all of it still plays the same */
  trimmed(p, secs = 0.6) {
    if (this.farm === null || !(p.snap.length > p.genes.length)) return p; const len = (q, k) => (q.snap[k + 1][0] - q.snap[k][0]) * 1.01 + 5, L = []; p.genes.forEach((x, k) => { if (x.k === 'do' && x.u[0] === 'sec' && x.u[2] > len(p, k) + 0.01) L.push(k) }); if (!L.length) return p
    const slims = this.slims, given = this.given_, end = Date.now() + 1000 * secs; this.slims = false; this.given_ = true; let q = p
    const go = l => {
      if (!l.length || Date.now() > end) return; const r = this.clone(q); r.genes = q.genes.map((x, k) => l.includes(k) && x.u[2] > len(q, k) ? { ...x, u: ['sec', x.u[1], len(q, k), ...x.u.slice(3)] } : x); let ok = false
      try { this.simulate(r, l[0], q.T + 60); ok = Math.abs(r.T - q.T) < 1 && r.genes.length === q.genes.length } catch (e) { if (!(e instanceof Short)) throw e } if (ok) q = r; else if (l.length > 1) { const h = l.length >> 1; go(l.slice(0, h)); go(l.slice(h)) }
    }
    try { go(L) } finally { this.slims = slims; this.given_ = given } return q
  }
  /* purchases in plan p of what stands there already: they do nothing, and every replay goes through them */
  hollow(p) { let n = 0; p.genes.forEach((x, k) => { if (x.k === 'buy' && p.snap[k] && (p.snap[k][1].own[x.g] || p.snap[k][1].bt[x.g] & 128)) n++ }); return n }
  /* A long plan (some hundred blocks) goes on for secs seconds: single kinds of work, each in pieces of some seconds. First what brings something most of the time (tools and small steps of the first hours, steps that can be done without), then whatever gained the most per second lately, now and then something else.
     A kind that looked at everything without finding anything waits until the plan has changed. more: further kinds {name: [seconds, (plan, seconds) => plan]}. Called again, it goes on where it stopped. Returns the best plan */
  grind(best, secs, more = {}, log = 0) {
    this.furrow(best); if (this.lengthy(best)) best = this.avow(best); const end = Date.now() + 1000 * secs, R = this.rng, few = this.goal.xp.length < 8, S = this.mill ||= { jobs: new Map(), vain: new Map(), out: new Map(), first: [...this.spare_(best) ? ['quaff'] : [], ...this.waits_(best).length ? ['whilst'] : [], ...this.farm !== null && this.gleans(best) > 0.02 ? ['sow'] : [], ...this.lengthy(best) ? ['armour', 'tabs', 'excess'] : [], ...this.beyond ? ['forgo', 'cutback', 'excess', 'forgo'] : [], ...this.merged || this.beyond ? ['left', 'mixed', 'tools', 'press', 'excess'] : this.mg.length ? ['mixed', 'left'] : [], 'defer', ...this.T.step ? ['clearing'] : [], 'sole', ...this.SUM >= 0 && this.gXp[this.SUM] > 0 ? ['bide'] : [], 'assay', 'ripen', 'tarry', 'attire', 'uneaten', 'strip', ...this.lengthy(best) ? ['pave', 'coursework'] : [], ...this.merged ? [...this.stylish(best) ? ['style'] : [], 'capes', 'cutback', 'left', 'tools', 'outset', 'armour', 'ration', 'rival', 'zeal', 'press', 'excess', 'quest', 'forgo', 'early'] : [], ...few ? ['menus', ...this.stylish(best) ? ['style'] : [], 'campaign', 'rival', 'zeal', 'armour', 'omit', 'forgo', ...more.strive ? ['strive'] : []] : [], 'outset', 'excess', ...this.mg.length ? ['byhand'] : [], ...!few && this.stylish(best) ? ['style'] : [], ...few ? [] : ['menus', 'campaign', 'rival', 'zeal', 'armour'], ...this.T.step ? [] : ['tabs'], 'ration', 'unspent', 'shed', 'vend', 'forgo', 'quest', 'vista', 'tonics', 'remade', 'plates', 'banks', 'lazy', 'herd', 'bounded', 'outset', 'sift', 'forgo', ...best.genes.length < 700 ? ['omit'] : [], ...Object.keys(more).filter(m => m !== 'afresh'), ...best.T > 7.2e4 ? ['seize'] : [], ...this.T.step ? ['crumbs'] : [], 'tidy', 'betimes', 'sooner', 'front', 'tooled', 'anneal'], n: 0, count: {}, still: new Map() }
    const J = { quaff: [2, p => this.quaff(p)], ...this.farm !== null ? { whilst: [2, (p, s) => this.whilst(p, Math.max(3, s))], sow: [3, p => { const due = this.due; this.due = 0; try { return this.sow(p, p.genes.length > 700 ? 26 : 12) } finally { this.due = due } }] } : {}, ...this.SUM >= 0 && this.gXp[this.SUM] > 0 ? { tabs: [12, (p, s) => { const t = Date.now(), q = this.harness(p, t + 1000 * s); if (this.score(q) > this.score(p) - 1e-6 && Date.now() - t < 800 * s) this.unworn = null; return q }], bide: [5, (p, s) => this.bide(p, s)] } : {}, forgo: [8, (p, s) => { const z = this.forgo(p, s, () => {}, 1e-4, S.vain); S.rest = z.stat.rest; return z.p }], tooled: [6, (p, s) => this.tooled(p, s)], sole: [4, (p, s) => this.sole(p, s, S.soles ||= new Set())], lazy: [4, (p, s) => this.lazy(p, s)], herd: [4, (p, s) => this.herd(p, s)], defer: [10, (p, s) => this.defer(p, s)], clearing: [20, p => this.clearing(p)], banks: [8, (p, s) => this.banks(p, s)], ...best.genes.some(x => x.k === 'slots') ? { plates: [6, (p, s) => this.plates(p, s)] } : {}, ...this.merged || this.beyond || this.mg.length ? { left: [3, (p, s) => this.leavings(p, s)], mixed: [4, (p, s) => this.medley(p, Date.now() + 1000 * s)] } : {}, reforge: [4, (p, s) => this.reforge(p, s)], ...this.merged || this.beyond ? { cutback: [8, (p, s) => this.cutback(p, s, 0.002, S.cuts ||= new Set())], tools: [4, (p, s) => this.outfitting(p, s, 5, S.n % 2 ? 0.01 : 0.03)], press: [8, (p, s) => this.press(p, s, 1, 0.002, S.pressed ||= new Set())] } : {}, shed: [8, (p, s) => this.shed(p, s)], sift: [6, (p, s) => this.sift(p, s)], tidy: [6, (p, s) => this.tidy(p, s)], betimes: [5, (p, s) => this.betimes(p, s)], omit: [6, (p, s) => { const z = this.omit(p, s, undefined, S.omits ||= new Map()); S.spare = few && z.stat.rest; return z.p }], sooner: [6, (p, s) => this.sooner(p, s)], front: [6, (p, s) => this.front(p, s, S.n % 2 ? 48 : 12)], bounded: [6, (p, s) => this.bounded(p, s)], excess: [6, (p, s) => this.excess(p, s)], ration: [12, (p, s) => this.ration(p, s)], unspent: [12, (p, s) => this.unspent(p, s)], capes: [10, (p, s) => this.capes(p, s)], ...this.mg.length ? { byhand: [12, (p, s) => this.byhand(p, s)] } : {}, ...this.stylish(best) ? { style: [8, (p, s) => this.restyle(p, s)] } : {}, ...best.genes.some(x => x.k === 'do' && x.a !== 'AGI' && this.styleof(x) >= 0) ? { zeal: [6, (p, s) => this.zeal(p, s)], posture: [6, (p, s) => this.posture(p, s)], attune: [5, (p, s) => this.attune(p, s)], rival: [8, (p, s) => this.rival(p, s)], armour: [8, (p, s) => this.armour(p, s)], campaign: [10, (p, s) => this.campaign(p, s)], menus: [6, (p, s) => this.menus(p, s)] } : {}, quest: [this.T.step ? 12 : Math.min(180, Math.max(30, 8e-6 * best.T)), (p, s) => this.quest(p, s)], vista: [this.T.step ? 10 : 30, (p, s) => this.vista(p, s)], tonics: [this.T.step ? 10 : 30, (p, s) => this.tonics(p, s)], remade: [this.T.step ? 12 : Math.min(60, Math.max(12, 3e-6 * best.T)), (p, s) => this.remade(p, s)], sprees: [8, (p, s) => this.sprees(p, s, S.purse ||= new Map())], assay: [8, (p, s) => this.assay(this.lengthy(p) ? this.serves(p) : p, s, S.assayed ||= new WeakMap())], ripen: [Math.min(60, Math.max(12, 2e-5 * best.T)), (p, s) => this.ripen(p, s, S.ripe ||= { at: new WeakMap(), n: new Map(), p: null, l: null })], tarry: [8, (p, s) => this.tarry(p, s)], attire: [6, (p, s) => this.attire(p, s, S.dressed ||= new WeakMap())], uneaten: [5, (p, s) => this.uneaten(p, s, S.saved ||= new WeakMap())], ...this.AGI >= 0 && best.genes.some(x => x.k === 'do' && x.a === 'AGI') ? { ascend: [6, (p, s) => this.ascend(p, s)], strip: [5, (p, s) => this.demolish(p, s, S.razed ||= new WeakSet())], pave: [8, (p, s) => this.pave(p, s, S.paved ||= new Map())], coursework: [6, (p, s) => this.coursework(p, s, S.coursed ||= new Map())] } : {}, vend: [8, (p, s) => { const v = S.duds ||= new Set(); if (v.size > 5000) v.clear(); return this.vend(p, s, undefined, v) }], ...best.T > 7.2e4 ? { seize: [4, (p, s) => this.seize(p, s)] } : {}, ...this.T.step ? { crumbs: [1.5, (p, s) => this.crumbly(p, s)] } : {}, outset: [7, (p, s) => this.outset(p, s, [12, 4, 24, 48][(S.turn = (S.turn || 0) + 1) - 1 & 3])], anneal: [4, (p, s) => this.anneal(p, s, R.next() < 0.25 ? 0.05 : 0.015)], ...more }
    const C = ({ f, w, ...x }) => x; for (const m of Object.keys(J)) if (m !== 'outset' && m !== 'clearing' && m !== 'afresh' && !S.jobs.has(m)) S.jobs.set(m, [0.002, 8])      // what each kind gained (share of the plan) in how many seconds, older pieces count less and less
    const all = p => p.T + (this.loot < Infinity ? this.regain(p) : 0), here = (p, v = all(p)) => ({ p, T: p.T, v, loot: this.loot, by: this.slotsBy }), go = z => { this.loot = z.loot; this.slotsBy = z.by; return z.p }, same = z => z && Math.abs(z.T - best.T) < 60; if (S.of !== this) { S.of = this; S.base = S.line = null } let base = here(best); if (S.line && same(S.base)) { base.v = Math.min(base.v, S.base.v); best = go(S.line) } else S.debt = 0
    for (let left = secs; left > 0.3; left = (end - Date.now()) / 1000) {
      if (S.bare !== best.genes) { if (this.hollow(best) > 5) { const q = this.strip(best); if (q !== best && this.score(q) < this.score(best) + 1e-3) { if (base.p === best) { best = q; base = here(q) } else best = q } } S.bare = best.genes }
      if (S.ample !== best.genes && left > 1) { const q = this.surfeit(best, 1.5); if (this.score(q) < this.score(best) - 1e-6) { if (base.p === best) { best = q; base = here(q) } else best = q } S.ample = best.genes }
      const was = this.score(best), t = Date.now(), l = [...S.jobs].filter(([m]) => J[m] && !(S.out.get(m) <= was * (1 + 1e-6))); const herbs = J.sow && left > 6 && !(Math.abs(this.gleaned_ / best.T - 1) < 0.02) && this.gleans(best) > 0.04; let m = herbs ? 'sow' : J.afresh && !(this.fresher && this.fresher.out) && S.n % (J.afresh[2] || 3) === (J.afresh[2] || 3) - 1 ? 'afresh' : S.spare && S.spared < 150 && S.n % 4 ? 'omit' : S.rest && S.good && S.pure < 60 ? 'forgo' : null; if (!m && S.onward && J[S.onward]) m = S.onward; const free = m
      const dawn = () => { let c = ''; for (let k = 0; k < best.genes.length && best.snap[k][0] < 43200; k++) c += JSON.stringify(C(best.genes[k])); return c }; let sig = null; if (m !== 'afresh' && S.n % 5 === 4 && !((S.still.get(sig = dawn()) || 0) > 3)) m = 'outset'      // a fifth of the pieces for the first hours, until four tries (another length each) found nothing for them
      if (m !== 'afresh' && this.T.step && S.swept !== best.genes) { S.swept = best.genes; const n = this.litter(best); if (n > (S.crumbs || 0)) m = 'defer'; else S.crumbs = n }      // new small steps for much later go to where they are used
      if (m !== 'afresh' && this.T.step && S.tiny !== undefined && S.dust !== best.genes) { S.dust = best.genes; if (this.grit(best) > S.tiny + 2) m = 'clearing' }      // and new tiny ones into others (outset brings the beginning of another plan)
      if (m !== 'afresh' && S.lean !== best.genes) { S.lean = best.genes; const w = this.spilt(best); if (w > 0.002 * best.T && w > 1.2 * (S.waste || 0)) m = 'excess' }      // what the plan gathers for nothing goes at once: other changes only make it look as if it was needed
      while (!m && S.first.length) { if (S.first[0] !== 'outset' && J[S.first[0]] && left < 0.6 * Math.min(secs, J[S.first[0]][0])) break; const x = S.first.shift(); if (x === 'outset' || x === 'clearing' || l.some(y => y[0] === x)) m = x } if (!m) { if (!l.length) m = 'anneal'; else if (R.next() < 0.2) m = R.of(l)[0]; else { let x = R.next() * l.reduce((s, [, [g, c]]) => s + g / c, 0); for (const [n, [g, c]] of l) if ((x -= g / c) <= 0 || !m) { m = n; if (x <= 0) break } } }
      if (herbs) { m = 'sow'; this.gleaned_ = best.T } const d = Math.min(J[m][0], left), due = this.due; let p; this.due = Math.min(due || Infinity, t + 3000 * d + 2000); const now0 = best; try { p = this.attempt(m, now0, () => J[m][1](now0, d)) } finally { this.due = due } const w = this.score(p), u = (Date.now() - t) / 1000, e = S.jobs.get(m) || [0, 1], gain = w < was - 1e-6 ? Math.log(was / w) : 0, c = S.count[m] ||= [0, 0, 0]; S.n++; { const g = gain / Math.max(0.5, u); const on = S.onward && m !== free; if (!on) { S.row = S.last === m ? (S.row || 0) + 1 : 1; S.last = m } if (!on) S.onward = m !== 'clearing' && m !== 'defer' && m !== 'afresh' && u > 0.7 * d && g > 1e-4 && g > 1.5 * (S.pace || 0) && S.row < 4 ? m : null; S.pace = 0.8 * (S.pace || 0) + 0.2 * g }      // (on: something forced came in between, the good one has its turn after it)
      if (m === 'bounded') { if (p !== best) { best = p; c[2] += 1e-9 } } else if (m === 'clearing') { if (p !== best) { best = p; base = here(p); S.debt = 0; this.led = true } S.tiny = this.grit(best); S.dust = best.genes } else if (m === 'outset') { if (this.outs.ok && p !== best) { best = p = this.defer(p, 4); if (all(p) < base.v + (this.outs.cap || 0)) { base = here(p); this.led = true } } else { sig ??= dawn(); S.still.set(sig, (S.still.get(sig) || 0) + 1); if (S.still.size > 40) S.still.delete(S.still.keys().next().value) } } else if (gain) best = p;  e[0] = e[0] * 0.6 + gain + 2e-6; e[1] = e[1] * 0.6 + Math.max(0.1, u); c[0]++; c[1] += u; c[2] += gain; if (m === 'forgo') { S.pure = (S.pure || 0) + u; S.good = gain > 1e-3 } if (m === 'omit') { S.spared = (S.spared || 0) + u } if (m === 'excess') { S.waste = this.spilt(best); S.lean = best.genes } if (m === 'defer') { S.crumbs = this.litter(best); S.swept = best.genes }      // (for single things until it has looked at every block, in between other work)
     
      if (!gain && (m === 'forgo' ? !S.rest : m !== 'anneal' && m !== 'front' && m !== 'outset' && m !== 'clearing' && m !== 'afresh' && u < 0.8 * d)) S.out.set(m, was); if (log && gain) console.log('  ', m, (was / 3600).toFixed(2), '->', (w / 3600).toFixed(2), u.toFixed(1) + ' s')
      const v = all(best); if (v < base.v + 1) { base = here(best, v); S.debt = 0 } else if (best !== base.p && (S.debt = (S.debt || 0) + u) > 60) { best = go(base); S.debt = 0 }      // (what the search did not get back within a minute is given up)
    } S.line = best === base.p ? null : here(best); S.base = base; return go(base)
  }
  /* A line of its own beside a long plan that was made from a stored one: from the start (race), then polished like any other plan, with a state of its own. For one thing in a running game it ends up shorter now and then, by up to a fifth: the stored plan trains for a lot that this character gets by without.
     Called again and again with pieces of time. It is given up when it stays far behind (over 3 times as long as the best plan after 40 s, 1.8 after 80 s, 1.25 after 120 s, or not ahead after 200 s). Once it is ahead it is the best plan, and the one before goes on as a side line of it */
  afresh(best, secs) {
    const S = this.fresher ||= { p: null, t: 0, out: false, won: false, lines: null, mill: null, slots: null }, t0 = Date.now(); if (S.out) return best; const own = [this.lines, this.mill, this.slotsBy, this.least_, this.leap_, this.loot], win = this.win; [this.lines, this.mill, this.slotsBy, this.least_, this.leap_, this.loot] = [S.lines, S.mill, S.slots, S.least, S.leap, S.loot ?? this.loot]
    try { if (!S.p) S.p = this.race(Math.max(20, 2.5 * secs), 400); else S.p = S.p.genes.length > 300 ? this.grind(S.p, secs) : this.strive(S.p, secs) } finally { [S.lines, S.mill, S.slots, S.least, S.leap, S.loot] = [this.lines, this.mill, this.slotsBy, this.least_, this.leap_, this.loot]; [this.lines, this.mill, this.slotsBy, this.least_, this.leap_, this.loot] = own; this.win = win }
    S.t += (Date.now() - t0) / 1000; if (!S.p) { S.out = true; return best } const by = this.score(S.p) / this.score(best); S.by = by
    if (by < 1 - 1e-4) { S.out = S.won = true; [this.lines, this.slotsBy, this.least_, this.leap_, this.loot] = [S.lines, S.slots, S.least, S.leap, S.loot]; this.offer().side.push({ p: best, n: 'was', t: 8, s: this.score(best) }); return S.p } if (by > 3 && S.t > 40 || by > 1.8 && S.t > 80 || by > 1.25 && S.t > 120 || S.t > 200) S.out = true; return best
  }
  /* many different starts, short annealing, the better half goes on with twice the time (successive halving) */
  race(secs, tries = 400, max = 24) {
    const t0 = Date.now(), L = []; while (L.length < max && (Date.now() - t0 < secs * 200 || Date.now() - t0 < secs * (L.length ? 600 : 850) && L.length < 2)) { this.temp = [4, 2, 8][L.length % 3]; const p = this.fitted([], L.length > 3 ? 4 * Math.min(...L.map(q => q.T)) : Infinity, tries); if (p) L.push(this.cutback(p, secs * 0.04, 0.03)); else if (!L.length) tries = Math.min(3000, tries * 1.5) }      // long chains need more repairs
    this.temp = 4; if (!L.length) return null
    if (!this.noPress) L.sort((a, b) => this.score(a) - this.score(b)).slice(0, 2).forEach((p, i) => { L[i] = this.press(p, secs * 0.12) })
    let l = L; const mid = l.reduce((s, p) => s + p.genes.length, 0) / l.length, rounds = Math.max(1, Math.ceil(Math.log2(l.length)) + 1), rest = (secs - (Date.now() - t0) / 1000) * (this.noHoist ? 1 : Math.min(0.85, Math.max(0.6, 0.45 + mid / 250))), each = Math.max(0.5, rest) / rounds
    for (let r = 0; r < rounds; r++) { l = l.map(p => this.anneal(p, each / l.length, r === rounds - 1 ? 0.02 : 0.04)).sort((a, b) => this.score(a) - this.score(b)); if (l.length > 1) l = l.slice(0, Math.ceil(l.length / 2)) }
    if (this.noHoist) return l[0]; const left = () => Math.max(0.05, secs - (Date.now() - t0) / 1000); if (!this.noTidy) l[0] = this.tidy(l[0], left() * 0.4); return this.hoist(this.anneal(this.hoist(l[0], left() * 0.5), left() * 0.7, 0.01), left())      // the bonuses of the best one as early as they pay (noHoist: without that, to compare)
  }
}
module.exports = { Search, edits, gist }
if (require.main === module) {
  const T = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'tables.json'))), { Conv } = require('./convert.js'), C = new Conv(T), g = process.argv[2], secs = +process.argv[3] || 20
  let t = Date.now(); const P = new Search(T, T.goals[g], +process.argv[4] || 1); console.log('estimate', Date.now() - t, 'ms'); t = Date.now(); let p = process.env.RACE ? P.race(secs / 2) : P.begin(12, 20); console.log('start', p ? (p.T / 3600).toFixed(4) : P.why, p && p.genes.length, Date.now() - t, 'ms')
  if (p) { p = P.anneal(p, secs, 0.03, secs / 5); console.log(g, (p.T / 3600).toFixed(4), 'h', P.tries, 'tries', P.steps, 'steps', JSON.stringify(P.stat_)); if (process.argv[5]) for (const [k, x] of p.genes.entries()) console.log((p.snap[k][0] / 3600).toFixed(3), JSON.stringify(C.to(x)), (p.snap[k + 1][0] - p.snap[k][0]).toFixed(0)) }
}
