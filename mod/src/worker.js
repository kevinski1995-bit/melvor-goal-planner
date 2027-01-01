'use strict'
/* Background thread of the mod: takes a snapshot of the character and a list of goals, returns plans as display blocks.
   First a rough plan within seconds (from the shipped seed plans or a fresh start), then better ones until the time budget is used up.
   The planner itself is js/core.js, planner.js, search.js, convert.js of this repository, bundled by build.js; nothing of it is changed here. */
const { Core, Short, MODEL, intern } = require('./core.js'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), { withOwn, withKills, withTasks, real } = require('./own.js')
let T = null, C = null, seeds = {}, ix = null, run = 0, fresh = null, mine = '', mates = []
const pause = () => new Promise(r => setTimeout(r, 0)), send = m => self.postMessage(m)
const SEED = { 'melvorD:Attack': 'att', 'melvorD:Strength': 'str', 'melvorD:Defence': 'def', 'melvorD:Hitpoints': 'hp', 'melvorD:Ranged': 'range', 'melvorD:Magic': 'magic', 'melvorD:Prayer': 'pray', 'melvorD:Slayer': 'slay', 'melvorD:Mining': 'mine', 'melvorD:Smithing': 'smith', 'melvorD:Cooking': 'cook', 'melvorD:Firemaking': 'fire', 'melvorD:Fletching': 'fletch', 'melvorD:Crafting': 'craft', 'melvorD:Runecrafting': 'rune', 'melvorD:Herblore': 'herb', 'melvorD:Agility': 'agi', 'melvorD:Astrology': 'astro', 'melvorD:Summoning': 'summ', 'melvorD:Fishing': 'fish', 'melvorD:Thieving': 'thiev', 'melvorD:Woodcutting': 'wc' }

/* Search with one more kind of goal: owning an upgrade (shop, agility obstacle, constellation) */
let RESERVE = 1.4
const reserve = x => { if (x !== RESERVE && T.reg) T.reg.fights = {}; RESERVE = x }      // fights that were worked out with another one do not count any more
const NEVER = { reqs: [[0, 0, Infinity]], out: [[-1, 0]] }
/* how much stardust can still be of use is what the page says (T.most): without limit as long as there is a star to buy */
const DUST = ['melvorF:Stardust', 'melvorF:Golden_Stardust']
class GoalSearch extends Search {
  slots(st) { return super.slots(st) + (this.extra || 0) }
  adopt(genes, secs, fixes, alt) { this.until = Date.now() + Math.max(20, 3 * secs) * 1000; this.brisk = true; this.home = this.start_; try { return super.adopt(genes, secs, fixes, alt) } finally { this.until = 0; this.brisk = false } }
  repair(pl, limit, from, fixes, fresh = false) { const ok = super.repair(pl, limit, from, fixes, this.brisk ? false : fresh); const f = this.show; if (ok && f && this.start_ === this.home) { this.show = null; try { f(pl) } finally { this.show = f } } return ok }      // show: what adopt has so far, for the display
  fightsOf(S, a, kind) { return this.T.tiers[a.key] ? super.fightsOf(S, a, kind) : [] }      // fights that the running game does not have
  tier(st, key) { return this.T.tiers[key] ? super.tier(st, key) : NEVER }      // an action that the running game does not have
  /* only GP are wanted: then every step is one for GP and leaves the stock alone */
  get coin() { const g = this.goal; return g.gp > 0 && !g.xp.length && !g.items.length && !g.mxp.length && !g.own.length }
  apart(g) { return !!g && this.coin || super.apart(g) }
  do(z, u, x) { if (u && u[0] === 'mxp' && u[2] > this.X(99)) u = ['mxp', u[1], this.X(99)]; const g = super.do(z, u, x); if (this.coin) g.h = 1; return g }
  /* food for a dungeon with a reserve: the planner knows the average damage, and a run that ends without food is lost as a whole */
  delve(...l) { const o = super.delve(...l); if (o) o.need *= RESERVE; return o }
  /* one more change for the search: the same product by another of its recipes (other logs for a tablet), and what only served the old one goes at once. In two steps the plan would first get longer, which hardly ever is accepted */
  mutate(p) { const z = this.change(p); if (z && this.memo && this.known(z[1].genes)) { this.skips++; return null } return z }
  /* plans that have been tried before are left out (after a second try: the repair of a plan has a random part). A plan is known by a check sum of its steps; two halves, so that the older one can be dropped when it gets too much */
  known(genes) {
    let a = 7, b = 11; for (const x of genes) { let h = this.marked.get(x); if (h === undefined) { const t = JSON.stringify(x); h = 5381; for (let i = 0; i < t.length; i++) h = Math.imul(h, 33) ^ t.charCodeAt(i); this.marked.set(x, h) } a = Math.imul(a ^ h, 16777619); b = Math.imul(b, 31) + h | 0 }
    const k = (a >>> 0) * 2097152 + (b >>> 11), n = (this.memo.get(k) || this.before.get(k) || 0) + 1; this.memo.set(k, n); if (this.memo.size > 150000) { this.before = this.memo; this.memo = new Map() } return n > 2
  }
  remember() { this.memo = new Map(); this.before = new Map(); this.marked = new WeakMap(); this.skips = 0 }
  /* a plan some way off: changes in a row that may each make it longer, up to `slack` in all */
  away(p, n, slack, secs) { const end = Date.now() + secs * 1000, lim = p.T * (1 + slack); let c = p; while (n > 0 && Date.now() < end) { const z = this.mutate(c); if (!z) continue; const [m, q, k] = z; if (this.repair(q, lim, Math.min(k, q.snap.length - 1), m === 'ruin' || m === 'style' ? 60 : 25)) { c = q; n-- } } return c }
  change(p) {
    if (this.rng.next() > 0.06) return super.mutate(p); if (!this.kin) { this.kin = new Map(); for (const key in this.T.tiers) { const a = this.T.acts[this.T.tiers[key][0]]; if (a.kind !== 'artisan') continue; const l = this.kin.get(a.id); if (l) l.push(key); else this.kin.set(a.id, [key]) } }
    const g = p.genes, l = []; g.forEach((x, k) => { if (x.k === 'do' && x.a !== 'AGI') { const o = this.kin.get(this.act(x.a).id); if (o && o.length > 1) l.push(k) } }); if (!l.length) return super.mutate(p)
    const k = this.rng.of(l), x = g[k], a = this.act(x.a), one = this.rng.next() < 0.3, b = this.rng.of(this.kin.get(a.id).filter(y => y !== x.a)), q = this.clone(p), h = q.genes, was = new Set(a.inp.map(z => z[0])); this.act(b).inp.forEach(z => was.delete(z[0]))
    g.forEach((y, i) => { if (i === k || !one && y.k === 'do' && y.a === x.a) h[i] = { ...y, a: b } }); let f = h.findIndex((y, i) => y !== g[i] && y.a !== g[i].a); if (f < 0) f = k
    return ['recipe', q, Math.min(f, this.prune(p, h, i => was.has(i)))]
  }
  most_(st) { const G = this.goal, gp = G.gp; G.gp = 0; try { return super.done(st) } finally { G.gp = gp } }      // everything but the GP and the purchases
  /* what this character can ever get to, whatever it costs: sets of items, skills, masteries, upgrades. Steps that need something out of these sets are never possible (Farming and Township are not planned, items of past events have no source) */
  realm(st) {
    if (this.realm_) return this.realm_; const T = this.T, I = new Set(), S = new Set(), M = new Set(), B = new Set(); st.items.forEach((q, i) => { if (q > 0) I.add(i) }); st.own.forEach((q, g) => { if (q) B.add(g) }); this.sources(this.live(st), 'gp', 0)
    const ok = q => this.has(st, q) || (q[0] === 0 ? S.has(q[1]) : q[0] === 1 ? M.has(q[1]) : q[0] === 2 ? I.has(q[1]) : q[0] === 3 ? T.fam[q[1]].skills.some(s => S.has(s)) : q[0] === 4 ? B.has(q[1]) : q[0] === 5 ? S.has(q[1]) : false), L = this.keys.flatMap(k => T.tiers[k]).map(n => T.acts[n]), on = new Set(), no = { ok, I, S, M, B, on }
    const obst = new Map(T.boosts.map((b, g) => [T.obs[g] === undefined ? null : T.acts[T.obs[g]], g])), can = a => obst.has(a) ? B.has(obst.get(a)) : a.reqs.every(ok) && (a.inp || []).every(z => I.has(z[0])), add = (s, x) => { if (x >= 0 && !s.has(x)) { s.add(x); more = true } }; let more = true, late = !(T.jobs || []).length; no.gift = new Map()
    while (more || !late) {
      if (!more) { late = true; const had = new Set(I); T.jobs.forEach(g => { for (const [i] of T.boosts[g].give) if (!had.has(i)) no.gift.set(i, 0) }) }
      more = false; for (const a of L) if (!on.has(a) && can(a)) { on.add(a); more = true; add(S, a.skill); if (a.m >= 0) add(M, a.m); if (a.kind === 'combat') { for (const z of T.styles[a.style].gain) add(S, z[0]); add(S, this.HP); if (a.slayer) add(S, this.SLAY) } for (const z of a.out || []) add(I, z[0]); add(I, a.perfect) }
      for (const [a, g] of obst) if (a && !on.has(a) && B.has(g)) { on.add(a); add(S, this.AGI); add(M, a.m) } if ([...I].some(i => this.bonePt[i] > 0)) add(S, this.PRAY)
      for (const m of [this.byItem, new Map([...this.src_.item].map(([i, l]) => [i, l.map(z => z[0])]))]) for (const [i, l] of m) if (!I.has(i) && l.some(a => on.has(a))) add(I, i)
      for (const [s, l] of Object.entries(T.petOf || {})) if (S.has(+s)) for (const z of l) add(I, z.i)
      T.mskill.forEach((s, m) => { if (S.has(s) && L.some(a => a.skill === s && a.m >= 0 && on.has(a)) || s === this.AGI && [...obst].some(([a, g]) => a && B.has(g))) add(M, m) })      // paid from the mastery pool, whatever the action itself asks for
      for (const z of T.shop) if (!I.has(z[0]) && z[3].every(ok) && z[4].every(y => I.has(y[0]))) add(I, z[0]); for (const [i, l] of T.open) if (I.has(i)) for (const z of l) add(I, z[0]); for (const z of T.gloves) if ((z[3] || []).every?.(ok) ?? true) add(I, z[0])
      if (late) for (const g of T.jobs || []) if (B.has(g)) for (const [i] of T.boosts[g].give) add(I, i)
      T.boosts.forEach((b, g) => { if (!B.has(g) && b.kind !== 'auto' && (b.ok || b.kind === 'astro') && b.reqs.every(ok) && b.cost.every(z => I.has(z[0])) && b.anc.every(x => B.has(x))) add(B, g) })
    }
    for (const i of no.gift.keys()) no.gift.set(i, (T.jobs || []).reduce((t, g) => t + (B.has(g) && !st.own[g] ? T.boosts[g].give.reduce((q, z) => q + (z[0] === i ? z[1] : 0), 0) : 0), 0))
    /* goals: having a few pieces is no way to more of them */
    no.more = i => this.keys.length > 0 && ((no.gift.get(i) || 0) > 0 || [...on].some(a => (a.out || []).some(z => z[0] === i) || a.perfect === i) || [this.byItem, new Map([...this.src_.item].map(([k, l]) => [k, l.map(z => z[0])]))].some(m => (m.get(i) || []).some(a => on.has(a))) || !(st.items[i] > 0) || T.shop.some(z => z[0] === i && z[3].every(ok) && z[4].every(y => I.has(y[0]))) || T.open.some(([k, l]) => I.has(k) && l.some(z => z[0] === i)))
    return this.realm_ = no
  }
  /* dungeons that the goal leads through: they bring an item or are asked for by something on the way. this.trades: skills that need a high level or mastery for it, the highest first */
  dungeons() {
    const T = this.T, G = this.goal, o = new Set(), seen = new Set(), l = [...G.items.map(z => [2, z[0], 0]), ...G.own.map(g => [4, g, 0])]; this.realm(this.start_); const sk = new Map(), learn = (s, x) => { if (x >= this.X(70) && this.start_.xp[s] < x) sk.set(s, Math.max(sk.get(s) || 0, x)) }; for (const [m, x] of G.mxp) learn(T.mskill[m], x); for (const [s, x] of G.xp) learn(s, x)
    const add = (q, d) => { if (q[0] === 0) learn(q[1], q[2]); else if (q[0] === 1) learn(T.mskill[q[1]], q[2]); if ((q[0] === 2 || q[0] === 4) && !this.has(this.start_, [q[0], q[1], 1])) l.push([q[0], q[1], d]) }
    for (let n = 0; n < l.length && n < 400; n++) {
      const [t, i, d] = l[n], id = t + '|' + i; if (seen.has(id) || d > 5) continue; seen.add(id)
      if (t === 4) { const b = T.boosts[i]; b.reqs.forEach(q => add(q, d + 1)); b.cost.forEach(z => add([2, z[0]], d + 1)); b.anc.forEach(g => add([4, g], d + 1)); continue }
      const acts = [...this.makers(i), ...this.byItem.get(i) || []]; if (acts.length && acts.every(a => a.dung !== undefined)) for (const a of acts) o.add('dung_' + T.dung[a.dung].id.split(/[:/]/)[1]); const free = acts.some(a => a.dung === undefined && a.tasks === undefined && a.reqs.every(q => q[0] < 2)); if (free) continue      // a plain way is there
      for (const a of acts) { a.reqs.forEach(q => add(q, d + 1)); (a.inp || []).forEach(z => add([2, z[0]], d + 1)) } for (const z of T.shop) if (z[0] === i) { z[3].forEach(q => add(q, d + 1)); z[4].forEach(y => add([2, y[0]], d + 1)) } for (const [c, m] of T.open) if (m.some(z => z[0] === i)) add([2, c], d + 1)
    } this.trades = [...sk].sort((x, y) => y[1] - x[1]).map(z => z[0]); return [...o]
  }
  /* Tasks of the town whose reward makes the plan shorter. First each one is put at the start as a present: what the plan saves with it is the most that it can be worth (win), and what is missing for it costs about `lose`. The best are tried as they are, at the places
     where they can help, and where one saves much also with a plan of its own from the start: the steps that led to the same thing by another way are gone then. In pieces: goes on where it stopped; it begins anew when the plan has become clearly shorter */
  chores(p, secs) {
    const T = this.T, J = T.jobs; if (!J || !J.length || !(p.snap.length > p.genes.length)) return p; const end = Date.now() + secs * 1000, C = this.chores_ ||= { todo: null, best: null, T: Infinity }; if (!C.todo && !(p.T < 0.93 * C.T)) return p; if (!C.todo) { const q = this.cutback(p, Math.min(2, 0.3 * secs)); if (q && this.score(q) < this.score(p)) p = q } const N = p.genes.length, S = p.snap, slim = (q, s) => (q.genes.length > 1 ? this.cutback(q, s) : q), each = Math.min(1.5, 0.3 + N / 200)
    if (!C.todo) {
      C.T = p.T; const top = new Float64Array(this.nI), want = new Map(this.goal.items.map(z => [z[0], Math.max(1, z[1] - S[0][1].items[z[0]])])), last = S[N][1], has = new Set(p.genes.filter(x => x.k === 'buy').map(x => x.g)), wear = new Set(T.eq.map(e => e.i)); this.estimate(S[0][1]); this.sources(this.live(S[0][1]), 'gp', 0)
      for (let k = 0; k <= N; k++) { const a = S[k][1].items; for (let i = 0; i < top.length; i++) if (a[i] > top[i]) top[i] = a[i] } for (let k = 0; k < N; k++) { const a = S[k][1].items, b = S[k + 1][1].items; for (let i = 0; i < top.length; i++) if (a[i] > b[i] + 1e-9) want.set(i, (want.get(i) || 0) + a[i] - b[i]) } const cash = p.genes.some(x => x.k === 'do' && this.earns(x.u)), use = i => want.has(i) || wear.has(i) && !(top[i] >= 1)
      C.todo = []; C.best = []; const L = J.filter(g => { const b = T.boosts[g]; return !has.has(g) && !this.start_.own[g] && b.ok && (cash && b.gain > 0 || b.give.some(([i]) => use(i) || T.open.some(([c, l]) => c === i && l.some(z => use(z[0]))))) }); for (const g of L) { const b = T.boosts[g]
        let lose = 5; for (const [i, q] of b.cost) lose += Math.max(0, q - top[i]) * this.each_(i); for (const [t, i, q] of b.reqs) if (t === 2) lose += Math.max(0, q - top[i]) * this.unit(i); else if (t === 0 && last.xp[i] < q) lose += this.train_t(last, i, q); let hope = 0; const worth = (i, q) => { if (want.has(i)) hope += Math.min(q, want.get(i)) * Math.min(1e6, this.unit(i)) }; for (const [i, q] of b.give) { worth(i, q); for (const [c, l] of T.open) if (c === i) for (const [j, x] of l) worth(j, q * x) } if (lose < p.T) C.todo.push([lose, g, hope + (cash ? b.gain * this.cg : 0) - lose]) } C.todo.sort((x, y) => y[2] - x[2]); C.todo.length = Math.min(C.todo.length, N > 80 ? 20 : 40)
      const free = [], at = p.genes.findIndex(x => !(x.k === 'buy' && J.includes(x.g))), st = S[Math.max(0, at)][1], have = Float64Array.from(st.items); for (let old = -1; old < free.length;) { old = free.length; for (const g of L) { const b = T.boosts[g]; if (free.includes(g) || b.cost.length && !(Math.max((cash ? b.gain * this.cg : 0), ...C.todo.map(z => z[1] === g ? z[2] : 0)) > 120) || !b.cost.every(([i, q]) => have[i] >= q && !want.has(i)) || !b.reqs.every(y => y[0] === 2 ? have[y[1]] >= y[2] : this.has(st, y))) continue; free.push(g); for (const [i, q] of b.cost) have[i] -= q; for (const [i, q] of b.give) have[i] += q } } if (free.length) { let q = this.clone(p); q.genes.splice(Math.max(0, at), 0, ...free.map(g => ({ k: 'buy', g }))); if (this.repair(q, p.T, 0, 40) && this.score(q = slim(q, 2 * each)) < this.score(p) - 1) { p = q; C.T = p.T; this.gain_ = true; C.todo = C.todo.filter(z => !free.includes(z[1])) } }      // (what can be handed in now and takes nothing that the plan uses: all at once, one can bring what the next one asks for. For next to nothing no items are given away)
    }
    const much = this.lengthy(p) ? 0.01 : 0.1; let big = C.best.some(z => z[0] > much * p.T); while (C.todo.length && !big && Date.now() < end) {
      const [lose, g] = C.todo.shift(), b = T.boosts[g], { cost, reqs } = b; if (p.genes.some(x => x.k === 'buy' && x.g === g)) continue; let q = this.clone(p); q.genes.unshift({ k: 'buy', g }); this.usesOf.clear(); b.cost = []; b.reqs = []; try { if (this.repair(q, p.T, 0, 40)) q = slim(q, each); else q = null } finally { b.cost = cost; b.reqs = reqs; this.usesOf.clear() }
      const win = q ? p.T - q.T : 0; if (win > 5 && win > 0.5 * lose) { C.best.push([win - lose, g, win]); big = win - lose > much * p.T }
    } C.best.sort((x, y) => x[0] - y[0])
    while ((big || !C.todo.length) && C.best.length && Date.now() < end) {
      const [, g, win] = C.best.pop(); big = false; const b = T.boosts[g]; if (p.genes.some(x => x.k === 'buy' && x.g === g)) continue; let best = null; const n = p.genes.length, take = q => { if (q && this.score(q) < this.score(best || p) - 1) best = q }, all = k => { const s = p.snap[k][1]; return b.reqs.every(z => this.has(s, z)) && b.cost.every(z => s.items[z[0]] >= z[1] - 1e-9) }; let k0 = 0; while (k0 < n && !all(k0)) k0++
      const at = new Set([0]); if (k0 < n) at.add(k0); for (let k = 0; k < n && at.size < 4; k++) { const x = p.genes[k]; if (x.k === 'do' && (b.gain > 0 && this.earns(x.u) || x.u[0] === 'have' && b.give.some(z => z[0] === x.u[1]))) { at.add(k); break } }
      for (const k of at) { const q = this.clone(p); q.genes.splice(k, 0, { k: 'buy', g }); if (this.repair(q, p.T + win, k, 40)) take(slim(q, each)) }
      if (win > 0.1 * p.T) for (let z = 0; z < 3; z++) { const q = this.plan([{ k: 'buy', g }]), was = this.until; this.until = Date.now() + 1000 * Math.max(2, 2 * each); if (this.repair(q, 1.2 * p.T, 0, 300)) take(slim(q, each)); this.until = was }
      if (best) { const c = this.plan(this.clean(best)); p = this.repair(c, best.T * 1.001 + 1, 0, 20) && this.score(c) <= this.score(best) ? c : best; this.gain_ = true; for (const z of C.best) z[0] *= 0.999 }
    } if (!C.todo.length && !C.best.length) C.todo = null; return p
  }
  /* a long plan gains far more from better steps than from rewards. So after the first look the tasks get a tenth of the time there, and still less as long as much is trained on purpose (tablets in the other steps bring that by the way) */
  duties(p, secs, least) { const C = this.chores_, long = C && C.T < Infinity && this.lengthy(p); if (long && (C.used || 0) > (this.drilled(p) > 0.1 ? 0.03 : 0.1) * (C.all = (C.all || 0) + secs)) return p; const t = Date.now(); p = this.chores(p, Math.max(least, 0.3 * secs)); if (long) C.used = (C.used || 0) + (Date.now() - t) / 1000; return p }
  strive(p, secs, ...a) { return super.strive(this.duties(p, secs, 1), secs, ...a) }
  grind(p, secs, ...a) { return super.grind(this.duties(p, secs, 2), secs, ...a) }
  /* tools, upgrades and constellations as early as they pay: each purchase is tried at the places from where its levels are reached on; what is missing for it (GP, material) is earned right before. The change stays when the whole plan gets shorter. In pieces: goes on where it stopped (this.turn) */
  early(p, secs) {
    p = this.chores(p, 0.4 * secs)
    const T = this.T, end = Date.now() + secs * 1000, all = T.boosts.map((b, g) => g).filter(g => T.boosts[g].ok && T.boosts[g].kind !== 'auto' && T.boosts[g].kind !== 'pet' && !T.boosts[g].give), when = p => { const m = new Map(); p.logs.forEach((l, k) => { for (const z of l) if (z[0] === 'buy' && !m.has(z[1])) m.set(z[1], k) }); return m }
    let at = when(p); const list = () => { const own = [...at.keys()], shop = all.filter(g => T.boosts[g].kind === 'shop' && !at.has(g)); return [...own.sort((a, b) => T.boosts[b].gp - T.boosts[a].gp), ...shop] }
    if (!this.turn || !this.turn.length) this.turn = list()
    while (this.turn.length && Date.now() < end) {
      const g = this.turn.shift(), b = T.boosts[g], last = at.has(g) ? at.get(g) : p.genes.length, ks = []; if (this.start_.own[g] || this.obstSlot && this.obstSlot[g] >= 0 && !at.has(g)) continue
      for (let k = 0; k < last; k++) { const s = p.snap[k][1]; if (p.genes[k].k === 'do' && b.reqs.every(q => q[0] > 1 || this.has(s, q)) && b.anc.every(x => s.own[x] || T.boosts[x].reqs.every(q => q[0] > 1 || this.has(s, q)))) ks.push(k) }
      const pick = ks.length > 6 ? [0, 1, 2, 4, 7, 11].map(n => ks[Math.floor(n * (ks.length - 1) / 11)]) : ks; let hit = false
      for (const k of new Set(pick)) {
        if (Date.now() > end) break; const q = this.clone(p); q.genes.splice(k, 0, { k: 'buy', g }); if (!this.repair(q, p.T, k, 25) || !(this.score(q) < this.score(p) - 1e-3)) continue
        const c = this.plan(this.clean(q)); p = this.repair(c, q.T * 1.001 + 1, 0, 20) && this.score(c) <= this.score(q) ? c : q; hit = true; break
      }
      if (hit) { at = when(p); this.gain_ = true }
    }
    return p
  }
  /* steps with the same action one after the other: one step where that takes no longer (they are left over from the search, which splits steps to try something in between) */
  glue(p, secs = 2) { const due = this.due; this.due = Math.min(due || Infinity, Date.now() + 1000 * secs); try { return this.glue_(p, secs) } finally { this.due = due } }
  glue_(p, secs) {
    const end = Date.now() + secs * 1000; for (let k = p.genes.length - 2; k >= 0 && Date.now() < end; k--) {
      const x = p.genes[k], y = p.genes[k + 1]; if (x.k !== 'do' || !y || y.k !== 'do' || x.a !== y.a || x.a === 'AGI' || !x.h !== !y.h) continue
      for (const c of x.c === y.c ? [y] : [y, { ...y, c: x.c }]) { const q = this.clone(p); q.genes.splice(k, 2, c); if (this.repair(q, p.T * (1 + 1e-6) + 0.5, k, 3) && this.score(q) <= this.score(p) * (1 + 1e-6) + 0.5) { p = q; break } }
    } return p
  }
  /* the reason why something is out of reach: the chain of what is missing, down to the thing that has no source at all. null: it can be reached */
  lacks(st, only) {
    const R = this.realm(st), once = q => q[2] > 1 && (this.glove.has(q[1]) || /(_Skillcape|Cape_of_Completion)$/.test(this.T.items[q[1]]))      // the shop sells it one time only; more gloves are more charges for the one pair
    const gift = q => { const n = R.gift.get(q[1]); return n > 0 && q[2] > st.items[q[1]] + n ? Math.floor(st.items[q[1]] + n) : -1 }
    const spent = q => q[0] === 2 && (gift(q) >= 0 || q[2] - st.items[q[1]] > this.brewable(st, q[1])[0] || once(q))
    const T = this.T, G = this.goal, name = q => q[0] === 2 ? ['item', T.items[q[1]]] : q[0] === 0 || q[0] === 5 ? ['skill', T.skills[q[1]]] : q[0] === 1 ? ['mastery', T.mids[q[1]]] : q[0] === 3 ? ['mark', T.marks[q[1]]] : q[0] === 4 ? ['own', T.boosts[q[1]].key] : ['never', '']
    const w = only || [...G.items.map(z => [2, z[0], z[1]]), ...G.xp.map(z => [0, ...z]), ...G.mxp.map(z => [1, ...z]), ...G.own.map(g => [4, g])].find(q => !R.ok(q) || q[0] === 2 && !this.has(st, q) && (!R.more(q[1]) || spent(q))); if (!w) return null; if (spent(w)) return Object.assign([name(w)], { most: gift(w) >= 0 ? gift(w) : once(w) ? 1 : Math.floor(st.items[w[1]] + this.brewable(st, w[1])[0]) })
    const seen = new Set(), down = q => {      // the shortest chain
      const id = q[0] + '|' + q[1]; if (seen.has(id)) return null; seen.add(id); const ways = []
      const act = a => ways.push([...a.reqs, ...(a.inp || []).map(z => [2, z[0], z[1]])]); if (q[0] === 2) { for (const a of new Set([...this.makers(q[1]), ...(this.byItem.get(q[1]) || [])])) act(a); for (const z of T.shop) if (z[0] === q[1]) ways.push([...z[3], ...z[4].map(y => [2, y[0], y[1]])]); for (const [i, l] of T.open) if (l.some(z => z[0] === q[1])) ways.push([[2, i, 1]]); for (const g of T.jobs || []) if (T.boosts[g].give.some(z => z[0] === q[1])) ways.push([...T.boosts[g].reqs, ...T.boosts[g].cost.map(z => [2, z[0], z[1]])]) } else if (q[0] === 1) for (const k of this.keys) for (const n of T.tiers[k]) { if (T.acts[n].m === q[1]) act(T.acts[n]) } else if (q[0] === 4) { const b = T.boosts[q[1]]; if (b.ok || b.kind === 'astro') ways.push([...b.reqs, ...b.cost.map(z => [2, z[0], z[1]]), ...b.anc.map(x => [4, x])]) }
      if (q[0] === 1) T.boosts.forEach((b, g) => { if (T.obs[g] !== undefined && T.acts[T.obs[g]]?.m === q[1]) ways.push([[4, g]]) })      // an obstacle has to be built
      let best = null; for (const l of ways) { const m = l.filter(y => !R.ok(y)); if (!m.length) continue; const c = m.map(y => y[0] === 9 ? [] : down(y)).filter(y => y).sort((x, y) => x.length - y.length)[0]; if (c && (!best || c.length < best.length)) best = c } return [name(q), ...best || []]
    }
    return down(w)
  }
  done(st) { for (const g of this.goal.own) if (!this.gained(st, g)) return false; return super.done(st) }
  fix(pl, z) {
    if (z.kind === 'item' && this.T.jobs && this.T.jobs.length) { const R = this.realm(this.start_); if (R.gift.has(z.what)) { const st = pl.snap[z.k][1], l = this.T.jobs.filter(g => !st.own[g] && !this.noBuy[g] && R.B.has(g) && this.T.boosts[g].give.some(y => y[0] === z.what)); if (!l.length) return null; pl.genes.splice(z.k, 0, { k: 'buy', g: l.length > 1 ? this.rng.of(l) : l[0] }); return z.k } }
    if (this.until && Date.now() > this.until) return null      // mending a long plan stops after a while, then the best plan so far has to do
    if (z.kind === 'mxp' && !this.keys.some(k => this.T.acts[this.T.tiers[k][0]].m === z.what)) return null
    /* what is to be owned is bought before the GP of the goal are earned: a step that runs until the goal is met never ends while a purchase is missing */
    if (z.kind === 'goal' || z.kind === 'no' && pl.genes[z.k]?.u?.[0] === 'goal') { const st = pl.snap[z.k][1], g = this.goal.own.find(g => !st.own[g]); if (g !== undefined && (z.kind === 'no' || this.most_(st))) { pl.genes.splice(z.k, 0, { k: 'buy', g }); return z.k } }
    /* perfect food only comes with some mastery of the dish: ten levels more until there is a chance */
    if (z.kind === 'no') { const x = pl.genes[z.k], a = x && x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'have' ? this.act(x.a) : null; if (a && a.perfect >= 0 && a.perfect === x.u[1]) { const L = this.level(pl.snap[z.k][1].mxp[a.m]); if (L < 99) { pl.genes.splice(z.k, 0, this.mast(a.m, this.X(Math.min(99, Math.floor(L / 10) * 10 + 10)))); return z.k } } }
    return super.fix(pl, z)
  }
}

