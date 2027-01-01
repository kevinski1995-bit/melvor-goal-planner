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
r("if (old && !torn) { long = best.genes.length > 300; post('first'); await pause() }","if (old && !torn) { long = best.genes.length > 300; post('first'); await pause(); if (P.jilt && best.T > 1.002 * m.was) { const z = P.jilt(best, 2.5); if (z !== best) { best = z; post('better'); await pause() } if (me !== run) return } if (late) { take(fit(m.genes, m.was, 2)); await pause() } }")

# a running plan: right behind the first answer what it gathers without need is cut
r("if (late) { take(fit(m.genes, m.was, 2)); await pause() } }","if (late) { take(fit(m.genes, m.was, 2)); await pause() } if (long) { best = P.shed(best, 10); post('better'); await pause(); best = P.excess(best, 4); await pause() } }")

# the same action with the same gear right after the step before it is one step on the screen and in the game. The planner keeps two where something changes in between that only it knows of (the mastery pool pays in the middle, the gear is looked at again)
r("function show(P, pl) {\n","""const OPEN = new Set(['g0', 'g1', 't', 'dt', 'sells', 'n', 'xp', 'xp1', 'needs', 'mats', 'price', 'cond', 'luck', 'spend', 'pool', 'late', 'anew']), plain = b => JSON.stringify(b, (k, v) => OPEN.has(k) ? undefined : v)      // what may differ
/* is step b only the rest of step x, the one before it? Then x goes on until the end of b, and b is dropped. Not where x asks for a number of items or marks that b does not ask for too, and not where b sells something first */
function alike(x, b) {
  const c = x && x.cond, d = b.cond; if (!c || x.k !== 'do' || x.act !== b.act || !d || b.sells.length || plain(x) !== plain(b)) return false
  const luck = z => z.t === 'item' || z.t === 'marks', same = c.t === d.t && c.item === d.item && c.mark === d.mark && c.skill === d.skill && c.action === d.action
  if (c.t === 'pool' || d.t === 'pool' || c.t === 'fill' || luck(c) && !(same && d.qty >= c.qty) || (c.t === 'gp') !== (d.t === 'gp') || luck(d) && !luck(c) && c.t !== 'time' && b.dt < 0.1 * x.dt) return false      // (a level before a number of items: with good luck the items are there too early)
  const sum = (l, m) => { const o = new Map(l); for (const [i, q] of m) o.set(i, (o.get(i) || 0) + q); return [...o] }
  Object.assign(x, { g1: b.g1, dt: x.dt + b.dt, n: x.n + b.n, xp: x.xp + b.xp, xp1: b.xp1, needs: sum(x.needs, b.needs), mats: sum(x.mats, b.mats), price: Math.max(x.price, b.price), cond: d }); if (b.pool) x.pool = true
  for (const k of ['luck', 'late', 'anew']) if (b[k] && b[k].length) x[k] = [...new Set([...(x[k] || []), ...b[k]])]; if (b.spend && b.spend.length) x.spend = [...new Map([...(x.spend || []), ...b.spend])]; return true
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
    const x = noted(P, pl, C.to(short(pl, g, k)), k), [t, st] = pl.snap[k]; if (g.k !== 'do' || !st.ord) return x; const s = P.act(g.a).skill; if (t > 172800 && seen.has(s)) return x; if (t > 172800) seen.add(s)
    const all = P.masteries(s) || [], l = st.ord.map(o => [o[0] ?? o, o[1]]).filter(([m, q]) => { const z = all.find(z => z.m === m); return z && st.mxp[m] < Math.min(z.x, q ?? Infinity) - 1e-3 }); return l.length ? [...x, ...[0, '', '', 0, null].slice(x.length - 4), [T.skills[s], ...l.map(([m, q]) => q ? [T.mids[m], q] : [T.mids[m]])]] : x
  })
}
/* the same as entries again, in front of the first block of each skill */
function ranked(l) {
  const seen = new Set(), of = m => T.skills[T.mskill[T.mids.indexOf(m)]]; let out = []; for (const x of l) {
    if (x[0] !== 'do' || !x[9]) { out.push(x); continue } const [s, ...o] = x[9]; if (!seen.has(s)) { seen.add(s); out = out.filter(y => y[0] !== 'ord' || of(y[1]) !== s); out.push(...o.reverse().map(z => ['ord', ...z])) } out.push(x.slice(0, 9))
  } return out
}
/* the rest of a plan as the game sends it back, from the beginning of the step that is running: a block by time goes on for what is left of it, by the experience that is there now, and one that is done falls away. Returns the blocks, the seconds of the plan that lie behind the player by now, and those from the beginning of the whole plan on: the steps of
   time that a plan is played with grow with these (t0), and only with the same steps the rest takes to the second what it took in the whole plan. Otherwise a few logs are missing somewhere, and the repair moves whole purchases for them */
function going(l, xp) {
  let done = 0, at, open = true; const rest = l.flatMap(x => {
    if (at === undefined && x[8] && x[8][4] >= 0) at = x[8][4]; const z = open && x[0] === 'do' && x[8]; if (!z) { if (x[0] === 'do') open = false; return [x] }
    const f = z[2] > z[1] ? Math.min(1, Math.max(0, ((xp[z[0]] || 0) - z[1]) / (z[2] - z[1]))) : 1; done += f * z[3]; if (z[4] >= 0) at = z[4] + f * z[3]; if (f < 0.999) open = false; if (!f) return [x]; if (f >= 0.999 && x[3][0] === 'sec') return []
    return [[...x.slice(0, 3), x[3][0] === 'sec' ? ['sec', x[3][1] * (1 - f), ...x[3].slice(2)] : x[3], ...x.slice(4, 8), [z[0], z[1] + f * (z[2] - z[1]), z[2], z[3] * (1 - f), ...(z[4] >= 0 ? [z[4] + f * z[3]] : [])]]]
  }); return [rest, done, at || 0]
}
""")
r("const won = best; sent = won.T;","const won = fixed(P, best); sent = won.T;")
r("genes: won.genes.map((x, k) => C.to(short(won, x, k)))","genes: sorted(P, best)")
r("    let limit = m.limit ?? undefined ","    if (m.genes) { const [l, done, at] = going(ranked(m.genes), m.state.xp); m.genes = l; m.at = at; if (m.was) m.was = Math.max(1, m.was - done) }\n    let limit = m.limit ?? undefined ")

# items that are sold because of the bank and collected again later (gene 'anew'): no step of its own; the first step from which on they are kept again names them (anew), steps before it do not need them
r("function show(P, pl) {\n  const out = [], I = i => T.items[i], S = s => T.skills[s]\n","function show(P, pl) {\n  const out = [], I = i => T.items[i], S = s => T.skills[s]; let gone = []      // gone: sold since they were used last, see `shed` in search.js\n")
r("    if (g.k === 'cut' || g.k === 'ord') return      // marks for the planner, nothing to do\n","    if (gone.length && out.length && out[out.length - 1].anew === gone) gone = []; if (g.k === 'anew') { gone = [...gone, I(g.i)]; return } if (g.k === 'cut' || g.k === 'ord') return      // marks for the planner, nothing to do\n")
r("b = { g0: k, g1: k + 1, t: t0, dt: t1 - t0, sells }","b = { g0: k, g1: k + 1, t: t0, dt: t1 - t0, sells, ...(gone.length ? { anew: gone } : {}) }")

# the rest of a running plan goes on with the steps of time of the whole plan, see `going`
r("p.occ = m.state.occ || 0; if (m.genes) p.each = 900;","p.occ = m.state.occ || 0; if (m.genes) { p.each = 900; p.t0 = m.at || 0 }")
r("stage, seconds: won.T, loot: P.loot,","stage, seconds: won.T, begun: P.t0, loot: P.loot,")

# the order in which the pool pays took half the size of a plan with all masteries (2 of 4 million characters, and the game shares the 5 million of localStorage with its own saves): it is told for the next three days, and without what is paid by then. The rest of the plan is made anew long before
r("    if (s0.ord && !course) { const l = P.order(s0, a0.skill),","    if (s0.ord && !course && t0 < 259200) { const l = P.order(s0, a0.skill),")
r("if (l && c) b.ord = l.slice(0, c).map(z => [T.mids[z.m], z.x, z.need]) }","const o = l && c ? l.slice(0, c).filter(z => s0.mxp[z.m] < z.x - 1e-3) : []; if (o.length) b.ord = o.map(z => [T.mids[z.m], z.x, z.need]) }")

# 0.5.14: what the player has bought by hand meanwhile is not worked for any more
r("const p = P.plan(from(l)), over = P.fresh_;", "const p = P.plan(P.stale(from(l), P.start_, false)), over = P.fresh_;")
# 0.5.15: herbs that an obstacle costs come from Farming (T.boosts[].herbs): no work in the plan, but the step names them
r("return m }, new Map())] }) } else {","return m }, new Map())] }); const hs = new Map(); for (const x of own) for (const [i, q] of P.bill(s0, ix.boost.get(x)).herbs || []) hs.set(I(i), (hs.get(I(i)) || 0) + q); if (hs.size) b.herbs = [...hs] } else {")
# a fight, too, can go on without its potion, its tablets or its prayers when they run out
r("    if (combat) {\n      const v = P.vars[g.c],","    if (combat) {\n      if (g.e) b.easy = true; const v = P.vars[g.c],")
# the last step ends with the goal, not with the sum the plan counted
r("else if (i) b.cond.qty = i[1]\n","else if (i) b.cond.qty = i[1]; else if (u[0] === 'gp' && G.gp) b.cond.qty = G.gp\n")
# an error in the endless search costs one piece of work, not the search
r("const LONG = big ? 24 : 12; if (m.on) for (let n = 1; me === run; n++) {\n      join()\n      const t = Date.now(), was = P.score(best), still = t - gain > 180000\n","const LONG = big ? 24 : 12; let broken = 0; if (m.on) for (let n = 1; me === run; n++) {\n      const t = Date.now(); try {\n      join()\n      const was = P.score(best), still = t - gain > 180000\n")
r("gain = Date.now(); post('better'); send({ type: 'on', id: m.id, elapsed: el(), idle: (Date.now() - gain) / 1000 })\n","gain = Date.now(); post('better')\n      } catch (x) { if (!(best && sent < Infinity) || ++broken > 30) throw x; P.due = P.until = 0; side = null; console.warn('[Goal Planner] a piece of the search failed', x && (x.stack || x.kind) || x) }\n      send({ type: 'on', id: m.id, elapsed: el(), idle: (Date.now() - gain) / 1000 })\n")
r("if (e instanceof Short && best && sent < Infinity) { console.warn('[Goal Planner] search ended early', e.kind); return","if (best && sent < Infinity) { console.warn('[Goal Planner] search ended early', e && (e.stack || e.kind) || e); return")
# the rest of a running plan: all that has gone otherwise than planned is lent first where it is missing (P.loan), then made up for piece by piece at what it is worth in that plan. The old way (prices of the start) only when that fails
r("P.temp = 4; return ok ? p : null }; let p = turn === 2 ? null : go(far && P.firstly(), far ? 16 : 4, Infinity);", "P.temp = 4; return ok ? p : null }, lent = () => { const over = P.fresh_; P.fresh_ = true; P.temp = 16; P.until = Date.now() + 60000; let p = null; try { p = P.loan(P.stale(from(l), P.start_, false)); if (p && !P.repair(p, Infinity, 0, 2500)) p = null } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] loan', e && e.stack || e); p = null } P.fresh_ = over; P.until = 0; P.temp = 4; return p }; let p = turn === 2 ? null : was > 0 && lent() || go(far && P.firstly(), far ? 16 : 4, Infinity);")
# a mastery the pool waits for (flag h of an 'ord' entry, see p32b.py): said with the order of the pool, [mastery, up to, 1], and in b.ord as the fourth value
r("l = st.ord.map(o => [o[0] ?? o, o[1]]).filter(","l = st.ord.map(o => [o[0] ?? o, o[1], o[2]]).filter(")
r("...l.map(([m, q]) => q ? [T.mids[m], q] : [T.mids[m]])","...l.map(([m, q, h]) => q ? h ? [T.mids[m], q, 1] : [T.mids[m], q] : [T.mids[m]])")
r("b.ord = o.map(z => [T.mids[z.m], z.x, z.need])","b.ord = o.map(z => z.h ? [T.mids[z.m], z.x, z.need, 1] : [T.mids[z.m], z.x, z.need])")
# what a block leaves of the stock for later ones (field b of a gene, see ration and unspent in search.js): b.leave = [[item, pieces], ..], bones in a fight, tablets and potions in training
r("    if (g.f >= 0) b.meal = I(g.f)\n","    if (g.f >= 0) b.meal = I(g.f); if (g.b) b.leave = g.b.map(([i, n]) => [I(i), n])\n")
# purchases of slots of the plan that is running already are big enough as long as they hold what is needed (P.sure, see placing in planner.js)
r("const fit = (l, was = 0, turn = 0) => { const far = l.length > 300, go =", "const fit = (l, was = 0, turn = 0) => { const far = l.length > 300, ours = () => { const g = from(l); if (was > 0) { P.sure ||= new WeakSet(); for (const x of g) if (x.k === 'slots') P.sure.add(x) } return g }, go =")
r("go = (fresh, temp, lim) => { const p = P.plan(P.stale(from(l), P.start_, false))", "go = (fresh, temp, lim) => { const p = P.plan(P.stale(ours(), P.start_, false))")
r("p = P.loan(P.stale(from(l), P.start_, false));", "p = P.loan(P.stale(ours(), P.start_, false));")
# items that are locked in the bank are never sold: they have their slot for good
r("if (ix.item.has(i)) p.keep[ix.item.get(i)] = 1e18;", "if (ix.item.has(i)) { const n = ix.item.get(i); p.keep[n] = 1e18; p.prize[n] = 1; if (!(p.enough[n] > 0)) p.enough[n] = 1 }")
# an entry of the order that leaves the rest of a mastery to its own action (gene ord with z, p35a.py): [mastery, up to, 2]. It stays valid when the pool is there, and the game gets the whole order of the skill then, since such a mastery comes last
r("filter(([m, q]) => { const z = all.find(z => z.m === m); return z && st.mxp[m] < Math.min(z.x, q ?? Infinity) - 1e-3 })","filter(([m, q, h]) => { const z = all.find(z => z.m === m); return z && st.mxp[m] < (h === 2 ? z.x : Math.min(z.x, q ?? Infinity)) - 1e-3 })")
r("q ? h ? [T.mids[m], q, 1] : [T.mids[m], q] : [T.mids[m]])","q ? h ? [T.mids[m], q, h] : [T.mids[m], q] : [T.mids[m]])")
r("c = s0.ord.filter(m => own.has(m[0] ?? m)).length; const o =","c = s0.ord.some(m => m[2] === 2 && own.has(m[0])) ? l.length : s0.ord.filter(m => own.has(m[0] ?? m)).length; const o =")
# several goals at once: the stored plans of the parts in the best order (arrange, p35d.py)
r("like = (m.goals.length > 1 ? [m.goals.flatMap(head), ...m.goals.map(head), ...seedGenes(m.goals).slice(1)] :", "heads = m.goals.length > 1 ? m.goals.map(head) : [], ordered = () => { const w = heads.map((l, i) => i).filter(i => heads[i].length); if (w.length < 2 || w.length > 40 || old && !torn) return []; try { return P.arrange(w.map(i => from(heads[i])), Math.min(15, 6 + heads.flat().length / 100)).slice(0, 2).map(o => o.map(i => w[i])) } catch (e) { console.warn('[Goal Planner] arrange', e && e.stack || e); return [] } }, like = (m.goals.length > 1 ? [...new Map([...ordered(), heads.map((l, i) => i)].map(o => [o.join(), o])).values()].map(o => o.flatMap(i => heads[i])).concat(heads, seedGenes(m.goals).slice(1)) :")
# the kind of fight that is asked for (kills with a certain weapon, tasks for coins, a necklace for prayer points) got lost on the way to the planner: such sources were never found in the mod, and looking for them took a third of the time
r("fightsOf(S, a) { return this.T.tiers[a.key] ? super.fightsOf(S, a) : [] }", "fightsOf(S, a, kind) { return this.T.tiers[a.key] ? super.fightsOf(S, a, kind) : [] }")
# a new character with several goals: the best order of the parts first, too
r("if (!best || old && m.fresh && !brisk) { for (const l of seedGenes(m.goals)) {", "if (!best || old && m.fresh && !brisk) { for (const l of m.goals.length > 1 && like[0] && like[0].length > 300 ? [like[0], ...seedGenes(m.goals)] : seedGenes(m.goals)) {")
# several goals with short plans: the orders of the parts are searched for a while one after the other, the best one goes on (derby, p35h.py)
r("return P.arrange(w.map(i => from(heads[i])), Math.min(15, 6 + heads.flat().length / 100)).slice(0, 2).map(o => o.map(i => w[i]))", "const l = P.arrange(w.map(i => from(heads[i])), Math.min(15, 6 + heads.flat().length / 100)).slice(0, 2), k = P.arranged && P.arranged.makers; const o = k && heads.flat().length <= 300 ? [k, l[0], ...k.slice().reverse().map(i => k.filter(j => j !== i))] : l; return [...new Map(o.filter(o => o.length).map(o => [o.join(), o])).values()].slice(0, 6).map(o => o.map(i => w[i]))")
r("like = (m.goals.length > 1 ? [...new Map([...ordered(), heads.map((l, i) => i)].map(o => [o.join(), o])).values()].map(o => o.flatMap(i => heads[i])).concat(heads, seedGenes(m.goals).slice(1)) :", "orders = m.goals.length > 1 ? ordered() : [], ways = m.goals.length > 1 ? [...new Map([...orders, heads.map((l, i) => i)].map(o => [o.join(), o])).values()].map(o => o.flatMap(i => heads[i])).filter(l => l.length) : [], like = (m.goals.length > 1 ? ways.concat(heads, seedGenes(m.goals).slice(1)) :")
r("take(m.mate > 1 && scratch(10) || P.launch(6, 400,", "const says = p => { take(p); if (sent === Infinity) { rough = true; post('first'); rough = false } else if (best.T < 0.97 * sent) post('better') }, duel = orders.length > 1 ? ways.slice(0, orders.length) : []; take(m.mate > 1 && scratch(10) || duel.length > 1 && P.derby((m.mate ? duel.slice().reverse() : duel).map(l => P.fitout(from(l))), 6 + 4 * duel.length, says) || P.launch(6, 400,")
r("p => { take(p); if (sent === Infinity) { rough = true; post('first'); rough = false } else if (best.T < 0.97 * sent) post('better') })) } finally { P.until = 0 } if (best) {", "says)); if (duel.length > 1) P.offer(like.slice(duel.length).filter(l => !duel.some(d => d.length === l.length && d[0] === l[0])).map(from)) } finally { P.until = 0 } if (best) {")
# early slots (roomy) took a third of the first two minutes: worked out anew only when the plan has changed a good deal, and at the end of the budget
r("stage !== 'first' && el() - aired > 12) &&", "stage !== 'first' && el() - aired > (aired ? 30 : 12)) &&")
r("> 0.02 * roomed)) { aired = el();", "> (brisk && stage !== 'done' && aired ? 0.06 : 0.02) * roomed)) { aired = el();")
# (pmc45) the beginnings are compared for longer lists, too (up to 700 blocks: Magic with Prayer and Ranged, four fighting skills)
r("const o = k && heads.flat().length <= 300 ?", "const o = k && heads.flat().length <= 700 ?")
r("brisk = !like.some(l => l.length > 300) && !m.goals.some(g => g.t === 'dungeon')", "brisk = (!like.some(l => l.length > 300) || orders.length > 1 && heads.flat().length <= 700) && !m.goals.some(g => g.t === 'dungeon')")
r("P.until = Date.now() + 40000; try { const says", "P.until = Date.now() + (heads.flat().length > 300 ? 70000 : 40000); try { const says")
r("brisk = brisk && !!best && best.T < 1.5e6", "brisk = brisk && !!best && best.T < 1.5e6 && (orders.length < 2 || best.genes.length <= 300)")
# (pmc48) more ways to begin with several goals: the first maker at the end, the stored plans one level lower, each part left out; told apart after about five seconds each, not two. The second search takes those that the first one has no time for
r("const o = k && heads.flat().length <= 700 ? [k, l[0], ...k.slice().reverse().map(i => k.filter(j => j !== i))] : l; return [...new Map(o.filter(o => o.length).map(o => [o.join(), o])).values()].slice(0, 6).map(o => o.map(i => w[i])) }",
  "if (!k || heads.flat().length > 700) return l.map(o => o.map(i => w[i])); const rest = i => k.filter(j => j !== i), turn = [...rest(k[0]), k[0]], b = k.length > 2 ? l[0] : turn, low = o => Object.assign(o.slice(), { low: true }), some = w.some(i => lows[i] !== heads[i]), c = [b, ...some ? [low(b)] : [], ...k.length > 2 ? [turn] : [], ...k.map(rest), ...some ? [low(k)] : [], k], d = [...new Map(c.filter(o => o.length).map(o => [o.join() + (o.low ? 'L' : ''), o])).values()], N = 6; return (m.mate === 1 && d.length > N ? [...d.slice(N), ...d.slice(0, 3)] : d.slice(0, N)).map(o => Object.assign(o.map(i => w[i]), { low: o.low })) }")
