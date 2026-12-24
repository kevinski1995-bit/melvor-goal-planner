# python3 worker_launch.py <worker.js>: the quick search (launch, strive, offer in js/search.js) in the worker of the mod, for the version of 934204dd3 (0.5.13)
import sys
p=sys.argv[1]; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("if (old && !torn) { post('first'); await pause() }\n","""if (old && !torn) { long = best.genes.length > 300; post('first'); await pause() }
    /* goals that take hours or days: the shipped plans for something like it are made to fit and a few starts of its own made (launch), and then a search shares its time out between the best plan and other ways to the same thing (strive). The rest of this function is for the long ones, and for goals that get no plan this way. The third search begins with many starts of its own (race) and gets the shipped plans later: for short goals that is often better, and not all of them end up at the same */
    const firsts = g => { const F = T.firsts || {}, G = [0, 1, 2].map(n => ground(g, n)).filter(z => z), l = new Map((G.length ? G : [g.t === 'item' ? (F.items || {})[g.item] : g.t === 'own' ? (F.own || {})[g.key] : null]).filter(z => z && seeds[z[0]]).map(z => [z[0] + ' ' + z[1], z])); return [...l.values()].map(z => seeds[z[0]].slice(0, z[1])) }, head = g => seedGenes([g])[0] || firsts(g)[0] || [], like = (m.goals.length > 1 ? [m.goals.flatMap(head), ...m.goals.map(head), ...seedGenes(m.goals).slice(1)] : [...seedGenes(m.goals), ...firsts(m.goals[0])]).filter(l => l.length)
    const scratch = secs => { P.due = Date.now() + 1300 * secs + 500; try { return P.race(secs, 400) } finally { P.due = 0 } }
    brisk = !like.some(l => l.length > 300) && !m.goals.some(g => g.t === 'dungeon')
    if (brisk && (!old || torn)) { P.until = Date.now() + 40000; try { take(m.mate > 1 && scratch(10) || P.launch(6, 400, (m.mate ? like.slice().reverse() : like).map(from), p => { take(p); if (sent === Infinity) { rough = true; post('first'); rough = false } else if (best.T < 0.97 * sent) post('better') })) } finally { P.until = 0 } if (best) { post(sent === Infinity ? 'first' : 'better'); await pause(); if (me !== run) return } }
    if (brisk && best && (old && !torn || m.mate > 1)) P.offer(like.map(from)); brisk = brisk && !!best && best.T < 1.5e6
    /* a long plan: the shipped one is made to fit again and again for a while, with other limits of the loot rule and other picks, the best one counts (refit). The first one is there after some seconds (all99 about twenty). As good as what adopt makes of it in minutes, or better (all99 1'605 instead of 1'651 h, with the masteries 6'340 instead of 6'485 h) */
    let tuned = false; const more = { early: [6, (p, s) => P.early(p, s)], ...(m.goals.length === 1 && m.goals[0].t !== 'all' ? { afresh: [8, (p, s) => P.afresh(p, s), m.mate > 1 ? 1 : 3], strive: [6, (p, s) => P.strive(p, s)] } : {}) }; if (!brisk && !old && !early && !best && like[0] && like[0].length > 80) {
      const far = long = like[0].length > 300; if (far) P = make(1); P.until = Date.now() + (far ? 300000 : 120000); try { take(P.refit(from(like[0]), far ? Math.max(20, Math.min(0.4 * m.budget, like[0].length / (like[0].length > 700 ? 15 : 25))) : 5, p => { best = p; rough = true; post(sent === Infinity ? 'first' : 'better'); rough = false })) } finally { P.until = 0 }
      if (best) { limit = P.loot; tuned = !torn; if (sent === Infinity) { rough = true; post('first'); rough = false } await pause(); if (me !== run) return } else long = false
    } if (!brisk && best && (best.genes.length > 300 || best.T >= 1.5e6) && !torn) long = true      // from here on a long plan gets its time in pieces, each kind of work as much as it gains (grind)
    if (!brisk && best && !torn && best.genes.length <= 300 && best.T < 1.5e6) { long = false; brisk = true; P.offer(like.map(from)) }      // a shipped plan of many steps that came out short for this game
    if (best && !torn && m.goals.length === 1 && seedGenes(m.goals)[0]) tuned = true      // there is a shipped plan for this very goal, and a plan was made of it
    const key = JSON.stringify(m.goals); if (long && milled && milled.key === key) { P.mill = milled.mill; if (milled.done) P.fresher = { out: true } }      // (a plan of its own from the start: once for each goal)
""")
r("if (!old && !early) { const l = seedGenes(m.goals)[0]; if (l && l.length > 80) {","if (!old && !early && !brisk && !long) { const l = seedGenes(m.goals)[0]; if (l && l.length > 80) {")
r("if (!best || old && m.fresh) { for (const l of seedGenes(m.goals)) {","if (!best || old && m.fresh && !brisk) { for (const l of seedGenes(m.goals)) {")
r("const F = !old && m.goals.length === 1","const F = !old && !brisk && m.goals.length === 1")
r("if (!old && best && best.T > 36000 && best.genes.length < 500 && !(m.goals.length > 1) && fought(best) > 0.2 * best.T) {","if (!old && !brisk && best && best.T > 36000 && best.genes.length < 500 && !(m.goals.length > 1) && fought(best) > 0.2 * best.T) {")
r("if (!old && best && best.T > 36000 && best.genes.length < 500) {","if (!old && !brisk && best && best.T > 36000 && best.genes.length < 500) {")
r("if (!big && m.budget > 15) {","if (!big && !brisk && m.budget > 15) {")
r("if (m.budget > 15) { best = P.forgo(P.early(","if (m.budget > 15 && !brisk && !long) { best = P.forgo(P.early(")
r("await pause(); if (me !== run) return; best = P.anneal(best, Math.min(c, Math.max(1, m.budget - el())), 0.015); if (c % 2)","await pause(); if (me !== run) return; if (brisk) { best = P.strive(best, Math.min(4, Math.max(1, m.budget - el()))); join(); post('better'); continue } if (long) { best = P.grind(best, Math.min(8, Math.max(1, m.budget - el())), more); milled = { key, mill: P.mill, done: !!P.fresher && P.fresher.out }; join(); post('better'); continue } best = P.anneal(best, Math.min(c, Math.max(1, m.budget - el())), 0.015); if (c % 2)")
r("still = t - gain > 180000\n","still = t - gain > 180000\n      if (brisk) best = P.strive(best, 3); else if (long) { best = P.grind(best, 5, more); milled = { key, mill: P.mill, done: !!P.fresher && P.fresher.out } } else\n")
r("if (p && (!best || P.score(p) < P.score(best))) { best = p; limit = P.loot } else P.loot = own } }","if (p && (!best || P.score(p) < P.score(best))) { if (best && P.lines) P.lines.side.push({ p: best, n: 'was', t: 8, s: P.score(best) }); best = p; limit = P.loot } else P.loot = own } }")      # its own plan goes on as a line beside the better one
# the early slots (roomy) not for the first drafts and at most every 12 s: the plan still gets shorter with every piece of work
r("  const post = (stage) => { if (P.roomy && !P.extra && (!P.slotsBy && P.roomed_ !== best.T || Math.abs(best.T - roomed) > 0.02 * roomed)) { best = P.roomy(","  let brisk = false, long = false, aired = 0; const post = (stage) => { if (P.roomy && !P.extra && !long && (!brisk || stage === 'done' || stage !== 'first' && el() - aired > 12) && (!P.slotsBy && P.roomed_ !== best.T || Math.abs(best.T - roomed) > 0.02 * roomed)) { aired = el(); best = P.roomy(")
# the bound of the loot rule: prices for up to ten times of the plan, some seconds, so later
r("if (limit === undefined && T.loot > 0 && P.patience) {","const ease = () => { if (limit !== undefined || !(T.loot > 0) || !P.patience) return;")
r("if (ok) { take(p); take(neat(P, p)) } } limit = P.loot }\n","if (ok) { take(p); take(neat(P, p)) } } limit = P.loot }; if (!brisk && !long) ease()\n")
r("if (brisk) { best = P.strive(best, Math.min(4,","if (brisk) { if (el() > 0.4 * m.budget) ease(); best = P.strive(best, Math.min(4,")
# joining equal steps: only a moment for a draft
r("if (stage === 'better' && best.T > sent * 0.9995 && rough === marked) return;","const led = P.led; if (stage === 'better' && best.T > sent * 0.9995 && rough === marked && !led) return; P.led = false;")      # another beginning is shown at once, however little the whole plan gets shorter by it
r("const chk = P.plan(best.genes); if (!P.repair(chk, Infinity, 0, 60)) return; best = P.glue(chk);","const chk = P.plan(P.secure(best)), slims = P.slims; if (long) P.slims = false; const plays = P.repair(chk, Infinity, 0, 60); P.slims = slims; if (!plays) return; best = long ? stage === 'done' && P.knit ? P.knit(chk, 3) : chk : P.glue(chk, !brisk || stage === 'done' ? 2 : stage === 'first' ? 0.3 : 0.8);")
r("  glue(p, secs = 2) {\n","  glue(p, secs = 2) { const due = this.due; this.due = Math.min(due || Infinity, Date.now() + 1000 * secs); try { return this.glue_(p, secs) } finally { this.due = due } }\n  glue_(p, secs) {\n")
# a quiet plan (quiet: true, a short budget): nothing is told. For the time after loading in which there is no goal yet: the first goal then finds the program warm, otherwise its first ten seconds bring half of what they could
r("async function plan(m) {\n","let milled = null      // what the search learned about a long plan (grind), for the next time the same goals are asked for\nasync function plan(m) {\n  const send = x => { if (!m.quiet) self.postMessage(x) }\n")
r("    if (me === run) post('done')\n","    if (me === run) post('done'); if (m.quiet) return\n")
# a mastery that cannot be trained itself (Raft Drifting asks for Farming 60) can still be paid from the pool of its skill, in the game too (levelUpMasteryWithPoolXP asks for nothing else)
r("      for (const [s, l] of Object.entries(T.petOf || {})) if (S.has(+s)) for (const z of l) add(I, z.i)\n","      for (const [s, l] of Object.entries(T.petOf || {})) if (S.has(+s)) for (const z of l) add(I, z.i)\n      T.mskill.forEach((s, m) => { if (S.has(s) && L.some(a => a.skill === s && a.m >= 0 && on.has(a)) || s === this.AGI && [...obst].some(([a, g]) => a && B.has(g))) add(M, m) })      // paid from the mastery pool, whatever the action itself asks for\n")
# the rest of a running long plan: a little less in the bank than expected may be missing far behind. Picks without chance (temp 16): by chance one plan in ten came out 6 h longer. With the prices of the start where little is at stake, otherwise with those of the time; when it comes out longer than it was, once more with near prices everywhere, the shorter one counts
r("const fit = l => { const p = P.plan(from(l)); P.until = Date.now() + 60000; const ok = P.repair(p, Infinity, 0, 2500); P.until = 0; if (!ok) return null; const q","const fit = (l, was = 0) => { const far = l.length > 300, go = (fresh, temp, lim) => { const p = P.plan(from(l)), over = P.fresh_; P.fresh_ = far; P.temp = temp; P.until = Date.now() + 60000; const ok = P.repair(p, lim, 0, 2500, fresh); P.fresh_ = over; P.until = 0; P.temp = 4; return ok ? p : null }; let p = go(far && P.firstly(), far ? 16 : 4, Infinity); if (far && !(p && was > 0 && p.T < 1.0005 * was + 600)) { const q = go({ kept: [], far: 0.1, least: 3600 }, 4, p ? p.T : Infinity); if (q && (!p || P.score(q) < P.score(p))) p = q } if (!p) return null; const q")
r("const tried = (l, near = 0.95) => { const p = fit(l); if","const tried = (l, near = 0.95, was = 0) => { if (l.length > 300 && !best && RESERVE !== 1) P = make(1); const p = fit(l, was); if")      # (long plans are made without the reserve)
r("P = make(1); const q = fit(l); if (q &&","P = make(1); const q = fit(l, was); if (q &&")
r("if (m.genes) take(tried(m.genes, 0.997));","if (m.genes) take(tried(m.genes, 0.997, m.was));")
r("const p = fit(z.genes); if (p &&","const p = fit(z.genes, z.seconds); if (p &&")
# what the plan sells, as time to collect it again: plans under other limits of the loot rule are compared with that
r("seconds: won.T, loot: P.loot,","seconds: won.T, loot: P.loot, sold: T.loot > 0 && P.loot < Infinity ? Math.round(P.regain(won)) : 0,")
# a running plan: 15 minutes of the plan for an early slot at most; plans of other searches count together with what they sell
r("p.occ = m.state.occ || 0; if (P && aim === goal) p.slotsBy = P.slotsBy;","p.occ = m.state.occ || 0; if (m.genes) p.each = 900; if (P && aim === goal) p.slotsBy = P.slotsBy;")
r("for (const z of l) { if (best && !(z.seconds < best.T * 0.9995)) continue; const own = P.loot; if (z.loot !== undefined) P.loot = z.loot;","const all = p => p.T + (long && P.loot < Infinity ? P.regain(p) : 0); for (const z of l) { if (best && !(z.seconds < best.T * 0.9995)) continue; const own = P.loot, now = best ? all(best) : Infinity; if (z.loot !== undefined) P.loot = z.loot;")
r("if (p && (!best || P.score(p) < P.score(best))) { if (best && P.lines) P.lines.side.push","if (p && (!best || P.score(p) < P.score(best) && (!long || all(p) < now))) { if (best && P.lines) P.lines.side.push")
r("const sh = P.shop.get(g.i); Object.assign(b, { k: 'buy', item: I(g.i), qty: q,","const sh = P.shop.get(g.i), lie = g.k === 'glove' ? [] : sh[3].filter(z => z[0] === 2 && /^melvor/.test(I(z[1]))).map(z => [I(z[1]), z[2]]); if (lie.length) b.needs = lie; Object.assign(b, { k: 'buy', item: I(g.i), qty: q,")
# the first answer of a running plan comes after one attempt; the second one, with other prices, comes behind it
r("const fit = (l, was = 0) => { const far = l.length > 300,","const fit = (l, was = 0, turn = 0) => { const far = l.length > 300,")
r("P.until = Date.now() + 60000; const ok = P.repair(p, lim, 0, 2500, fresh);","P.until = Date.now() + (turn === 2 ? 30000 : 60000); const ok = P.repair(p, lim, 0, 2500, fresh);")
r("let p = go(far && P.firstly(), far ? 16 : 4, Infinity); if (far && !(p && was > 0 && p.T < 1.0005 * was + 600)) { const q = go({ kept: [], far: 0.1, least: 3600 }, 4, p ? p.T : Infinity);","let p = turn === 2 ? null : go(far && P.firstly(), far ? 16 : 4, Infinity); if (far && !(p && (turn === 1 || was > 0 && p.T < 1.0005 * was + 600))) { const q = go({ kept: [], far: 0.1, least: 3600 }, 4, p ? p.T : turn === 2 && best ? best.T : Infinity);")
r("const tried = (l, near = 0.95, was = 0) => {","const tried = (l, near = 0.95, was = 0, turn = 0) => {")
r("const p = fit(l, was); if (RESERVE === 1 || best || l.length < 300) return p; const Q = P; P = make(1); const q = fit(l, was);","const p = fit(l, was, turn); if (RESERVE === 1 || best || l.length < 300) return p; const Q = P; P = make(1); const q = fit(l, was, turn);")
r("if (m.genes) take(tried(m.genes, 0.997, m.was));","let late = false; if (m.genes) { take(tried(m.genes, 0.997, m.was, 1)); late = m.genes.length > 300 && m.was > 0 && best && !(best.T < 1.0005 * m.was + 600); if (late && best.T > 1.3 * m.was + 60) { late = false; take(fit(m.genes, m.was, 2)) } }")
r("if (old && !torn) { long = best.genes.length > 300; post('first'); await pause() }","if (old && !torn) { long = best.genes.length > 300; post('first'); await pause(); if (late) { take(fit(m.genes, m.was, 2)); await pause() } }")

