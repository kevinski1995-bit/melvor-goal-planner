import sys
p=sys.argv[1]; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
# tasks of the town as something that is bought once (withTasks in own.js)
r("{ withOwn, withKills, real } = require('./own.js')","{ withOwn, withKills, withTasks, real } = require('./own.js')")
r("kills: !!withKills, extras:","kills: !!withKills, tasks: !!withTasks, extras:")
r("m.hunt || []].join('|'); if (own !== mine)","m.hunt || [], ...(m.jobs || []).map(x => x.key + +x.asked + [x.cost, x.kills, x.xp].join())].join('|'); if (own !== mine)")
r("withKills(T, m.hunt); index()","withKills(T, m.hunt); if (withTasks && m.jobs && m.jobs.length) { const un = withTasks(T, m.jobs); if (un.length) console.warn('[Goal Planner] tasks without a way', un) } index()")
# what can be reached: rewards as well. gift: what only a task brings, and how much of it
r("    let more = true\n    while (more) {" if s.count("    let more = true\n    while (more) {") else "let more = true\n    while (more) {","let more = true, late = !(T.jobs || []).length; no.gift = new Map()\n    while (more || !late) {\n      if (!more) { late = true; const had = new Set(I); T.jobs.forEach(g => { for (const [i] of T.boosts[g].give) if (!had.has(i)) no.gift.set(i, 0) }) }")
r("T.boosts.forEach((b, g) => { if (!B.has(g) && b.kind !== 'auto' &&","if (late) for (const g of T.jobs || []) if (B.has(g)) for (const [i] of T.boosts[g].give) add(I, i)\n      T.boosts.forEach((b, g) => { if (!B.has(g) && b.kind !== 'auto' &&")
r("    /* goals: having a few pieces is no way to more of them */\n","    for (const i of no.gift.keys()) no.gift.set(i, (T.jobs || []).reduce((t, g) => t + (B.has(g) && !st.own[g] ? T.boosts[g].give.reduce((q, z) => q + (z[0] === i ? z[1] : 0), 0) : 0), 0))\n    /* goals: having a few pieces is no way to more of them */\n")
r("no.more = i => this.keys.length > 0 && (","no.more = i => this.keys.length > 0 && ((no.gift.get(i) || 0) > 0 || ")
r("const spent = q => q[0] === 2 && (","const gift = q => { const n = R.gift.get(q[1]); return n > 0 && q[2] > st.items[q[1]] + n ? Math.floor(st.items[q[1]] + n) : -1 }\n    const spent = q => q[0] === 2 && (gift(q) >= 0 || ")
r("{ most: once(w) ? 1 : ","{ most: gift(w) >= 0 ? gift(w) : once(w) ? 1 : ")
r("for (const [i, l] of T.open) if (l.some(z => z[0] === q[1])) ways.push([[2, i, 1]]) }","for (const [i, l] of T.open) if (l.some(z => z[0] === q[1])) ways.push([[2, i, 1]]); for (const g of T.jobs || []) if (T.boosts[g].give.some(z => z[0] === q[1])) ways.push([...T.boosts[g].reqs, ...T.boosts[g].cost.map(z => [2, z[0], z[1]])]) }")
r("const R = this.realm(st), T = this.T, G = this.goal, name =","const T = this.T, G = this.goal, name =")
r("    const once = q => q[2] > 1 &&","    const R = this.realm(st), once = q => q[2] > 1 &&")
# something that only a task brings: the task is handed in. After that whatever the planner does itself
r("  fix(pl, z) {\n","""  fix(pl, z) {
    if (z.kind === 'item' && this.T.jobs && this.T.jobs.length) { const R = this.realm(this.start_); if (R.gift.has(z.what)) { const st = pl.snap[z.k][1], l = this.T.jobs.filter(g => !st.own[g] && !this.noBuy[g] && R.B.has(g) && this.T.boosts[g].give.some(y => y[0] === z.what)); if (!l.length) return null; pl.genes.splice(z.k, 0, { k: 'buy', g: l.length > 1 ? this.rng.of(l) : l[0] }); return z.k } }
""")
r("filter(g => T.boosts[g].ok && T.boosts[g].kind !== 'auto' && T.boosts[g].kind !== 'pet')","filter(g => T.boosts[g].ok && T.boosts[g].kind !== 'auto' && T.boosts[g].kind !== 'pet' && !T.boosts[g].give)")
r("  /* tools, upgrades and constellations as early as they pay:","""  /* Tasks of the town whose reward makes the plan shorter. First each one is put at the start as a present: what the plan saves with it is the most that it can be worth (win), and what is missing for it costs about `lose`. The best are tried as they are, at the places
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
  /* tools, upgrades and constellations as early as they pay:""")
r("  early(p, secs) {\n","  early(p, secs) {\n    p = this.chores(p, 0.4 * secs)\n")
# the chosen tasks are handed in: one thing each instead of the items, kills and XP they ask for
r("const goal = goalOf(m.goals), core","const goal = goalOf(m.aims || m.goals), core")
r("if (hs.size) b.herbs = [...hs] }","if (hs.size) b.herbs = [...hs]; { const y = T.boosts[g.g]; if (y.give) { b.give = y.give.map(([i, q]) => [I(i), q]); b.gain = y.gain } const l = y.give && T.boosts[g.g].reqs.filter(z => z[0] === 2 && /^melvor(?!F:Bank_Slot_Token)/.test(I(z[1]))).map(z => [I(z[1]), z[2]]); if (l && l.length) b.needs = l } }")
# GP and other goals: the others alone, and the money after that. One action for all of it (a thief that also finds chests with bars) can take a hundred times as long, and the search does not get away from it
r("    if (brisk && best && (old && !torn || m.mate > 1)) P.offer(like.map(from));","""    if (best && !(old && !torn) && m.goals.length > 1 && m.goals.some(g => g.t === 'gp') && best.genes.length < 9000) {
      const l = (m.aims || m.goals).filter(g => g.t !== 'gp'), h = m.goals.flatMap((g, i) => g.t === 'gp' ? [] : heads[i] || []); if (l.length) try {
        const Q = make(RESERVE, goalOf(l)); let g = []; if (!Q.done(Q.start_)) { Q.until = Date.now() + 8000; const q = Q.launch(3, 100, h.length ? [from(h)] : []); g = q ? q.genes : null } if (g) { const p = P.plan(g.map(x => ({ ...x }))); P.until = Date.now() + 8000; if (P.repair(p, best.T, 0, 600) && P.score(p) < P.score(best)) { take(p); if (P.chores) { P.until = 0; P.chores_ = null; take(P.chores(p, 6)) } post('better') } }
      } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] apart', e && e.stack || e) } finally { P.until = 0 } await pause(); if (me !== run) return
    }
    if (brisk && best && (old && !torn || m.mate > 1)) P.offer(like.map(from));""")
open(p,'w').write(s); print('ok')