r("heads = m.goals.length > 1 ? m.goals.map(head) : [], ordered =", "heads = m.goals.length > 1 ? m.goals.map(head) : [], lows = m.goals.length > 1 ? m.goals.map((g, i) => seedGenes([g])[1] || heads[i]) : [], ordered =")
r("[...new Map([...orders, heads.map((l, i) => i)].map(o => [o.join(), o])).values()].map(o => o.flatMap(i => heads[i])).filter(l => l.length)", "[...new Map([...orders, heads.map((l, i) => i)].map(o => [o.join() + (o.low ? 'L' : ''), o])).values()].map(o => o.flatMap(i => (o.low ? lows : heads)[i])).filter(l => l.length)")
r("P.fitout(from(l))), 6 + 4 * duel.length, says)", "P.fitout(from(l))), [0, 0, 18, 30, 35, 55, 60][Math.min(6, duel.length)], says)")
r(".map(l => P.fitout(from(l)))", ".map(l => () => P.fitout(from(l)))")      # pmc49: each list when its turn comes
r("P.until = Date.now() + (heads.flat().length > 300 ? 70000 : 40000); try { const says", "P.until = Date.now() + (orders.length > 1 ? 90000 : 40000); try { const says")
# pmc50: several goals: searches side by side (m.mates of them, from setup.mjs) share the beginnings out instead of all comparing the same ones; every = all orders, orders = those of this search. The others are only tried when nothing else gains
r("N = 6; return (m.mate === 1 && d.length > N ?", "N = 6; return (m.mates > 1 ? d : m.mate === 1 && d.length > N ?")
r("orders = m.goals.length > 1 ? ordered() : [], ways", "every = m.goals.length > 1 ? ordered() : [], orders = m.mates > 1 && every.length > 1 ? every.filter((_, i) => !i || i % m.mates === (m.mate || 0)) : every, ways")
r("[...orders, heads.map((l, i) => i)]", "[...orders, ...every, heads.map((l, i) => i)]")
r("duel = orders.length > 1 ? ways.slice(0, orders.length) : []; take(m.mate > 1 && scratch(10) || duel.length > 1 && P.derby(", "duel = every.length > 1 ? ways.slice(0, orders.length) : []; take(m.mate > 1 && !(m.mates > 1 && duel.length) && scratch(10) || duel.length && P.derby(")
r("[0, 0, 18, 30, 35, 55, 60]", "[0, 4, 18, 30, 35, 55, 60]")
r("if (duel.length > 1) P.offer(like.slice(duel.length).filter(l => !duel.some", "if (duel.length) P.offer(like.slice(duel.length).filter(l => !heads.includes(l) && !duel.some")
r("orders.length > 1 && heads.flat().length <= 700", "every.length > 1 && heads.flat().length <= 700")
r("(orders.length < 2 || best.genes.length <= 300)", "(every.length < 2 || best.genes.length <= 300)")
r("(orders.length > 1 ? 90000 : 40000)", "(every.length > 1 ? 90000 : 40000)")
# pmc52: the favourite comes first in every search: what is far behind it gets no turn (p39c.py)
r("(m.mate ? duel.slice().reverse() : duel)", "(m.mate && !(m.mates > 1) ? duel.slice().reverse() : duel)")
# pmc53: every list also as it is (raw), for the first look (p39e.py); six lists for all searches together
r(".map(l => () => P.fitout(from(l)))", ".map(l => Object.assign(() => P.fitout(from(l)), { raw: () => from(l) }))")
r("return (m.mates > 1 ? d : m.mate === 1 && d.length > N ?", "return (!(m.mates > 1) && m.mate === 1 && d.length > N ?")
# pmc54: the core knows which of the searches it is (p39f.py)
r("p.occ = m.state.occ || 0;", "p.occ = m.state.occ || 0; p.mate = m.mate || 0;")
# pmc55: a small step is only stretched to what one action of the NEXT step takes that uses its item up, and not when the item is made again before that (cooking 4 shrimps at hour 2 became 50, because a tablet at hour 802 takes 50 at once)
r("const n = out.findIndex((y, m) => m > k && y.each && y.each.some(z => z[0] === b.cond.item)); if (n > 0)", "const n = out.findIndex((y, m) => m > k && (y.each && y.each.some(z => z[0] === b.cond.item) || y.cond && y.cond.t === 'item' && y.cond.item === b.cond.item || b.act && y.act === b.act)); if (n > 0 && out[n].each && out[n].each.some(z => z[0] === b.cond.item))")
# pmc57: a stored plan for a higher level than the one asked for ends at the level asked for when other goals follow it
r("head = g => seedGenes([g])[0] || firsts(g)[0] || [],", "capped = (l, g) => { let k = l.length - 1; while (k >= 0 && l[k][0] !== 'do') k--; if (k < 0) return l; const u = l[k][3], G = goalOf([g]), z = u[0] === 'xp' ? G.xp.find(z => T.skills[z[0]] === u[1]) : u[0] === 'mxp' ? G.mxp.find(z => T.mids[z[0]] === u[1]) : null; if (!z || !(u[2] > 1.000001 * z[1])) return l; const o = l.slice(); o[k] = l[k].slice(); o[k][3] = [u[0], u[1], z[1] + 0.001]; return o }, head = g => capped(seedGenes([g])[0] || firsts(g)[0] || [], g),")
r("lows = m.goals.length > 1 ? m.goals.map((g, i) => seedGenes([g])[1] || heads[i]) : [],", "lows = m.goals.length > 1 ? m.goals.map((g, i) => seedGenes([g])[1] ? capped(seedGenes([g])[1], g) : heads[i]) : [],")
# pmc58: several skills at once: the shipped plan for ALL skills of that level (and what else is asked for behind it) does it as well, with many skills in half the time of the parts one after the other. What only serves the other skills falls away later on.
# Up to three such lists are played on credit and compared with the best order of the parts (11 skills to 70: 268 h against 223, in the end 235 against 213; 12 to 99: 1'460 against 1'658, in the end 1'392 against 1'510). Short ones run in the derby with the orders, a long one takes their place; from 16 skills on the parts are not even tried
r("every = m.goals.length > 1 ? ordered() : [],", """covers = (() => { if (m.goals.length < 4 || old && !torn) return []; const S = T.goals.all99.xp.map(z => z[0]), up = m.goals.map(g => { if (g.t !== 'level' && g.t !== 'xp') return 0; const z = goalOf([g]).xp[0]; return z && S.includes(z[0]) ? [10, 20, 30, 40, 50, 60, 70, 80, 90, 99].find(L => T.xpt[L - 1] >= z[1] - 1) || 0 : 0 }), out = []; for (const L of [...new Set(up)].sort((a, b) => b - a)) { const n = up.filter(x => x && x <= L).length; if (!L || n < 4 || out.length > 2) continue; const g = seedGenes([{ t: 'all', level: L }])[0]; if (g) out.push({ n, l: [...g, ...m.goals.flatMap((x, i) => up[i] && up[i] <= L ? [] : heads[i])] }) } return out })(), some = m.goals.length > 1 && !covers.some(c => c.n > 15) ? ordered() : [], good = (() => { const par = some.length && P.arranged ? P.arranged.T : 1e18, out = []; for (const c of covers) { P.due = Date.now() + 10000; try { const z = P.loan(from(c.l), 1500); if (z && z.from) out.push({ l: c.l, t: z.from.T / par }) } catch (e) { console.warn('[Goal Planner] cover', e && e.stack || e) } finally { P.due = 0 } } return out.filter(c => c.t < 1.2).sort((a, b) => a.t - b.t) })(), race = some.length > 1 && heads.flat().length <= 700 && good[0] && good[0].l.length <= 500, lead = !race && good[0] && good[0].t < 1 ? good[0].l : null, ext = race && !(m.mates > 1 && (m.mate || 0) !== m.mates - 1) ? [good[0].l] : [], every = lead ? [] : some,""")
r("ways = m.goals.length > 1 ? [...new Map([...orders, ...every, heads.map((l, i) => i)].map(o => [o.join() + (o.low ? 'L' : ''), o])).values()].map(o => o.flatMap(i => (o.low ? lows : heads)[i])).filter(l => l.length) : []", "ways = (l => [...l.slice(0, orders.length), ...ext, ...l.slice(orders.length)])(m.goals.length > 1 ? [...new Map([...orders, ...every, heads.map((l, i) => i)].map(o => [o.join() + (o.low ? 'L' : ''), o])).values()].map(o => o.flatMap(i => (o.low ? lows : heads)[i])).filter(l => l.length) : [])")
r("duel = every.length > 1 ? ways.slice(0, orders.length) : []", "duel = every.length > 1 ? ways.slice(0, orders.length + ext.length) : []")
r("like = (m.goals.length > 1 ? ways.concat(heads, seedGenes(m.goals).slice(1)) :", "like = ((P.beyond = !!lead) ? [lead] : m.goals.length > 1 ? ways.concat(heads, seedGenes(m.goals).slice(1)) :")
# pmc59: more than forty goals: one list for all of them in which nothing is done twice (amass, the longest parts first), instead of all their plans in full one behind the other (200 things: 26'000 steps, and no plan at all)
r("like = ((P.beyond = !!lead) ? [lead] :", "crowded = m.goals.length > 40 && !lead && !(old && !torn) ? (() => { try { const F = T.firsts || {}, G = m.goals.map(g => goalOf([g])), long = m.goals.map((g, i) => (g.t === 'item' ? (F.items || {})[g.item] || [] : g.t === 'own' ? (F.own || {})[g.key] || [] : g.t === 'mastery' ? ((F.mast || {})[g.action] || {})[g.level > 50 ? 99 : 50] || [] : [])[2] || G[i].xp.reduce((s, [k, x]) => Math.max(s, T.pace && T.pace[k] && T.pace[k][P.level(x)] || 0), 0) || 300 * heads[i].length), by = m.goals.map((_, i) => i).filter(i => heads[i].length).sort((a, b) => long[b] - long[a]); return (P.amass(by.map(i => from(heads[i])), by.map(i => G[i]), Math.min(60, 20 + 0.1 * by.length)) || []).map(x => C.to(x)) } catch (e) { console.warn('[Goal Planner] amass', e && e.stack || e); return [] } })() : [], like = ((P.beyond = !!lead) ? [lead] : crowded.length ? [crowded] :")
# the first plan of a list put together from several plans: the plans it came from stay at hand (guides), and thousands of steps get the time they take
r("if (far) P = make(1); P.until = Date.now() + (far ? 300000 : 120000)", "if (far) P = make(1); if (m.goals.length > 1 && !(old && !torn)) { const l = m.goals.map((_, i) => i).filter(i => heads[i] && heads[i].length); P.guides = P.guiding(l.map(i => from(heads[i])), l.map(i => goalOf([m.goals[i]]))); P.guides.credit = crowded.length > 0 } P.until = Date.now() + (far ? Math.max(300000, 100 * like[0].length) : 120000)")
r("P.until = Date.now() + (turn === 2 ? 30000 : 60000)", "P.until = Date.now() + Math.max(turn === 2 ? 30000 : 60000, 20 * l.length)")
r("P.until = Date.now() + 60000; let p = null", "P.until = Date.now() + Math.max(60000, 20 * l.length); let p = null")
r("done(st) { for (const g of this.goal.own) if (!st.own[g]) return false; return super.done(st) }", "done(st) { for (const g of this.goal.own) if (!this.gained(st, g)) return false; return super.done(st) }")
# what is held back lies in pieces that states share (p50c)
r("b.cond.qty + Math.min(s0.hold[u[1]], s0.items[u[1]])", "b.cond.qty + Math.min(P.heldof(s0, u[1]), s0.items[u[1]])")
r("      take(tried(l)); if (best && !torn && sent === Infinity) post('first'); await pause(); if (me !== run) return\n    } }\n", "      take(tried(l)); if (best && !torn && sent === Infinity) post('first'); await pause(); if (me !== run) return\n    } }\n    /* a new character: the shipped plan for its goal fits as it is, so the search goes on from it at once */\n    if (early && !old && !brisk && best && !torn) { if (like[0] && like[0].length > 80 || m.goals.length === 1 && seedGenes(m.goals)[0]) tuned = true; if (best.genes.length > 300 || best.T >= 1.5e6) { long = true; limit = P.loot } }\n")
r("const small = l.length <= 80; if (small) { if (!early)", "if (early && !old && !best && l.length > 300) P = make(1); const small = l.length <= 80; if (small) { if (!early)")
# the rest of a running plan that does not fit any more: several ways to repair it, until one is no longer than what was expected; and without the reserve of food when the plan does not get by with it (a plan of over 300 steps is made without it, its rest was then planned anew with it)
r("if (far && !(p && (turn === 1 || was > 0 && p.T < 1.0005 * was + 600)))", "if (was > 0 && !far && turn !== 2) for (const [f, t] of [[false, 16], [P.firstly(), 16], [false, 4]]) { if (p && p.T < 1.0005 * was + 60) break; const q = go(f, t, p ? p.T : Infinity); if (q && (!p || P.score(q) < P.score(p))) p = q } if (far && !(p && (turn === 1 || was > 0 && p.T < 1.0005 * was + 600)))")
r("if (RESERVE === 1 || best || l.length < 300) return p; const Q = P;", "if (RESERVE === 1 || best || l.length < 300 && !(was > 0 && !(p && p.T < 1.0005 * was + 60))) return p; const Q = P;")
# the early purchases of slots of the bank are planned for the whole plan at once, not for the next 48 hours only: else the end of the plan comes later with every new planning on the way
r("if (P.roomy && !P.extra && !long && (!brisk ||", "const more = !!P.early_ && P.early_.open; if (P.roomy && !P.extra && !long && (!brisk || more && el() - aired > 5 ||")
r("(!P.slotsBy && P.roomed_ !== best.T || Math.abs(best.T - roomed)", "(more || !P.slotsBy && P.roomed_ !== best.T || Math.abs(best.T - roomed)")
r("best = P.roomy(best, stage === 'first' ? 3 : 5)", "best = P.roomy(best, stage === 'first' ? 3 : 5, 300, 0.025, 1e6, m.genes && (!roomed || !P.slotsBy) || more && Math.abs(best.T - roomed) <= 0.06 * roomed)")      # (a plan that runs already keeps its purchases)
# goals that ask for more potions of a lower tier than can come of the recipe before its mastery opens the next one: said at once
r("q[0] === 2 && !this.has(st, q) && !R.more(q[1])); if (!w) return null", """q[0] === 2 && !this.has(st, q) && (!R.more(q[1]) || spent(q))); if (!w) return null; if (spent(w)) return Object.assign([name(w)], { most: once(w) ? 1 : Math.floor(st.items[w[1]] + this.brewable(st, w[1])[0]) })""")
r("  lacks(st, only) {\n", """  lacks(st, only) {
    const once = q => q[2] > 1 && (this.glove.has(q[1]) || /(_Skillcape|Cape_of_Completion)$/.test(this.T.items[q[1]]))      // the shop sells it one time only; more gloves are more charges for the one pair
    const spent = q => q[0] === 2 && (q[2] - st.items[q[1]] > this.brewable(st, q[1])[0] || once(q))
""")
r("kind: 'never', chain: w }) }", "kind: 'never', chain: w, ...(w.most >= 0 && { most: w.most }) }) }")
r("    if (!told) { told = true; send({ type: 'better'", """    if (!m.genes) {      // between one and two potions for every action until the next tier: only when a short plan for these alone works out
      const s0 = P.start_, z = goal.items.find(([i, q]) => q - s0.items[i] > P.brewable(s0, i)[1]); if (z) {
        const Q = P; let ok = false; P = make(1, { ...goal, xp: [], mxp: [], own: [], fill: [], gp: 0, items: [z] }); for (let n = 0; n < 4 && !ok && el() < 10; n++) { P.temp = [16, 4, 2, 8][n]; P.until = Date.now() + 4000; ok = P.repair(P.plan(), Infinity, 0, 400) } P.until = 0
        if (!ok) return send({ type: 'fail', id: m.id, kind: 'never', chain: [['item', T.items[z[0]]]], most: Math.floor(s0.items[z[0]] + Q.brewable(s0, z[0])[1]) }); P = make(1.4)
      }
    }
    if (!told) { told = true; send({ type: 'better'""")