/* the names of everything in the tables, for look-ups */
function index() { C = new Conv(T); const map = l => new Map(l.map((x, n) => [x, n])); ix = { item: map(T.items), skill: map(T.skills), mast: map(T.mids), mark: map(T.marks), boost: map(T.boosts.map(b => b.key)) } }
async function init(m) {
  fresh = async () => intern(Object.assign(m.tables ? JSON.parse(JSON.stringify(m.tables)) : await (await fetch(m.tablesUrl)).json(), { step: 30 }), false); T = await fresh();      // step: seconds between two steps, S.settle in setup.mjs
  seeds = unpack(m.seeds || (m.seedsUrl ? await (await fetch(m.seedsUrl)).json() : {})); index()
  send({ type: 'meta', model: MODEL, kills: !!withKills, tasks: !!withTasks, extras: (T.extras || []).map(x => x.id), items: T.items, skills: T.skills, marks: T.marks, mids: T.mids.map((id, n) => [id, T.skills[T.mskill[n]]]), boosts: T.boosts.map(b => [b.key, b.kind, b.ok, b.gp]), dungeons: T.dung.map(d => d.id), monsters: [...new Set([...Object.keys(T.mon), ...Object.keys(T.mon).map(real)])], fights: [...new Set([...T.acts.filter(a => a.kind === 'combat' && T.mon[a.mon] && a.dung === undefined).map(a => a.mon), ...Object.values(T.dung).flatMap(d => d.mons.map(z => z[0]))].flatMap(x => [x, real(x)]))], shopItems: T.shop.map(z => T.items[z[0]]), food: T.food.map(f => T.items[f[0]]), bones: T.bonepts.slice().sort((a, b) => b[1] - a[1]).map(z => T.items[z[0]]), chests: T.open.map(z => T.items[z[0]]), mm: Object.fromEntries(new Core(T, { items: [], xp: [], mxp: [] }).mm.map((l, s) => [T.skills[s], l && [...l]])), allSkills: T.goals.all99.xp.map(z => T.skills[z[0]]), levels: T.unlocks.map(l => l.length),
    acts: T.acts.filter(a => a.kind !== 'combat').map(a => [T.skills[a.skill], a.kind, a.id, a.level, a.xp, a.ms]), sell: T.sell, keep: [...new Set([...T.keep, ix.item.get('melvorD:Obsidian_Cape')])].filter(i => i !== undefined), most: [...new Core(T, { items: [], xp: [], mxp: [] }).enough], charges: T.gloves.map(g => T.items[g[0]]), read: T.read.map(i => T.items[i]), crown: T.crown.map(i => T.items[i]), xpt: T.xpt })
}
/* values read from the running game replace those of the tables; the differences are reported */
async function sync(m) {
  const own = [Object.keys(m.own || {}).sort(), m.hunt || [], ...(m.jobs || []).map(x => x.key + +x.asked + [x.cost, x.kills, x.xp].join())].join('|'); if (own !== mine) { T = await fresh(); if (Object.keys(m.own || {}).length) withOwn(T, m.own); if (m.hunt && m.hunt.length) withKills(T, m.hunt); if (withTasks && m.jobs && m.jobs.length) { const un = withTasks(T, m.jobs); if (un.length) console.warn('[Goal Planner] tasks without a way', un) } index(); mine = own }      // consumables from the town that the player has: choices of their own, which have to be in the tables from the start
  let n = 0; const acts = T.acts.filter(a => a.kind !== 'combat'); if (m.most) T.most = m.most
  m.acts.forEach((v, k) => { if (!v) return; const a = acts[k]; for (const [f, x] of [['xp', v[0]], ['ms', v[1]]]) if (x !== null && Math.abs(a[f] - x) > 1e-9) { a[f] = x; n++ } })
  m.sell.forEach((x, i) => { if (x !== null && T.sell[i] !== x) { T.sell[i] = x; n++ } })
  T.items.forEach((x, i) => { if (/_Seeds?$|:Bird_Nest$|:Herb_Sack$/.test(x)) T.sell[i] = 0 })
  { const i = T.items.indexOf('melvorF:Bank_Slot_Token'); if (i >= 0) T.sell[i] = 0 }      // a claimed token is counted as a slot, there is nothing left to sell
  // what this game does not have (demo, locked skills) is taken out of the choice
  const no = { skill: new Set(m.no.skills), act: new Set(m.no.acts), mon: new Set(m.no.monsters), dung: new Set(m.no.dungeons), boost: new Set(m.no.boosts), shop: new Set(m.no.shopItems) }, k = new Map(acts.map((a, x) => [a, x]))
  for (const a of acts) if (a.pair) { const [x, y] = a.pair.map(n => T.acts[n]); a.xp = x.xp + y.xp; a.ms = Math.max(x.ms, y.ms) }
  for (const a of acts) if (a.turns) a.turns = a.turns.filter(b => !no.act.has(k.get(b)))
  if (no.dung.size && [...no.dung].some(d => d.startsWith('melvorF:Impending_Darkness'))) for (const key in T.tiers) if (T.acts[T.tiers[key][0]].event) delete T.tiers[key]
  const gone = a => no.skill.has(T.skills[a.skill]) || a.reqs.some(q => q[0] === 4 && no.boost.has(T.boosts[q[1]].key)) || (a.kind === 'combat' ? T.styles[a.style].gain.some(z => no.skill.has(T.skills[z[0]])) || (a.event ? false : a.dung === undefined ? no.mon.has(a.mon) || a.slayer && no.skill.has('melvorD:Slayer') : no.dung.has(T.dung[a.dung].id)) : no.act.has(k.get(a)))
  for (const key in T.tiers) { const l = T.tiers[key].filter(x => !gone(T.acts[x])); if (l.length) T.tiers[key] = l; else delete T.tiers[key] }
  const train = new Set(Object.values(T.tiers).flat().map(x => T.acts[x].m)), never = q => q[0] === 0 && no.skill.has(T.skills[q[1]]) || q[0] === 1 && !train.has(q[1])
  T.boosts.forEach(b => { if (no.boost.has(b.key) || no.skill.size && b.reqs.some(never)) b.ok = 0 }); T.shop = T.shop.filter((z, x) => !no.shop.has(x)); if (T.packs) T.packs = T.packs.filter(i => T.shop.some(z => z[0] === i))
  if (no.skill.has('melvorD:Summoning')) { T.cfam = []; T.csyn = [] } if (no.skill.has('melvorD:Magic')) { T.auras = []; T.curses = [] } if (no.skill.has('melvorD:Prayer')) T.prayers = []; return n
}
/* which of these items cannot be made from here at all: {id: chain of what is missing} */
function ask(m) {
  T.pools = m.pools; T.found = m.found; T.farm = tilled(m); T.income = m.state && Array.isArray(m.state.income) && m.state.income.length ? m.state.income : null; const p = new GoalSearch(T, goalOf([]), 1, root(new Core(T, goalOf([])), m.state)), st = p.start_, R = p.realm(st), out = {}
  for (const [id, n] of m.items) { const i = ix.item.get(id), q = [2, i, n]; if (i === undefined || p.has(st, q) || R.ok(q) && R.more(i)) continue; out[id] = p.lacks(st, q) || [['item', id]] } send({ type: 'lack', list: out })
}
const tilled = m => m.state && m.state.farm && m.state.farm.on ? m.state.farm : undefined
/* what the plots are to grow for plan p, in the order it is asked for: [[herb, pieces, harvests, seconds until the first of them are needed, step (index in genes)], ..] */
function planted(P, p) {
  if (!P.farm) return { herbs: 'open' }; const l = [], S = p.snap, N = p.genes.length, t0 = S[0][1].hr || 0, out = []; for (let o = S[N][1].fm.o; o; o = o[0]) l.push(o)
  let j = 0; for (const [, i, n, k, , , t] of l.reverse()) { while (j < N - 1 && S[j + 1][0] < t - t0 - 1e-3) j++; const b = out.find(b => b[0] === T.items[i] && b[4] === j); if (b) { b[1] += n; b[2] += k } else out.push([T.items[i], n, k, t - t0, j]) }
  const spare = [...P.flush || []].map(i => T.items[i]); return { ...spare.length ? { spare } : {}, farm: out.map(([i, n, k, t, j]) => [i, Math.ceil(n - 1e-6), k, Math.round(t), j]) }
}
function root(P, s) {
  const st = P.root(); st.xp.fill(0)
  for (const k in s.xp) if (ix.skill.has(k)) st.xp[ix.skill.get(k)] = s.xp[k]
  for (const k in s.mxp) if (ix.mast.has(k)) st.mxp[ix.mast.get(k)] = Math.min(P.X(99), s.mxp[k])
  for (const k in s.pool) if (ix.skill.has(k)) st.pool[ix.skill.get(k)] = s.pool[k]
  for (const k in s.items) if (ix.item.has(k)) st.items[ix.item.get(k)] = s.items[k]
  for (const k in s.marks) if (ix.mark.has(k)) st.marks[ix.mark.get(k)] = s.marks[k]
  for (const k of s.own) if (ix.boost.has(k)) st.own[ix.boost.get(k)] = 1
  /* made for GP (loot) may be sold; steps for GP leave the rest of the stock alone, except what was gathered for them */
  st.free = new Array(P.nI).fill(0); st.hold = new Array(P.nI).fill(0); const loot = s.loot || {}, gath = s.gath || {}
  for (const k in s.items) { const i = ix.item.get(k); if (i !== undefined) { st.free[i] = Math.min(s.items[k], loot[k] || 0); st.hold[i] = Math.max(0, s.items[k] - (loot[k] || 0) - (gath[k] || 0)) } }
  if (s.old) { st.old = new Array(P.nI).fill(0); for (const k in s.items) { const i = ix.item.get(k); if (i !== undefined) st.old[i] = Math.min(s.items[k], s.old[k] || 0) } }      // what was there before the plan keeps its slot, the rest is loot
  st.bank = s.bank || 0; st.bt = new Uint8Array(P.nB); for (const [k, n, on] of s.built || []) if (ix.boost.has(k)) st.bt[ix.boost.get(k)] = (on ? 128 : 0) | Math.min(127, n)
  st.ok = 0; P.relink(st); st.gp = s.gp; return st
}
function goalOf(goals) {
  const X = L => T.xpt[L - 1], xp = new Map(), it = new Map(), mx = new Map(), own = [], fill = new Map(); let gp = 0; const up = (m, k, v) => m.set(k, Math.max(m.get(k) || 0, v)), miss = x => { throw { kind: 'unknown', what: x } }
  const get = (m, k) => m.has(k) ? m.get(k) : miss(k)
  for (const g of goals) switch (g.t) {
    case 'level': up(xp, get(ix.skill, g.skill), X(g.level)); break
    case 'item': up(it, get(ix.item, g.item), g.qty); break
    case 'xp': up(xp, get(ix.skill, g.skill), g.xp); break
    case 'kills': up(it, get(ix.item, 'kills:' + g.monster), g.qty); break
    case 'pool': up(fill, get(ix.skill, g.skill), g.xp); break
    case 'gp': gp = Math.max(gp, g.qty); break
    case 'mastery': up(mx, get(ix.mast, g.action), X(g.level)); break
    case 'dungeon': up(it, get(ix.item, 'cleared:' + g.dungeon), g.qty); break
    case 'own': own.push(get(ix.boost, g.key)); break
    case 'all': for (const [s] of T.goals.all99.xp) up(xp, s, X(g.level)); if (g.mastery) for (const [m, x] of T.goals.all99m.mxp) up(mx, m, x); break
  }
  return { label: '', xp: [...xp], items: [...it], gp, mxp: [...mx], buy: [], lost: [], own, ...(fill.size ? { fill: [...fill] } : {}) }
}
/* the shipped plans are packed as text and read only when one is asked for: all of them as objects would take several hundred MB */
function unpack(l) {
  const E = new TextEncoder(), D = new TextDecoder(), kept = new Map(); for (const k of Object.keys(l)) if (typeof l[k] === 'string') l[k] = E.encode(l[k]); const get = k => { const x = l[k]; if (!(x instanceof Uint8Array)) return x; let g = kept.get(k); if (!g) { g = JSON.parse(D.decode(x)); if (kept.size > 12) kept.delete(kept.keys().next().value); kept.set(k, g) } return g }
  return new Proxy(l, { get: (_, k) => typeof k === 'string' && Object.hasOwn(l, k) ? get(k) : undefined })
}
/* a monster that is only met in dungeons: [the stored plan for clears of it, kills for every clear] */
const lair = g => {
  const w = g.monster; if (w.includes('@') || T.acts.some(a => a.kind === 'combat' && a.dung === undefined && real(a.mon) === w)) return null; let r = null
  for (const d of T.dung) { const n = d.mons.reduce((q, [x, k]) => q + (real(x) === w ? k : 0), 0), p = 'dung_' + d.id.split(':')[1], q = p.split('/')[0]; if (n > 0 && seeds[p]) return [p, n]; if (n > 0 && seeds[q]) r = [q, (r ? r[1] : 0) + n] } return r
}
/* the stored plans for several things at once (tasks of the town) that these goals ask for, the biggest first: [[plan, numbers of the goals], ..] */
const several = goals => {
  const F = T.firsts && T.firsts.tasks; if (!F || goals.length < 2) return []; const out = [], used = new Set(), want = goals.map(g => { if (g.t === 'item') return [g.item, g.qty]; if (g.t === 'dungeon') return ['dung_' + g.dungeon.split(':')[1], g.qty || 1]; if (g.t === 'xp' || g.t === 'level') return ['skill:' + g.skill, g.t === 'xp' ? g.xp : T.xpt[g.level - 1]]; const z = g.t === 'kills' && lair(g); return z ? [z[0], Math.ceil(g.qty / z[1] - 1e-9)] : null })
  for (const [k, l] of Object.entries(F).sort((a, b) => b[1].length - a[1].length)) { if (!seeds[k] || l.length > goals.length) continue; const at = l.map(([x, q]) => want.findIndex((w, i) => w && !used.has(i) && w[0] === x && w[1] > 0.7 * q && w[1] < 1.5 * q)); if (at.every(i => i >= 0) && new Set(at).size === l.length) { for (const i of at) used.add(i); out.push([k, at]) } } return out
}
/* the name that a mixture has for a goal, and its amount */
const named = g => g.t === 'all' ? ['all:' + g.level + (g.mastery ? 'm' : ''), 1] : g.t === 'item' ? [g.item, g.qty] : g.t === 'level' ? ['skill:' + g.skill, T.xpt[g.level - 1]] : g.t === 'xp' ? ['skill:' + g.skill, g.xp] : g.t === 'pool' ? ['pool:' + g.skill, g.xp] : g.t === 'dungeon' ? ['dungeon:' + g.dungeon, g.qty] : ['', 0]
/* a stored plan for another level: training to the plan's level ends at the wanted one, for a lower one so does whatever goes beyond it */
const suit = (genes, of) => { if (typeof genes === 'string') genes = JSON.parse(genes); const w = x => { if (!Array.isArray(x)) return x; if (x[0] === 'xp' && typeof x[1] === 'string' && x[2] > 0) { const [a, b] = of(x[1]); if (a > 0 && b > 0 && (b < a - 2 ? x[2] > b : b > a + 2 && Math.abs(x[2] - a) < 2)) return [x[0], x[1], b, ...x.slice(3)] } return x.map(w) }; return w(genes) }
/* the shipped plans for a mixture of goals like these ones, the closest first: all their levels, pools and dungeons have to be asked for, and most of their things. What nobody asks for falls away. farm: 1 = made with herbs from the plots: first of all for players with SEMI Auto Farming, for others when there is nothing else (never for Herblore: their herbs have no end). A goal of all skills outweighs every other one: only plans with it count then, and without one for exactly this level the start is one of the next lower level, then one of the next higher */
/* several searches at once (m.mates; the helpers have numbers from 1 on): each takes its share of the stored mixtures, their plans reach the others anyway. When the best one is only for a part of the goals, the last search takes none and goes the way without them */
const shared = (l, m) => { const N = m.mates || 1, n = m.mate || 0; if (!l.length || m.genes) return l; if (N < 2) return l[0].part ? l.filter(z => z === l[0] || z.same && z.same === l[0].same) : l; if (l[0].part && n === N - 1) return []; const K = l[0].part ? N - 1 : N, own = l.filter((_, i) => i % K === n % K); return own.length ? l[0].part ? own.slice(0, 1) : own : [Object.assign(l[0].slice(), l[0], { again: true })] }
const mixture = (goals, farm) => {
  const F = (T.firsts && T.firsts.mixes || []).filter(z => farm || !z.farm || !z.for.some(x => x[0] === 'skill:melvorD:Herblore')), X = L => T.xpt[L - 1], mine = z => !!z.farm === !!farm, l = []; if (!F.length || goals.length < 2 && !farm) return []
  const top = goals.filter(g => g.t === 'all').sort((a, b) => (b.mastery ? 1 : 0) - (a.mastery ? 1 : 0) || b.level - a.level)[0]; if (top) goals = goals.filter(g => g.t !== 'all' || g === top)
  const want = new Map(goals.map(named)), hit = (x, q) => { const w = want.get(x); return /^skill:/.test(x) ? w > 0.6 * q && w < 1.7 * q : w > 0.7 * q && w < 1.5 * q }, count = z => { let n = 0; for (const [x, q] of z.for) if (hit(x, q)) n++; else if (/^(skill|pool|all|dungeon):/.test(x)) return 0; return n >= 0.6 * z.for.length ? n : 0 }
  const far = z => z.for.reduce((s, [x, q]) => s + (hit(x, q) ? Math.abs(Math.log(want.get(x) / q)) : 0), 0), fit = z => suit(z.genes, s => [(z.for.find(x => x[0] === 'skill:' + s) || [])[1], want.get('skill:' + s)])
  for (const z of F) { const n = top && !z.for.some(x => x[0].startsWith('all:')) ? 0 : count(z); if (n && (top || n >= 0.6 * goals.length || n === z.for.length && z.secs > 3.6e5)) l.push({ n, far: far(z), genes: fit(z), secs: z.secs, farm: !!z.farm, has: new Set(z.for.map(x => x[0])), same: z.for.map(x => x.join(':')).sort().join() }) }
  if (!l.length && top && !top.mastery) { const near = F.filter(z => z.farm && z.for.length === 1 && /^all:\d+$/.test(z.for[0][0])).map(z => [+z.for[0][0].slice(4), z]), low = Math.max(...near.map(z => z[0]).filter(L => L < top.level && X(top.level) < 1.7 * X(L))), up = Math.min(...near.map(z => z[0]).filter(L => L > top.level && X(L) < 1.7 * X(top.level))); for (const L of [low, up]) { const z = near.find(z => z[0] === L); if (z) l.push({ n: -L, far: 0, genes: suit(z[1].genes, () => [X(L), X(top.level)]), secs: z[1].secs, farm: true, has: new Set([named(top)[0]]) }) } }
  /* the goals that a plan does not have: stored plans of their own that take more than 0.3 of its time are put beside it (before a plan for all skills, what they train is done then; for every other such plan behind it), and the plan of a single goal of over 250 steps comes last. Whatever is smaller the repair finds better places for */
  const own = l.some(mine), whole = (z, k) => {
    let left = goals.map(g => [g, ...named(g)]).filter(([g, x, q]) => !z.has.has(x) && !(top && /^(level|xp)$/.test(g.t) && q <= X(top.level))); const parts = [z], part = !top && z.n < 0.6 * goals.length
    for (; ;) { const N = new Set(left.map(y => y[1])), c = F.map(y => [y.for.filter(([x, q]) => N.has(x) && hit(x, q)).length, y]).filter(([n, y]) => n && n >= 0.6 * y.for.length && count(y)).sort((a, b) => b[0] - a[0] || mine(b[1]) - mine(a[1]) || far(a[1]) - far(b[1])); if (!c.length) break; const e = c.filter(y => y[0] === c[0][0] && mine(y[1]) === mine(c[0][1])), y = e[k % e.length][1], has = new Set(y.for.map(x => x[0])); left = left.filter(x => !has.has(x[1])); if (y.secs > 0.3 * z.secs) parts.push({ genes: fit(y), secs: y.secs }) }
    const all = [...(top && k % 2 === 0 ? parts.reverse() : parts).flatMap(y => y.genes), ...left.map(y => seedGenes([y[0]])[0] || []).filter(o => o.length > 250).flat()], out = Object.assign(all, { part, same: z.same, rest: top ? [] : left.map(y => y[0]).filter(g => (seedGenes([g])[0] || []).length <= 250) }); return out
  }
  return l.filter(z => !own || mine(z)).sort((a, b) => b.n - a.n || a.far - b.far).slice(0, 4).map(whole)
}
/* shipped plans that fit: exact ones, else the next higher and lower level */
function seedKeys(goals) {
  const out = [[], []]
  const near = (p, L) => { const l = Object.keys(seeds).filter(k => k.startsWith(p) && /^\d+$/.test(k.slice(p.length))).map(k => +k.slice(p.length)).sort((a, b) => a - b); return [l.find(x => x >= L), l.filter(x => x < L).pop()].map(x => x === undefined ? null : p + x) }
  for (const g of goals) {
    let s = [null, null]; if ((g.t === 'level' || g.t === 'xp') && SEED[g.skill]) s = near(SEED[g.skill], g.level || Math.min(99, T.xpt.filter(x => x <= g.xp).length)); else if (g.t === 'all') s = g.mastery ? [T.pools && Math.max(...T.pools) > 2 && seeds.all99m_over ? 'all99m_over' : 'all99m', 'all99'] : near('all', g.level); else if (g.t === 'dungeon') { const d = 'dung_' + g.dungeon.split(':')[1]; s = g.qty > 1 ? near(d + '_', g.qty) : [d, null]; if (!s[1] && g.qty > 1) s[1] = d }  else if (g.t === 'item') { const x = g.item.split(':')[1], [a, b] = g.qty > 1 ? near('many_' + x + '_', g.qty) : [null, null], up = a && +a.slice(a.lastIndexOf('_') + 1) <= 4 * g.qty ? a : null; s = [up || (b ? null : 'item_' + x), b || (up ? 'item_' + x : null)] } else if (g.t === 'kills') { const z = lair(g); if (z) { const n = Math.ceil(g.qty / z[1] - 1e-9); s = n > 1 ? near(z[0] + '_', n) : [z[0], null]; if (!s[1] && n > 1) s[1] = z[0] } } else if (g.t === 'mastery') s = near('mast_' + g.action.split(':').slice(1).join('_'), g.level); else if (g.t === 'pool') s = near('pool_' + g.skill.split(':')[1] + '_', g.xp / (T.nm[ix.skill.get(g.skill)] * 5000) - 1e-6); else if (g.t === 'own') s = ['own_' + g.key.replace(/melvor[A-Z]\w*:/g, '').replace(/:/g, '_'), null]
    for (const n of [0, 1]) if (s[n] && seeds[s[n]]) out[n].push(s[n])
  }
  return out.filter(l => l.length)
}
/* large amounts of an item or of GP: the shipped plan that makes the best beginning for the amount closest to it (T.firsts.grounds: amount -> [[plan, steps, seconds], ..]) */
const ground = (g, n = 0) => { const A = T.firsts && T.firsts.grounds, l = A && (g.t === 'item' && g.qty >= 10 ? A.items[g.item] : g.t === 'gp' && g.qty >= 3e4 ? A.gp : null); if (!l) return null; const far = q => Math.abs(Math.log(q / g.qty)), q = Object.keys(l).filter(q => l[q].length).sort((a, b) => far(a) - far(b))[0]; return q ? l[q][n % l[q].length] : null }
const seedGenes = goals => seedKeys(goals).map(l => l.flatMap(k => {
  let x = seeds[k]; for (const g of goals) if (g.t === 'kills' && /^dung_/.test(k)) { const z = lair(g), i = z && k.startsWith(z[0]) ? x.findLastIndex(y => y[0] === 'do' && T.dung.some(d => String(y[1]).startsWith('dungeon:' + d.id + ':') && d.mons.some(m => real(m[0]) === g.monster))) : -1; if (i >= 0) { x = x.slice(0, i + 1); x[i] = x[i].slice(); x[i][3] = ['have', 'kills:' + g.monster, g.qty] } }
  return x
}))
/* the bound of the loot rule that the shipped plans were made with */
const seedLoot = goals => Math.max(0, ...(seedKeys(goals)[0] || []).map(k => T.loots && T.loots[k] || 0))
const from = l => { const o = []; for (const x of l) try { o.push(C.from(x)) } catch { } return o.filter(x => x.k !== 'cut').filter(x => x.k !== 'buy' || x.g !== undefined).filter(x => x.i === undefined || x.i >= 0).filter(x => x.k !== 'glove' || x.i !== undefined).filter(x => x.k !== 'item' || T.shop.some(z => z[0] === x.i)) }

