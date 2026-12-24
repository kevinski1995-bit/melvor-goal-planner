# python3 worker_launch.py <worker.js>: the quick search (launch, strive, offer in js/search.js) in the worker of the mod, for the version of 934204dd3 (0.5.13)
import sys
p=sys.argv[1]; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("if (old && !torn) { post('first'); await pause() }\n","""if (old && !torn) { post('first'); await pause() }
    /* goals that take hours or days: the shipped plans for something like it are made to fit and a few starts of its own made (launch), and then a search shares its time out between the best plan and other ways to the same thing (strive). The rest of this function is for the long ones, and for goals that get no plan this way. The third search begins with many starts of its own (race) and gets the shipped plans later: for short goals that is often better, and not all of them end up at the same */
    const firsts = g => { const F = T.firsts || {}, G = [0, 1, 2].map(n => ground(g, n)).filter(z => z), l = new Map((G.length ? G : [g.t === 'item' ? (F.items || {})[g.item] : g.t === 'own' ? (F.own || {})[g.key] : null]).filter(z => z && seeds[z[0]]).map(z => [z[0] + ' ' + z[1], z])); return [...l.values()].map(z => seeds[z[0]].slice(0, z[1])) }, head = g => seedGenes([g])[0] || firsts(g)[0] || [], like = (m.goals.length > 1 ? [m.goals.flatMap(head), ...m.goals.map(head), ...seedGenes(m.goals).slice(1)] : [...seedGenes(m.goals), ...firsts(m.goals[0])]).filter(l => l.length)
    const scratch = secs => { P.due = Date.now() + 1300 * secs + 500; try { return P.race(secs, 400) } finally { P.due = 0 } }
    brisk = !like.some(l => l.length > 300) && !m.goals.some(g => g.t === 'dungeon')
    if (brisk && (!old || torn)) { P.until = Date.now() + 40000; try { take(m.mate > 1 && scratch(10) || P.launch(6, 400, (m.mate ? like.slice().reverse() : like).map(from), p => { take(p); if (sent === Infinity) { rough = true; post('first'); rough = false } else if (best.T < 0.97 * sent) post('better') })) } finally { P.until = 0 } if (best) { post(sent === Infinity ? 'first' : 'better'); await pause(); if (me !== run) return } }
    if (brisk && best && (old && !torn || m.mate > 1)) P.offer(like.map(from)); brisk = brisk && !!best && best.T < 1.5e6
    /* a long plan: the shipped one made to fit without looking for anything better takes a few seconds, all99 about twenty, and is about as good as what adopt makes of it in a minute */
    if (!brisk && !old && !early && !best && like[0] && like[0].length > 80) { const p = P.plan(from(like[0])); P.until = Date.now() + 40000; const ok = P.repair(p, Infinity, 0, 1500); P.until = 0; if (ok) { take(p); rough = true; post('first'); rough = false; await pause(); if (me !== run) return } }
""")
r("if (!old && !early) { const l = seedGenes(m.goals)[0]; if (l && l.length > 80) {","if (!old && !early && !brisk) { const l = seedGenes(m.goals)[0]; if (l && l.length > 80) {")
r("if (!best || old && m.fresh) { for (const l of seedGenes(m.goals)) {","if (!best || old && m.fresh && !brisk) { for (const l of seedGenes(m.goals)) {")
r("const F = !old && m.goals.length === 1","const F = !old && !brisk && m.goals.length === 1")
r("if (!old && best && best.T > 36000 && best.genes.length < 500 && !(m.goals.length > 1) && fought(best) > 0.2 * best.T) {","if (!old && !brisk && best && best.T > 36000 && best.genes.length < 500 && !(m.goals.length > 1) && fought(best) > 0.2 * best.T) {")
r("if (!old && best && best.T > 36000 && best.genes.length < 500) {","if (!old && !brisk && best && best.T > 36000 && best.genes.length < 500) {")
r("if (!big && m.budget > 15) {","if (!big && !brisk && m.budget > 15) {")
r("if (m.budget > 15) { best = P.forgo(P.early(","if (m.budget > 15 && !brisk) { best = P.forgo(P.early(")
r("await pause(); if (me !== run) return; best = P.anneal(best, Math.min(c, Math.max(1, m.budget - el())), 0.015); if (c % 2)","await pause(); if (me !== run) return; if (brisk) { best = P.strive(best, Math.min(4, Math.max(1, m.budget - el()))); join(); post('better'); continue } best = P.anneal(best, Math.min(c, Math.max(1, m.budget - el())), 0.015); if (c % 2)")
r("still = t - gain > 180000\n","still = t - gain > 180000\n      if (brisk) best = P.strive(best, 3); else\n")
r("if (p && (!best || P.score(p) < P.score(best))) { best = p; limit = P.loot } else P.loot = own } }","if (p && (!best || P.score(p) < P.score(best))) { if (best && P.lines) P.lines.side.push({ p: best, n: 'was', t: 8, s: P.score(best) }); best = p; limit = P.loot } else P.loot = own } }")      # its own plan goes on as a line beside the better one
# the early slots (roomy) not for the first drafts and at most every 12 s: the plan still gets shorter with every piece of work
r("  const post = (stage) => { if (P.roomy && !P.extra && (!P.slotsBy && P.roomed_ !== best.T || Math.abs(best.T - roomed) > 0.02 * roomed)) { best = P.roomy(","  let brisk = false, aired = 0; const post = (stage) => { if (P.roomy && !P.extra && (!brisk || stage === 'done' || stage !== 'first' && el() - aired > 12) && (!P.slotsBy && P.roomed_ !== best.T || Math.abs(best.T - roomed) > 0.02 * roomed)) { aired = el(); best = P.roomy(")
# the bound of the loot rule: prices for up to ten times of the plan, some seconds, so later
r("if (limit === undefined && T.loot > 0 && P.patience) {","const ease = () => { if (limit !== undefined || !(T.loot > 0) || !P.patience) return;")
r("if (ok) { take(p); take(neat(P, p)) } } limit = P.loot }\n","if (ok) { take(p); take(neat(P, p)) } } limit = P.loot }; if (!brisk) ease()\n")
r("if (brisk) { best = P.strive(best, Math.min(4,","if (brisk) { if (el() > 0.4 * m.budget) ease(); best = P.strive(best, Math.min(4,")
# joining equal steps: only a moment for a draft
r("best = P.glue(chk);","best = P.glue(chk, !brisk || stage === 'done' ? 2 : stage === 'first' ? 0.3 : 0.8);")
r("  glue(p, secs = 2) {\n","  glue(p, secs = 2) { const due = this.due; this.due = Math.min(due || Infinity, Date.now() + 1000 * secs); try { return this.glue_(p, secs) } finally { this.due = due } }\n  glue_(p, secs) {\n")
# a quiet plan (quiet: true, a short budget): nothing is told. For the time after loading in which there is no goal yet: the first goal then finds the program warm, otherwise its first ten seconds bring half of what they could
r("async function plan(m) {\n","async function plan(m) {\n  const send = x => { if (!m.quiet) self.postMessage(x) }\n")
r("    if (me === run) post('done')\n","    if (me === run) post('done'); if (m.quiet) return\n")
# a mastery that cannot be trained itself (Raft Drifting asks for Farming 60) can still be paid from the pool of its skill, in the game too (levelUpMasteryWithPoolXP asks for nothing else)
r("      for (const [s, l] of Object.entries(T.petOf || {})) if (S.has(+s)) for (const z of l) add(I, z.i)\n","      for (const [s, l] of Object.entries(T.petOf || {})) if (S.has(+s)) for (const z of l) add(I, z.i)\n      T.mskill.forEach((s, m) => { if (S.has(s) && L.some(a => a.skill === s && a.m >= 0 && on.has(a)) || s === this.AGI && [...obst].some(([a, g]) => a && B.has(g))) add(M, m) })      // paid from the mastery pool, whatever the action itself asks for\n")
open(p,'w').write(s); print('ok')