# how a list of steps is made to fit: written anew, with a limit of time for everything that comes after a plan that fits
i = s.index("    const fit = (l, was = 0, turn = 0) =>"); j = s.index("    const adopt = (g, secs, alt) =>"); s = s[:i] + """    /* A list of steps made to fit the state of now. was: how long it took as the rest of a plan that runs already; turn 1: it is the running plan, 2: once more, at the prices of the time when something is missing.
       Such a rest lacks only a little, and how that is mended decides whether it stays as short as it was: on credit that is paid back where the money comes quickly, at the prices of now, or at those of the time. The first that gets
       no longer will do. ms: how long an attempt may take; what comes after the first plan that fits gets twice the time that one took */
    const fit = (l, was = 0, turn = 0, most = Infinity) => {
      const far = l.length > 300, t1 = Date.now(), room = Math.min(most, Math.max(turn === 2 ? 30000 : 60000, 20 * l.length)), good = p => p && p.T < 1.0005 * was + 60, better = (q, p) => q && (!p || P.score(q) < P.score(p)) ? q : p
      const ours = () => { const g = from(l); if (was > 0) { P.sure ||= new WeakSet(); for (const x of g) if (x.k === 'slots') P.sure.add(x) } return P.plan(P.stale(g, P.start_, false)) }
      const go = (fresh, temp, lim, ms = room) => { const p = ours(), over = P.fresh_; P.fresh_ = far; P.temp = temp; P.until = Date.now() + ms; const ok = P.repair(p, lim, 0, 2500, fresh); P.fresh_ = over; P.until = 0; P.temp = 4; return ok ? p : null }
      const lent = () => {
        const over = P.fresh_; P.fresh_ = true; P.temp = 16; P.until = Date.now() + (far ? room : Math.min(room, 20000)); let p = null
        try { p = P.loan(ours().genes); if (p && !P.repair(p, Infinity, 0, 2500)) p = null } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] loan', e && e.stack || e); p = null } P.fresh_ = over; P.until = 0; P.temp = 4; return p
      }
      let p = turn === 2 ? null : was > 0 && lent() || go(far && P.firstly(), far ? 16 : 4, Infinity)
      if (was > 0 && !far && turn !== 2) {
        const end = Math.min(t1 + most, Date.now() + (p ? Math.max(2000, 2 * (Date.now() - t1)) : room)); for (const [f, t] of [[false, 16], [P.firstly(), 16], [false, 4]]) { if (good(p) || Date.now() >= end) break; p = better(go(f, t, p ? p.T : Infinity, end - Date.now()), p) }
      }
      if (far && !(p && (turn === 1 || was > 0 && p.T < 1.0005 * was + 600))) p = better(go({ kept: [], far: 0.1, least: 3600 }, 4, p ? p.T : turn === 2 && best ? best.T : Infinity), p)
      if (!p) return null; const q = P.plan(P.clean(p)); return P.repair(q, Infinity, 0, 50) && P.score(q) <= P.score(p) ? q : p
    }
    /* A long plan that is tight can fall apart with the reserve of food: then without it. So does the rest of a plan that was made without it once it has become short (spared: how the plan was made that was shown last) */
    const tried = (l, near = 0.95, was = 0, turn = 0) => {
      if (!best && RESERVE !== 1 && (l.length > 300 || was > 0 && spared === 1)) P = make(1); const t1 = Date.now(), p = fit(l, was, turn), good = p && p.T < 1.0005 * was + 60
      if (RESERVE === 1 || best || l.length < 300 && !(was > 0 && !good)) return p
      const Q = P; P = make(1); const q = fit(l, was, turn, p && l.length < 300 ? Math.max(3000, 1.5 * (Date.now() - t1)) : Infinity); if (q && (!p || P.score(q) < near * Q.score(p))) return q; P = Q; reserve(1.4); return p
    }
""" + s[j:]
r("  let brisk = false, long = false, aired = 0; const post = (stage) => {", "  let brisk = false, long = false, aired = 0; const post = (stage) => { spared = RESERVE;")
r("send({ type: 'plan', id: m.id, stage, seconds: won.T,", "send({ type: 'plan', id: m.id, stage, seconds: won.T, early: Math.max(0, Math.round(P.roomed || 0)),")      # (what slots of the bank bought early cost)
r("let synced = Promise.resolve()", "let spared = 0\nlet synced = Promise.resolve()")
# pmc74: a dungeon among several goals is no reason to begin in the slow way
r("|| every.length > 1 && heads.flat().length <= 700) && !m.goals.some(g => g.t === 'dungeon')", "|| every.length > 1 && heads.flat().length <= 700) && !(m.goals.length < 2 && m.goals.some(g => g.t === 'dungeon'))")
# pmc70: several goals: each of them by itself from where the character is now, for a moment
r("return o }, head = g => capped(seedGenes([g])[0] || firsts(g)[0] || [], g), heads = ", """return o }, alone = g => {      // a stored plan is made for a new character, and where there is none for this very goal, for something else that has it on the way
      if (m.goals.length < 2 || m.goals.length > 8 || old && !torn) return null; const own = seedGenes([g]), l = [...own, ...firsts(g)].filter(z => z.length <= 300); if (own[0] && (!(g.qty > 1 && g.t !== 'dungeon' || g.t === 'pool') || own[0].length > 300)) return null
      const Q = make(RESERVE, goalOf([g])); if (Q.done(Q.start_)) return []; Q.until = Date.now() + 5000; try { const p = Q.launch(1.2, 60, l.map(from)); return p ? p.genes.map(x => C.to(x)) : null } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] alone', e && e.stack || e); return null } finally { Q.until = 0 }
    }, head = g => capped(alone(g) || seedGenes([g])[0] || firsts(g)[0] || [], g), heads = """)
r("|| every.length > 1 && heads.flat().length <= 700) && !(m.goals.length < 2 && m.goals.some(g => g.t === 'dungeon'))", "|| every.length > 1 && heads.flat().length <= 700) && !(m.goals.some(g => g.t === 'dungeon') && (m.goals.length < 2 || heads.some(l => l.length > 250)))")      # pmc80: with a dungeon and a long list (Into the Mist, Stronghold of the Gods, all skills 50) mending the stored plan is better by 5 to 10 % (ab2b, 126 pairs)
# pmc87: a running plan that has fallen apart (torn) gets a new start in the thorough way, too, not only in the quick one
r("if (!brisk && !old && !early && !best && like[0] && like[0].length > 80) {", "if (!brisk && (!old && !best || torn) && !early && like[0] && like[0].length > 80) {")
r("like[0].length / (like[0].length > 700 ? 15 : 25))) : 5, p => { best = p; rough = true;", "like[0].length / (like[0].length > 700 ? 15 : 25))) : 5, p => { if (torn && best && P.score(best) <= P.score(p)) return; best = p; rough = true;")
# pmc88: a running plan that got more than 6 % longer (something is gone that it relied on) gets a new start beside it as well; the mended one is shown at once unless it is far longer. The races between several beginnings take half the time (ab3b, 118 games x 2: 0.6 % shorter plans after 40 s, 0.2 % at the end)
r("const torn = m.was > 0 && !(old && best.T <= 1.3 * m.was + 60)", "const torn = m.was > 0 && !(old && best.T <= 1.06 * m.was + 300)")
r("if (long) { best = P.shed(best, 10); post('better'); await pause(); best = P.excess(best, 4); await pause() } }", "if (long) { best = P.shed(best, 10); post('better'); await pause(); best = P.excess(best, 4); await pause() } } else if (old && best.T <= 1.3 * m.was + 60) { post('first'); await pause(); if (me !== run) return }")
r("[0, 4, 18, 30, 35, 55, 60]", "[0, 3, 9, 15, 18, 28, 30]")
# pmc90: things have turned out differently (other amounts in the bank, bad luck, something is gone): the mended plan is shown at once (up to 1.3 times as long), then what it gathers and trains for nothing now goes, and pieces that only cost time now
# (jilt: a Chapeau Noir that was not found would take ten hours more: 121.3 h with it, 114.8 without; 2.5 s were not enough for its 300 steps), before it is judged whether the plan has fallen apart (exfit.js, 36 cases that got longer: 243 -> 104 h, 65 -> 3.6, 31.5 -> 27.7, 99.8 -> 87.9, .. in two or three seconds)
r("    const torn = m.was > 0 &&", """    let said = false; if (old && m.was > 0 && best.T > 1.002 * m.was + 30) { if (best.T <= 1.3 * m.was + 60) { long = best.genes.length > 300; post('first'); said = true; await pause(); if (me !== run) return }
      const w = Math.min(10, Math.max(2.5, best.genes.length / 50)); P.due = Date.now() + 3000 + 1000 * w; try { let p = best; if (p.genes.length <= 300) p = P.tidy(P.cutback(P.excess(p, 0.6), 1.2, 0.03), 0.6); if (P.jilt && p.T > 1.002 * m.was) p = P.jilt(p, w); if (P.score(p) < P.score(best)) best = p } finally { P.due = 0 } }
    let torn = m.was > 0 &&""")