/* plan -> blocks for the screen. Everything is named by the ids of the game */
const OPEN = new Set(['g0', 'g1', 't', 'dt', 'sells', 'n', 'xp', 'xp1', 'needs', 'mats', 'price', 'cond', 'luck', 'spend', 'pool', 'late', 'anew']), plain = b => JSON.stringify(b, (k, v) => OPEN.has(k) ? undefined : v)      // what may differ
/* is step b only the rest of step x, the one before it? Then x goes on until the end of b, and b is dropped. Not where x asks for a number of items or marks that b does not ask for too, and not where b sells something first */
function alike(x, b) {
  const c = x && x.cond, d = b.cond, rest = c && d && c.t === 'item' && d.t === 'item' && c.item === d.item && x.k === 'do' && x.kind !== 'combat' && x.skill === b.skill && !b.sells.length && !(b.inp && b.inp.length) && b.product === d.item && d.qty >= c.qty && b.dt < 60 && b.dt < 0.1 * x.dt, meals = x && b.kind === 'combat' && !b.dungeon && !b.tasks && !b.meal && !x.meal
  if (rest) { Object.assign(x, { g1: b.g1, dt: x.dt + b.dt, n: x.n + b.n, xp: x.xp + b.xp, xp1: b.xp1, cond: d }); return true }
  const look = z => meals ? plain({ ...z, food: undefined, ch: undefined }) : plain(z); if (!c || x.k !== 'do' || x.act !== b.act || !d || b.sells.length && !(x.money && b.money && c.t === 'gp' && d.t === 'gp' && d.qty >= c.qty) || look(x) !== look(b)) return false
  const luck = z => z.t === 'item' || z.t === 'marks', same = c.t === d.t && c.item === d.item && c.mark === d.mark && c.skill === d.skill && c.action === d.action
  if (c.t === 'pool' || d.t === 'pool' || c.t === 'fill' || luck(c) && !(same && d.qty >= c.qty) || (c.t === 'gp') !== (d.t === 'gp') || luck(d) && !luck(c) && c.t !== 'time' && b.dt < 0.1 * x.dt) return false      // (a level before a number of items: with good luck the items are there too early)
  const sum = (l, m) => { const o = new Map(l); for (const [i, q] of m) o.set(i, (o.get(i) || 0) + q); return [...o] }
  Object.assign(x, { g1: b.g1, dt: x.dt + b.dt, n: x.n + b.n, xp: x.xp + b.xp, xp1: b.xp1, needs: sum(x.needs, b.needs), mats: sum(x.mats, b.mats), price: Math.max(x.price, b.price), cond: d, sells: sum(x.sells, b.sells) }); if (meals) { x.food = [...new Set([...x.food, ...b.food])]; x.ch = Math.max(x.ch || 0, b.ch || 0) || undefined } if (b.pool) x.pool = true
  for (const k of ['luck', 'late', 'anew']) if (b[k] && b[k].length) x[k] = [...new Set([...(x[k] || []), ...b[k]])]; if (b.spend && b.spend.length) x.spend = [...new Map([...(x.spend || []), ...b.spend])]; return true
}
/* what block k sells, in whole pieces: those that are more than what stays after it. Of a piece that has to stay (equipment) only a whole second one can go; of other things the first one counts from a half on */
function sold(P, pl, k) {
  const m = new Map(), left = pl.snap[k + 1][1].items; for (const l of pl.logs[k]) if (l[0] === 'sell') m.set(l[1], (m.get(l[1]) || 0) + l[2])
  return [...m].map(([i, x]) => [i, Math.max(Math.floor(left[i] + x + 1e-6) - Math.floor(left[i] + 1e-6), !(P.keep[i] > 0) && left[i] < 0.5 && x >= 0.5 ? 1 : 0)]).filter(z => z[1] > 0)
}
function show(P, pl) {
  const out = [], I = i => T.items[i], S = s => T.skills[s], refound = new Map(); if (P.replevin) for (const [i, n] of P.replevin(pl)) refound.set(n, [...(refound.get(n) || []), I(i)]); let gone = []      // gone: sold since they were used last, see `shed` in search.js
  pl.genes.forEach((g, k) => {
    if (gone.length && out.length && out[out.length - 1].anew === gone) gone = []; if (g.k === 'anew') { gone = [...gone, I(g.i)]; return } if (g.k === 'cut' || g.k === 'ord') return; if (refound.has(k)) gone = [...gone, ...refound.get(k)]      // marks for the planner, nothing to do
    const [t0, s0] = pl.snap[k], [t1, s1] = pl.snap[k + 1], sells = sold(P, pl, k).map(([i, q]) => [I(i), q]), b = { g0: k, g1: k + 1, t: t0, dt: t1 - t0, sells, ...(gone.length ? { anew: gone } : {}) }
    if (g.k === 'slots') { if (g.n > s0.bank) out.push(Object.assign(b, { k: 'buy', slots: g.n, qty: g.n - s0.bank, gp: P.slotp[g.n] - P.slotp[s0.bank] })); return }
    if (g.k === 'raze') { out.push(Object.assign(b, { k: 'buy', raze: g.q, gp: 0 })); return }
    if (g.k !== 'do') {
      const own = pl.logs[k].filter(l => l[0] === 'buy').map(l => T.boosts[l[1]].key); if (g.k === 'buy') { if (!own.length) return; Object.assign(b, { k: 'buy', own, gp: own.reduce((s, x) => s + P.bill(s0, ix.boost.get(x)).gp, 0), cost: [...own.reduce((m, x) => { for (const [i, q] of P.bill(s0, ix.boost.get(x)).cost) m.set(I(i), (m.get(I(i)) || 0) + q); return m }, new Map())] }); const hs = new Map(); for (const x of own) for (const [i, q] of P.bill(s0, ix.boost.get(x)).herbs || []) hs.set(I(i), (hs.get(I(i)) || 0) + q); if (hs.size) b.herbs = [...hs]; { const y = T.boosts[g.g]; if (y.give) { b.give = y.give.map(([i, q]) => [I(i), q]); b.gain = y.gain } const l = y.give && T.boosts[g.g].reqs.filter(z => z[0] === 2 && /^melvor(?!F:Bank_Slot_Token)/.test(I(z[1]))).map(z => [I(z[1]), z[2]]); if (l && l.length) b.needs = l } } else {
        const q = s1.items[g.i] - s0.items[g.i]; if (!(q > 0)) return; const last = out[out.length - 1]; if (last && last.item === I(g.i) && !last.sale === !g.s) { last.qty += q; last.until = s1.items[g.i]; last.g1 = k + 1; last.sells.push(...sells); last.gp += P.glove.has(g.i) ? P.glovePrice(s0, g.i) : 0; return }
        const sh = P.shop.get(g.i), lie = g.k === 'glove' ? [] : sh[3].filter(z => z[0] === 2 && /^melvor/.test(I(z[1]))).map(z => [I(z[1]), z[2]]); if (lie.length) b.needs = lie; Object.assign(b, { k: 'buy', item: I(g.i), qty: q, until: s1.items[g.i], charges: g.k === 'glove', sale: !!g.s, gp: g.k === 'glove' ? P.glovePrice(s0, g.i) : sh[1] * Math.ceil(q / sh[2] - 1e-9), cost: g.k === 'glove' ? [] : sh[4].map(([j, x]) => [I(j), x * Math.ceil(q / sh[2] - 1e-9)]) })
      } out.push(b); return
    }
    const wearable = i => s0.items[i] >= 0.999 && !T.eq.some(e => e.i === i && e.reqs.some(([z, q]) => P.level(s0.xp[z] + 1e-3) < q))
    const steps = [], u = g.u, st = P.copy(s0), used = new Map(), a0 = P.act(g.a), combat = a0.kind === 'combat', course = a0.kind === 'course', there = i => !g.e || s0.items[i] >= 0.999; let n = 0, r = null, long = -1, ci = -1      // ci: the variant the block starts with
    P.watch = (s, x, dt, c) => { if (ci < 0) ci = c; if (!course) n += x.aps * dt; for (const z of x.neg) if (x.iq[z] < 0) used.set(x.it[z], (used.get(x.it[z]) || 0) - x.iq[z] * dt); if (dt > long) { long = dt; r = x } }      // r: what holds for the longest time
    st.cm = s0.cm; st.ok = s0.ok; P.did = 0; P.pre_ = s0      // (exactly as the planner itself plays it: simulate)
    let again = false; const was = pl.plain && pl.plain[k]; try { P.play(st, t0, g, k, Infinity, steps); if (!steps.length && b.dt >= 0.5 && was && was !== g) { again = true; throw new Short(k, 'again') } } catch (e) {
      if (!(e instanceof Short) || !steps.length && !(was && was !== g)) throw e; if (!steps.length) { const s2 = P.copy(s0); s2.cm = s0.cm; s2.ok = s0.ok; P.did = 0; P.pre_ = s0; try { P.play(s2, t0, was, k, Infinity, steps) } catch (x) { if (!(x instanceof Short)) throw x } }
    } finally { P.watch = null; P.pre_ = null } if (!steps.length || b.dt < 0.5) return
    const a = steps[steps.length - 1][0]
    if (!combat && n > 0.001 && n < 1) { for (const [i, q] of used) used.set(i, q / n); n = 1 }      // less than one action: it has to be done as a whole
    Object.assign(b, { k: 'do', kind: a0.kind, act: course ? null : a.id, skill: S(a0.skill), n, xp: s1.xp[a0.skill] - s0.xp[a0.skill], xp1: s1.xp[a0.skill], needs: [...used].filter(z => z[1] >= 0.02).map(([i, q]) => [I(i), Math.ceil(q)]), mats: [...used].filter(([i, q]) => P.mat[i] && q - s0.items[i] >= 0.02).map(([i, q]) => [I(i), Math.ceil(q - s0.items[i])]) })
    b.price = Math.max(0, ...b.mats.map(([i]) => { const z = P.shop.get(ix.item.get(i)); return z ? z[1] + z[4].reduce((s, [j, x]) => s + x * (P.mat[j] || 0), 0) : 0 }))      // GP for the next purchase of the dearest material
    b.cond = { xp: () => ({ t: 'xp', skill: S(u[1]), xp: u[2], level: P.level(u[2] + 1e-3) }), have: () => ({ t: 'item', item: I(u[1]), qty: Math.max(1, Math.ceil(u[2] - 1e-3)) }), gp: () => ({ t: 'gp', qty: Math.ceil(u[2]) }), mxp: () => ({ t: 'mastery', action: T.mids[u[1]], skill: S(T.mskill[u[1]]), xp: u[2], level: P.level(u[2] + 1e-3) }), marks: () => ({ t: 'marks', mark: T.marks[u[1]], qty: Math.max(1, Math.ceil(u[2] - 1e-3)) }), pool: () => ({ t: 'pool', skill: S(u[1]), rest: u[2] || 0 }), fill: () => ({ t: 'fill', skill: S(u[1]), xp: u[2] }) }[again ? 'sec' : u[0]]?.() || { t: 'time' }
    if (k === pl.genes.length - 1) {      // the last block ends with the goal, which can be earlier than its own condition
      const G = P.goal, x = u[0] === 'xp' && s1.xp[u[1]] < u[2] - 1 && G.xp.find(z => z[0] === u[1]), i = u[0] === 'have' && s1.items[u[1]] < u[2] - 1e-3 && G.items.find(z => z[0] === u[1]), m = u[0] === 'mxp' && s1.mxp[u[1]] < u[2] - 1 && G.mxp.find(z => z[0] === u[1])
      const w = u[0] === 'have' && !G.items.some(z => z[0] === u[1]) && G.items.find(z => s0.items[z[0]] < z[1] - 1e-3 && s1.items[z[0]] >= z[1] - 1e-3)
      if (w) b.cond = { t: 'item', item: I(w[0]), qty: Math.ceil(w[1] - 1e-3) }; else if (x || m) { const y = (x || m)[1]; Object.assign(b.cond, { xp: y, level: P.level(y + 1e-3) }) } else if (i) b.cond.qty = i[1]; else if (u[0] === 'gp' && G.gp) b.cond.qty = G.gp
      else if ((u[0] === 'xp' ? s1.xp[u[1]] < u[2] - 1 : u[0] === 'have' ? s1.items[u[1]] < u[2] - 1e-3 : u[0] === 'mxp' ? s1.mxp[u[1]] < u[2] - 1 : false)) b.cond = G.fill && G.fill.length && s0.pool[G.fill[0][0]] < G.fill[0][1] ? { t: 'fill', skill: S(G.fill[0][0]), xp: G.fill[0][1] } : G.gp && !G.items.length && !G.xp.length ? { t: 'gp', qty: G.gp } : { t: 'time' }
    }
    b.money = P.earns(u); b.stock = !b.money && P.apart(g)      // a step for GP: what it makes is sold; one that gathers for it
    if (P.apart(g) && b.cond.t === 'item' && b.cond.item === I(u[1]) && s0.hold && P.enough[u[1]] === Infinity) b.cond.qty = Math.ceil(b.cond.qty + Math.min(P.heldof(s0, u[1]), s0.items[u[1]]) - 1e-3)
    if (u[0] === 'goal') { const G = P.goal; b.cond = G.gp && !G.xp.length && !G.items.length ? { t: 'gp', qty: G.gp } : { t: 'time' } }
    if (k === pl.genes.length - 1 && !P.goal.gp && (b.cond.t === 'time' || b.cond.t === 'gp')) {      // what the goal still lacks when the last step begins, if that is one thing only
      const G = P.goal, xs = G.xp.filter(z => s0.xp[z[0]] < z[1] - 1), is = G.items.filter(z => s0.items[z[0]] < z[1] - 1e-6), ms = G.mxp.filter(z => s0.mxp[z[0]] < z[1] - 1)
      if (xs.length + is.length + ms.length === 1 && !(G.fill || []).length && !(G.own || []).some(i => !s0.own[i])) {
        if (xs.length) b.cond = { t: 'xp', skill: S(xs[0][0]), xp: xs[0][1], level: P.level(xs[0][1] + 1e-3) }; else if (ms.length) b.cond = { t: 'mastery', action: T.mids[ms[0][0]], skill: S(T.mskill[ms[0][0]]), xp: ms[0][1], level: P.level(ms[0][1] + 1e-3) }; else if (!/^(cleared|tasks|kills|currency):/.test(T.items[is[0][0]])) b.cond = { t: 'item', item: I(is[0][0]), qty: is[0][1] }
      }
    }
    if (combat) {
      if (g.e) b.easy = true; const v = P.vars[ci], names = l => l.map(p => T.prayers[p].id), sp = T.styles[a0.style].at === 'magic' ? v.spl >= 0 ? P.spellOf(s0, v.spl) : P.spell(s0, P.levels(s0)[P.cs.indexOf(P.MAG)]) : null, way = z => (T.styles[z].ns || 'melvorD:') + z, eats = P.T.food.map(f => f[0]).filter(i => used.has(i)).map(I)
      Object.assign(b, { mon: a0.dung === undefined && !r.sets ? a0.mon : null, dungeon: a0.event ? a0.mon.slice(8) : a0.dung === undefined ? null : T.dung[a0.dung].id, style: way(a0.style), gear: r.worn.map(I), prayers: names(v.pr), pot: v.pot >= 0 && there(T.cpots[v.pot].i) ? I(T.cpots[v.pot].i) : null, tabs: v.fam.map(f => T.cfam[f].i).filter(there).map(I), cons: v.con >= 0 && there(T.ccons[v.con].i) ? [I(T.ccons[v.con].i)] : [], passive: r.pas >= 0 ? I(r.pas) : null, task: v.task || r.task ? T.slay[P.tierOf(T.mon[a0.mon] || {})]?.id || null : null, food: eats })
      if (!b.dungeon && !b.sets) b.late = r.worn.filter(i => !wearable(i)).map(I)      // loot of this very fight that is worn from then on
      if (r.stats && r.stats.flee) b.flee = r.stats.flee      // the fight starts anew once so many percent of the hitpoints are gone
      if (r.outs) b.outs = r.outs.map(([m, l, p]) => [m.replace(/^mist:|^sh:\w+:/, ''), l.map(I), p >= 0 ? I(p) : null])      // gear for every monster of a dungeon
      if (a0.tasks !== undefined) {      // tasks of a tier: each monster with its own gear, long = the task is made longer
        const one = a0.tasks ? v.t2 : v.t3, by = new Map(P.tierAct[a0.tasks][a0.style].filter(x => x).map(x => [x.key, x])); b.tasks = T.slay[a0.tasks].id; b.task = null
        b.sets = r.sets.map(([key, , long]) => { const x = by.get(key), f = P.fight(s0, x, undefined, undefined, undefined, null, one, [0, long]), ok = typeof f !== 'string'; return { mon: x.mon, long: !!long, gear: (ok ? f.worn : r.worn).map(I), passive: ok && f.pas >= 0 ? I(f.pas) : null } })
      } else if (a0.event) b.sets = r.sets.map(([key, , , name]) => {      // the event: gear, kind of attack and prayers for every monster of every round; Bane comes with one of three kinds of attack
        const [, id, n, plus, mon, at, s] = /\/(dark:(\d)(\+?):(.+?)(?::(melee|ranged|magic))?):(\w+)$/.exec(key), q = T.event.parts.find(z => key.startsWith(z[1].key + '/'))[1], c = P.variantOf(name), f = P.fight(s0, { ...q, by: undefined, dung: undefined, mon: id, key: `${q.key}/${id}:${s}`, style: s, skill: T.styles[s].gain[0][0], slayer: true, dun: 0 }, undefined, undefined, undefined, null, c), ok = typeof f !== 'string'
        const z = T.styles[s].at === 'magic' ? P.spell(s0, P.levels(s0)[P.cs.indexOf(P.MAG)]) : null
        return { mon: at ? 'melvorF:' + mon : mon, at: at || null, round: +n, boss: !!plus, style: way(s), prayers: names(P.vars[c].pr), gear: (ok ? f.worn : r.worn).map(I), passive: ok && f.pas >= 0 ? I(f.pas) : null, spell: z ? z.id.replace('~', '') : null }
      })
      b.ch = r.stats && r.stats.ch      // the most that a piece of food heals in this fight, in the unit of the tables
      if (sp) { b.spell = sp.id.replace('~', ''); b.combo = sp.id.endsWith('~') } b.aurora = v.aur >= 0 ? T.auras[v.aur].id : null; b.curse = v.cur >= 0 ? T.curses[v.cur].id : null
    } else if (!course) { const c = a.combos[ci] || a.combos[g.c], l = steps[steps.length - 1][2]; b.gear = [...new Set(l.map(z => z[0]).concat(c.use).map(I))]; b.late = l.map(z => z[0]).filter(i => !wearable(i)).map(I); b.cons = c.cons.map(z => z[0]).filter(there).map(I)
      if (s0.items[T.mist] >= 1) { const seen = new Set(); for (const [i, s] of l) { if (seen.has(s) && T.pas.includes(i)) b.passive = I(i); seen.add(s) } }      // the second piece of a slot belongs in the passive slot
      b.bf = c.bf || 0; b.pot = c.pot && there(c.pot[0]) ? I(c.pot[0]) : null; b.tabs = c.tabs.map(f => f[0]).filter(there).map(I); b.inp = a.inp.map(z => I(z[0])); b.product = a.out.length ? I(a.out[0][0]) : null
      if (a.turns) b.turns = a.turns.map(x => x.id); if (g.e) b.easy = true; if (a.kind === 'altmagic') b.combo = a.key.endsWith('~'); if (a.kind === 'cooking') { b.plain = u[0] === 'have' && u[1] === a.out[0][0]; if (g.sd) b.side = g.sd.map(x => T.acts[x].id) }
      if (a.hit) { b.food = P.T.food.map(f => f[0]).filter(i => used.has(i)).map(I); b.ward = g.d >= 0 ? I(g.d) : null; b.prayers = (r.pray || []).map(x => T.prayers.find(p => p.name === x)?.id).filter(x => x) } }
    if (g.f >= 0) b.meal = I(g.f); if (g.b) b.leave = g.b.map(([i, n]) => [I(i), n])
    if (s0.marks && s1.marks) b.luck = T.marks.filter((_, f) => s0.marks[f] < 1 && s1.marks[f] >= 1 && !(u[0] === 'marks' && u[1] === f))      // first marks that come on the side
    if (course) b.course = T.boosts.filter((x, n) => s0.own[n] && x.kind === 'agility').map(x => x.key)
    if (g.p && !P.goal.mxp.length && a.m >= 0 && !combat && !course) { const z = P.copy(s0); try { P.play(z, t0, { ...g, p: 0 }, k, Infinity, []); b.pool = z.pool[a0.skill] > s1.pool[a0.skill] + 1 } catch { b.pool = true } }      // the block spends mastery pool on its own action
    if (s0.ord && !course && t0 < 259200) { const l = P.order(s0, a0.skill), own = new Set((P.masteries(a0.skill) || []).map(z => z.m)), c = s0.ord.some(m => m[2] === 2 && own.has(m[0])) ? l.length : s0.ord.filter(m => own.has(m[0] ?? m)).length; const o = l && c ? l.slice(0, c).filter(z => s0.mxp[z.m] < z.x - 1e-3) : []; if (o.length) b.ord = o.map(z => z.h ? [T.mids[z.m], z.x, z.need, 1] : [T.mids[z.m], z.x, z.need]) }      // the pool goes to these masteries first
    if (P.goal.mxp.length) { b.spend = []; for (const z of P.masteries(a0.skill) || []) if (z.m !== a.m && !course) { const L0 = P.level(s0.mxp[z.m]), L1 = P.level(s1.mxp[z.m]); if (L1 > L0) b.spend.push([T.mids[z.m], L1]) } }
    if (a.inp && a.inp.length && !combat && !course) b.each = a.inp.map(z => [I(z[0]), Math.ceil(z[1] - 1e-9)]); if (!alike(out[out.length - 1], b)) out.push(b)
  })
  /* the plan counts in mean values, so a gathering step can stop short of what a single action really takes (some of it is only kept by chance): it goes on until one action is possible */
  out.forEach((b, k) => { if (b.k !== 'do' || !b.cond || b.cond.t !== 'item') return; const n = out.findIndex((y, m) => m > k && (y.each && y.each.some(z => z[0] === b.cond.item) || y.cond && y.cond.t === 'item' && y.cond.item === b.cond.item || b.act && y.act === b.act)); if (n > 0 && out[n].each && out[n].each.some(z => z[0] === b.cond.item)) b.cond.qty = Math.max(b.cond.qty, out[n].each.find(z => z[0] === b.cond.item)[1]) })
  return out.reduce((l, b) => (alike(l[l.length - 1], b) || l.push(b), l), [])
}