# a running plan: right behind the first answer what it gathers without need is cut
r("if (late) { take(fit(m.genes, m.was, 2)); await pause() } }","if (late) { take(fit(m.genes, m.was, 2)); await pause() } if (long) { best = P.excess(best, 4); await pause() } }")

# the same action with the same gear right after the step before it is one step on the screen and in the game. The planner keeps two where something changes in between that only it knows of (the mastery pool pays in the middle, the gear is looked at again)
r("function show(P, pl) {\n","""const OPEN = new Set(['g0', 'g1', 't', 'dt', 'sells', 'n', 'xp', 'xp1', 'needs', 'mats', 'price', 'cond', 'luck', 'spend', 'pool', 'late']), plain = b => JSON.stringify(b, (k, v) => OPEN.has(k) ? undefined : v)      // what may differ
/* is step b only the rest of step x, the one before it? Then x goes on until the end of b, and b is dropped. Not where x asks for a number of items or marks that b does not ask for too, and not where b sells something first */
function alike(x, b) {
  const c = x && x.cond, d = b.cond; if (!c || x.k !== 'do' || x.act !== b.act || !d || b.sells.length || plain(x) !== plain(b)) return false
  const luck = z => z.t === 'item' || z.t === 'marks', same = c.t === d.t && c.item === d.item && c.mark === d.mark && c.skill === d.skill && c.action === d.action
  if (c.t === 'pool' || d.t === 'pool' || c.t === 'fill' || luck(c) && !(same && d.qty >= c.qty) || (c.t === 'gp') !== (d.t === 'gp') || luck(d) && !luck(c) && c.t !== 'time' && b.dt < 0.1 * x.dt) return false      // (a level before a number of items: with good luck the items are there too early)
  const sum = (l, m) => { const o = new Map(l); for (const [i, q] of m) o.set(i, (o.get(i) || 0) + q); return [...o] }
  Object.assign(x, { g1: b.g1, dt: x.dt + b.dt, n: x.n + b.n, xp: x.xp + b.xp, xp1: b.xp1, needs: sum(x.needs, b.needs), mats: sum(x.mats, b.mats), price: Math.max(x.price, b.price), cond: d }); if (b.pool) x.pool = true
  for (const k of ['luck', 'late']) if (b[k] && b[k].length) x[k] = [...new Set([...(x[k] || []), ...b[k]])]; if (b.spend && b.spend.length) x.spend = [...new Map([...(x.spend || []), ...b.spend])]; return true
}
function show(P, pl) {
""")
r("b.each = a.inp.map(z => [I(z[0]), Math.ceil(z[1] - 1e-9)]); out.push(b)\n","b.each = a.inp.map(z => [I(z[0]), Math.ceil(z[1] - 1e-9)]); if (!alike(out[out.length - 1], b)) out.push(b)\n")