r("if (old && !torn) { long = best.genes.length > 300; post('first'); await pause(); if (P.jilt && best.T > 1.002 * m.was) { const z = P.jilt(best, 2.5); if (z !== best) { best = z; post('better'); await pause() } if (me !== run) return }", "if (old && !torn) { long = best.genes.length > 300; post(said ? 'better' : 'first'); await pause(); if (me !== run) return;")
r("else if (old && best.T <= 1.3 * m.was + 60) { post('first'); await pause(); if (me !== run) return }", "else if (old) { long = false; if (best.T <= 1.3 * m.was + 60) { post(said ? 'better' : 'first'); await pause(); if (me !== run) return } }")
# pmc93: the second beginning in the race of several goals: the best order without the parts that only make the plan longer (whittle)
r("P.derby((m.mate && !(m.mates > 1) ? duel.slice().reverse() : duel).map(l => Object.assign(() => P.fitout(from(l)), { raw: () => from(l) })),", "P.derby((l => [l[0], ...(P.whittle && every[0] && every[0].length > 1 ? [made => P.whittle(heads.map(from), [...every[0]], 5, made)] : []), ...l.slice(1)])((m.mate && !(m.mates > 1) ? duel.slice().reverse() : duel).map(l => Object.assign(() => P.fitout(from(l)), { raw: () => from(l) }))),")
# pmc94: stored plans for mastery pool goals (pool_<skill>_<percent of the pool without other mods>)
r("else if (g.t === 'own') s = ['own_'", "else if (g.t === 'pool') s = near('pool_' + g.skill.split(':')[1] + '_', g.xp / (T.nm[ix.skill.get(g.skill)] * 5000) - 1e-6); else if (g.t === 'own') s = ['own_'")
r("u[0] === 'mxp' ? G.mxp.find(z => T.mids[z[0]] === u[1]) : null; if (!z || !(u[2] > 1.000001 * z[1])) return l;", "u[0] === 'mxp' ? G.mxp.find(z => T.mids[z[0]] === u[1]) : u[0] === 'fill' ? (G.fill || []).find(z => T.skills[z[0]] === u[1]) : null; if (!z || !(u[2] > 1.000001 * z[1])) return l;")
r("else if (g.t === 'dungeon') s = ['dung_' + g.dungeon.split(':')[1], null];", "else if (g.t === 'dungeon') { const d = 'dung_' + g.dungeon.split(':')[1]; s = g.qty > 1 ? near(d + '_', g.qty) : [d, null]; if (!s[1] && g.qty > 1) s[1] = d } ")
r("u[0] === 'fill' ? (G.fill || []).find(z => T.skills[z[0]] === u[1]) : null; if (!z ||", "u[0] === 'fill' ? (G.fill || []).find(z => T.skills[z[0]] === u[1]) : u[0] === 'have' ? G.items.find(z => T.items[z[0]] === u[1]) : null; if (!z ||")
r("g.t === 'own' ? (F.own || {})[g.key] : null]).filter(z => z && seeds[z[0]])", "g.t === 'own' ? (F.own || {})[g.key] : g.t === 'kills' ? (F.kills || {})[g.monster.split('@')[0]] : null]).filter(z => z && seeds[z[0]] && z[1])")
# pmc96/97: kills of a monster that is only met in a dungeon (also in the mist or in the event): the stored plans for so many clears of it are the beginnings, their last clears go on until the kills are there
r("{ withOwn, withKills } = require('./own.js')", "{ withOwn, withKills, real } = require('./own.js')")
r("monsters: Object.keys(T.mon), fights: [...new Set([...T.acts.filter(a => a.kind === 'combat' && T.mon[a.mon] && a.dung === undefined).map(a => a.mon), ...Object.values(T.dung).flatMap(d => d.mons.map(z => z[0]))])]", "monsters: [...new Set([...Object.keys(T.mon), ...Object.keys(T.mon).map(real)])], fights: [...new Set([...T.acts.filter(a => a.kind === 'combat' && T.mon[a.mon] && a.dung === undefined).map(a => a.mon), ...Object.values(T.dung).flatMap(d => d.mons.map(z => z[0]))].flatMap(x => [x, real(x)]))]")
r("/* shipped plans that fit: exact ones, else the next higher and lower level */\n", """/* a monster that is only met in dungeons: [the stored plan for clears of it, kills for every clear] */
const lair = g => {
  const w = g.monster; if (w.includes('@') || T.acts.some(a => a.kind === 'combat' && a.dung === undefined && real(a.mon) === w)) return null; let r = null
  for (const d of T.dung) { const n = d.mons.reduce((q, [x, k]) => q + (real(x) === w ? k : 0), 0), p = 'dung_' + d.id.split(':')[1], q = p.split('/')[0]; if (n > 0 && seeds[p]) return [p, n]; if (n > 0 && seeds[q]) r = [q, (r ? r[1] : 0) + n] } return r
}
/* the stored plans for several things at once (tasks of the town) that these goals ask for, the biggest first: [[plan, numbers of the goals], ..] */
const several = goals => {
  const F = T.firsts && T.firsts.tasks; if (!F || goals.length < 2) return []; const out = [], used = new Set(), want = goals.map(g => { if (g.t === 'item') return [g.item, g.qty]; if (g.t === 'dungeon') return ['dung_' + g.dungeon.split(':')[1], g.qty || 1]; if (g.t === 'xp' || g.t === 'level') return ['skill:' + g.skill, g.t === 'xp' ? g.xp : T.xpt[g.level - 1]]; const z = g.t === 'kills' && lair(g); return z ? [z[0], Math.ceil(g.qty / z[1] - 1e-9)] : null })
  for (const [k, l] of Object.entries(F).sort((a, b) => b[1].length - a[1].length)) { if (!seeds[k] || l.length > goals.length) continue; const at = l.map(([x, q]) => want.findIndex((w, i) => w && !used.has(i) && w[0] === x && w[1] > 0.7 * q && w[1] < 1.5 * q)); if (at.every(i => i >= 0) && new Set(at).size === l.length) { for (const i of at) used.add(i); out.push([k, at]) } } return out
}
/* shipped plans that fit: exact ones, else the next higher and lower level */
""")
r("else if (g.t === 'item') s = ['item_' + g.item.split(':')[1], null];", "else if (g.t === 'item') { const x = g.item.split(':')[1], [a, b] = g.qty > 1 ? near('many_' + x + '_', g.qty) : [null, null], up = a && +a.slice(a.lastIndexOf('_') + 1) <= 4 * g.qty ? a : null; s = [up || (b ? null : 'item_' + x), b || (up ? 'item_' + x : null)] } else if (g.t === 'kills') { const z = lair(g); if (z) { const n = Math.ceil(g.qty / z[1] - 1e-9); s = n > 1 ? near(z[0] + '_', n) : [z[0], null]; if (!s[1] && n > 1) s[1] = z[0] } }")
r("const seedGenes = goals => seedKeys(goals).map(l => l.flatMap(k => seeds[k]))", """const seedGenes = goals => seedKeys(goals).map(l => l.flatMap(k => {
  let x = seeds[k]; for (const g of goals) if (g.t === 'kills' && /^dung_/.test(k)) { const z = lair(g), i = z && k.startsWith(z[0]) ? x.findLastIndex(y => y[0] === 'do' && y[3] && y[3][0] === 'have' && String(y[3][1]).startsWith('cleared:')) : -1; if (i >= 0) { x = x.slice(); x[i] = x[i].slice(); x[i][3] = ['have', 'kills:' + g.monster, g.qty] } }
  return x
}))""")
# pmc97: a stored plan for some of the goals at once with the plans of the others behind it runs with the others in the race; single goals stop where the amount is there
r("covers = (() => { if (m.goals.length < 4 || old && !torn) return []; const S", "covers = (() => { if (old && !torn) return []; const T0 = several(m.goals), at = new Set(T0.flatMap(z => z[1])), task = T0.length ? [{ n: 0, l: [...T0.flatMap(z => seeds[z[0]]), ...m.goals.flatMap((_, i) => at.has(i) ? [] : heads[i])] }] : []; if (m.goals.length < 4) return task; const S")
r("[] : heads[i])] }) } return out })(), some = ", "[] : heads[i])] }) } return [...task, ...out] })(), some = ")
r("[...seedGenes(m.goals), ...firsts(m.goals[0])]).filter(l => l.length)", "[...seedGenes(m.goals).map(l => capped(l, m.goals[0])), ...firsts(m.goals[0])]).filter(l => l.length)")
# pmc98: several goals whose plans the race has put together: not planned one by one again (up to 100 s, and 80 s to join them), the search goes on at once
r("let tuned = false; const more = ", "let tuned = !old && !!best && (every.length > 1 || m.goals.length === 1 && m.goals[0].t === 'kills' && like.length > 0); const more = ")      # (pmc99: kills with a beginning from the library as well)
# pmc100: what the plan was made of (cut out of the plan for all skills, or put together from several) stays known when the search object is made anew
r("if (P && aim === goal) p.slotsBy = P.slotsBy;", "if (P && aim === goal) { p.slotsBy = P.slotsBy; p.beyond = P.beyond; p.merged = P.merged }")
r("like = ((P.beyond = !!lead) ? [lead]", "like = ((P.merged = !lead && every.length > 1, P.beyond = !!lead) ? [lead]")
# pmc101: a list put together from several plans (or cut out of the plan for all skills) is not made to fit again and again, two ways of repair are enough: trimming it brings far more per second. The best order of long lists is found within 8 s
r("take(P.refit(from(like[0]), far ? Math.max(20,", "take(P.refit(from(like[0]), P.merged || P.beyond ? 1 : far ? Math.max(20,")
r("Math.min(15, 6 + heads.flat().length / 100)", "heads.flat().length > 700 ? 8 : 6 + heads.flat().length / 100")
# pmc102: a plan of the library for several skills together ("group") stands in for the plans of these skills: the first one of the goals gets it, the others nothing
r("heads = m.goals.length > 1 ? m.goals.map(head) : [],", "teams = m.goals.length > 2 || m.goals.length === 2 ? several(m.goals).filter(z => z[0].startsWith('grp_')) : [], heads = m.goals.length > 1 ? (() => { const h = m.goals.map(head); for (const [k, at] of teams) at.forEach((i, n) => h[i] = n ? [] : seeds[k]); return h })() : [],")
r("lows = m.goals.length > 1 ? m.goals.map((g, i) => seedGenes([g])[1]", "lows = m.goals.length > 1 ? m.goals.map((g, i) => !teams.some(z => z[1].includes(i)) && seedGenes([g])[1]")
r("const T0 = several(m.goals), at", "const T0 = several(m.goals).filter(z => !z[0].startsWith('grp_')), at")
# pmc103: kills of a monster that is only met in a dungeon: the last block in a dungeon with this monster gets the kills as its end (a stronghold ends with another item, and the Mist has several parts), what comes after it goes
r("""i = z && k.startsWith(z[0]) ? x.findLastIndex(y => y[0] === 'do' && y[3] && y[3][0] === 'have' && String(y[3][1]).startsWith('cleared:')) : -1; if (i >= 0) { x = x.slice(); x[i]""", """i = z && k.startsWith(z[0]) ? x.findLastIndex(y => y[0] === 'do' && T.dung.some(d => String(y[1]).startsWith('dungeon:' + d.id + ':') && d.mons.some(m => real(m[0]) === g.monster))) : -1; if (i >= 0) { x = x.slice(0, i + 1); x[i]""")
# pmc104: kills with a certain piece worn: the plan for the piece is a beginning too, alone and before the one for the monster
r("return [...l.values()].map(z => seeds[z[0]].slice(0, z[1])) }", "const f = [...l.values()].map(z => seeds[z[0]].slice(0, z[1])), w = g.t === 'kills' && g.monster.includes('@') && seeds['item_' + g.monster.split('@')[1].split(':').pop()]; return w ? [...f.slice(0, 1).map(x => [...w, ...x]), w, ...f] : f }")
# pmc108: the plan for ALL skills of a level only instead of the skills' own plans when it is clearly shorter on credit (15 skills to 90: 0.995 on credit, but 854 to 875 h after 100 s against 786 to 804 h)
r("lead = !race && good[0] && good[0].t < 1 ? good[0].l : null", "lead = !race && good[0] && good[0].t < 0.9 ? good[0].l : null")
# a step names familiars, potions, consumables, prayers and gear only from what the plan really starts it with: an easy block goes on without what is not there, and must not ask for it (Leprechaun without its mark)
r("const steps = [], u = g.u, st = P.copy(s0), used = new Map(), a0 = P.act(g.a), combat = a0.kind === 'combat', course = a0.kind === 'course'; let n = 0, r = null, long = -1\n","const steps = [], u = g.u, st = P.copy(s0), used = new Map(), a0 = P.act(g.a), combat = a0.kind === 'combat', course = a0.kind === 'course', there = i => !g.e || s0.items[i] >= 0.999; let n = 0, r = null, long = -1, ci = -1      // ci: the variant the block starts with\n")
r("P.watch = (s, x, dt) => { if (!course) n += x.aps * dt;","P.watch = (s, x, dt, c) => { if (ci < 0) ci = c; if (!course) n += x.aps * dt;")
r("if (g.e) b.easy = true; const v = P.vars[g.c], names","if (g.e) b.easy = true; const v = P.vars[ci], names")
r("prayers: names(v.pr), pot: v.pot >= 0 ? I(T.cpots[v.pot].i) : null, tabs: v.fam.map(f => I(T.cfam[f].i)), cons: v.con >= 0 ? [I(T.ccons[v.con].i)] : []","prayers: names(v.pr), pot: v.pot >= 0 && there(T.cpots[v.pot].i) ? I(T.cpots[v.pot].i) : null, tabs: v.fam.map(f => T.cfam[f].i).filter(there).map(I), cons: v.con >= 0 && there(T.ccons[v.con].i) ? [I(T.ccons[v.con].i)] : []")
r("{ const c = a.combos[g.c], l = steps[steps.length - 1][2]; b.gear = [...new Set(l.map(z => z[0]).concat(c.use).map(I))]; b.cons = c.cons.map(z => I(z[0]))","{ const c = a.combos[ci] || a.combos[g.c], l = steps[steps.length - 1][2]; b.gear = [...new Set(l.map(z => z[0]).concat(c.use).map(I))]; b.cons = c.cons.map(z => z[0]).filter(there).map(I)")
r("b.pot = c.pot ? I(c.pot[0]) : null; b.tabs = c.tabs.map(f => I(f[0]));","b.pot = c.pot && there(c.pot[0]) ? I(c.pot[0]) : null; b.tabs = c.tabs.map(f => f[0]).filter(there).map(I);")
# the stored plan for 100'000 GP as a beginning, too
r("g.t === 'gp' && g.qty >= 1e6 ? A.gp : null","g.t === 'gp' && g.qty >= 3e4 ? A.gp : null")
# before a plan is shown: nothing bought or made in vain, gloves right before they are worn, small steps right before what needs them, no step for a part of a piece (groom). Before the blocks that make sure of a piece (secure): those last no time and would go, too
r("tell(); const chk = P.plan(P.secure(best))","if (P.groom) try { best = P.groom(best, stage === 'first' ? 0.6 : stage === 'done' ? 4 : Math.min(3, 1 + best.genes.length / 150)) } catch (e) { console.error('groom', e) } tell(); const chk = P.plan(P.secure(best))")
# the last step of a plan ends with what the goal asks for, also where its own end is a number of GP (it sells what it makes meanwhile) or a time: "CHEF until 200 Shark"
r("    if (u[0] === 'goal') { const G = P.goal; b.cond = G.gp && !G.xp.length && !G.items.length ? { t: 'gp', qty: G.gp } : { t: 'time' } }\n","""    if (u[0] === 'goal') { const G = P.goal; b.cond = G.gp && !G.xp.length && !G.items.length ? { t: 'gp', qty: G.gp } : { t: 'time' } }
    if (k === pl.genes.length - 1 && !P.goal.gp && (b.cond.t === 'time' || b.cond.t === 'gp')) {      // what the goal still lacks when the last step begins, if that is one thing only
      const G = P.goal, xs = G.xp.filter(z => s0.xp[z[0]] < z[1] - 1), is = G.items.filter(z => s0.items[z[0]] < z[1] - 1e-6), ms = G.mxp.filter(z => s0.mxp[z[0]] < z[1] - 1)
      if (xs.length + is.length + ms.length === 1 && !(G.fill || []).length && !(G.own || []).some(i => !s0.own[i])) {
        if (xs.length) b.cond = { t: 'xp', skill: S(xs[0][0]), xp: xs[0][1], level: P.level(xs[0][1] + 1e-3) }; else if (ms.length) b.cond = { t: 'mastery', action: T.mids[ms[0][0]], skill: S(T.mskill[ms[0][0]]), xp: ms[0][1], level: P.level(ms[0][1] + 1e-3) }; else if (!/^(cleared|tasks|kills|currency):/.test(T.items[is[0][0]])) b.cond = { t: 'item', item: I(is[0][0]), qty: is[0][1] }
      }
    }
""")
# several goals, one of them many pieces of an item: the shipped plan that really has that many of it, not the one for a single piece (item_Magic_Tree_Seed: 5.6 h for one, 100 were asked for)
r("head = g => capped(alone(g) || seedGenes([g])[0] || firsts(g)[0] || [], g)","head = g => capped(alone(g) || g.t === 'item' && g.qty >= 10 && ground(g) && !(seedGenes([g])[0] && seeds['many_' + g.item.split(':').pop() + '_' + g.qty]) && firsts(g)[0] || seedGenes([g])[0] || firsts(g)[0] || [], g)")
# four things or more at once (24 kinds of seeds, 100 each): the shipped beginning for the one that takes longest, mended for all the others. One beginning after the other for each of them makes most of it many times (269 h, this way 150 h, in a tenth of the time)
r("covers = (() => { if (old && !torn) return [];","""bases = () => {
      if (m.goals.filter(g => g.t === 'item').length < 4 || old && !torn) return []; const F = T.firsts || {}, one = g => g.t === 'item' ? (F.items || {})[g.item] : g.t === 'own' ? (F.own || {})[g.key] : g.t === 'kills' ? (F.kills || {})[g.monster.split('@')[0]] : null
      const l = [0, 1].flatMap(n => m.goals.map(g => ground(g, n) || (n ? null : one(g))).filter(z => z && seeds[z[0]] && z[1] && z[1] <= 300).sort((a, b) => b[2] - a[2]).slice(0, n ? 3 : 4)), t0 = Date.now(), was = P.due; let best = null
      for (const z of new Map(l.map(z => [z[0] + ' ' + z[1], z])).values()) { if (Date.now() - t0 > (m.goals.length > 8 ? 9000 : 4000)) break; const g0 = from(seeds[z[0]].slice(0, z[1])), q = P.plan(g0); P.due = Date.now() + 3000; let ok = false; try { ok = P.repair(q, Infinity, 0, 600) } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] bases', e && e.stack || e) } finally { P.due = was } if (!ok) continue; if (!best || P.score(q) < P.score(best)) best = q
        /* what is still missing at the end of that beginning is often there at once with one action (Bob the Farmer has every seed), while the repair takes the quickest one for each thing, one after the other: that action until the slowest of them is there */
        const end = q.genes.findLastIndex(x => x.k === 'do' && g0.includes(x)), st = end >= 0 && q.snap[end + 1][1], miss = st ? P.goal.items.filter(([i, n]) => st.items[i] < n - 1e-6) : []; if (miss.length < 2) continue; const by = new Map(), low = new Map()
        for (const [i, n] of miss) { let b = 1e9; for (const s of P.src(st, 'item', i) || []) { if (s[2] && s[2].some(r => !P.has(st, r))) continue; const t = (n - st.items[i]) * s[1], k = s[0].key + '|' + (s[3] || 0), e = by.get(k) || { l: [], t: 0 }; by.set(k, e); b = Math.min(b, t); if (!e.l.includes(i)) e.l.push(i); if (t > e.t) Object.assign(e, { t, s, i, n }) } low.set(i, b) }
        const all = [...by.values()].filter(e => e.l.length > 1); for (const e of all) e.sum = e.t + miss.reduce((a, z) => a + (e.l.includes(z[0]) ? 0 : low.get(z[0])), 0); const rank = new Set([...all.slice().sort((a, b) => b.l.length - a.l.length || a.t - b.t).slice(0, 2), ...all.slice().sort((a, b) => a.sum - b.sum).slice(0, 1)])      // (what a thief gets is priced for a new character, so not by the time alone)
        for (const e of rank) { const p2 = P.plan([...q.genes.slice(0, end + 1).map(x => ({ ...x })), P.do(e.s, ['have', e.i, e.n])]); P.due = Date.now() + 2000; let good = false; try { good = P.repair(p2, Infinity, 0, 600) } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] bases', e && e.stack || e) } finally { P.due = was } if (good && P.score(p2) < P.score(best)) best = p2 }
      }
      return best ? [{ n: m.goals.length, l: best.genes.map(x => C.to(x)) }] : []
    }, covers = (() => { if (old && !torn) return [];""")