/* Into the Mist is four actions of the planner (random monsters, boss 1, boss 2, Ahrenia) but one run in the game: one block with parts */
const PHASE = /^(.*:Into_the_Mist)(?:\/(.*))?$/
function phases(l) {
  const out = []; for (const b of l) {
    const m = PHASE.exec(b.dungeon || ''); if (!m) { out.push(b); continue }
    const part = { phase: m[2] || 'end', dt: b.dt, style: b.style, gear: b.gear, prayers: b.prayers, pot: b.pot, tabs: b.tabs, cons: b.cons, outs: b.outs, combo: b.combo, passive: b.passive, spell: b.spell, aurora: b.aurora, curse: b.curse, food: b.food, flee: b.flee }, last = out[out.length - 1], needs = b.needs.filter(z => !z[0].startsWith('cleared:'))
    if (!last || !last.parts || last.closed) { out.push({ ...b, dungeon: m[1], needs, parts: [part], closed: !m[2] }); continue }
    const sum = new Map(last.needs); for (const [i, q] of needs) sum.set(i, (sum.get(i) || 0) + q)
    Object.assign(last, { ...b, dungeon: m[1], g0: last.g0, t: last.t, dt: last.dt + b.dt, sells: last.sells.concat(b.sells), needs: [...sum], parts: last.parts.concat(part), closed: !m[2] })
  } return out
}