# a goal with a shipped plan of its own, which was made to fit (refit): the ways that are there for goals without one took up to three minutes, and the search that knows better (strive, grind) got no time at all
r("if (F && seeds[F[0]] && (!best ||","if (F && !tuned && seeds[F[0]] && (!best ||")
r("    if (!old && (!best || best.T > 360000)) {","    if (!old && !tuned && (!best || best.T > 360000)) {")
r("best.T > 36000 && best.genes.length < 500 && !(m.goals.length > 1) && fought(best) > 0.2 * best.T) {","best.T > 36000 && !tuned && best.genes.length < 500 && !(m.goals.length > 1) && fought(best) > 0.2 * best.T) {")
r("best.T > 36000 && best.genes.length < 500) {","best.T > 36000 && !tuned && best.genes.length < 500) {")

# a step by time (a third of the hours of a long plan) was done anew from its beginning whenever the rest of the plan was worked out in the middle of it: every ten minutes, and after every start of the page. It never came to its end. In the plan that goes to the game such steps of the next two days go on until what will be there at their end
r("function short(pl, g, k) { const dt = pl.snap[k + 1][0] - pl.snap[k][0]; return g.k === 'do' && g.u[0] === 'sec' && g.u[1] > dt * 1.1 + 5 ? { ...g, u: ['sec', dt * 1.1 + 5] } : g }\n","""function short(pl, g, k) { const dt = pl.snap[k + 1][0] - pl.snap[k][0]; return g.k === 'do' && g.u[0] === 'sec' && g.u[2] > dt * 1.1 + 5 ? { ...g, u: ['sec', g.u[1], dt * 1.1 + 5, ...g.u.slice(3)] } : g }
/* a step by time in the next two days, as one that goes on until there is what will be there at its end. The game asks for the rest of the plan again and again while a step is running, and a step by time would begin anew every time */
function fixed(P, pl) {
  const genes = pl.genes.map((g, k) => {
    if (g.k !== 'do' || g.u[0] !== 'sec' || g.pin || pl.snap[k][0] > 172800 || !(pl.snap[k + 1][0] - pl.snap[k][0] > 1)) return g; const a = pl.snap[k][1], b = pl.snap[k + 1][1], [, own, , kind, what] = g.u
    if (own === 1) { const x = P.funds(b); return x > P.funds(a) + 1 ? { ...g, u: ['gp', 0, x + 1e-3] } : g }
    const t = kind || 'xp', w = kind ? what : P.act(g.a).skill, l = { xp: 'xp', mxp: 'mxp', have: 'items', marks: 'marks' }[t]; return l && b[l][w] > a[l][w] + 1e-3 ? { ...g, u: [t, w, b[l][w] * (1 + 1e-9) + 1e-6] } : g
  }); return { ...pl, genes }
}
""")
r("const won = best; sent = won.T;","const won = fixed(P, best); sent = won.T;")

open(p,'w').write(s); print('ok')