r("return [...task, ...out] })()","return [...task, ...out, ...bases()] })()")
# a large amount of GP: once, after a third of the time, the simplest plan with the best source of another skill gets a line of its own (solos, afresh) for a quarter of the time, or the first plan does if the search has left its skill. 10 million GP in the rebuilt game: theft 31 to 32 h, potions 28 h
r("if (brisk) { if (el() > 0.4 * m.budget) ease(); best = P.strive(", """if (brisk) { if (el() > 0.4 * m.budget) ease(); if (aside && el() > 0.33 * m.budget) { aside = false; try { const s = P.breadwin(best), q = P.breadwin(first0) !== s ? first0 : P.solos(1, 1.5, s)[0]; if (q && q.T < 1.6 * best.T) { P.fresher = { p: q, t: 0, out: false, won: false, lines: null, mill: null, slots: null }; best = P.afresh(best, 0.25 * m.budget) } } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] aside', e && e.stack || e) } P.fresher = undefined; post('better'); continue } best = P.strive(""")
r("    for (let c = 3; el() < m.budget && me === run; c = Math.min(8, c + 1)) { send({ type: 'work',", """    let aside = m.goals.length === 1 && m.goals[0].t === 'gp' && !!P.solos && P.goal.gp - P.funds(P.start_) > 1e6; const first0 = best
    for (let c = 3; el() < m.budget && me === run; c = Math.min(8, c + 1)) { send({ type: 'work',""")
# several things at once: as soon as only one of them is missing, the rest is planned anew, with the stored plans for that one thing (P.lonely). Once after a third of the time, later now and then
r("    let aside = m.goals.length === 1", """    const lonely = m.goals.length > 1 && P.lonely ? secs => { try { const q = P.lonely(best, secs, (k, w, n) => { const g = k === 'have' ? { t: 'item', item: T.items[w], qty: Math.max(1, Math.round(n)) } : k === 'xp' ? { t: 'level', skill: T.skills[w], level: P.level(n + 1) } : null; return g ? [...seedGenes([g]), ...firsts(g)].filter(l => l.length && l.length <= 300).slice(0, 3).map(from) : [] }); if (self.LONE) self.LONE(P.lonely_); if (q !== best) { best = q; return true } } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] lonely', e && e.stack || e) } return false } : null; let alone_ = !!lonely
    let aside = m.goals.length === 1""")
r("await pause(); if (me !== run) return; if (brisk) { if (el() > 0.4 * m.budget) ease();","await pause(); if (me !== run) return; if (alone_ && el() > 0.33 * m.budget) { alone_ = false; if (lonely(Math.min(5, 0.2 * m.budget))) { post('better'); continue } } if (brisk) { if (el() > 0.4 * m.budget) ease();")
r("      if (brisk) best = P.strive(best, 3); else if (long) {","      if (lonely && n % 40 === 20) lonely(4); else if (brisk) best = P.strive(best, 3); else if (long) {")
# less memory: one of each of the small lists in the tables, the stored plans outside the heap (a browser lets the heap grow to about four times what is in use), fewer of them unpacked at the same time
r("const { Core, Short, MODEL } = require('./core.js'), {","const { Core, Short, MODEL, intern } = require('./core.js'), {")
r("fresh = async () => Object.assign(m.tables ? JSON.parse(JSON.stringify(m.tables)) : await (await fetch(m.tablesUrl)).json(), { step: 30 });","fresh = async () => intern(Object.assign(m.tables ? JSON.parse(JSON.stringify(m.tables)) : await (await fetch(m.tablesUrl)).json(), { step: 30 }), false);")
r("const kept = new Map(), get = k => { const x = l[k]; if (typeof x !== 'string') return x; let g = kept.get(k); if (!g) { g = JSON.parse(x); if (kept.size > 30)","const E = new TextEncoder(), D = new TextDecoder(), kept = new Map(); for (const k of Object.keys(l)) if (typeof l[k] === 'string') l[k] = E.encode(l[k]); const get = k => { const x = l[k]; if (!(x instanceof Uint8Array)) return x; let g = kept.get(k); if (!g) { g = JSON.parse(D.decode(x)); if (kept.size > 12)")
# what a block sells is shown in whole pieces: the plan counts with averages, and the tenth of a second hat that a step brings on average is no hat to sell (shown as "1x Chapeau Noir" to a player who has only one)
r("sells = pl.logs[k].filter(l => l[0] === 'sell' && (l[2] >= 0.5 || l[2] > 1e-3 && s0.items[l[1]] >= 1)).map(l => [I(l[1]), Math.ceil(l[2])])","sells = sold(P, pl, k).map(([i, q]) => [I(i), q])")
r("function show(P, pl) {\n","""/* what block k sells, in whole pieces: those that are more than what stays after it. Of a piece that has to stay (equipment) only a whole second one can go; of other things the first one counts from a half on */
function sold(P, pl, k) {
  const m = new Map(), left = pl.snap[k + 1][1].items; for (const l of pl.logs[k]) if (l[0] === 'sell') m.set(l[1], (m.get(l[1]) || 0) + l[2])
  return [...m].map(([i, x]) => [i, Math.max(Math.floor(left[i] + x + 1e-6) - Math.floor(left[i] + 1e-6), !(P.keep[i] > 0) && left[i] < 0.5 && x >= 0.5 ? 1 : 0)]).filter(z => z[1] > 0)
}
function show(P, pl) {
""")
# the bonus of the Obsidian Cape (a level of defence each) is written in the code of the game, not in its data: the last one is never sold either
# seeds are never sold (kko, 27.12. 20:34 CET), nor Bird Nests and Herb Sacks, which hold nothing else: the prices of the running game must not bring them back
r("  { const i = T.items.indexOf('melvorF:Bank_Slot_Token'); if (i >= 0) T.sell[i] = 0 }","  T.items.forEach((x, i) => { if (/_Seeds?$|:Bird_Nest$|:Herb_Sack$/.test(x)) T.sell[i] = 0 })\n  { const i = T.items.indexOf('melvorF:Bank_Slot_Token'); if (i >= 0) T.sell[i] = 0 }")
r("sell: T.sell, keep: T.keep,","sell: T.sell, keep: [...new Set([...T.keep, ix.item.get('melvorD:Obsidian_Cape')])].filter(i => i !== undefined),")
# long plans: tidying a plan up and showing it takes four to eight seconds of the search. Not for one that is the same as the last one, not for one that is hardly shorter while its beginning is still being cleared up, and otherwise for a fifth of the time at most unless it is clearly shorter
r("  let brisk = false, long = false, aired = 0; const post = (stage) => {","""  let brisk = false, long = false, aired = 0, shown = null, took = 0, last = -1e9; const post = (stage) => {
    if (long && stage === 'better' && !P.led && rough === marked && (best === shown || best.T > (rough ? 0.9995 : 0.995) * sent && (rough || el() - last < 4 * took))) return
    const t1 = el(); try { return publish(stage) } catch (e) { if (stage === 'done') throw e; console.warn('[Goal Planner] plan not shown', e && (e.stack || e.kind) || e) } finally { shown = best; last = el(); took = last - t1 }      // (the search goes on, a later plan is shown)
  }, publish = (stage) => {""")
r("best = P.groom(best, stage === 'first' ? 0.6 :","best = P.groom(best, stage === 'first' || long && rough ? 0.6 :")
# the running plan lives on money that the rules no longer give (seeds are never sold): all its money steps get the way that earns fastest now, before it is judged whether it has fallen apart (Monkey 50: 75 h, repaired 284, so 153 after 1.4 s)
r("if (P.jilt && p.T > 1.002 * m.was) p = P.jilt(p, w); if (P.score(p) < P.score(best)) best = p","if (P.jilt && p.T > 1.002 * m.was) p = P.jilt(p, w); if (P.score(p) < P.score(best)) best = p; if (P.regild && best.T > 1.05 * m.was) { p = P.regild(best, w); if (P.score(p) < P.score(best)) best = p }")
# many goals: a mastery pool, a level or a mastery that is planned on its own from the end of the plan for the others, once at the start for each of the two that take longest, then now and then (chapter)
r(" let alone_ = !!lonely"," const chapter = m.goals.length > 1 && P.chapter ? (secs, kinds) => { if (best.genes.length > 300) return false; try { const q = P.chapter(best, secs, (k, w, n) => { const g = k === 'fill' ? { t: 'pool', skill: T.skills[w], xp: n } : k === 'xp' ? { t: 'level', skill: T.skills[w], level: P.level(n + 1) } : k === 'mxp' ? { t: 'mastery', action: T.mids[w], level: P.level(n + 1) } : null; return g ? [...seedGenes([g]), ...firsts(g)].filter(l => l.length && l.length <= 300).slice(0, 2).map(from) : [] }, kinds); if (self.CHAP) self.CHAP(P.chapter_ && P.chapter_.log.at(-1)); if (q !== best) { best = q; return true } } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] chapter', e && e.stack || e) } return false } : null; let alone_ = !!lonely, begins = chapter && m.goals.length > 8 && m.budget > 20 ? Math.min(2, m.goals.filter(g => g.t === 'pool' || g.t === 'mastery').length) : 0")
r("await pause(); if (me !== run) return; if (alone_ && el() > 0.33 * m.budget) {","await pause(); if (me !== run) return; if (begins > 0) { begins--; if (chapter(Math.min(20, 0.25 * m.budget), ['fill', 'mxp'])) { post('better'); continue } } if (alone_ && el() > 0.33 * m.budget) {")
r("      if (lonely && n % 40 === 20) lonely(4); else if (brisk)","      if (lonely && n % 40 === 20) lonely(4); else if (chapter && n % 20 === 10) chapter(8); else if (brisk)")
# strive instead of grind up to MANY steps (it was 300): "all 60" in the middle of a game has 290 to 330 of them, and after a minute it was 121 h with strive, 131 h with grind
import re
MANY=int(__import__('os').environ.get('MANY','450'))
r("if (best.T <= 1.3 * m.was + 60) { long = best.genes.length > 300;","if (best.T <= 1.3 * m.was + 60) { long = best.genes.length > %d;"%MANY)
r("if (old && !torn) { long = best.genes.length > 300;","if (old && !torn) { long = best.genes.length > %d;"%MANY)
r("(every.length < 2 || best.genes.length <= 300)","(every.length < 2 || best.genes.length <= %d)"%MANY)
r("if (!brisk && best && (best.genes.length > 300 || best.T >= 1.5e6) && !torn) long = true","if (!brisk && best && (best.genes.length > %d || best.T >= 1.5e6) && !torn) long = true"%MANY)
r("if (!brisk && best && !torn && best.genes.length <= 300 && best.T < 1.5e6)","if (!brisk && best && !torn && best.genes.length <= %d && best.T < 1.5e6)"%MANY)
r("if (best.genes.length > 300 || best.T >= 1.5e6) { long = true; limit = P.loot } }","if (best.genes.length > %d || best.T >= 1.5e6) { long = true; limit = P.loot } }"%MANY)
r("(secs, kinds) => { if (best.genes.length > 300) return false;","(secs, kinds) => { if (best.genes.length > %d) return false;"%MANY)
# many things at once: all the beginnings first, then the one action for what is missing at the end of the best of them, and up to three beginnings go into the race (launch), not only the shortest one. Which one is the best shows only after the superfluous steps are gone: kko's 28 goals
# began with 633 or with 669 h, depending on how far the seconds went
a=s.index("      const l = [0, 1].flatMap(n => m.goals.map(g => ground(g, n) || (n ? null : one(g)))"); b=s.index("return best ? [{ n: m.goals.length, l: best.genes.map(x => C.to(x)) }] : []",a); s=s[:a]+"""      const l = [0, 1].flatMap(n => m.goals.map(g => ground(g, n) || (n ? null : one(g))).filter(z => z && seeds[z[0]] && z[1] && z[1] <= 300).sort((a, b) => b[2] - a[2]).slice(0, n ? 3 : 4)), t0 = Date.now(), was = P.due, most = m.goals.length > 8 ? 9000 : 4000, found = []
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
      const out = []; for (const a of all.sort((a, b) => a.s - b.s)) if (out.length < BASES && a.s < 1.12 * all[0].s && !out.some(o => o.of === a.of)) out.push(a)
      return out.map((a, base) => ({ n: m.goals.length, l: a.q.genes.map(x => C.to(x)), base }))"""+s[b+len("return best ? [{ n: m.goals.length, l: best.genes.map(x => C.to(x)) }] : []"):]