/* a step by time that the goal ends early keeps only the time it takes: with what was left over, the rest of the plan would be made for hundreds of hours the next time */
function short(pl, g, k) { const dt = pl.snap[k + 1][0] - pl.snap[k][0]; return g.k === 'do' && g.u[0] === 'sec' && g.u[2] > dt * 1.1 + 5 ? { ...g, u: ['sec', g.u[1], dt * 1.1 + 5, ...g.u.slice(3)] } : g }
/* a step by time in the next two days, as one that goes on until there is what will be there at its end. The game asks for the rest of the plan again and again while a step is running, and a step by time would begin anew every time */
function pieces(P, pl) { if (P.pieced) try { return P.pieced(pl) } catch (e) { console.warn('[Goal Planner] pieced', e && e.stack || e) } return pl }
/* the blocks of a plan with what the game shows and keeps: which goals each one serves, when each goal is reached, and the GP that the rest of the plan counts on */
function headed(P, pl, blocks) {
  const S = pl.snap, N = pl.genes.length, free = new Float64Array(N + 1); let low = S[N][1].gp - (P.goal.gp || 0); for (let k = N; k >= 0; k--) { if (k < N) { low = Math.min(low, S[k][1].gp); const x = pl.genes[k]; if (x.k === 'do' && x.u[0] === 'gp') low = 0 } free[k] = Math.max(0, low) } for (const b of blocks) b.hold = Math.max(0, Math.ceil(S[b.g0][1].gp - free[b.g0] - 1e-6))
  if (!P.finals || !P.lineage || N > 1500 && !P.finalOf.some(z => z.length < 2) || !blocks.length) return { blocks }; try {      // (all skills with their masteries alone: thousands of steps, and no goal beside it)
    P.tell_ = true; const at = P.attained(pl), L = P.lineage(pl), W = P.links_ || []; P.tell_ = undefined; const Z = P.finalOf || at.map((_, j) => [j]), name = j => Z[j].length > 1 ? [Z[j][0], P.T.skills[Z[j][1]]] : Z[j][0], o = at.map((t, j) => [j, t]).sort((a, b) => a[1] - b[1] || a[0] - b[0]), pos = []; o.forEach(([j], n) => { pos[j] = n }); for (const b of blocks) { const l = new Set(); for (let k = b.g0; k < b.g1; k++) for (const j of L[k]) l.add(j); b.aims = [...l].sort((x, y) => pos[x] - pos[y]).slice(0, 3).map(name); if (b.qty > 0) b.qty = +b.qty.toFixed(6) }
    // the later step that each one is there for: by what it ends with, else by what it brings on the side
    const T = P.T, bl = new Int32Array(N).fill(-1), nm = [T.skills, T.mids, T.items, T.marks, T.boosts.map(b => b.key)], kd = { xp: 0, mxp: 1, have: 2, marks: 3, gp: 5 }, word = ['xp', 'mxp', 'item', 'marks', 'own', 'gp']; blocks.forEach((b, j) => { for (let k = b.g0; k < b.g1; k++) bl[k] = j })
    blocks.forEach((b, j) => {
      const l = []; for (let k = b.g0; k < b.g1; k++) for (const z of W[k] || []) if (bl[z[0]] > j) l.push(z); if (P.more && P.more.includes(pl.genes[b.g0].g) && pl.genes[b.g0].k === 'buy') { b.whyby = ['bank']; if (l.length) b.why = Math.min(...l.map(z => bl[z[0]])); return } if (!l.length) return; const x = pl.genes[b.g1 - 1], u = x.u && (x.u[0] === 'sec' ? x.u.slice(3) : x.u), t = u ? kd[u[0]] : undefined
      const own = t === undefined ? [] : l.filter(z => z[1] === t && (t === 5 || z[2] === u[1])), sum = new Map(); for (const z of own.length ? own : u && !(x.u[0] === 'sec' && x.u[1] === 1) ? [] : l) { const id = bl[z[0]] + '|' + z[1] + '|' + z[2], y = sum.get(id); if (!y) sum.set(id, z.slice()); else if (z[1] === 2) y[3] += z[3]; else y[3] = Math.max(y[3], z[3]) }
      let best = null; for (const z of sum.values()) if (!best || z[3] > best[3] * (1 + 1e-9)) best = z; if (best) { b.why = bl[best[0]]; b.whyby = best[1] === 5 ? ['gp'] : [word[best[1]], nm[best[1]][best[2]]] }
    })
    const ends = o.map(([j, t]) => [name(j), +t.toFixed(1)]); for (const n of new Set(Z.filter(z => z.length > 1).map(z => z[0]))) { let i = -1; o.forEach(([j], k) => { if (Z[j][0] === n) i = k }); ends.push([n, +o[i][1].toFixed(1)]) } return { blocks, ends: ends.sort((a, b) => a[1] - b[1]) }      // (all skills: one entry for each skill, [number, skill], and one for the goal itself)
  } catch (e) { console.warn('[Goal Planner] headed', e && e.stack || e); return { blocks } }
}
function fixed(P, pl) {
  const genes = pl.genes.map((g, k) => {
    if (g.k !== 'do' || g.u[0] !== 'sec' || g.pin || pl.snap[k][0] > 172800 || !(pl.snap[k + 1][0] - pl.snap[k][0] > 1)) return g; const a = pl.snap[k][1], b = pl.snap[k + 1][1], [, own, , kind, what] = g.u
    if (own === 1) { const x = P.funds(b); return x > P.funds(a) + 1 ? { ...g, u: ['gp', 0, x + 1e-3], piece: 1 } : g }      // (piece: of a longer training, whose tablets it uses, see trappings)
    const t = kind === 'mxp' || kind === 'have' && b.items[what] - a.items[what] >= 30 && !(P.farm && P.leaf[what]) ? kind : 'xp', w = t === 'xp' ? P.act(g.a).skill : what, l = { xp: 'xp', mxp: 'mxp', have: 'items' }[t]; return b[l][w] > a[l][w] + 1e-3 ? { ...g, u: [t, w, b[l][w] * (1 + 1e-9) + 1e-6] } : g      // (a few finds are a matter of luck: there the experience says when the time is over. So it does for herbs, when the plots bring some of them at the same time: `have` would be reached by those)
  }); return { ...pl, genes, plain: pl.genes }
}
/* what goes back to the game with a block of the next two days: the skill, its experience before and after the block, the time it takes and the time from the beginning of the whole plan on. The rest of the plan comes back with it (`going`) */
function noted(P, pl, x, k) {
  const g = pl.genes[k], a = pl.snap[k], b = pl.snap[k + 1]; if (g.k !== 'do' || a[0] > 172800 || !(b[0] - a[0] > 1)) return x; const s = P.act(g.a).skill; if (!(b[1].xp[s] > a[1].xp[s])) return x
  return [...x, ...[0, '', '', 0].slice(x.length - 4), [T.skills[s], a[1].xp[s], b[1].xp[s], b[0] - a[0], P.t0 + a[0]]]
}
/* the masteries that the pool of a skill goes to first are said by entries of their own (`ord`), and those are gone from the rest of a plan once the game is past them: then the pool would go to others from there on. So the blocks of the
   next two days, and the first one of every skill after them, name what is still open of it at their beginning: [skill, [mastery, up to], ..] */
function sorted(P, pl) {
  const seen = new Set(); return pl.genes.map((g, k) => {
    const x = noted(P, pl, C.to(P.farm === null || P.farm === undefined ? short(pl, g, k) : g), k), [t, st] = pl.snap[k]; if (g.k !== 'do' || !st.ord) return x; const s = P.act(g.a).skill; if (t > 172800 && seen.has(s)) return x; if (t > 172800) seen.add(s)
    const all = P.masteries(s) || [], l = st.ord.map(o => [o[0] ?? o, o[1], o[2]]).filter(([m, q, h]) => { const z = all.find(z => z.m === m); return z && st.mxp[m] < (h === 2 ? z.x : Math.min(z.x, q ?? Infinity)) - 1e-3 }); return l.length ? [...x, ...[0, '', '', 0, null].slice(x.length - 4), [T.skills[s], ...l.map(([m, q, h]) => q ? h ? [T.mids[m], q, h] : [T.mids[m], q] : [T.mids[m]])]] : x
  })
}
/* the same as entries again, in front of the first block of each skill */
function ranked(l) {
  const seen = new Set(), of = m => T.skills[T.mskill[T.mids.indexOf(m)]]; let out = []; for (const x of l) {
    if (x[0] !== 'do' || !x[9]) { out.push(x); continue } const [s, ...o] = x[9]; if (!seen.has(s)) { seen.add(s); out = out.filter(y => y[0] !== 'ord' || of(y[1]) !== s); out.push(...o.reverse().map(z => ['ord', ...z])) } out.push(x.slice(0, 9))
  } return out
}
/* the rest of a plan as the game sends it back, from the beginning of the step that is running: a block by time goes on for what is left of it, by the experience that is there now, and one that is done falls away. Returns the blocks, the seconds of the plan that lie behind the player by now, and those from the beginning of the whole plan on: the steps of
   time that a plan is played with grow with these (t0), and only with the same steps the rest takes to the second what it took in the whole plan. Otherwise a few logs are missing somewhere, and the repair moves whole purchases for them.
   A step for experience in a skill that was at 99 long before (Strength 44'665'026: that was a step for so many hours) goes on for the time that it was planned for: when the steps before it end sooner, it does not make up for what they do not bring. more: what the goals ask for */
function going(l, xp, more = []) {
  l = l.map(x => { const z = x[0] === 'do' && x[3] && x[3][0] === 'xp' && x[8]; return z && z[0] === x[3][1] && z[1] >= 13034430 && z[3] > 0 && !more.some(([s, y]) => T.skills[s] === z[0] && y > z[1]) ? [...x.slice(0, 3), ['sec', z[3]], ...x.slice(4)] : x })
  let done = 0, at, open = true; const rest = l.flatMap(x => {
    if (at === undefined && x[8] && x[8][4] >= 0) at = x[8][4]; const z = open && x[0] === 'do' && x[8]; if (!z) { if (x[0] === 'do') open = false; return [x] }
    const f = z[2] > z[1] ? Math.min(1, Math.max(0, ((xp[z[0]] || 0) - z[1]) / (z[2] - z[1]))) : 1; done += f * z[3]; if (z[4] >= 0) at = z[4] + f * z[3]; if (f < 0.999) open = false; if (!f) return [x]; if (f >= 0.999 && x[3][0] === 'sec') return []
    return [[...x.slice(0, 3), x[3][0] === 'sec' ? ['sec', x[3][1] * (1 - f), ...x[3].slice(2)] : x[3], ...x.slice(4, 8), [z[0], z[1] + f * (z[2] - z[1]), z[2], z[3] * (1 - f), ...(z[4] >= 0 ? [z[4] + f * z[3]] : [])]]]
  }); return [rest, done, at || 0]
}