s=s.replace("BASES",__import__('os').environ.get('BASES','2'))
r("if (z && z.from) out.push({ l: c.l, t: z.from.T / par })","if (z && z.from) out.push({ l: c.l, t: z.from.T / par, base: c.base })")
r("P.beyond = !!lead) ? [lead]","P.beyond = !!lead) ? [lead, ...good[0].base === undefined ? [] : good.slice(1).filter(c => c.base !== undefined).map(c => c.l)]")
# strive instead of grind up to 450 steps also for plans over 416 h: with 28 goals of kko (600 h, 100 to 220 steps) grind stood still at 588 h (its pieces work on long steps), strive came to 468 to 490 h in the same 45 s
LONG=__import__('os').environ.get('LONG','6e6'); assert s.count('1.5e6')==4; s=s.replace('1.5e6',LONG)
# fewer than ten places free at the start: the quickest way to money first (upfront), before a plan is shown
r("spared = RESERVE; const more = !!P.early_","spared = RESERVE; if (P.upfront && !P.extra) try { best = P.upfront(best, stage === 'first' ? 2 : 3) } catch (e) { P.fore = null; console.warn('[Goal Planner] upfront', e && e.stack || e) } const more = !!P.early_")
r("p.slotsBy = P.slotsBy; p.beyond","p.slotsBy = P.slotsBy; p.fore = P.fore; p.beyond")
# the steps for money of the first hours: the action that has the money there soonest (quickpay)
r("console.error('groom', e) } tell();","console.error('groom', e) } if (P.quickpay && !P.extra) try { best = P.quickpay(best, stage === 'first' ? 0.6 : stage === 'done' ? 2 : 1) } catch (e) { console.warn('[Goal Planner] quickpay', e && e.stack || e) } tell();")

# a step that cannot be played the way it is shown (see fixed) is shown the way the plan has it: without that the whole search ended there
r("try { P.play(st, t0, g, k, Infinity, steps) } catch (e) { if (!(e instanceof Short) || !steps.length) throw e } finally { P.watch = null; P.pre_ = null } if (!steps.length || b.dt < 0.5) return","""let again = false; const was = pl.plain && pl.plain[k]; try { P.play(st, t0, g, k, Infinity, steps); if (!steps.length && b.dt >= 0.5 && was && was !== g) { again = true; throw new Short(k, 'again') } } catch (e) {
      if (!(e instanceof Short) || !steps.length && !(was && was !== g)) throw e; if (!steps.length) { const s2 = P.copy(s0); s2.cm = s0.cm; s2.ok = s0.ok; P.did = 0; P.pre_ = s0; try { P.play(s2, t0, was, k, Infinity, steps) } catch (x) { if (!(x instanceof Short)) throw x } }
    } finally { P.watch = null; P.pre_ = null } if (!steps.length || b.dt < 0.5) return""")
# Dragonhides are bought by the way with GP and Leather, which comes from the shop as well: the GP for one of them with its Leather
r("const z = P.shop.get(ix.item.get(i)); return z ? z[1] : 0 }))","const z = P.shop.get(ix.item.get(i)); return z ? z[1] + z[4].reduce((s, [j, x]) => s + x * (P.mat[j] || 0), 0) : 0 }))")
# a long plan gets pieces of eight seconds in strive as well: a try with tablets for its long steps (harness) needs five or six at a time, and in pieces of four, or three after the first search, it never came to an end
r("best = P.strive(best, Math.min(4, Math.max(1, m.budget - el())))","best = P.strive(best, Math.min(best.T > 360000 ? 8 : 4, Math.max(1, m.budget - el())))")
r("else if (brisk) best = P.strive(best, 3)","else if (brisk) best = P.strive(best, best.T > 360000 ? 8 : 3)")
# showing a long plan costs two to five seconds (early slots, small steps, quick purchases) after every piece of eight: a fifth of the search. A better plan is shown at once when it is a twentieth shorter, a little better one after a while
r("    if (long && stage === 'better' && !P.led && rough === marked && (best === shown ||","    if (brisk && best && best.T > 360000 && stage === 'better' && !P.led && rough === marked && (best === shown || best.T > sent * (el() - last < 3 * took ? 0.95 : el() - last < 8 * took ? 0.997 : 0.9995))) return\n    if (long && stage === 'better' && !P.led && rough === marked && (best === shown ||")
# 0.5.33: herbs from the plots that SEMI Auto Farming keeps busy (m.state.farm, see js/core.js: fields). Without them herbs are free as before, and the plan says so
r("T.pools = m.pools; T.found = m.found; const me = ++run,","T.pools = m.pools; T.found = m.found; T.farm = tilled(m); const me = ++run,")
r("  T.pools = m.pools; T.found = m.found; const p = new GoalSearch(","  T.pools = m.pools; T.found = m.found; T.farm = tilled(m); const p = new GoalSearch(")
r("function root(P, s) {\n","""const tilled = m => m.state && m.state.farm && m.state.farm.on ? m.state.farm : undefined
/* what the plots are to grow for plan p, in the order it is asked for: [[herb, pieces, harvests, seconds until the first of them are needed, step (index in genes)], ..] */
function planted(P, p) {
  if (!P.farm) return { herbs: 'open' }; const l = [], S = p.snap, N = p.genes.length, t0 = S[0][1].hr || 0, out = []; for (let o = S[N][1].fm.o; o; o = o[0]) l.push(o)
  let j = 0; for (const [, i, n, k, , , t] of l.reverse()) { while (j < N - 1 && S[j + 1][0] < t - t0 - 1e-3) j++; const b = out.find(b => b[0] === T.items[i] && b[4] === j); if (b) { b[1] += n; b[2] += k } else out.push([T.items[i], n, k, t - t0, j]) }
  const spare = [...P.flush || []].map(i => T.items[i]); return { ...spare.length ? { spare } : {}, farm: out.map(([i, n, k, t, j]) => [i, Math.ceil(n - 1e-6), k, Math.round(t), j]) }
}
function root(P, s) {
""")
r("begun: P.t0, loot: P.loot,","begun: P.t0, ...planted(P, won), loot: P.loot,")

# (145) the first plan is shown before it is polished
# (143) a shipped plan for a mixture of goals like these (T.firsts.mixes: { for: [[thing, amount], ..], genes }): made to fit first of all, and once beside a plan that runs already
r("/* shipped plans that fit: exact ones, else the next higher and lower level */","""/* the shipped plans for a mixture of goals like these ones, the closest first: all their levels and pools have to be asked for, and most of their things. What nobody asks for falls away. farm: 1 = made with herbs from the plots, only for players with SEMI Auto Farming */
const mixture = (goals, farm) => {
  const F = T.firsts && T.firsts.mixes; if (!F || goals.length < 2 && goals[0].t !== 'all') return []; const want = new Map(goals.map(g => g.t === 'all' ? ['all:' + g.level + (g.mastery ? 'm' : ''), 1] : g.t === 'item' ? [g.item, g.qty] : g.t === 'level' ? ['skill:' + g.skill, T.xpt[g.level - 1]] : g.t === 'xp' ? ['skill:' + g.skill, g.xp] : g.t === 'pool' ? ['pool:' + g.skill, g.xp] : ['', 0])), l = []
  for (const z of F) { if (z.farm && !farm) continue; let n = 0, ok = true; for (const [x, q] of z.for) { const w = want.get(x); if (w > 0.7 * q && w < 1.5 * q) n++; else if (/^(skill|pool|all):/.test(x)) ok = false } if (ok && n >= 0.6 * z.for.length && n >= 0.6 * goals.length) l.push([n, z.genes]) } return l.sort((a, b) => b[0] - a[0]).map(z => z[1])
}
/* shipped plans that fit: exact ones, else the next higher and lower level */""")
r("let milled = null      //","const mixed = new Set()      // for which goals that was tried\nlet milled = null      //")
r("if (m.alt) take(tried(m.alt)); const old = !!best\n","""if (m.alt) take(tried(m.alt)); const aims = JSON.stringify(m.goals), mixs = Object.values(m.state.xp).filter(x => x > P.X(30)).length > 4 ? mixture(m.goals, m.state.farm && m.state.farm.on) : [], polish = (p, n) => { p = P.excess(p, n); p = P.vend(p, n); if (P.forgo) p = P.forgo(p, n).p || p; take(p) }, blend = (g, n = 0) => { try { const p = typeof g === 'function' ? g() : Array.isArray(g) ? tried(g) : g; if (p) polish(p, n || p.genes.length / 200) } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] mixture', e && e.stack || e) } }; let begun = null, half = false; if (mixs.length && !best) { begun = mixs.shift(); mixed.add(aims); try { if (begun.length > 300) { if (RESERVE !== 1) P = make(1); take(fit(begun, 0, 0, Infinity, 1)); half = !!best } } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] mixture', e && e.stack || e) } if (!best) blend(begun, 0.5) } const old = !!best
""")
r("    const firsts = g => { const F = T.firsts || {}, G =","    if (old && (begun || mixs.length && (torn || !mixed.has(aims)))) { mixed.add(aims); for (const g of begun ? [half ? () => fit(begun, 0, 0, Infinity, 2) : best, ...mixs] : mixs) { const was = best; blend(g); if (best !== was) { long = best.genes.length > 450; post('better') } await pause(); if (me !== run) return } if (torn && best.T <= 1.06 * m.was + 300) torn = false }\n    const firsts = g => { const F = T.firsts || {}, G =")
r("const led = P.led; if (stage === 'better' && best.T > sent * 0.9995","if (P.honest) try { best = P.honest(best); if (P.trimmed) best = P.trimmed(best) } catch (e) { console.warn('[Goal Planner] honest', e && e.stack || e) } const led = P.led; if (stage === 'better' && best.T > sent * 0.9995")
# (146) a long plan of a mixture is shown after its first repair (part 1); the second way of making it fit (part 2) and the polish come after that
r("const fit = (l, was = 0, turn = 0, most = Infinity) => {","const fit = (l, was = 0, turn = 0, most = Infinity, part = 0) => {")
r("let p = turn === 2 ? null : was > 0 && lent()","let p = part === 2 ? best : turn === 2 ? null : was > 0 && lent()")
r("if (far && !(p && (turn === 1 ||","if (far && part !== 1 && !(p && (turn === 1 ||")
r("if (!p) return null; const q = P.plan(P.clean(p)); return","if (!p || part === 1) return p; const q = P.plan(P.clean(p)); return")
# (148) with plots the stored plan keeps the lengths of its timed steps, except where P.trimmed cut them
r("C.to(short(pl, g, k))","C.to(P.farm === null || P.farm === undefined ? short(pl, g, k) : g)")
# (149) with plots a single goal can have a plan of its own too (Herblore 99: the plans for a new character know nothing of plots)
r("if (!F || goals.length < 2 && goals[0].t !== 'all') return [];","if (!F || goals.length < 2 && goals[0].t !== 'all' && !farm) return [];")
# (150) a player with plots starts from the plans that were made with plots, as soon as there is one for these goals
r("if (ok && n >= 0.6 * z.for.length && n >= 0.6 * goals.length) l.push([n, z.genes]) } return l.sort(","if (ok && n >= 0.6 * z.for.length && n >= 0.6 * goals.length) l.push([n, z.genes, !!z.farm]) } const own = l.some(z => z[2]); return l.filter(z => !own || z[2]).sort(")
# (153) a goal of all skills outweighs every other one: only plans with that goal count, how many of the other goals they have too only says which one is first. Without a plan for exactly this level one of the next lower level is the start, then one of the next higher. Training to the plan's level ends at the wanted one (a lower one: whatever goes beyond it)
r("const mixture = (goals, farm) => {","""const suit = (genes, of) => { const w = x => { if (!Array.isArray(x)) return x; if (x[0] === 'xp' && typeof x[1] === 'string' && x[2] > 0) { const [a, b] = of(x[1]); if (a > 0 && b > 0 && (b < a - 2 ? x[2] > b : b > a + 2 && Math.abs(x[2] - a) < 2)) return [x[0], x[1], b, ...x.slice(3)] } return x.map(w) }; return w(genes) }
const mixture = (goals, farm) => {""")
r("if (!F || goals.length < 2 && goals[0].t !== 'all' && !farm) return [];","if (!F || goals.length < 2 && goals[0].t !== 'all' && !farm) return []; const top = goals.filter(g => g.t === 'all').sort((a, b) => (b.mastery ? 1 : 0) - (a.mastery ? 1 : 0) || b.level - a.level)[0], all = z => z.for.some(x => x[0].startsWith('all:')); if (top) goals = goals.filter(g => g.t !== 'all' || g === top);")
r("for (const z of F) { if (z.farm && !farm) continue; let n = 0, ok = true;","for (const z of F) { if (z.farm && !farm || top && !all(z)) continue; let n = 0, ok = true;")
r("if (w > 0.7 * q && w < 1.5 * q) n++;","if (/^skill:/.test(x) ? w > 0.6 * q && w < 1.7 * q : w > 0.7 * q && w < 1.5 * q) n++;")
r("if (ok && n >= 0.6 * z.for.length && n >= 0.6 * goals.length) l.push([n, z.genes, !!z.farm]) }","if (ok && n >= 0.6 * z.for.length && (top || n >= 0.6 * goals.length)) l.push([n, suit(z.genes, s => [(z.for.find(x => x[0] === 'skill:' + s) || [])[1], want.get('skill:' + s)]), !!z.farm]) }")
r("const own = l.some(z => z[2]); return","if (!l.length && top && !top.mastery && farm) { const X = L => T.xpt[L - 1], near = F.filter(z => z.farm && z.for.length === 1 && /^all:\\d+$/.test(z.for[0][0])).map(z => [+z.for[0][0].slice(4), z.genes]), low = Math.max(...near.map(z => z[0]).filter(L => L < top.level && X(top.level) < 1.7 * X(L))), up = Math.min(...near.map(z => z[0]).filter(L => L > top.level && X(L) < 1.7 * X(top.level))); for (const L of [low, up]) { const z = near.find(z => z[0] === L); if (z) l.push([-L, suit(z[1], () => [X(L), X(top.level)]), true]) } } const own = l.some(z => z[2]); return")
# (159) dungeons and events as goals of a mixture too
r("g.t === 'pool' ? ['pool:' + g.skill, g.xp] : ['', 0]","g.t === 'pool' ? ['pool:' + g.skill, g.xp] : g.t === 'dungeon' ? ['dungeon:' + g.dungeon, g.qty] : ['', 0]")
r("else if (/^(skill|pool|all):/.test(x)) ok = false","else if (/^(skill|pool|all|dungeon):/.test(x)) ok = false")
# (160) `mixture` written anew: a long goal that a stored plan does not have (over 250 steps, e.g. an event) comes with its own stored plan, right after it; (161) two mixtures one after the other when the second takes long too (mixes[..].secs)
_i=s.index('const suit = '); _j=s.index('\n}',s.index('const mixture = ',_i))+2
_c=s.rfind('/* the shipped plans for a mixture of goals like these ones',0,_i); assert 0<_i-_c<700
s=s[:_c]+r"""/* the name that a mixture has for a goal, and its amount */
const named = g => g.t === 'all' ? ['all:' + g.level + (g.mastery ? 'm' : ''), 1] : g.t === 'item' ? [g.item, g.qty] : g.t === 'level' ? ['skill:' + g.skill, T.xpt[g.level - 1]] : g.t === 'xp' ? ['skill:' + g.skill, g.xp] : g.t === 'pool' ? ['pool:' + g.skill, g.xp] : g.t === 'dungeon' ? ['dungeon:' + g.dungeon, g.qty] : ['', 0]
/* a stored plan for another level: training to the plan's level ends at the wanted one, for a lower one so does whatever goes beyond it */
const suit = (genes, of) => { const w = x => { if (!Array.isArray(x)) return x; if (x[0] === 'xp' && typeof x[1] === 'string' && x[2] > 0) { const [a, b] = of(x[1]); if (a > 0 && b > 0 && (b < a - 2 ? x[2] > b : b > a + 2 && Math.abs(x[2] - a) < 2)) return [x[0], x[1], b, ...x.slice(3)] } return x.map(w) }; return w(genes) }
/* the shipped plans for a mixture of goals like these ones, the closest first: all their levels, pools and dungeons have to be asked for, and most of their things. What nobody asks for falls away. farm: 1 = made with herbs from the plots: first of all for players with SEMI Auto Farming, for others when there is nothing else (never for Herblore: their herbs have no end). A goal of all skills outweighs every other one: only plans with it count then, and without one for exactly this level the start is one of the next lower level, then one of the next higher */
const mixture = (goals, farm) => {
  const F = (T.firsts && T.firsts.mixes || []).filter(z => farm || !z.farm || !z.for.some(x => x[0] === 'skill:melvorD:Herblore')), X = L => T.xpt[L - 1], mine = z => !!z.farm === !!farm, l = []; if (!F.length || goals.length < 2 && !farm) return []
  const top = goals.filter(g => g.t === 'all').sort((a, b) => (b.mastery ? 1 : 0) - (a.mastery ? 1 : 0) || b.level - a.level)[0]; if (top) goals = goals.filter(g => g.t !== 'all' || g === top)
  const want = new Map(goals.map(named)), hit = (x, q) => { const w = want.get(x); return /^skill:/.test(x) ? w > 0.6 * q && w < 1.7 * q : w > 0.7 * q && w < 1.5 * q }, count = z => { let n = 0; for (const [x, q] of z.for) if (hit(x, q)) n++; else if (/^(skill|pool|all|dungeon):/.test(x)) return 0; return n >= 0.6 * z.for.length ? n : 0 }
  const far = z => z.for.reduce((s, [x, q]) => s + (hit(x, q) ? Math.abs(Math.log(want.get(x) / q)) : 0), 0), fit = z => suit(z.genes, s => [(z.for.find(x => x[0] === 'skill:' + s) || [])[1], want.get('skill:' + s)])
  for (const z of F) { const n = top && !z.for.some(x => x[0].startsWith('all:')) ? 0 : count(z); if (n && (top || n >= 0.6 * goals.length || n === z.for.length && z.secs > 3.6e5)) l.push({ n, far: far(z), genes: fit(z), secs: z.secs, farm: !!z.farm, has: new Set(z.for.map(x => x[0])) }) }
  if (!l.length && top && !top.mastery) { const near = F.filter(z => z.farm && z.for.length === 1 && /^all:\d+$/.test(z.for[0][0])).map(z => [+z.for[0][0].slice(4), z]), low = Math.max(...near.map(z => z[0]).filter(L => L < top.level && X(top.level) < 1.7 * X(L))), up = Math.min(...near.map(z => z[0]).filter(L => L > top.level && X(L) < 1.7 * X(top.level))); for (const L of [low, up]) { const z = near.find(z => z[0] === L); if (z) l.push({ n: -L, far: 0, genes: suit(z[1].genes, () => [X(L), X(top.level)]), secs: z[1].secs, farm: true, has: new Set([named(top)[0]]) }) } }
  /* the goals that a plan does not have: stored plans of their own that take more than 0.3 of its time are put beside it (before a plan for all skills, what they train is done then; for every other such plan behind it), and the plan of a single goal of over 250 steps comes last. Whatever is smaller the repair finds better places for */
  const own = l.some(mine), whole = (z, k) => {
    let left = goals.map(g => [g, ...named(g)]).filter(([g, x, q]) => !z.has.has(x) && !(top && /^(level|xp)$/.test(g.t) && q <= X(top.level))); const parts = [z]
    for (; ;) { const N = new Set(left.map(y => y[1])), c = F.map(y => [y.for.filter(([x, q]) => N.has(x) && hit(x, q)).length, y]).filter(([n, y]) => n && n >= 0.6 * y.for.length && count(y)).sort((a, b) => b[0] - a[0] || mine(b[1]) - mine(a[1]) || far(a[1]) - far(b[1])); if (!c.length) break; const e = c.filter(y => y[0] === c[0][0] && mine(y[1]) === mine(c[0][1])), y = e[k % e.length][1], has = new Set(y.for.map(x => x[0])); left = left.filter(x => !has.has(x[1])); if (y.secs > 0.3 * z.secs) parts.push({ genes: fit(y), secs: y.secs }) }
    return [...(top && k % 2 === 0 ? parts.reverse() : parts).flatMap(y => y.genes), ...left.map(y => seedGenes([y[0]])[0] || []).filter(o => o.length > 250).flat()]
  }
  return l.filter(z => !own || mine(z)).sort((a, b) => b.n - a.n || a.far - b.far).slice(0, 4).map(whole)
}"""+s[_j:]
# (168) a step that brings herbs from somewhere else while the plots bring some too ends by its experience (`fixed`); a step whose own end is there at once is shown as the planner played it (`was`), never left out
r("[u[0]]?.() || { t: 'time' }","[again ? 'sec' : u[0]]?.() || { t: 'time' }")
# (170) goals that a stored mixture has nothing for (`rest`): a plan of their own first, the stored one behind it. Mended into it one by one they come out far longer (Herblore 95 + Woodcutting, Fletching 99, Crafting 90: 636 h, one behind the other 515 h, with sow and what is missing of tools 410 h).
# part: a mixture that has less than 0.6 of the goals. Several searches at once share the mixtures out, and with such ones the last search goes the way without any
r("const parts = [z]\n","const parts = [z], part = !top && z.n < 0.6 * goals.length\n")
r("...left.map(y => seedGenes([y[0]])[0] || []).filter(o => o.length > 250).flat()]","...left.map(y => seedGenes([y[0]])[0] || []).filter(o => o.length > 250).flat()], out = Object.assign(all, { part, rest: top ? [] : left.map(y => y[0]).filter(g => (seedGenes([g])[0] || []).length <= 250) }); return out")
r("    return [...(top && k % 2 === 0 ? parts.reverse() : parts)","    const all = [...(top && k % 2 === 0 ? parts.reverse() : parts)")
r("mixs = Object.values(m.state.xp).filter(x => x > P.X(30)).length > 4 ? mixture(m.goals, m.state.farm && m.state.farm.on) : [], polish = (p, n) => { p = P.excess(p, n); p = P.vend(p, n); if (P.forgo) p = P.forgo(p, n).p || p; take(p) },",
  """mixs = Object.values(m.state.xp).filter(x => x > P.X(30)).length > 4 ? shared(mixture(m.goals, m.state.farm && m.state.farm.on), m) : [], fresh = !best, polish = (p, n, rest = false) => { if (rest) { p = P.outfitting(p, 1); p = P.till(p, 8, 2, q => { take(q); post(sent === Infinity ? 'first' : 'better') }); p = P.outfitting(P.vend(P.excess(p, 1.5), 1.5), 1); p = P.forgo(p, 2).p } else { p = P.excess(p, n); p = P.vend(p, n); if (P.forgo) p = P.forgo(p, n).p || p } take(p) }, beside = g => {
      if (!fresh || !g.rest || !g.rest.length) return null; const Q = make(RESERVE, goalOf(g.rest)); if (Q.done(Q.start_)) return null; const h = g.rest.map(x => seedGenes([x])[0] || []).filter(l => l.length); Q.until = Date.now() + 12000
      try { const q = Q.launch(Math.min(5, 1.5 + 0.7 * g.rest.length), 200, [...h.length > 1 ? [h.flat()] : [], ...h].map(from)); return q && q.T > 0.1 * best.T ? [...q.genes.map(x => C.to(x)), ...g] : null } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] beside', e && e.stack || e); return null } finally { Q.until = 0 }
    },""")