/* the last way out with a bank that is almost full: where no plan at all could be found with the slots there are, it is made as if there were enough (`extra`, which leaves the price of slots alone). The page says so, and the next plan starts from the real number again */
let told = false, quickly = null
/* loot that is quick to get again (within T.loot seconds): the most of each item that may be sold, by the rule of the planner itself (stays), and the seconds for a piece */
function quick(P) {
  const out = []; if (!P.stays || !T.again) return out; for (let i = 0; i < P.nI; i++) { if (!(T.again[i] >= 0) || P.stays(i, 1)) continue; let lo = 1, hi = 2; while (hi < 1e8 && !P.stays(i, hi)) { lo = hi; hi *= 2 } while (hi - lo > 1) { const h = Math.floor((lo + hi) / 2); if (P.stays(i, h)) hi = h; else lo = h } let old = 0; if (P.small(i, 1)) { old = 1; let top = 2; while (top < 1e8 && P.small(i, top)) { old = top; top *= 2 } while (top - old > 1) { const h = Math.floor((old + top) / 2); if (P.small(i, h)) old = h; else top = h } } out.push([T.items[i], lo, T.again[i], old]) } return out
}
const mixed = new Set()      // for which goals that was tried
let milled = null      // what the search learned about a long plan (grind), for the next time the same goals are asked for
async function plan(m) {
  const send = x => { if (!m.quiet) self.postMessage(x) }
  if (m.loot >= 0) T.loot = m.loot; T.stock = Math.min(1800, T.loot || 0); if (m.most) T.most = m.most; T.pools = m.pools; T.found = m.found; T.farm = tilled(m); T.income = m.state && Array.isArray(m.state.income) && m.state.income.length ? m.state.income : null; const me = ++run, t0 = Date.now(), vast = seedGenes(m.goals).some(l => l.length > 80), left = 20 + (m.state.bank || 0) + (m.state.items['melvorF:Bank_Slot_Token'] || 0) - Object.keys(m.state.items).filter(k => ix.item.has(k) && /^melvor[A-Z]\w*:/.test(k) && m.state.items[k] >= 1 && !(T.most && T.most[ix.item.get(k)] <= 0)).length, grace = !!m.grace, again = () => plan({ ...m, grace: true }), el = () => (Date.now() - t0) / 1000; let P, best = null, sent = Infinity, rough = false, marked = false      // rough: a long plan whose first steps are still being cleared up
  const tell = () => { const l = P.loot ?? T.loot; if (quickly !== l) { quickly = l; send({ type: 'quick', id: m.id, list: quick(P) }) } }
  let roomed = 0      // slots are bought early (roomy): once at the start, and again when the plan has become clearly shorter
  let brisk = false, long = false, bare = false, aired = 0, shown = null, took = 0, last = -1e9; const post = (stage) => {
    if (brisk && best && best.T > 360000 && stage === 'better' && !P.led && rough === marked && (best.genes === shown || best.T > sent * (el() - last < 3 * took ? 0.95 : el() - last < 8 * took ? 0.997 : 0.9995))) return
    if (long && stage === 'better' && !P.led && rough === marked && (best.genes === shown || best.T > (rough ? 0.9995 : 0.995) * sent && (rough || el() - last < 4 * took))) return
    const t1 = el(); try { return publish(stage) } catch (e) { if (stage === 'done') throw e; console.warn('[Goal Planner] plan not shown', e && (e.stack || e.kind) || e) } finally { shown = best && best.genes; last = el(); took = last - t1 }      // (the search goes on, a later plan is shown)
  }, publish = (stage) => { spared = RESERVE; if (P.upfront && !P.extra && !bare && !m.state.wide) try { best = P.upfront(best, stage === 'first' ? 2 : 3) } catch (e) { P.fore = null; console.warn('[Goal Planner] upfront', e && e.stack || e) } const more = !!P.early_ && P.early_.open; if (P.roomy && !P.extra && !long && (!brisk || more && el() - aired > 5 || stage === 'done' || stage !== 'first' && el() - aired > (aired ? 30 : 12)) && (more || !P.slotsBy && P.roomed_ !== best.T || Math.abs(best.T - roomed) > (brisk && stage !== 'done' && aired ? 0.06 : 0.02) * roomed)) { aired = el(); best = P.roomy(best, stage === 'first' ? 3 : 5, 300, 0.025, 1e6, m.genes && (!roomed || !P.slotsBy) || more && Math.abs(best.T - roomed) <= 0.06 * roomed); P.roomed_ = roomed = best.T } if (P.groom && !bare) try { best = P.groom(best, stage === 'first' || long && rough ? 0.6 : stage === 'done' ? 4 : Math.min(3, 1 + best.genes.length / 150)) } catch (e) { console.error('groom', e) } if (P.quickpay && !P.extra && !bare) try { best = P.quickpay(best, stage === 'first' ? 0.6 : stage === 'done' ? 2 : 1) } catch (e) { console.warn('[Goal Planner] quickpay', e && e.stack || e) } if (P.serial && P.finals && !P.extra && !bare && (stage === 'done' || best.genes.length < 1500)) try { best = P.serial(best, stage === 'first' ? 0.5 : stage === 'done' ? Math.min(15, 3 + best.genes.length / 100) : best.genes.length > 600 ? 1.5 : 0.6) } catch (e) { console.warn('[Goal Planner] serial', e && e.stack || e) } tell(); const chk = P.plan(P.secure(best)), slims = P.slims; if (long) P.slims = false; const plays = P.repair(chk, Infinity, 0, 60); P.slims = slims; if (!plays) return; best = long ? stage === 'done' && P.knit ? P.knit(chk, 3) : chk : P.glue(chk, !brisk || stage === 'done' ? 2 : stage === 'first' ? 0.3 : 0.8); if (P.herd && !bare) try { best = P.herd(best, stage === 'done' ? Math.min(6, 2 + best.genes.length / 100) : stage === 'first' ? 0.3 : 0.5) } catch (e) { console.warn('[Goal Planner] herd', e && e.stack || e) } if (P.honest) try { best = P.honest(best); if (P.trimmed) best = P.trimmed(best) } catch (e) { console.warn('[Goal Planner] honest', e && e.stack || e) } const led = P.led; if (stage === 'better' && best.T > sent * 0.9995 && rough === marked && !led) return; P.led = false; marked = rough; const out = pieces(P, best), won = fixed(P, out); sent = won.T; send({ type: 'plan', id: m.id, stage, seconds: won.T, early: Math.max(0, Math.round(P.roomed || 0)), begun: P.t0, ...planted(P, won), loot: P.loot, sold: T.loot > 0 && P.loot < Infinity ? Math.round(P.regain(won)) : 0, ...headed(P, won, phases(show(P, won))), genes: sorted(P, out), masteries: P.goal.mxp.length ? Object.fromEntries(T.skills.map((s, n) => [s, (P.masteries(n) || []).map(z => [T.mids[z.m], z.x, z.need])]).filter(z => z[1].length)) : null, roomy: !!grace, rough, elapsed: el() }) }
  try {
    if (m.genes) { const [l, done, at] = going(ranked(m.genes), m.state.xp, goalOf(m.aims || m.goals).xp); m.genes = l; m.at = at; if (m.was) m.was = Math.max(1, m.was - done) }
    let limit = m.limit ?? undefined      // the bound of the loot rule belongs to the plan: adopt raises it where a slot costs more time than collecting again, and every later search for this plan has to use the same
    const goal = goalOf(m.aims || m.goals), core = new Core(T, goal), finalOf = [], finals = (l => { const o = []; l.forEach((g, n) => { const G = goalOf([g]); if (g.t !== 'all') { o.push(G); finalOf.push([n]); return } for (const [i, x] of G.xp) { const mx = G.mxp.filter(z => T.mskill[z[0]] === i), st = m.state; if ((st.xp[T.skills[i]] || 0) + 1e-3 >= x && !mx.length) continue; o.push({ ...G, xp: [[i, x]], mxp: mx }); finalOf.push([n, i]) } }); return o.length > 1 ? o : undefined })(m.aims || m.goals); const make = (spare, aim = goal) => { reserve(spare); const p = new GoalSearch(T, aim, m.seed || (Date.now() + 7919 * (m.mate || 0) & 0xffff), root(core, m.state)); p.occ = m.state.occ || 0; p.mate = m.mate || 0; if (aim === goal) { p.finals = finals; p.finalOf = finalOf } if (m.genes) { p.each = 900; p.t0 = m.at || 0 } if (P && aim === goal) { p.slotsBy = P.slotsBy; p.fore = P.fore; p.beyond = P.beyond; p.merged = P.merged } if (grace) p.extra = 400; if (limit !== undefined) p.loot = limit; else if (T.loot > 0) p.loot = Math.max(T.loot, seedLoot(aim === goal ? m.goals : [])); for (const i of m.state.locked || []) if (ix.item.has(i)) { const n = ix.item.get(i); p.keep[n] = 1e18; p.prize[n] = 1; if (!(p.enough[n] > 0)) p.enough[n] = 1 } if (T.most) T.most.forEach((x, i) => { if (x > p.enough[i]) p.enough[i] = x }); for (const k of DUST) { const i = ix.item.get(k); if (i === undefined) continue; p.enough[i] = T.most ? T.most[i] : Infinity } return p }; P = make(1.4)      // items locked in the bank are never sold
    if (P.done(P.start_)) return send({ type: 'reached', id: m.id })
    if (!m.genes) { const w = P.lacks(P.start_); if (w) return send({ type: 'fail', id: m.id, kind: 'never', chain: w, ...(w.most >= 0 && { most: w.most }) }) }
    if (!m.genes) {      // between one and two potions for every action until the next tier: only when a short plan for these alone works out
      const s0 = P.start_, z = goal.items.find(([i, q]) => q - s0.items[i] > P.brewable(s0, i)[1]); if (z) {
        const Q = P; let ok = false; P = make(1, { ...goal, xp: [], mxp: [], own: [], fill: [], gp: 0, items: [z] }); for (let n = 0; n < 4 && !ok && el() < 10; n++) { P.temp = [16, 4, 2, 8][n]; P.until = Date.now() + 4000; ok = P.repair(P.plan(), Infinity, 0, 400) } P.until = 0
        if (!ok) return send({ type: 'fail', id: m.id, kind: 'never', chain: [['item', T.items[z[0]]]], most: Math.floor(s0.items[z[0]] + Q.brewable(s0, z[0])[1]) }); P = make(1.4)
      }
    }
    if (!told) { told = true; send({ type: 'better', id: m.id, list: [...P.better()].map(([i, l]) => [T.items[i], l.map(([j, reqs]) => [T.items[j], reqs.filter(z => z[0] >= 0).map(([s, q]) => [T.skills[s], q])])]) }) }
    /* A list of steps made to fit the state of now. was: how long it took as the rest of a plan that runs already; turn 1: it is the running plan, 2: once more, at the prices of the time when something is missing.
       Such a rest lacks only a little, and how that is mended decides whether it stays as short as it was: on credit that is paid back where the money comes quickly, at the prices of now, or at those of the time. The first that gets
       no longer will do. ms: how long an attempt may take; what comes after the first plan that fits gets twice the time that one took */
    const astray = (p, was) => !!p && was > 0 && p.T > 2 * was + 7200, fit = (l, was = 0, turn = 0, most = Infinity, part = 0) => {
      const far = l.length > 300, t1 = Date.now(), room = Math.min(most, Math.max(turn === 2 ? 30000 : 60000, 20 * l.length)), good = p => p && p.T < 1.0005 * was + 60, better = (q, p) => q && (!p || P.score(q) < P.score(p)) ? q : p
      const ours = () => { const g = from(l); if (was > 0) { P.sure ||= new WeakSet(); for (const x of g) if (x.k === 'slots') P.sure.add(x) } return P.plan(P.stale(g, P.start_, false)) }
      const go = (fresh, temp, lim, ms = room) => { const p = ours(), over = P.fresh_; P.fresh_ = far; P.temp = temp; P.until = Date.now() + ms; const ok = P.repair(p, lim, 0, 2500, fresh); P.fresh_ = over; P.until = 0; P.temp = 4; return ok ? p : null }
      const lent = () => {
        const over = P.fresh_; P.fresh_ = P.whole_ = true; P.temp = 16; P.until = Date.now() + (far ? room : Math.min(room, 30000)); let p = null
        try { p = P.loan(ours().genes); if (p && !P.repair(p, Infinity, 0, 2500)) p = null } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] loan', e && e.stack || e); p = null } P.fresh_ = over; P.whole_ = false; P.until = 0; P.temp = 4; return p
      }
      let p = part === 2 ? best : turn === 2 ? null : was > 0 && lent() || go(far && P.firstly(), far ? 16 : 4, Infinity)
      if (was > 0 && !far && turn !== 2) {
        const end = part === 3 ? 0 : Math.min(t1 + most, Date.now() + (p ? Math.max(2000, Math.min(8000, 2 * (Date.now() - t1))) : room)); for (const [f, t] of [[false, 16], [P.firstly(), 16], [false, 4]]) { if (good(p) || astray(p, was) || Date.now() >= end) break; p = better(go(f, t, p ? p.T : Infinity, end - Date.now()), p) }
      }
      if (far && part !== 1 && !(p && (turn === 1 || was > 0 && p.T < 1.0005 * was + 600))) p = better(go({ kept: [], far: 0.1, least: 3600 }, 4, p ? p.T : turn === 2 && best ? best.T : Infinity), p)
      if (p && turn !== 2) try { p = P.reseed(p, () => ours().genes, far ? 6 : 3) } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] reseed', e && e.stack || e); P.due = 0 }
      if (!p || part === 1) return p; const q = P.plan(P.clean(p)); return P.repair(q, Infinity, 0, 50) && P.score(q) <= P.score(p) ? q : p
    }
    /* A long plan that is tight can fall apart with the reserve of food: then without it. So does the rest of a plan that was made without it once it has become short (spared: how the plan was made that was shown last) */
    const tried = (l, near = 0.95, was = 0, turn = 0) => {
      if (!best && RESERVE !== 1 && (l.length > 300 || was > 0 && spared === 1)) P = make(1); const t1 = Date.now(), p = fit(l, was, turn, Infinity, RESERVE !== 1 && !best && l.length < 300 && was > 0 && turn === 1 ? 3 : 0), good = p && p.T < 1.0005 * was + 60
      if (RESERVE === 1 || best || l.length < 300 && (!(was > 0 && !good) || astray(p, was))) return p
      const Q = P; P = make(1); const q = fit(l, was, turn, p && l.length < 300 ? Math.max(3000, 1.5 * (Date.now() - t1)) : Infinity); if (q && (!p || P.score(q) < near * Q.score(p))) return q; P = Q; reserve(1.4); return p
    }
    const adopt = (g, secs, alt) => { const p = P.adopt(g, secs, undefined, alt || undefined); limit = P.loot; return p }
    const take = p => { if (p && (!best || P.score(p) < P.score(best))) best = p }
    /* plans that another thread has found for the same request (setup.mjs): the bound of the loot rule belongs to the plan and comes with it */
    const join = () => { const l = mates.filter(z => z.id === m.id); mates = []; const all = p => p.T + (long && P.loot < Infinity ? P.regain(p) : 0); for (const z of l) { if (best && !(z.seconds < best.T * 0.9995)) continue; const own = P.loot, now = best ? all(best) : Infinity; if (z.loot !== undefined) P.loot = z.loot; const p = fit(z.genes, z.seconds); if (p && (!best || P.score(p) < P.score(best) && (!long || all(p) < now))) { if (best && P.lines) P.lines.side.push({ p: best, n: 'was', t: 8, s: P.score(best) }); best = p; limit = P.loot } else P.loot = own } }
    /* new starts from where the character is now: for one that already has nearly all it takes they are far shorter than what is left of the plan of a new character */
    const own = (n, secs) => { const end = Date.now() + secs * 1000; while (n-- && Date.now() < end) { const p = P.plan(); P.until = end; if (P.repair(p, best ? 2 * best.T : Infinity, 0, 300)) take(p); P.until = 0 } }
    let late = false; if (m.genes) { take(tried(m.genes, 0.997, m.was, 1)); late = m.genes.length > 300 && m.was > 0 && best && !(best.T < 1.0005 * m.was + 600); if (late && best.T > 1.3 * m.was + 60) { late = false; take(fit(m.genes, m.was, 2)) } }      // (the running plan may have been made without the reserve: it does not get longer for its sake)
    if (m.alt) take(tried(m.alt)); const aims = JSON.stringify(m.goals), mixs = Object.values(m.state.xp).filter(x => x > P.X(30)).length > 4 ? shared(mixture(m.goals, m.state.farm && m.state.farm.on), m) : [], fresh = !best, polish = (p, n, rest = false) => { if (rest) { p = P.outfitting(p, 1); p = P.till(p, 8, 2, q => { take(q); post(sent === Infinity ? 'first' : 'better') }); p = P.outfitting(P.vend(P.excess(p, 1.5), 1.5), 1); p = P.forgo(p, 2).p } else { p = P.excess(p, n); p = P.vend(p, n); if (P.forgo) p = P.forgo(p, n).p || p } take(p) }, beside = g => {
      if (!fresh || !g.rest || !g.rest.length) return null; const Q = make(RESERVE, goalOf(g.rest)); if (Q.done(Q.start_)) return null; const h = g.rest.map(x => seedGenes([x])[0] || []).filter(l => l.length); Q.until = Date.now() + 12000
      try { const q = Q.launch(Math.min(5, 1.5 + 0.7 * g.rest.length), 200, [...h.length > 1 ? [h.flat()] : [], ...h].map(from)); if (!q || !(q.T > 0.1 * best.T)) return null; const l = q.genes.map(x => C.to(x)), cash = q.genes.reduce((t, x, k) => t + (x.k === 'do' && x.u[0] === 'gp' ? q.snap[k + 1][0] - q.snap[k][0] : 0), 0); if (!(cash > Math.max(3600, 0.05 * q.T))) return [...l, ...g]; let z = null; for (const o of [[...l, ...g], [...g, ...l]]) { let p = tried(o); if (!p) continue; p = P.vend(P.excess(p, 1), 2); if (!z || P.score(p) < P.score(z)) z = p } return z ? () => z : null } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] beside', e && e.stack || e); return null } finally { Q.until = 0 }
    }, blend = (g, n = 0, rest = false) => { try { const p = typeof g === 'function' ? g() : Array.isArray(g) ? tried(g) : g; if (p) polish(p, n || p.genes.length / 200, rest) } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] mixture', e && e.stack || e) } }; let begun = null, half = false, gift = false; if (mixs.length && !best) { begun = mixs.shift(); mixed.add(aims); try { if (begun.length > 300) { if (RESERVE !== 1) P = make(1); const slims = P.slims; P.slims = false; try { take(fit(begun, 0, 0, Infinity, 1)) } finally { P.slims = slims } half = !!best } } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] mixture', e && e.stack || e) } if (!best) blend(begun, 0.5) } const old = !!best, brief = g => { try { const slims = P.slims; let p; P.slims = false; try { p = fit(g, 0, 0, Infinity, 1) } finally { P.slims = slims } if (p && P.score(p) < 1.02 * P.score(best)) { const q = P.plan(P.clean(p)); if (P.repair(q, Infinity, 0, 50) && P.score(q) <= P.score(p)) p = q } return p } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] mixture', e && e.stack || e); return null } }; if (begun && begun.part && old && !m.genes) for (const g of mixs.splice(0)) { const was = best; blend(half ? () => brief(g) : g, 0.5); if (best !== was && best.T < was.T - 1) begun = g }
    /* the rest of the plan can have become far longer than it was (`was`), when something it relied on is missing: then nothing is shown before a new start was tried as well */
    let said = false; if (old && m.was > 0 && best.T > 1.002 * m.was + 30) { try { best = P.recover(best, m.was) } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] whilst', e && e.stack || e); P.due = 0 } if (best.T <= 1.3 * m.was + 60) { long = best.genes.length > 450; post('first'); said = true; await pause(); if (me !== run) return }
      const w = Math.min(10, Math.max(2.5, best.genes.length / 50)); P.due = Date.now() + 3000 + 1000 * w; try { let p = best; if (p.genes.length <= 300) p = P.tidy(P.cutback(P.excess(p, 0.6), 1.2, 0.03), 0.6); if (P.jilt && p.T > 1.002 * m.was) p = P.jilt(p, w); if (P.score(p) < P.score(best)) best = p; if (P.regild && best.T > 1.05 * m.was) { p = P.regild(best, w); if (P.score(p) < P.score(best)) best = p } } finally { P.due = 0 } }
    if (old && m.was > 0 && !said && sent === Infinity && el() > 15) { rough = bare = true; post('first'); rough = bare = false; await pause(); if (me !== run) return }
    const given = () => { if (!(m.mates > 1) || !begun || begun.part) return false; const was = best; join(); if (best === was || !(best.T < 0.99 * was.T)) return false; long = best.genes.length > 450; half = false; return gift = true }      // another thread has a clearly shorter plan: that one is fitted already
    let torn = m.was > 0 && !(old && best.T <= 1.06 * m.was + 300), early = Object.values(m.state.xp).filter(x => x > P.X(10)).length < 2; if (old && !torn) { long = best.genes.length > 450; if (half) { if (long && !said) { rough = bare = true; post('first'); rough = bare = false; await pause(); if (me !== run) return } if (!given()) { const q = P.plan(P.clean(best)); if (P.repair(q, Infinity, 0, 50) && P.score(q) <= P.score(best)) best = q } } post(said ? 'better' : 'first'); await pause(); if (me !== run) return; if (half && given()) { post('better'); await pause(); if (me !== run) return } if ((half || gift) && !begun.part) for (const g of mixs.splice(0)) { if (m.mates > 1) join(); const p = brief(g); if (p && P.score(p) < P.score(best)) { if (P.score(best) < 1.02 * P.score(p)) mixs.push(begun); best = p; begun = g; half = true; long = best.genes.length > 450; post('better') } else if (!p || P.score(p) < 1.02 * P.score(best)) mixs.push(g); await pause(); if (me !== run) return } if (late) { take(fit(m.genes, m.was, 2)); await pause() } if (long) { best = P.shed(best, 10); post('better'); await pause(); best = P.excess(best, 4); await pause() } } else if (old) { long = false; if (best.T <= 1.3 * m.was + 60) { post(said ? 'better' : 'first'); await pause(); if (me !== run) return } }
    /* goals that take hours or days: the shipped plans for something like it are made to fit and a few starts of its own made (launch), and then a search shares its time out between the best plan and other ways to the same thing (strive). The rest of this function is for the long ones, and for goals that get no plan this way. The third search begins with many starts of its own (race) and gets the shipped plans later: for short goals that is often better, and not all of them end up at the same */
    if (old && (begun || mixs.length && (torn || !mixed.has(aims)))) { mixed.add(aims); const full = half ? () => fit(begun, 0, 0, Infinity, 2) : best, twin = g => g.rest && g.rest.length ? [{ beside: g }] : [], list = begun ? begun.part && twin(begun).length ? begun.again ? [full] : twin(begun) : [...gift && !half ? [] : [full], ...twin(begun), ...mixs.flatMap(g => [g, ...twin(g)])] : mixs; for (const g of list) { if (m.mates > 1 && begun) join(); const was = best; if (g && g.beside) { const q = beside(g.beside); if (!q) continue; blend(q, 0, true) } else blend(g, 0, g === full && !!begun && begun.part); if (best !== was) { long = best.genes.length > 450; post('better') } await pause(); if (me !== run) return } if (torn && best.T <= 1.06 * m.was + 300) torn = false }
    const firsts = g => { const F = T.firsts || {}, G = [0, 1, 2].map(n => ground(g, n)).filter(z => z), l = new Map((G.length ? G : [g.t === 'item' ? (F.items || {})[g.item] : g.t === 'own' ? (F.own || {})[g.key] : g.t === 'kills' ? (F.kills || {})[g.monster.split('@')[0]] : null]).filter(z => z && seeds[z[0]] && z[1]).map(z => [z[0] + ' ' + z[1], z])); const f = [...l.values()].map(z => seeds[z[0]].slice(0, z[1])), w = g.t === 'kills' && g.monster.includes('@') && seeds['item_' + g.monster.split('@')[1].split(':').pop()]; return w ? [...f.slice(0, 1).map(x => [...w, ...x]), w, ...f] : f }, capped = (l, g) => { let k = l.length - 1; while (k >= 0 && l[k][0] !== 'do') k--; if (k < 0) return l; const u = l[k][3], G = goalOf([g]), z = u[0] === 'xp' ? G.xp.find(z => T.skills[z[0]] === u[1]) : u[0] === 'mxp' ? G.mxp.find(z => T.mids[z[0]] === u[1]) : u[0] === 'fill' ? (G.fill || []).find(z => T.skills[z[0]] === u[1]) : u[0] === 'have' ? G.items.find(z => T.items[z[0]] === u[1]) : null; if (!z || !(u[2] > 1.000001 * z[1])) return l; const o = l.slice(); o[k] = l[k].slice(); o[k][3] = [u[0], u[1], z[1] + 0.001]; return o }, alone = g => {      // a stored plan is made for a new character, and where there is none for this very goal, for something else that has it on the way
      if (m.goals.length < 2 || m.goals.length > 8 || old && !torn) return null; const own = seedGenes([g]), l = [...own, ...firsts(g)].filter(z => z.length <= 300); if (own[0] && (!(g.qty > 1 && g.t !== 'dungeon' || g.t === 'pool') || own[0].length > 300)) return null
      const Q = make(RESERVE, goalOf([g])); if (Q.done(Q.start_)) return []; Q.until = Date.now() + 5000; try { const p = Q.launch(1.2, 60, l.map(from)); return p ? p.genes.map(x => C.to(x)) : null } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] alone', e && e.stack || e); return null } finally { Q.until = 0 }
    }, head = g => capped(alone(g) || g.t === 'item' && g.qty >= 10 && ground(g) && !(seedGenes([g])[0] && seeds['many_' + g.item.split(':').pop() + '_' + g.qty]) && firsts(g)[0] || seedGenes([g])[0] || firsts(g)[0] || [], g), teams = m.goals.length > 2 || m.goals.length === 2 ? several(m.goals).filter(z => z[0].startsWith('grp_')) : [], heads = m.goals.length > 1 ? (() => { const h = m.goals.map(head); for (const [k, at] of teams) at.forEach((i, n) => h[i] = n ? [] : seeds[k]); return h })() : [], lows = m.goals.length > 1 ? m.goals.map((g, i) => !teams.some(z => z[1].includes(i)) && seedGenes([g])[1] ? capped(seedGenes([g])[1], g) : heads[i]) : [], ordered = () => { const w = heads.map((l, i) => i).filter(i => heads[i].length); if (w.length < 2 || w.length > 40 || old && !torn) return []; try { const l = P.arrange(w.map(i => from(heads[i])), heads.flat().length > 700 ? 8 : 6 + heads.flat().length / 100).slice(0, 2), k = P.arranged && P.arranged.makers; if (!k || heads.flat().length > 700) return l.map(o => o.map(i => w[i])); const rest = i => k.filter(j => j !== i), turn = [...rest(k[0]), k[0]], b = k.length > 2 ? l[0] : turn, low = o => Object.assign(o.slice(), { low: true }), some = w.some(i => lows[i] !== heads[i]), c = [b, ...some ? [low(b)] : [], ...k.length > 2 ? [turn] : [], ...k.map(rest), ...some ? [low(k)] : [], k], d = [...new Map(c.filter(o => o.length).map(o => [o.join() + (o.low ? 'L' : ''), o])).values()], N = 6; return (!(m.mates > 1) && m.mate === 1 && d.length > N ? [...d.slice(N), ...d.slice(0, 3)] : d.slice(0, N)).map(o => Object.assign(o.map(i => w[i]), { low: o.low })) } catch (e) { console.warn('[Goal Planner] arrange', e && e.stack || e); return [] } }, bases = () => {
      if (m.goals.filter(g => g.t === 'item').length < 4 || old && !torn) return []; const F = T.firsts || {}, one = g => g.t === 'item' ? (F.items || {})[g.item] : g.t === 'own' ? (F.own || {})[g.key] : g.t === 'kills' ? (F.kills || {})[g.monster.split('@')[0]] : null
      const l = [0, 1].flatMap(n => m.goals.map(g => ground(g, n) || (n ? null : one(g))).filter(z => z && seeds[z[0]] && z[1] && z[1] <= 300).sort((a, b) => b[2] - a[2]).slice(0, n ? 3 : 4)), t0 = Date.now(), was = P.due, most = m.goals.length > 8 ? 9000 : 4000, found = []
      const mend = (q, secs) => { P.due = Date.now() + 1000 * secs; try { return P.repair(q, Infinity, 0, 600) } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] bases', e && e.stack || e); return false } finally { P.due = was } }
      for (const z of new Map(l.map(z => [z[0] + ' ' + z[1], z])).values()) { if (Date.now() - t0 > most) break; const g0 = from(seeds[z[0]].slice(0, z[1])), q = P.plan(g0); if (mend(q, 3)) found.push({ q, s: P.score(q), end: q.genes.findLastIndex(x => x.k === 'do' && g0.includes(x)), of: found.length }) }
      const all = found.slice(); for (const f of found.slice().sort((a, b) => a.s - b.s)) { if (Date.now() - t0 > 1.2 * most) break; const { q, end } = f
        /* what is still missing at the end of that beginning is often there at once with one action (Bob the Farmer has every seed), while the repair takes the quickest one for each thing, one after the other: that action until the slowest of them is there */
        const st = end >= 0 && q.snap[end + 1][1], miss = st ? P.goal.items.filter(([i, n]) => st.items[i] < n - 1e-6) : []; if (miss.length < 2) continue; const by = new Map(), low = new Map()
        for (const [i, n] of miss) { let b = 1e9; for (const s of P.src(st, 'item', i) || []) { if (s[2] && s[2].some(r => !P.has(st, r))) continue; const t = (n - st.items[i]) * s[1], k = s[0].key + '|' + (s[3] || 0), e = by.get(k) || { l: [], t: 0 }; by.set(k, e); b = Math.min(b, t); if (!e.l.includes(i)) e.l.push(i); if (t > e.t) Object.assign(e, { t, s, i, n }) } low.set(i, b) }
        const ways = [...by.values()].filter(e => e.l.length > 1); for (const e of ways) e.sum = e.t + miss.reduce((a, z) => a + (e.l.includes(z[0]) ? 0 : low.get(z[0])), 0); const rank = new Set([...ways.slice().sort((a, b) => b.l.length - a.l.length || a.t - b.t).slice(0, 2), ...ways.slice().sort((a, b) => a.sum - b.sum).slice(0, 1)])      // (what a thief gets is priced for a new character, so not by the time alone)
        const mix = P.jointly ? P.jointly(st, miss) : null; if (mix) { const p3 = P.plan([...q.genes.slice(0, end + 1).map(x => ({ ...x })), ...mix]); if (mend(p3, 2)) all.push({ q: p3, s: P.score(p3), of: f.of }) }      // the best mix of actions for all of them
        for (const e of rank) { const p2 = P.plan([...q.genes.slice(0, end + 1).map(x => ({ ...x })), P.do(e.s, ['have', e.i, e.n])]); if (mend(p2, 2)) all.push({ q: p2, s: P.score(p2), of: f.of }) }
      }
      const out = []; for (const a of all.sort((a, b) => a.s - b.s)) if (out.length < 2 && a.s < 1.12 * all[0].s && !out.some(o => o.of === a.of)) out.push(a)
      return out.map((a, base) => ({ n: m.goals.length, l: a.q.genes.map(x => C.to(x)), base }))
    }, covers = (() => { if (old && !torn) return []; const T0 = several(m.goals).filter(z => !z[0].startsWith('grp_')), at = new Set(T0.flatMap(z => z[1])), task = T0.length ? [{ n: 0, l: [...T0.flatMap(z => seeds[z[0]]), ...m.goals.flatMap((_, i) => at.has(i) ? [] : heads[i])] }] : []; if (m.goals.length < 4) return task; const S = T.goals.all99.xp.map(z => z[0]), up = m.goals.map(g => { if (g.t !== 'level' && g.t !== 'xp') return 0; const z = goalOf([g]).xp[0]; return z && S.includes(z[0]) ? [10, 20, 30, 40, 50, 60, 70, 80, 90, 99].find(L => T.xpt[L - 1] >= z[1] - 1) || 0 : 0 }), out = []; for (const L of [...new Set(up)].sort((a, b) => b - a)) { const n = up.filter(x => x && x <= L).length; if (!L || n < 4 || out.length > 2) continue; const g = seedGenes([{ t: 'all', level: L }])[0]; if (g) out.push({ n, l: [...g, ...m.goals.flatMap((x, i) => up[i] && up[i] <= L ? [] : heads[i])] }) } return [...task, ...out, ...bases()] })(), some = m.goals.length > 1 && !covers.some(c => c.n > 15) ? ordered() : [], good = (() => { const par = some.length && P.arranged ? P.arranged.T : 1e18, out = []; for (const c of covers) { P.due = Date.now() + 10000; try { const z = P.loan(from(c.l), 1500); if (z && z.from) out.push({ l: c.l, t: z.from.T / par, base: c.base }) } catch (e) { console.warn('[Goal Planner] cover', e && e.stack || e) } finally { P.due = 0 } } return out.filter(c => c.t < 1.2).sort((a, b) => a.t - b.t) })(), race = some.length > 1 && heads.flat().length <= 700 && good[0] && good[0].l.length <= 500, lead = !race && good[0] && good[0].t < 0.9 ? good[0].l : null, ext = race && !(m.mates > 1 && (m.mate || 0) !== m.mates - 1) ? [good[0].l] : [], every = lead ? [] : some, orders = m.mates > 1 && every.length > 1 ? every.filter((_, i) => !i || i % m.mates === (m.mate || 0)) : every, ways = (l => [...l.slice(0, orders.length), ...ext, ...l.slice(orders.length)])(m.goals.length > 1 ? [...new Map([...orders, ...every, heads.map((l, i) => i)].map(o => [o.join() + (o.low ? 'L' : ''), o])).values()].map(o => o.flatMap(i => (o.low ? lows : heads)[i])).filter(l => l.length) : []), crowded = m.goals.length > 40 && !lead && !(old && !torn) ? (() => { try { const F = T.firsts || {}, G = m.goals.map(g => goalOf([g])), long = m.goals.map((g, i) => (g.t === 'item' ? (F.items || {})[g.item] || [] : g.t === 'own' ? (F.own || {})[g.key] || [] : g.t === 'mastery' ? ((F.mast || {})[g.action] || {})[g.level > 50 ? 99 : 50] || [] : [])[2] || G[i].xp.reduce((s, [k, x]) => Math.max(s, T.pace && T.pace[k] && T.pace[k][P.level(x)] || 0), 0) || 300 * heads[i].length), by = m.goals.map((_, i) => i).filter(i => heads[i].length).sort((a, b) => long[b] - long[a]); return (P.amass(by.map(i => from(heads[i])), by.map(i => G[i]), Math.min(60, 20 + 0.1 * by.length)) || []).map(x => C.to(x)) } catch (e) { console.warn('[Goal Planner] amass', e && e.stack || e); return [] } })() : [], like = ((P.merged = !lead && every.length > 1, P.beyond = !!lead) ? [lead, ...good[0].base === undefined ? [] : good.slice(1).filter(c => c.base !== undefined).map(c => c.l)] : crowded.length ? [crowded] : m.goals.length > 1 ? ways.concat(heads, seedGenes(m.goals).slice(1)) : [...seedGenes(m.goals).map(l => capped(l, m.goals[0])), ...firsts(m.goals[0])]).filter(l => l.length)
    const scratch = secs => { P.due = Date.now() + 1300 * secs + 500; try { return P.race(secs, 400) } finally { P.due = 0 } }
    brisk = (!like.some(l => l.length > 300) || every.length > 1 && heads.flat().length <= 700) && !(m.goals.some(g => g.t === 'dungeon') && (m.goals.length < 2 || heads.some(l => l.length > 250)))
    if (brisk && (!old || torn)) { P.until = Date.now() + (every.length > 1 ? 90000 : 40000); try { const says = p => { take(p); if (sent === Infinity) { rough = true; post('first'); rough = false } else if (best.T < 0.97 * sent) post('better') }, duel = every.length > 1 ? ways.slice(0, orders.length + ext.length) : []; take(m.mate > 1 && !(m.mates > 1 && duel.length) && scratch(10) || duel.length && P.derby((l => [l[0], ...(P.whittle && every[0] && every[0].length > 1 ? [made => P.whittle(heads.map(from), [...every[0]], 5, made)] : []), ...l.slice(1)])((m.mate && !(m.mates > 1) ? duel.slice().reverse() : duel).map(l => Object.assign(() => P.fitout(from(l)), { raw: () => from(l) }))), [0, 3, 9, 15, 18, 28, 30][Math.min(6, duel.length)], says) || P.launch(6, 400, (m.mate ? like.slice().reverse() : like).map(from), says)); if (duel.length) P.offer(like.slice(duel.length).filter(l => !heads.includes(l) && !duel.some(d => d.length === l.length && d[0] === l[0])).map(from)) } finally { P.until = 0 } if (best) { post(sent === Infinity ? 'first' : 'better'); await pause(); if (me !== run) return } }
    if (best && !(old && !torn) && m.goals.length > 1 && m.goals.some(g => g.t === 'gp') && best.genes.length < 9000) {
      const l = (m.aims || m.goals).filter(g => g.t !== 'gp'), h = m.goals.flatMap((g, i) => g.t === 'gp' ? [] : heads[i] || []); if (l.length) try {
        const Q = make(RESERVE, goalOf(l)); let g = []; if (!Q.done(Q.start_)) { Q.until = Date.now() + 8000; const q = Q.launch(3, 100, h.length ? [from(h)] : []); g = q ? q.genes : null } if (g) { const p = P.plan(g.map(x => ({ ...x }))); P.until = Date.now() + 8000; if (P.repair(p, best.T, 0, 600) && P.score(p) < P.score(best)) { take(p); if (P.chores) { P.until = 0; P.chores_ = null; take(P.chores(p, 6)) } post('better') } }
      } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] apart', e && e.stack || e) } finally { P.until = 0 } await pause(); if (me !== run) return
    }
    if (brisk && best && (old && !torn || m.mate > 1)) P.offer(like.map(from)); brisk = brisk && !!best && best.T < 6e6 && (every.length < 2 || best.genes.length <= 450)
    /* a long plan: the shipped one is made to fit again and again for a while, with other limits of the loot rule and other picks, the best one counts (refit). The first one is there after some seconds (all99 about twenty). As good as what adopt makes of it in minutes, or better (all99 1'605 instead of 1'651 h, with the masteries 6'340 instead of 6'485 h) */
    let tuned = !old && !!best && (every.length > 1 || m.goals.length === 1 && m.goals[0].t === 'kills' && like.length > 0); const more = { early: [6, (p, s) => P.early(p, s)], ...(m.goals.length === 1 && m.goals[0].t !== 'all' ? { afresh: [8, (p, s) => P.afresh(p, s), m.mate > 1 ? 1 : 3], strive: [6, (p, s) => P.strive(p, s)] } : {}) }; if (!brisk && (!old && !best || torn) && !early && like[0] && like[0].length > 80) {
      const far = long = like[0].length > 300; if (far) P = make(1); if (m.goals.length > 1 && !(old && !torn)) { const l = m.goals.map((_, i) => i).filter(i => heads[i] && heads[i].length); P.guides = P.guiding(l.map(i => from(heads[i])), l.map(i => goalOf([m.goals[i]]))); P.guides.credit = crowded.length > 0 } P.until = Date.now() + (far ? Math.max(300000, 100 * like[0].length) : 120000); try { take(P.refit(from(like[0]), P.merged || P.beyond ? 1 : far ? Math.max(20, Math.min(0.4 * m.budget, like[0].length / (like[0].length > 700 ? 15 : 25))) : 5, p => { if (torn && best && P.score(best) <= P.score(p)) return; best = p; rough = true; post(sent === Infinity ? 'first' : 'better'); rough = false })) } finally { P.until = 0 }
      if (best) { limit = P.loot; tuned = !torn; if (sent === Infinity) { rough = true; post('first'); rough = false } await pause(); if (me !== run) return } else long = false
    } if (!brisk && best && (best.genes.length > 450 || best.T >= 6e6) && !torn) long = true      // from here on a long plan gets its time in pieces, each kind of work as much as it gains (grind)
    if (!brisk && best && !torn && best.genes.length <= 450 && best.T < 6e6) { long = false; brisk = true; P.offer(like.map(from)) }      // a shipped plan of many steps that came out short for this game
    if (best && !torn && m.goals.length === 1 && seedGenes(m.goals)[0]) tuned = true      // there is a shipped plan for this very goal, and a plan was made of it
    const key = JSON.stringify(m.goals); if (long && milled && milled.key === key) { P.mill = milled.mill; if (milled.done) P.fresher = { out: true } }      // (a plan of its own from the start: once for each goal)
    /* in the middle of a game: what the shipped plan trains although it is already there falls away step by step. Quicker than mending that plan as it is, which is only tried without a result here. A very long plan gets its time whatever the budget is: cut short it can come out several times as long */
    if (!old && !early && !brisk && !long) { const l = seedGenes(m.goals)[0]; if (l && l.length > 80) { if (l.length > 300) P = make(1); send({ type: 'work', id: m.id, elapsed: el(), budget: m.budget }); await pause(); own(3, P.plan().genes.length <= 6 ? 90 : 6); const lean = best && best.genes.length <= 80; if (lean) { post('first'); await pause() } rough = l.length > 300 && !torn; if (rough) P.show = p => { if (best && P.score(p) >= P.score(best)) return; take(p); post(sent === Infinity ? 'first' : 'better') }; take(adopt(from(l), lean ? Math.min(10, m.budget * 0.3) : l.length > 300 ? 120 : Math.min(60, m.budget * 0.3))); P.show = null; if (me !== run) return; if (rough && best) { post('better'); await pause(); if (me !== run) return; best = P.lazy(P.sift(P.sift(best, 40), 50, 12), 10); rough = false } if (best) post(sent === Infinity ? 'first' : 'better') } }
    if (!best || old && m.fresh && !brisk) { for (const l of m.goals.length > 1 && like[0] && like[0].length > 300 ? [like[0], ...seedGenes(m.goals)] : seedGenes(m.goals)) {
      if (early && !old && !best && l.length > 300) P = make(1); const small = l.length <= 80; if (small) { if (!early) take(adopt(from(l), 3)); own(4, early ? 4 : 10) }      // short goals: a start of its own is often far better, for an advanced character than the plan of a new one, for a new one than a plan that was made under other rules
      take(tried(l)); if (best && !torn && sent === Infinity) post('first'); await pause(); if (me !== run) return
    } }
    /* a new character: the shipped plan for its goal fits as it is, so the search goes on from it at once */
    if (early && !old && !brisk && best && !torn) { if (like[0] && like[0].length > 80 || m.goals.length === 1 && seedGenes(m.goals)[0]) tuned = true; if (best.genes.length > 450 || best.T >= 6e6) { long = true; limit = P.loot } }
    if (!best && !grace && vast) return again()
    if (!best) for (let n = 0; n < 4 && !best && (n < 1 || el() < 15); n++) { send({ type: 'try', id: m.id, n: n + 1 }); await pause(); if (me !== run) return; P.temp = [4, 2, 8, 4][n]; P.until = Date.now() + 10000; const p = P.plan(); if (P.repair(p, Infinity, 0, 600)) take(p); else P.why = p.why; P.temp = 4; P.until = 0 }
    /* a thing without a plan of its own: one of the shipped plans has it on the way (T.firsts: plan, steps, seconds). Its beginning gets there, and what only served the rest of that plan falls away */
    const F = !old && !brisk && m.goals.length === 1 && T.firsts && (ground(m.goals[0], m.mate) || (m.goals[0].t === 'item' ? T.firsts.items[m.goals[0].item] : m.goals[0].t === 'own' ? T.firsts.own[m.goals[0].key] : null)); if (F && !tuned && seeds[F[0]] && (!best || F[2] < (early ? 1.3 : 4) * best.T && best.T > 7200)) {
      if (best && !torn && sent === Infinity) post('first'); await pause(); if (me !== run) return; const l = seeds[F[0]].slice(0, F[1]), p = early || l.length < 40 ? fit(l) : adopt(from(l), 15); if (p) { const q = P.forgo(p, 4).p; take(q); if (q.T > 36000) take(P.omit(q, 6).p); if (best && !torn) { post(sent === Infinity ? 'first' : 'better'); await pause(); if (me !== run) return } }
    }
    /* the ways that are always there. A shipped plan for a skill that the goal needs far up, or for a dungeon on the way, makes the character strong enough, and the goal follows from there; for a long one half of it is tried next and so on. Several goals are planned one by one and put together: that works whenever each of them can be reached. The search shortens the rest */
    const go = (Q, g, secs, fixes = 2500) => { Q.until = Date.now() + secs * 1000; try { const p = Q.plan(g); if (Q.repair(p, Infinity, 0, fixes)) return p; Q.why = p.why; return null } finally { Q.until = 0 } }, neat = (Q, p) => { const c = Q.plan(Q.clean(p)); return Q.repair(c, Infinity, 0, 50) && c.T <= p.T ? c : p }
    /* what is made in big heaps, and a plan without them: they are asked for anew, and with the level there is by then it is often another thing that is made */
    const heap = (p, k) => { const g = p.genes[k], t = p.snap[k + 1][0] - p.snap[k][0]; return g.k === 'do' && g.u[0] === 'have' && !/^(combat|dungeon):/.test(g.a) && t > 0.03 * p.T ? t : 0 }
    const heaps = p => p.genes.reduce((s, _, k) => s + heap(p, k), 0), light = p => p.genes.filter((_, k) => !heap(p, k)).map(g => { const c = { ...g }; delete c.f; return c })
    const fought = p => p.genes.reduce((s, g, k) => s + (g.k === 'do' && /^(combat|dungeon):/.test(g.a) ? p.snap[k + 1][0] - p.snap[k][0] : 0), 0)
    const sure = (Q, goals, secs) => {
      const end = Date.now() + secs * 1000, need = Q.dungeons(); let b = null; const keep = p => { if (p && (!b || p.T < b.T)) b = p; return p }
      if (Q !== P) for (let n = 0; n < 3 && Date.now() < end && !(n && b && b.T < 36000); n++) keep(go(Q, [], 6, 600)); for (const l of Q !== P ? seedGenes(goals).slice(0, 1) : []) keep(go(Q, from(l), 20))
      if (!b || b.T > 360000) for (const n of Q.trades.slice(0, 3)) { const l = seeds[SEED[T.skills[n]] + '99']; if (l && Date.now() < end) { const p = go(Q, from(l), 20); if (p) keep(neat(Q, p)) } }
      if (!b || b.T > 7200000) {
        const all = Object.keys(seeds).filter(k => /^dung_|^all99m?$/.test(k) && seeds[k].length > 100 && !need.includes(k)).sort((x, y) => (x === 'all99m') - (y === 'all99m') || seeds[x].length - seeds[y].length), l = need.filter(k => seeds[k]).sort((x, y) => seeds[y].length - seeds[x].length).slice(0, 4).concat(b ? [] : all)
        let n = 0; for (const k of l) {      // (l changes in here). Which of them is good ground differs by a factor of six: a goal that takes long gets several
          if (b && (Date.now() > end || n > 3 || b.T < 360000) || Date.now() > end + 60000) break; const g = from(seeds[k]), p = go(Q, g.slice(), 45)
          if (!p) { const w = Q.why, lack = w && w.kind === 'item' && /^cleared:/.test(T.items[w.what]) ? 'dung_' + T.items[w.what].split(/[:/]/)[2] : ''; if (seeds[lack] && l.indexOf(lack) > l.indexOf(k)) { l.splice(l.indexOf(lack), 1); l.splice(l.indexOf(k) + 1, 0, lack) } continue }      // the dungeon that was asked for comes next
          n++; let c = p; if (Q === P && !best) { best = p; post('first'); c = best } let lo = 0, hi = g.length; for (let n = 0; n < 5 && hi - lo > 4 && Date.now() < end; n++) { const mid = (lo + hi) >> 1, q = go(Q, g.slice(0, mid), 8); if (q && q.T < c.T) { c = q; hi = mid } else lo = mid } keep(neat(Q, c))
        }
      } return b
    }
    let whole = false      // put together from its parts
    const split = async () => {      // what it is made of or paid with, one by one, and put together
      if (goal.items.length + goal.own.length !== 1) return
      const i = goal.items.length ? goal.items[0][0] : -1, q = i < 0 ? 1 : goal.items[0][1] - (P.start_.items[i] || 0), z = i < 0 ? null : T.shop.find(y => y[0] === i), a = i < 0 || z ? null : P.makers(i)[0], cost = i < 0 ? T.boosts[goal.own[0]].cost : z ? z[4] : a ? a.inp || [] : []
      const need = cost.map(([j, n]) => ({ t: 'item', item: T.items[j], qty: Math.ceil(n * q - 1e-9) })).filter(g => !(P.start_.items[ix.item.get(g.item)] >= g.qty)), l = []
      if (need.length > 1 && need.length < 7) { for (const g of need) { const Q = make(1, goalOf([g])), b = sure(Q, [g], 90); if (!b) break; l.push(b); await pause(); if (me !== run) return } reserve(1) }
      if (l.length === need.length && l.length > 1) { l.sort((x, y) => y.T - x.T); for (const o of [l, l.slice().reverse()]) { const p = go(P, o.flatMap(b => b.genes), 60); if (p) { take(neat(P, p)); whole = true } } }
    }
    /* found nothing from the start: behind a shipped plan that gets far, where every fight can be won that can be won at all. All of them for a short time first; one that ran out of time goes on from there in the next round */
    if (!best) {
      const open = new Map(); let on = true; P = make(1)      // (without the reserve of food: a long plan holds together far more quickly)
      for (let most = 30; !best && on && el() < 400; most *= 2) {
        on = false
        for (const k of ['dung_Impending_Darkness', 'all99', 'dung_Into_the_Mist', 'all90']) {
          if (!seeds[k] || most > 30 && !open.has(k)) continue; send({ type: 'try', id: m.id, n: 1 }); await pause(); if (me !== run) return
          const was = open.get(k), l = from(seeds[k]), e = l.findIndex(x => x.k === 'do' && x.u[0] === 'goal'); if (e >= 0) l.length = e; const p = was || P.plan(l); P.due = Date.now() + most * 1000
          try { if (P.repair(p, Infinity, was ? Math.min(p.why.k, p.snap.length - 1) : 0, 3000, true)) { take(p); post('first'); break } if (Date.now() > P.due && p.why) { open.set(k, p); on = true } else { open.delete(k); P.why = p.why } } finally { P.due = 0 }
        }
      }
      if (best) { await pause(); if (me !== run) return; take(neat(P, best)); best = P.forgo(best, 20).p; post('better') }
    }
    if (!old && !tuned && (!best || best.T > 360000)) {
      if (best && sent === Infinity) post('first'); await pause(); if (me !== run) return; if (!best) P = make(1)      // without the reserve of food: a long plan holds together far more quickly
      const spare = RESERVE, left = m.goals.length > 1 && m.goals.length < 9 ? m.goals : []; let l = []
      for (const g of left) { const Q = make(spare, goalOf([g])); if (Q.done(Q.start_)) continue; const b = sure(Q, [g], 100 / left.length); if (b) l.push(b); await pause(); if (me !== run) return } reserve(spare)
      l.sort((x, y) => y.T - x.T); if (l.length > 1) for (const o of [l, l.slice().reverse()]) { const p = go(P, o.flatMap(b => b.genes), 40); if (p) take(neat(P, p)) } if (best && sent === Infinity) post('first')
      if (!best && T.shop.some(y => goal.items.length && y[0] === goal.items[0][0] && y[4].length > 1)) await split(); if (me !== run) return
      if (!best || !left.length && best.T > 0 && !whole) take(sure(P, m.goals, 90)); if (!best) await split(); if (me !== run) return; if (best && sent < Infinity) post('better')
    }
    /* a goal that is fought for: how the character fights is settled by the ground it starts from, and the search hardly ever gets from one style to another. So the beginnings of several plans are compared, each cut to the length that suits the goal */
    if (!old && !brisk && best && best.T > 36000 && !tuned && best.genes.length < 500 && !(m.goals.length > 1) && fought(best) > 0.2 * best.T) {
      if (sent === Infinity) post('first'); const end = Date.now() + 45000
      for (const k of ['dung_StrongholdOfMagic', 'range70', 'att70', 'range99', 'dung_Volcanic_Cave']) {
        if (Date.now() > end) break; if (!seeds[k]) continue; await pause(); if (me !== run) return
        const g = from(seeds[k]); let c = go(P, g.slice(), 15), lo = 0, hi = g.length; for (let n = 0; n < 5 && hi - lo > 4 && Date.now() < end; n++) { const mid = (lo + hi) >> 1, q = go(P, g.slice(0, mid), 6); if (q && (!c || q.T < c.T)) { c = q; hi = mid } else lo = mid }
        if (c && c.T < 1.2 * best.T) take(neat(P, c))
      } if (sent < Infinity) post('better')
    }
    /* one thing that takes a big part of the whole time, done by a skill that was never trained (a thousand hours of sardines for a hard fight): the shipped plan for that skill goes in front */
    if (!old && !brisk && best && best.T > 36000 && !tuned && best.genes.length < 500) {
      if (sent === Infinity) post('first'); const end = Date.now() + 40000, seen = new Set()
      for (let n = 0; n < 6 && Date.now() < end; n++) {
        const h = new Map(); best.genes.forEach((g, k) => { if (g.k !== 'do' || g.a === 'AGI' || /^(combat|dungeon):/.test(g.a)) return; const s = P.act(g.a).skill, x = h.get(s) || [0, 100]; x[0] += best.snap[k + 1][0] - best.snap[k][0]; x[1] = Math.min(x[1], P.levels(best.snap[k][1])[s]); h.set(s, x) })
        const w = [...h].filter(([s, x]) => x[0] > 0.12 * best.T && SEED[T.skills[s]] && !seen.has(s)).sort((x, y) => y[1][0] - x[1][0])[0]; if (!w) break; seen.add(w[0])
        for (const L of ['50', '70']) { const l = seeds[SEED[T.skills[w[0]]] + L]; if (!l || +L <= w[1][1] || Date.now() > end) continue; await pause(); if (me !== run) return; const p = go(P, from(l).concat(light(best)), 12); if (p && p.T < 1.1 * best.T) take(neat(P, p)) }
      }
      /* the same thing made of something else: a familiar takes any fish, a million shrimps or a few thousand crabs */
      const forms = [...new Set(best.genes.filter(g => g.k === 'do' && g.a !== 'AGI' && P.act(g.a).m >= 0 && P.act(g.a).inp).map(g => P.act(g.a).m))].map(m => T.acts.filter(a => a.m === m && a.inp && a.inp.length && a.inp.every(([i]) => P.shop.has(i) || P.makers(i).length))).filter(l => l.length > 3)
      const till = Date.now() + 30000; for (const l of forms) for (const a of l) {
        if (Date.now() > till) break; const b = best.genes.filter((g, k) => g.k === 'do' && P.act(g.a).m === a.m); if (!b.length || b.every(g => g.a === a.key) || heaps(best) < 0.1 * best.T) continue; await pause(); if (me !== run) return
        const p = go(P, light(best).map(g => g.k === 'do' && g.a !== 'AGI' && P.act(g.a).m === a.m ? { ...g, a: a.key } : g), 5); if (p && p.T < best.T) take(neat(P, p))
      } if (sent < Infinity) post('better')
    }
    if (!best) for (let n = 0; n < 6 && !best && el() < 400; n++) { await pause(); if (me !== run) return; P.temp = [4, 2, 8][n % 3]; const p = P.plan(); P.until = Date.now() + 60000; if (P.repair(p, Infinity, 0, 3000)) take(p); else P.why = p.why; P.temp = 4; P.until = 0 }
    if (!best && !grace && left < 60) return again(); if (!best) { const w = P.why || {}, low = m.goals.map(g => g.t === 'item' ? ix.item.get(g.item) : undefined).find(i => i !== undefined && P.brew(P.start_, i) >= 0); if (low !== undefined) return send({ type: 'fail', id: m.id, kind: 'potion', what: T.items[low], now: T.items[P.brew(P.start_, low)] }); return send({ type: 'fail', id: m.id, kind: w.kind || '?', what: w.kind === 'item' || w.kind === 'glove' ? T.items[w.what] : w.kind === 'xp' ? T.skills[w.what] : null }) }
    /* a plan that adopt had no part in: the bound of the loot rule that suits it. In a short plan one more slot costs hours, far more than most things take to be collected again. With the higher bound the slots that were bought for loot fall away */
    const ease = () => { if (limit !== undefined || !(T.loot > 0) || !P.patience) return; const l = P.patience(best, []); if (l > P.loot) { P.loot = l; const p = P.plan(best.genes.filter(g => g.k !== 'slots')); P.until = Date.now() + 15000; const ok = P.repair(p, Infinity, 0, 1500); P.until = 0; if (ok) { take(p); take(neat(P, p)) } } limit = P.loot }; if (!brisk && !long) ease()
    const big = best.genes.length > 80; if (sent === Infinity && (!torn || big)) post('first')
    if (!big && !brisk && m.budget > 15) { send({ type: 'work', id: m.id, elapsed: el(), budget: m.budget }); await pause(); if (me !== run) return; const secs = Math.min(12, m.budget * 0.2); P.due = Date.now() + 1300 * secs + 500; let f; try { f = P.race(secs, 400) } finally { P.due = 0 } const g = torn && f ? P.anneal(f, Math.min(12, m.budget * 0.25), 0.03) : f; take(g); post(sent === Infinity ? 'first' : 'better') }
    if (m.budget > 15 && !brisk && !long) { best = P.forgo(P.early(best, Math.min(big ? 20 : 8, m.budget * 0.2)), m.budget * 0.1).p; if (best.T > 360000) best = P.omit(best, m.budget * 0.1).p; if (!big) best = P.tidy(best, Math.min(3, m.budget * 0.05)); join(); post('better') }
    const lonely = m.goals.length > 1 && P.lonely ? secs => { try { const q = P.lonely(best, secs, (k, w, n) => { const g = k === 'have' ? { t: 'item', item: T.items[w], qty: Math.max(1, Math.round(n)) } : k === 'xp' ? { t: 'level', skill: T.skills[w], level: P.level(n + 1) } : null; return g ? [...seedGenes([g]), ...firsts(g)].filter(l => l.length && l.length <= 300).slice(0, 3).map(from) : [] }); if (self.LONE) self.LONE(P.lonely_); if (q !== best) { best = q; return true } } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] lonely', e && e.stack || e) } return false } : null; const chapter = m.goals.length > 1 && P.chapter ? (secs, kinds) => { if (best.genes.length > 450) return false; try { const q = P.chapter(best, secs, (k, w, n) => { const g = k === 'fill' ? { t: 'pool', skill: T.skills[w], xp: n } : k === 'xp' ? { t: 'level', skill: T.skills[w], level: P.level(n + 1) } : k === 'mxp' ? { t: 'mastery', action: T.mids[w], level: P.level(n + 1) } : null; return g ? [...seedGenes([g]), ...firsts(g)].filter(l => l.length && l.length <= 300).slice(0, 2).map(from) : [] }, kinds); if (self.CHAP) self.CHAP(P.chapter_ && P.chapter_.log.at(-1)); if (q !== best) { best = q; return true } } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] chapter', e && e.stack || e) } return false } : null; let alone_ = !!lonely, begins = chapter && m.goals.length > 8 && m.budget > 20 ? Math.min(2, m.goals.filter(g => g.t === 'pool' || g.t === 'mastery').length) : 0
    let aside = m.goals.length === 1 && m.goals[0].t === 'gp' && !!P.solos && P.goal.gp - P.funds(P.start_) > 1e6; const first0 = best
    for (let c = 3; el() < m.budget && me === run; c = Math.min(8, c + 1)) { send({ type: 'work', id: m.id, elapsed: el(), budget: m.budget }); await pause(); if (me !== run) return; if (begins > 0) { begins--; if (chapter(Math.min(20, 0.25 * m.budget), ['fill', 'mxp'])) { post('better'); continue } } if (alone_ && el() > 0.33 * m.budget) { alone_ = false; if (lonely(Math.min(5, 0.2 * m.budget))) { post('better'); continue } } if (brisk) { if (el() > 0.4 * m.budget) ease(); if (aside && el() > 0.33 * m.budget) { aside = false; try { const s = P.breadwin(best), q = P.breadwin(first0) !== s ? first0 : P.solos(1, 1.5, s)[0]; if (q && q.T < 1.6 * best.T) { P.fresher = { p: q, t: 0, out: false, won: false, lines: null, mill: null, slots: null }; best = P.afresh(best, 0.25 * m.budget) } } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] aside', e && e.stack || e) } P.fresher = undefined; post('better'); continue } best = P.strive(best, Math.min(best.T > 360000 ? 8 : 4, Math.max(1, m.budget - el()))); join(); post('better'); continue } if (long) { best = P.grind(best, Math.min(8, Math.max(1, m.budget - el())), more); milled = { key, mill: P.mill, done: !!P.fresher && P.fresher.out }; join(); post('better'); continue } best = P.anneal(best, Math.min(c, Math.max(1, m.budget - el())), 0.015); if (c % 2) best = P.early(best, Math.min(c, Math.max(0.1, m.budget - el())) / 2); else if (!big) best = P.tidy(best, Math.min(c, Math.max(0.1, m.budget - el())) / 2); join(); post('better') }
    if (me === run) post('done'); if (m.quiet) return
    /* after that the search goes on without an end (m.on): a piece of work, then a rest, so that the machine stays free for the game. The next plan that is asked for ends it. Now and then it moves further away, short plans also get new starts. What was tried is remembered (P.remember). Without a better plan for a while it starts again somewhere else: a line of its own gets time to become better than the best plan, then the next one follows, each further away */
    const share = (self.navigator && self.navigator.hardwareConcurrency || 4) > 2 ? 0.5 : 0.2; if (m.on) P.remember(); let side = null, age = 0, far = 0, gain = Date.now() - (m.idle || 0) * 1000; const LONG = big ? 24 : 12; let broken = 0; if (m.on) for (let n = 1; me === run; n++) {
      const t = Date.now(); try {
      join()
      const was = P.score(best), still = t - gain > 180000
      if (lonely && n % 40 === 20) lonely(4); else if (chapter && n % 20 === 10) chapter(8); else if (brisk) best = P.strive(best, best.T > 360000 ? 8 : 3); else if (long) { best = P.grind(best, 5, more); milled = { key, mill: P.mill, done: !!P.fresher && P.fresher.out } } else
      if (still && n % 2) {      // the other line
        if (!side) { far = far % 4 + 1; age = 0; side = !big && far % 2 ? P.race(4, 400) : P.away(best, 4 * far, 0.05 * far, 4) } else { side = P.anneal(side, 3, 0.03 * (1 - age / LONG) + 0.005); if (++age > LONG || age > LONG / 2 && P.score(side) > 1.2 * was) side = P.score(side) < was ? side : null }
        if (side && P.score(side) < was) { take(side); side = null }
      } else if (!big && n % 5 === 0) take(P.race(4, 400)); else if (!big && n % 5 === 3) best = P.tidy(best, 3); else if (big && n % 10 === 5) best = P.front(best, 6, n % 20 === 5 ? 48 : 12); else if (big && n % 10 === 9) best = n % 20 === 9 ? P.sift(P.tooled(best, 3), 4) : P.lazy(best, 4); else if (n % 5 === 2) best = P.early(best, 3); else if (n % 5 === 4) best = P.forgo(best, 3).p; else best = P.anneal(best, 3, n % 4 ? 0.015 : 0.05)
      if (P.score(best) < was * 0.9995) gain = Date.now(); post('better')
      } catch (x) { if (!(best && sent < Infinity) || ++broken > 30) throw x; P.due = P.until = 0; side = null; console.warn('[Goal Planner] a piece of the search failed', x && (x.stack || x.kind) || x) }
      send({ type: 'on', id: m.id, elapsed: el(), idle: (Date.now() - gain) / 1000 })
      await new Promise(r => setTimeout(r, (Date.now() - t) * (1 / share - 1)))
    }
  } catch (e) {
    if (best && sent < Infinity) { console.warn('[Goal Planner] search ended early', e && (e.stack || e.kind) || e); return send({ type: 'fail', id: m.id, kind: e.kind, over: true }) }      // the plan that is shown stays
    send({ type: 'fail', id: m.id, kind: e && e.kind || 'error', what: e && e.what !== undefined && typeof e.what === 'string' ? e.what : null, error: e && e.stack ? e.stack.split('\n').slice(0, 10).join(' ') : null }) }
}
setInterval(() => send({ type: 'beat' }), 1000)      // timers of the page are slowed down while its tab is hidden, those of a worker are not
let spared = 0
let synced = Promise.resolve()
self.onmessage = e => { const m = e.data; if (m.type === 'init') init(m).catch(x => send({ type: 'fail', id: 0, kind: 'error', error: String(x) })); else if (m.type === 'sync') { run++; synced = sync(m).then(n => send({ type: 'ready', changed: n })).catch(x => send({ type: 'fail', id: 0, kind: 'error', error: String(x && x.stack || x) })) } else if (m.type === 'plan') { const me = ++run; synced.then(() => me === run && plan(m)) } else if (m.type === 'ask') synced.then(() => ask(m)).catch(x => console.error(x)); else if (m.type === 'mate') mates.push(m); else if (m.type === 'stop') run++ }