r("blend = (g, n = 0) => { try { const p = typeof g === 'function' ? g() : Array.isArray(g) ? tried(g) : g; if (p) polish(p, n || p.genes.length / 200) }","blend = (g, n = 0, rest = false) => { try { const p = typeof g === 'function' ? g() : Array.isArray(g) ? tried(g) : g; if (p) polish(p, n || p.genes.length / 200, rest) }")
r("for (const g of begun ? [half ? () => fit(begun, 0, 0, Infinity, 2) : best, ...mixs] : mixs) { const was = best; blend(g);","const full = half ? () => fit(begun, 0, 0, Infinity, 2) : best, twin = g => g.rest && g.rest.length ? [{ beside: g }] : [], list = begun ? begun.part && twin(begun).length ? begun.again ? [full] : twin(begun) : [full, ...twin(begun), ...mixs.flatMap(g => [g, ...twin(g)])] : mixs; for (const g of list) { if (m.mates > 1 && begun) join(); const was = best; if (g && g.beside) { const q = beside(g.beside); if (!q) continue; blend(q, 0, true) } else blend(g, 0, g === full && !!begun && begun.part);")
r("const mixture = (goals, farm) => {","""/* several searches at once (m.mates; the helpers have numbers from 1 on): each takes its share of the stored mixtures, their plans reach the others anyway. When the best one is only for a part of the goals, the last search takes none and goes the way without them */
const shared = (l, m) => { const N = m.mates || 1, n = m.mate || 0; if (!l.length || m.genes) return l; if (N < 2) return l[0].part ? l.slice(0, 1) : l; if (l[0].part && n === N - 1) return []; const K = l[0].part ? N - 1 : N, own = l.filter((_, i) => i % K === n % K); return own.length ? l[0].part ? own.slice(0, 1) : own : [Object.assign(l[0].slice(), l[0], { again: true })] }
const mixture = (goals, farm) => {""")
# the list of prices that a repair is given (fresh = { kept, far, least }: firstly() in fit and refit) had become a plain `true` on the way through the worker: 35 lists of prices of their own for all99, 15 of the 20 s until the first plan
r("const ok = super.repair(pl, limit, from, fixes, fresh && !this.brisk)", "const ok = super.repair(pl, limit, from, fixes, this.brisk ? false : fresh)")
# a long mixture that fits is shown at once, marked as rough: before the slots are bought more cleverly (slimmer), before the money for the first ten free ones comes first (upfront) and before the small things (groom, quickpay). The same as before follows right after it
r("let brisk = false, long = false, aired = 0,", "let brisk = false, long = false, bare = false, aired = 0,")
r("if (P.upfront && !P.extra) try { best = P.upfront(", "if (P.upfront && !P.extra && !bare) try { best = P.upfront(")
r("if (P.groom) try { best = P.groom(", "if (P.groom && !bare) try { best = P.groom(")
r("if (P.quickpay && !P.extra) try { best = P.quickpay(", "if (P.quickpay && !P.extra && !bare) try { best = P.quickpay(")
r("take(fit(begun, 0, 0, Infinity, 1)); half = !!best", "const slims = P.slims; P.slims = false; try { take(fit(begun, 0, 0, Infinity, 1)) } finally { P.slims = slims } half = !!best")
r("if (old && !torn) { long = best.genes.length > 450; post(said ? 'better' : 'first');", "if (old && !torn) { long = best.genes.length > 450; if (half) { if (long && !said) { rough = bare = true; post('first'); rough = bare = false; await pause(); if (me !== run) return } const q = P.plan(P.clean(best)); if (P.repair(q, Infinity, 0, 50) && P.score(q) <= P.score(best)) best = q } post(said ? 'better' : 'first');")
# the other stored plans for the same goals come right after the first one was shown, each fitted in the quick way (prices of the start, no work on the slots). Only the best one is then gone over with prices of its own; one that is within 2 % of it later gets that as well
r("post(said ? 'better' : 'first'); await pause(); if (me !== run) return; if (late) {", "post(said ? 'better' : 'first'); await pause(); if (me !== run) return; if (half && !begun.part) for (const g of mixs.splice(0)) { if (m.mates > 1) join(); const p = brief(g); if (p && P.score(p) < P.score(best)) { if (P.score(best) < 1.02 * P.score(p)) mixs.push(begun); best = p; begun = g; long = best.genes.length > 450; post('better') } else if (!p || P.score(p) < 1.02 * P.score(best)) mixs.push(g); await pause(); if (me !== run) return } if (late) {")
r("const old = !!best\n", "const old = !!best, brief = g => { try { const slims = P.slims; let p; P.slims = false; try { p = fit(g, 0, 0, Infinity, 1) } finally { P.slims = slims } if (p && P.score(p) < 1.02 * P.score(best)) { const q = P.plan(P.clean(p)); if (P.repair(q, Infinity, 0, 50) && P.score(q) <= P.score(p)) p = q } return p } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] mixture', e && e.stack || e); return null } }\n")
# pmc177: less memory. What was shown last is remembered by its steps, without its states
assert s.count("best === shown") == 2 and s.count("shown = best;") == 1
s = s.replace("best === shown", "best.genes === shown").replace("shown = best;", "shown = best && best.genes;")
# pmc178: the steps of the stored plans for several goals (T.firsts.mixes) may be text: read only when one is taken. As objects 45 of them took 8 MB in every search
a = "const suit = (genes, of) => { const w = x => {"; assert s.count(a) == 1
s = s.replace(a, "const suit = (genes, of) => { if (typeof genes === 'string') genes = JSON.parse(genes); const w = x => {")
# pmc180: two searches at once, each with a stored plan of its own: the longer one was fitted and polished to the end (60 s in 'all skills 99') before the plan of the other thread was looked at. Now that one is taken right after the first plan, when it is over 1 % shorter (`given`), and the search goes on from there
def r180(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a)); s = s.replace(a, b)
r180("let begun = null, half = false; if (mixs.length && !best)", "let begun = null, half = false, gift = false; if (mixs.length && !best)")
r180("let torn = m.was > 0 && !(old && best.T <= 1.06 * m.was + 300)", "const given = () => { if (!(m.mates > 1) || !begun || begun.part) return false; const was = best; join(); if (best === was || !(best.T < 0.99 * was.T)) return false; long = best.genes.length > 450; half = false; return gift = true }      // another thread has a clearly shorter plan: that one is fitted already\n    let torn = m.was > 0 && !(old && best.T <= 1.06 * m.was + 300)")
r180("rough = bare = false; await pause(); if (me !== run) return } const q = P.plan(P.clean(best)); if (P.repair(q, Infinity, 0, 50) && P.score(q) <= P.score(best)) best = q } post(said ? 'better' : 'first'); await pause(); if (me !== run) return; if (half && !begun.part) for (const g of mixs.splice(0)) {", "rough = bare = false; await pause(); if (me !== run) return } if (!given()) { const q = P.plan(P.clean(best)); if (P.repair(q, Infinity, 0, 50) && P.score(q) <= P.score(best)) best = q } } post(said ? 'better' : 'first'); await pause(); if (me !== run) return; if (half && given()) { post('better'); await pause(); if (me !== run) return } if ((half || gift) && !begun.part) for (const g of mixs.splice(0)) {")
r180("best = p; begun = g; long = best.genes.length > 450; post('better')", "best = p; begun = g; half = true; long = best.genes.length > 450; post('better')")
r180("begun.again ? [full] : twin(begun) : [full, ...twin(begun),", "begun.again ? [full] : twin(begun) : [...gift && !half ? [] : [full], ...twin(begun),")
# pmc182: a running plan that has become longer often waits for the plots with something behind it that could be done meanwhile (Denkfehler 42, p84g): put right before it is shown (0.1 to 0.5 s)
r180("let said = false; if (old && m.was > 0 && best.T > 1.002 * m.was + 30) { if (best.T <= 1.3 * m.was + 60)", "let said = false; if (old && m.was > 0 && best.T > 1.002 * m.was + 30) { best = P.whilst(best, 1.5); if (best.T <= 1.3 * m.was + 60)")
# pmc183: the plan for the goals that a stored plan does not have (`beside`) was always put before it. Behind it is shorter when it steals or fishes for GP: a stored plan with Summoning 99 brings the money on the way (Herblore 78 + Prayer 60 + Summoning 99 + Smithing 80: 284 instead of 298 h before the polish). Both are fitted and trimmed, the shorter one is polished
r180("return q && q.T > 0.1 * best.T ? [...q.genes.map(x => C.to(x)), ...g] : null }", "if (!q || !(q.T > 0.1 * best.T)) return null; const l = q.genes.map(x => C.to(x)), cash = q.genes.reduce((t, x, k) => t + (x.k === 'do' && x.u[0] === 'gp' ? q.snap[k + 1][0] - q.snap[k][0] : 0), 0); if (!(cash > Math.max(3600, 0.05 * q.T))) return [...l, ...g]; let z = null; for (const o of [[...l, ...g], [...g, ...l]]) { let p = tried(o); if (!p) continue; p = P.vend(P.excess(p, 1), 2); if (!z || P.score(p) < P.score(z)) z = p } return z ? () => z : null }")
# pmc186 (without pmc184): an error in that must not cost the plan (Herblore 97 + 10M GP + Attack 70 in the middle of the game: "fail", see p84m)
r180("best = P.whilst(best, 1.5); if (best.T <= 1.3 * m.was + 60)", "try { best = P.whilst(best, 1.5) } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] whilst', e && e.stack || e); P.due = 0 } if (best.T <= 1.3 * m.was + 60)")
# pmc187: herbs that the repair of a stored or running plan steals for hours because of a few seeds: the same plan with those seeds asked for early (Denkfehler 49, p84o)
r180("p = better(go({ kept: [], far: 0.1, least: 3600 }, 4, p ? p.T : turn === 2 && best ? best.T : Infinity), p)\n", "p = better(go({ kept: [], far: 0.1, least: 3600 }, 4, p ? p.T : turn === 2 && best ? best.T : Infinity), p)\n      if (p && turn !== 2) try { p = P.reseed(p, () => ours().genes, far ? 6 : 3) } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] reseed', e && e.stack || e); P.due = 0 }\n")
# pmc188: a running plan that has become longer gets all the quick remedies before it is shown, not only `whilst` (Denkfehler 50, p84p): one to four seconds
r180("try { best = P.whilst(best, 1.5) } catch (e)", "try { best = P.recover(best, m.was) } catch (e)")
# pmc189: when a quarter of the kinds in the bank is gone in the middle of a long plan, the rest of it on credit is three times as long as before, and other orders of the same steps, with and without the reserve of food, took 40 s more for nothing: then what there is counts, and it is shown (as a rough plan) when that has taken more than 15 s, before new starts and stored plans are tried (Impending Darkness + Crafting 99: after 23 instead of 122 s). The first way may take 30 instead of 20 s: it was often stopped right before the end
r180("P.until = Date.now() + (far ? room : Math.min(room, 20000)); let p = null", "P.until = Date.now() + (far ? room : Math.min(room, 30000)); let p = null")
r180("if (good(p) || Date.now() >= end) break; p = better(go(f, t,", "if (good(p) || astray(p, was) || Date.now() >= end) break; p = better(go(f, t,")
r180("const fit = (l, was = 0, turn = 0, most = Infinity, part = 0) => {", "const astray = (p, was) => !!p && was > 0 && p.T > 2 * was + 7200, fit = (l, was = 0, turn = 0, most = Infinity, part = 0) => {")
r180("if (RESERVE === 1 || best || l.length < 300 && !(was > 0 && !good)) return p\n", "if (RESERVE === 1 || best || l.length < 300 && (!(was > 0 && !good) || astray(p, was))) return p\n")
r180("    const given = () => {", "    if (old && m.was > 0 && !said && sent === Infinity && el() > 15) { rough = bare = true; post('first'); rough = bare = false; await pause(); if (me !== run) return }\n    const given = () => {")
# pmc190: a short running plan that does not fit as it is with the reserve of food is tried without it right away, and only then other orders of the same steps for at most 8 s: before, each of the two passes took two to three times as long as its first way (5x Impending Darkness + Ranged 70: first plan after 92 s)
r180("const end = Math.min(t1 + most, Date.now() + (p ? Math.max(2000, 2 * (Date.now() - t1)) : room)); for (const [f, t] of", "const end = part === 3 ? 0 : Math.min(t1 + most, Date.now() + (p ? Math.max(2000, Math.min(8000, 2 * (Date.now() - t1))) : room)); for (const [f, t] of")
r180("const t1 = Date.now(), p = fit(l, was, turn), good = p && p.T < 1.0005 * was + 60\n", "const t1 = Date.now(), p = fit(l, was, turn, Infinity, RESERVE !== 1 && !best && l.length < 300 && was > 0 && turn === 1 ? 3 : 0), good = p && p.T < 1.0005 * was + 60\n")
# pmc191: the running plan is mended with whole_ (steps with a time that make something ask for what they lack instead of ending early: half of the Minotaur Tablets were missing for the fights behind them, 17 h), and in what is sent the making steps end with the number of pieces (pieced, p85b, Denkfehler 58)
r180("const over = P.fresh_; P.fresh_ = true; P.temp = 16; P.until = Date.now() + (far ? room : Math.min(room, 30000)); let p = null", "const over = P.fresh_; P.fresh_ = P.whole_ = true; P.temp = 16; P.until = Date.now() + (far ? room : Math.min(room, 30000)); let p = null")
r180("console.warn('[Goal Planner] loan', e && e.stack || e); p = null } P.fresh_ = over; P.until = 0;", "console.warn('[Goal Planner] loan', e && e.stack || e); p = null } P.fresh_ = over; P.whole_ = false; P.until = 0;")
r180("const won = fixed(P, best); sent = won.T;", "const out = pieces(P, best), won = fixed(P, out); sent = won.T;")
r180("genes: sorted(P, best), masteries:", "genes: sorted(P, out), masteries:")
r180("function fixed(P, pl) {\n", "function pieces(P, pl) { if (P.pieced) try { return P.pieced(pl) } catch (e) { console.warn('[Goal Planner] pieced', e && e.stack || e) } return pl }\nfunction fixed(P, pl) {\n")
# pmc192: the goals of the player one after another as far as that costs no time (serial, p86a, kko 31.12. 19:31 CET). What the game gets: `ends`: [[number of the goal in the list the worker was given (aims or goals), seconds until it is reached], ..] in the order in which they are reached; per block `aims`: the goals it serves (at most three, the first one reached first), and `hold`: the GP that have to be there at its start, or the rest takes longer than computed (what is there beyond the hold of this and of the next block is free). state.wide: 10 slots were free once, no money for slots in front any more
r180("  }, publish = (stage) => { spared = RESERVE; if (P.upfront && !P.extra && !bare) try {", "  }, publish = (stage) => { spared = RESERVE; if (P.upfront && !P.extra && !bare && !m.state.wide) try {")
r180("console.warn('[Goal Planner] quickpay', e && e.stack || e) } tell();", "console.warn('[Goal Planner] quickpay', e && e.stack || e) } if (P.serial && P.finals && !P.extra && !bare) try { best = P.serial(best, stage === 'first' ? 0.5 : stage === 'done' ? Math.min(8, 3 + best.genes.length / 200) : 0.6) } catch (e) { console.warn('[Goal Planner] serial', e && e.stack || e) } tell();")
r180("p.occ = m.state.occ || 0; p.mate = m.mate || 0;", "p.occ = m.state.occ || 0; p.mate = m.mate || 0; if (aim === goal) p.finals = finals;")
r180("core = new Core(T, goal); const make = (spare, aim = goal) => {", "core = new Core(T, goal), finals = (l => l.length > 1 ? l.map(g => goalOf([g])) : undefined)(m.aims || m.goals); const make = (spare, aim = goal) => {")
r180("blocks: phases(show(P, won)),", "...headed(P, won, phases(show(P, won))),")
r180("function fixed(P, pl) {\n", """/* the blocks of a plan with what the game shows and keeps: which goals each one serves, when each goal is reached, and the GP that the rest of the plan counts on */
function headed(P, pl, blocks) {
  const S = pl.snap, N = pl.genes.length, free = new Float64Array(N + 1); let low = S[N][1].gp - (P.goal.gp || 0); for (let k = N; k >= 0; k--) { if (k < N) { low = Math.min(low, S[k][1].gp); const x = pl.genes[k]; if (x.k === 'do' && x.u[0] === 'gp') low = 0 } free[k] = Math.max(0, low) } for (const b of blocks) b.hold = Math.max(0, Math.ceil(S[b.g0][1].gp - free[b.g0] - 1e-6))
  if (!P.finals || !P.lineage) return { blocks }; try {
    P.tell_ = true; const at = P.attained(pl), L = P.lineage(pl), W = P.links_ || []; P.tell_ = undefined; const o = at.map((t, j) => [j, t]).sort((a, b) => a[1] - b[1] || a[0] - b[0]), pos = []; o.forEach(([j], n) => { pos[j] = n }); for (const b of blocks) { const l = new Set(); for (let k = b.g0; k < b.g1; k++) for (const j of L[k]) l.add(j); b.aims = [...l].sort((x, y) => pos[x] - pos[y]).slice(0, 3) }
    // the later step that each one is there for: by what it ends with, else by what it brings on the side
    const T = P.T, bl = new Int32Array(N).fill(-1), nm = [T.skills, T.mids, T.items, T.marks, T.boosts.map(b => b.key)], kd = { xp: 0, mxp: 1, have: 2, marks: 3, gp: 5 }, word = ['xp', 'mxp', 'item', 'marks', 'own', 'gp']; blocks.forEach((b, j) => { for (let k = b.g0; k < b.g1; k++) bl[k] = j })
    blocks.forEach((b, j) => {
      const l = []; for (let k = b.g0; k < b.g1; k++) for (const z of W[k] || []) if (bl[z[0]] > j) l.push(z); if (!l.length) return; const x = pl.genes[b.g1 - 1], u = x.u && (x.u[0] === 'sec' ? x.u.slice(3) : x.u), t = u ? kd[u[0]] : undefined
      const own = t === undefined ? [] : l.filter(z => z[1] === t && (t === 5 || z[2] === u[1])), sum = new Map(); for (const z of own.length ? own : u && !(x.u[0] === 'sec' && x.u[1] === 1) ? [] : l) { const id = bl[z[0]] + '|' + z[1] + '|' + z[2], y = sum.get(id); if (!y) sum.set(id, z.slice()); else if (z[1] === 2) y[3] += z[3]; else y[3] = Math.max(y[3], z[3]) }
      let best = null; for (const z of sum.values()) if (!best || z[3] > best[3] * (1 + 1e-9)) best = z; if (best) { b.why = bl[best[0]]; b.whyby = best[1] === 5 ? ['gp'] : [word[best[1]], nm[best[1]][best[2]]] }
    })
    return { blocks, ends: o.map(([j, t]) => [j, +t.toFixed(1)]) }
  } catch (e) { console.warn('[Goal Planner] headed', e && e.stack || e); return { blocks } }
}
function fixed(P, pl) {
""")
r("if (P.honest) try","if (P.herd && !bare) try { best = P.herd(best, stage === 'done' ? Math.min(6, 2 + best.genes.length / 100) : stage === 'first' ? 0.3 : 0.5) } catch (e) { console.warn('[Goal Planner] herd', e && e.stack || e) } if (P.honest) try")
# pmc197: loot that later blocks bring many times more of takes no slot any more (Denkfehler 74, lasting in planner.js): the first block that brings it again names it (anew), so the mod may sell it before when a slot is missing
r("  const out = [], I = i => T.items[i], S = s => T.skills[s]; let gone = []","  const out = [], I = i => T.items[i], S = s => T.skills[s], refound = new Map(); if (P.replevin) for (const [i, n] of P.replevin(pl)) refound.set(n, [...(refound.get(n) || []), I(i)]); let gone = []")
r("return      // marks for the planner, nothing to do\n","return; if (refound.has(k)) gone = [...gone, ...refound.get(k)]      // marks for the planner, nothing to do\n")
# pmc198: income beside the plan (Township, state.income = [[second from now, GP per hour], ..]) makes the steps for GP shorter
assert s.count("T.farm = tilled(m);")==2; s=s.replace("T.farm = tilled(m);","T.farm = tilled(m); T.income = m.state && Array.isArray(m.state.income) && m.state.income.length ? m.state.income : null;")
open(p,'w').write(s); print('ok')
