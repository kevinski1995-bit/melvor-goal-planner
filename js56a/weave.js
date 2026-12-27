'use strict'
/* A solution of the linear program (flow.js) becomes a plan that can be played.
   The plan p is changed as the solution X says: blocks of the plan get the time that the program gives them, new blocks stand where their goods are missing for the first time, and what is left of them at the end of its phase, if it has all it needs.
   The program balances whole phases and knows nothing about the order inside them, and its rates are those of the middle of a phase. So whatever is missing is looked for in this order: a new block that makes it, a later block of the plan
   that makes it, the block that asks waits (levels, pieces), the new block that asks is put off, a block that has made it runs longer, and only then an ordinary repair.
   opt.step < 1 goes only a part of the way from the plan to the solution. A mixture of both keeps all balances, and levels and masteries, on which the rates rest, change less: the shorter the step, the closer the plan comes to what the program promises. */
const fs = require('fs'), { isFixed, KIND, hrs, several } = require('./flow.js')
const X99 = 13034431, short = s => String(s).replace(/melvor..?:/g, '')

/* the new blocks of a solution, for each phase: what they do in all */
const tasksOf = (P, X) => {
  const tasks = Array.from({ length: X.K }, () => new Map()), pays = new Set(X.used.filter(u => u.kind === KIND.pay && u.x > 1).map(u => u.f + '|' + u.what))      // pays: the pool pays for a mastery in this phase. Everywhere else it is left to fill: its steps are worth more
  for (const u of X.used) {
    if (!(u.kind <= KIND.G || u.kind === KIND.fight) || u.s < 60) continue
    const l = tasks[u.f], id = u.kind + '|' + u.what + '|' + u.c + '|' + u.w + (u.early ? 'e' : ''); let t = l.get(id); if (!t) l.set(id, t = { kind: u.kind, a: u.what, c: u.c, w: u.w, s: 0, n: 0, E: new Map(), no: new Set(), p: u.kind !== KIND.fight && pays.has(u.f + '|' + P.act(u.what).m) ? 1 : 0 })
    t.s += u.s; if (u.kind === KIND.fight) { t.n += u.x; t.E.set('i' + u.what, t.n); continue }
    const eat = X.used.filter(z => z.kind === KIND.eat && z.f === u.f), heal = eat.reduce((s, z) => s + z.x * z.w, 0)
    for (const [k, v] of u.flow) if (k === 'h') { for (const z of eat) t.E.set('i' + z.what, (t.E.get('i' + z.what) || 0) + v * u.s * z.x / heal) } else if (k[0] !== 'm') t.E.set(k, (t.E.get(k) || 0) + v * u.s)
  }
  for (const l of tasks) for (const t of l.values()) if (t.kind === KIND.G) { let v = 0; for (const [k, q] of t.E) if (k === 'gp') v += q; else if (k[0] === 'i' && q > 0) v += q * P.sell[+k.slice(1)]; t.E.set('gp', v) }
  return tasks
}
const scale = (t, w) => { t.s *= w; t.n *= w; for (const [k, v] of t.E) t.E.set(k, v * w) }

const weave = (P, p, X, opt = {}) => {
  const T = P.T, K = X.K, cuts = X.cuts, log = opt.log || 0, step = opt.step ?? 1, tasks = tasksOf(P, X), share = new Map(), secs = k => p.snap[k + 1][0] - p.snap[k][0]
  const free = k => { const x = p.genes[k]; return x.k === 'do' && x.a !== 'AGI' && !isFixed(P, x) && secs(k) > 1 }      // a block of the plan that is a column of the program
  for (const u of X.used) if (u.kind === KIND.own) share.set(u.j, Math.min(1, u.x / u.w))
  for (let k = cuts[0]; k < cuts[K]; k++) if (free(k)) share.set(k, 1 - step * (1 - (share.get(k) || 0)))
  if (step < 1) for (const l of tasks) for (const [id, t] of l) { scale(t, step); if (t.kind !== KIND.fight && t.s < 60) l.delete(id) }
  const q = P.plan(p.genes.slice(0, cuts[0])); q.snap = p.snap.slice(0, cuts[0] + 1); q.logs = p.logs.slice(0, cuts[0]); q.n = p.n.slice(0, cuts[0]); q.uses = p.uses.slice(0, cuts[0])
  // what is known about the blocks of q: known = from the plan or the solution, mine = [number in the plan, part of it], made = [phase, id, part of the task, block that asked for it], want = time it should take
  const known = new WeakSet(), mine = new Map(), made = new Map(), want = new Map(), plan = new Map(), moves = new Map(), longer = new Map(), S = k => q.snap[Math.min(k, q.snap.length - 1)][1], stat = { put: 0, ext: 0, off: 0, bare: new Map(), note: new Map() }
  const proto = tasks.map(l => new Map([...l].map(([id, t]) => [id, { ...t, E: new Map(t.E) }])))      // what each task of the program was, also after it is used up
  let f = 0, first = 0, ending = false, last = false, later = []; const m0 = P.mend, due = P.due, rest = new Set(p.genes.slice(cuts[K]))      // rest: blocks of the plan behind the program
  const easy = x => x && known.has(x) && x.k === 'do' && x.a !== 'AGI' && !isFixed(P, x), swap = (k, y) => { const x = q.genes[k]; if (known.has(x)) known.add(y); for (const m of [mine, made, want, plan, moves, longer]) if (m.has(x)) m.set(y, m.get(x)); q.genes[k] = y }
  const ready = (t, st) => { if (t.kind === KIND.fight) return true; const a = P.act(t.a), c = a.combos[t.c]; return a.reqs.every(r => r[0] === 1 || P.has(st, r)) && c.reqs.every(r => r[0] === 1 || r[0] === 2 || P.has(st, r)) }
  const gain = (A, B, key) => key === 'gp' ? P.funds(B) - P.funds(A) : key[0] === 'i' ? B.items[+key.slice(1)] - A.items[+key.slice(1)] : B.xp[+key.slice(1)] - A.xp[+key.slice(1)], gives = (g, key) => { const o = mine.get(g); return o ? o[1] * gain(p.snap[o[0]][1], p.snap[o[0] + 1][1], key) : 0 }

  const gene = (t, part, st) => {
    if (t.kind === KIND.fight) { P.estimate(st); const b = P.sources(P.live(st), 'item', t.a).reduce((b, y) => !y[2].length && (!b || y[1] < b[1]) ? y : b, null); return b ? P.do(b, ['have', t.a, st.items[t.a] + t.n * part]) : null }
    const a = P.act(t.a), l = a.m >= 0 && !several(a) ? ['mxp', a.m] : ['xp', a.skill]; return { k: 'do', a: t.a, c: t.c, u: ['sec', t.kind === KIND.G ? 1 : 0, t.s * part, ...l], p: t.p, ...(t.w ? { w: t.w } : {}) }
  }
  // a part of task id of phase g before block k
  const put = (g, id, part, k) => {
    const t = tasks[g].get(id), x = gene(t, part, S(k)); if (!x) { tasks[g].delete(id); return false }
    known.add(x); want.set(x, t.s * part); plan.set(x, new Map([...t.E].map(y => [y[0], y[1] * part]))); made.set(x, [g, id, t, q.genes[k]]); q.genes.splice(k, 0, x); stat.put += t.s * part
    if (part > 0.98) tasks[g].delete(id); else { const y = { ...t, E: new Map(t.E) }; scale(y, 1 - part); tasks[g].set(id, y) } return true
  }
  // the new block k goes back to what is left of its task, all of it or a part
  const back = (k, part) => {
    const x = q.genes[k], [g, id, t0, asks] = made.get(x), s = want.get(x) * part, t = tasks[g].get(id) || { ...t0, s: 0, n: 0, E: new Map([...t0.E].map(y => [y[0], 0])) }, w = s / t0.s; t.s += s; t.n += t0.n * w; for (const [i, v] of t0.E) t.E.set(i, (t.E.get(i) || 0) + v * w); t.no = new Set(t.no); if (asks) t.no.add(asks); tasks[g].set(id, t); stat.put -= s; stat.off += s
    if (part > 0.9) { q.genes.splice(k, 1); return } const E = new Map([...plan.get(x)].map(y => [y[0], y[1] * (1 - part)])); swap(k, { ...x, u: ['sec', x.u[1], x.u[2] * (1 - part), ...x.u.slice(3)] }); want.set(q.genes[k], want.get(x) * (1 - part)); plan.set(q.genes[k], E)
  }
  P.mend = (pl, z) => {
    if (z.kind === 'goal' && !last) return null
    const g = pl.genes, k = z.k, x = g[k], st = S(k), key = z.kind === 'item' ? 'i' + z.what : z.kind === 'xp' ? 'x' + z.what : z.kind === 'gp' ? 'gp' : null, lack = z.kind === 'xp' ? z.amt - st.xp[z.what] : z.amt, supply = z.kind === 'item' && easy(x) && x.c && P.supplies(P.act(x.a), x.c).includes(z.what)
    if (key && lack > 0) {
      for (let h = Math.min(f, K - 1); h >= 0; h--) { let b = null; for (const [id, t] of tasks[h]) { const v = t.E.get(key) || 0; if (v > 0 && !t.no.has(x) && ready(t, st) && (!b || v / t.s > b.v)) b = { id, t, v: v / t.s } } if (b && put(h, b.id, Math.min(1, Math.max(lack * 1.02 / (b.v * b.t.s), Math.min(1800, b.t.s) / b.t.s)), k)) return k }
      if (!last) for (let j = k + 1; j < g.length; j++) { const y = g[j]; if (!mine.has(y) || (moves.get(y) || 0) > 2 || !(gives(y, key) > 0.02 * lack) || !ready({ a: y.a, c: y.c || 0 }, st)) continue; moves.set(y, (moves.get(y) || 0) + 1); g.splice(j, 1); g.splice(k, 0, y); return k }
    }
    if (z.kind === 'item' && x && x.f === z.what) { swap(k, { ...x, f: undefined }); return k }      // the food of a fight: any other will do
    const after = last && x && rest.has(x); if (x && (!last && known.has(x) || after)) {      // after: a block behind the program lacks something
      // what asks for a level that is not there yet waits for the next training of that skill, and if there is none in this phase for the end of it
      if (!after && z.kind === 'xp' && !(easy(x) && P.act(x.a).skill === z.what) && !(f === K - 1 && ending) && P.train_t(st, z.what, z.amt) > (x.k === 'do' ? 10800 : 1800)) {
        const s = z.what, trains = y => y.k === 'do' && (y.a === 'AGI' ? s === P.AGI : P.act(y.a).skill === s && !isFixed(P, y) && P.act(y.a).reqs.every(r => r[0] !== 0 || P.has(st, r)) || P.act(y.a).kind === 'combat' && P.cs.includes(s)); let j = k + 1; while (j < g.length && !trains(g[j])) j++
        if (j < g.length || !ending) { g.splice(k, 1); if (j <= g.length) g.splice(j, 0, x); else later.push(x); return k }
      }
      // and so does what is made from a piece that waits
      if (!after && z.kind === 'item' && isFixed(P, x)) { const makes = y => y.k === 'item' && y.i === z.what || y.k === 'do' && y.u[0] === 'have' && y.u[1] === z.what && isFixed(P, y), j = g.findIndex((y, n) => n > k && makes(y)); if (j > 0 || later.some(makes) && !ending) { g.splice(k, 1); if (j > 0) g.splice(j, 0, x); else later.push(x); return k } }
      // a new block that cannot get what it needs comes later, or only as much of it as there is material for
      if (made.has(x) && !ending && !supply && ['item', 'xp', 'gp', 'mxp', 'boost', 'marks'].includes(z.kind)) { const all = -(plan.get(x).get(key) || 0), can = z.kind === 'item' && all > 0 ? 1 - z.amt / all : 0; back(k, can > 0.1 ? Math.min(0.9, 1.02 - can) : 1); return k }
      // a block of this phase that has made it already runs longer: rates in the plan differ a little from those of the program
      if (key && lack > 0) {
        let b = -1, v = 0; for (let j = first; j < k; j++) { const y = g[j]; if (!(mine.has(y) || made.has(y)) || !easy(y) || y.u[0] !== 'sec' || (longer.get(y) || 0) > 5) continue; const t = q.snap[j + 1][0] - q.snap[j][0], w = t > 60 ? gain(q.snap[j][1], q.snap[j + 1][1], key) / t : 0; if (w > v) { v = w; b = j } }
        const t = lack * 1.01 / v + 1; if (b >= 0 && t < (supply ? 0.3 * (want.get(x) || 0) : Math.max(3600, 0.5 * g[b].u[2]))) {
          const y = g[b], w = 1 + t / y.u[2]; if (log > 1 && t > 600) console.log('    longer', short(y.a), hrs(y.u[2]), '+', hrs(t), 'h for', Math.round(lack), key[0] === 'i' ? short(T.items[z.what]) : key[0] === 'x' ? short(T.skills[z.what]) : 'gp', 'of', short(x.a || x.k), (x.u || []).join())
          swap(b, { ...y, u: ['sec', y.u[1], y.u[2] + t, ...y.u.slice(3)] }); const n = g[b]; want.set(n, (want.get(y) || 0) + t); longer.set(n, (longer.get(y) || 0) + 1); if (mine.has(y)) mine.set(n, [mine.get(y)[0], mine.get(y)[1] * w]); stat.ext += t; return b
        }
      }
      // more of what the program makes it with, unless another way is quicker
      if (key && lack > 0 && !supply) {
        let b = null; for (let h = Math.min(f, K - 1); h >= Math.max(0, f - 1); h--) for (const t of proto[h].values()) { const v = (t.E.get(key) || 0) / t.s; if (v > 0 && t.kind !== KIND.fight && ready(t, st) && (!b || v > b.v)) b = { t, v } }
        if (b) { const s = lack * 1.02 / b.v + 1, other = key === 'gp' ? lack * P.cg : key[0] === 'x' ? P.train_t(st, z.what, z.amt) : P.now(st, z.what, lack), sup = b.t.c ? P.supplies(P.act(b.t.a), b.t.c) : []; let more = 0; for (const [e, v] of b.t.E) if (v < 0 && e[0] === 'i' && !sup.includes(+e.slice(1))) more += Math.max(0, -v * s / b.t.s - st.items[+e.slice(1)]) * P.unit[+e.slice(1)]      // and what it is made of
          if (s + more < 1.2 * other) { const y = gene({ ...b.t, s }, 1, st); known.add(y); want.set(y, s); plan.set(y, new Map([...b.t.E].map(e => [e[0], e[1] * s / b.t.s]))); g.splice(k, 0, y); stat.more = (stat.more || 0) + s; return k } }
      }
      // tablets and potions: a new block works without them if they are too dear
      if (supply && !mine.has(x) && !x.e && !(P.unit[z.what] * z.amt < 0.3 * (want.get(x) || 0))) { stat.bare.set(z.what, (stat.bare.get(z.what) || 0) + (want.get(x) || 0)); swap(k, { ...x, e: 1 }); return k }
    }
    let r = m0.call(P, pl, z); if (r === null && x && x.k === 'do' && x.u[0] === 'sec' && g.includes(x)) { stat.lost = (stat.lost || 0) + (want.get(x) || 0); g.splice(g.indexOf(x), 1); r = k }
    const e = r === null || r >= first ? '' : ' EARLY at ' + hrs(q.snap[Math.min(r, q.snap.length - 1)][0]), what = short(z.kind === 'item' ? T.items[z.what] : z.kind === 'xp' ? T.skills[z.what] : ''); stat.note.set(z.kind + ' ' + what, (stat.note.get(z.kind + ' ' + what) || 0) + 1)
    if (log > 1 && z.amt > 1) console.log('     ', hrs(q.snap[Math.min(k, q.snap.length - 1)][0]), z.kind, what, Math.round(z.amt), 'for', x && short(x.a || x.k), x && x.u && x.u.join(), '->', r === null ? 'nothing' : g.slice(r, r + 1).map(y => short(y.a || y.k) + ' ' + (y.u || '')).join() + e); return r
  }
  /* steps of pools that the plan reaches inside the phase (flow.js: gates): the blocks behind them count on them. New blocks that fill the pool come first, or a block before runs longer */
  const steps = from => {
    for (const g of (X.gates && X.gates[f] || []).filter(g => g.pool)) for (let n = 0; n < 8; n++) {
      const j = q.genes.findIndex((x, j) => j >= from && mine.has(x) && mine.get(x)[0] > g.e && x.k === 'do' && P.act(x.a).skill === g.s); if (j < 0) break; const st = S(j), lack = g.x - st.pool[g.s]; if (!(lack > 1)) break
      let b = null; for (const [id, t] of tasks[f]) { const v = t.E.get('p' + g.s) || 0; if (v > 0 && ready(t, st) && (!b || v / t.s > b.v)) b = { id, v: v / t.s, s: t.s } } let k = -1
      if (b && put(f, b.id, Math.min(1, Math.max(lack * 1.02 / (b.v * b.s), Math.min(1800, b.s) / b.s)), j)) k = j
      else { let i = -1, v = 0; for (let z = from; z < j; z++) { const y = q.genes[z]; if (!(mine.has(y) || made.has(y)) || !easy(y) || y.u[0] !== 'sec' || P.act(y.a).skill !== g.s) continue; const t = q.snap[z + 1][0] - q.snap[z][0], w = t > 60 ? (q.snap[z + 1][1].pool[g.s] - q.snap[z][1].pool[g.s]) / t : 0; if (w > v) { v = w; i = z } } const t = lack * 1.01 / v + 1; if (i < 0 || t > 0.3 * q.genes[i].u[2] + 1800) break; const y = q.genes[i]; if (log > 1) console.log('    longer', short(y.a), hrs(y.u[2]), '+', hrs(t), 'h for the pool of', short(T.skills[g.s])); swap(i, { ...y, u: ['sec', y.u[1], y.u[2] + t, ...y.u.slice(3)] }); const m = q.genes[i]; want.set(m, (want.get(y) || 0) + t); if (mine.has(y)) mine.set(m, [mine.get(y)[0], mine.get(y)[1] * (1 + t / y.u[2])]); stat.ext += t; k = i }
      if (!go(k)) return false
    } return true
  }
  const go = from => { P.estimate(S(from)); const ok = P.repair(q, Infinity, from, 4000, true); return ok || q.why.kind === 'goal' && q.snap.length === q.genes.length + 1 }

  // what the phase has done against what the program says
  const report = (from, had, now) => {
    const E = q.snap[q.genes.length][1], add = new Map(), off = []; let sum = 0
    for (let k = from; k < q.genes.length; k++) { const x = q.genes[k], s = q.snap[k + 1][0] - q.snap[k][0]; if (known.has(x)) { const w = want.get(x); if (w !== undefined && Math.abs(w - s) > 1800) off.push([w - s, `${short(x.a)} ${hrs(w)} -> ${hrs(s)}`]); continue } const n = (x.k === 'do' ? short(x.a) : x.k) + (x.u ? ' ' + x.u[0] + (x.u[0] === 'have' ? ' ' + short(T.items[x.u[1]]) : x.u[0] === 'xp' ? ' ' + short(T.skills[x.u[1]]) : '') : ''); add.set(n, (add.get(n) || 0) + s); sum += s }
    let old = 0; const before = []; for (let k = cuts[0]; k < from; k++) if (!known.has(q.genes[k])) { const s = q.snap[k + 1][0] - q.snap[k][0], x = q.genes[k]; old += s; if (s > 1800) before.push([s, `${short(x.a || x.k)} ${x.u ? x.u[0] + ' ' + (x.u[0] === 'have' ? short(T.items[x.u[1]]) : x.u[0] === 'xp' ? short(T.skills[x.u[1]]) : '') + ' ' + Math.round(x.u[2]) : ''} at ${hrs(q.snap[k][0])}`]) }
    console.log(`   phase ${f}: ${hrs(p.snap[cuts[f + 1]][0] - p.snap[cuts[f]][0])} h in the plan, now ${hrs(q.snap[q.genes.length][0] - q.snap[from][0])} h, at ${hrs(q.snap[q.genes.length][0])} h; own blocks ${hrs(had)} -> ${hrs(now)} h, new ${hrs(stat.put)} h, longer ${hrs(stat.ext)} h, put off ${hrs(stat.off)} h, more ${hrs(stat.more || 0)} h, left over ${hrs([...tasks[f].values()].reduce((s, t) => s + t.s, 0))} h, dropped ${hrs(stat.lost || 0)} h, blocks ${q.genes.length}; added by repairs ${hrs(sum)} h, before this phase ${hrs(old)} h: ${[...add].sort((a, b) => b[1] - a[1]).slice(0, 12).map(y => y[0] + ' ' + hrs(y[1])).join(', ')}`)
    if (process.env.DUMPQ) { const { Conv } = require('./convert.js'), C = new Conv(T); fs.writeFileSync(process.env.DUMPQ + f + '.json', JSON.stringify({ goal: p.goal, from, genes: q.genes.map(x => C.to(x)), task: q.genes.map(x => mine.get(x) || (plan.has(x) ? { s: want.get(x), E: [...plan.get(x)] } : null)) })) }
    if (log < 2) return
    { // each block of the program: what it did against what was promised, at the prices of the program
      const pr = X.price[f], by = new Map(); if (pr) for (let k = from; k < q.genes.length; k++) {
        const x = q.genes[k], o = mine.get(x), A = q.snap[k][1], B = q.snap[k + 1][1]; if (!o && !plan.has(x)) continue; const id = (o ? 'own ' : 'new ') + short(x.a) + (x.c ? '#' + x.c : ''), y = by.get(id) || { v: 0, s: 0, w: 0, l: new Map() }; by.set(id, y); y.s += q.snap[k + 1][0] - q.snap[k][0]; y.w += want.get(x)
        const add = (key, name, got, said) => { const c = pr.get(key) || 0; if (!c || !(got || said)) return; const v = c * (got - said); y.v += v; const e = y.l.get(name) || [0, 0, 0]; e[0] += v; e[1] += got; e[2] += said; y.l.set(name, e) }, said = key => o ? gives(x, key) : plan.get(x).get(key) || 0
        for (let i = 0; i < P.nI; i++) if (A.items[i] !== B.items[i] || said('i' + i)) add('i' + i, short(T.items[i]), B.items[i] - A.items[i], said('i' + i)); for (let s = 0; s < T.skills.length; s++) add('x' + s, 'XP ' + short(T.skills[s]), B.xp[s] - A.xp[s], said('x' + s)); add('gp', 'GP', B.gp - A.gp, o ? o[1] * (p.snap[o[0] + 1][1].gp - p.snap[o[0]][1].gp) : plan.get(x).get('gp') || 0)
      }
      console.log('    against the promise (hours)', [...by].sort((a, b) => Math.abs(b[1].v) - Math.abs(a[1].v)).slice(0, 12).map(([n, y]) => `${n} ${hrs(y.v)} in ${hrs(y.s)}/${hrs(y.w)} (${[...y.l].sort((a, b) => Math.abs(b[1][0]) - Math.abs(a[1][0])).slice(0, 3).map(e => `${e[0]} ${hrs(e[1][0])}: ${Math.round(e[1][1])}/${Math.round(e[1][2])}`).join(', ')})`).join(' | '))
    }
    if (before.length) console.log('    repairs in earlier phases', before.sort((a, b) => b[0] - a[0]).slice(0, 14).map(y => hrs(y[0]) + ' ' + y[1]).join(' | '))
    if (stat.bare.size) console.log('    without', [...stat.bare].map(y => short(T.items[y[0]]) + ' ' + hrs(y[1])).join(', ')); if (off.length) console.log('    other than planned', off.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])).slice(0, 6).map(y => y[1]).join(' | '))
    if (tasks[f].size) console.log('    left', [...tasks[f].values()].sort((a, b) => b.s - a.s).slice(0, 8).map(t => { const l = [...t.E].filter(([i, v]) => v < 0 && i[0] === 'i' && E.items[+i.slice(1)] < -v).map(([i, v]) => short(T.items[+i.slice(1)]) + ' ' + Math.round(E.items[+i.slice(1)]) + '/' + Math.round(-v)); return `${short(t.a)}#${t.c} ${hrs(t.s)} h${ready(t, E) ? '' : ' not ready'} [${l.join(' ')}]` }).join(', '))
    { const l = [], A = p.snap[cuts[f + 1]][1]; for (let s = 0; s < T.skills.length; s++) { const u = X.used.find(u => u.f === f && u.kind === KIND.xp && u.what === s), w = u ? A.xp[s] + step * (u.x - A.xp[s]) : A.xp[s]; if (E.xp[s] < Math.min(X99, w) * 0.995) l.push(`${short(T.skills[s])} ${(E.xp[s] / 1e6).toFixed(2)}/${(w / 1e6).toFixed(2)} (plan ${(A.xp[s] / 1e6).toFixed(2)})`) } if (l.length) console.log('    less experience', l.join(', ')) }
    const pr = X.price[Math.min(f + 1, K - 1)], y = [], D = new Map(); if (!pr || f + 1 >= K) return; for (const u of X.used) if (u.f === f && u.kind === KIND.stock) D.set(u.what, u.x); const A = p.snap[cuts[f + 1]][1], to = (a, b) => a + step * (b - a)      // the program's stock at the end of the phase, for a part of the way that part of the difference
    for (let i = 0; i < P.nI; i++) { const w = to(A.items[i], D.get(i) || 0); y.push([(E.items[i] - w) * (pr.get('i' + i) || 0), `${short(T.items[i])} ${Math.round(E.items[i])}/${Math.round(w)}`]) } for (let s = 0; s < T.skills.length; s++) { const u = X.used.find(u => u.f === f && u.kind === KIND.xp && u.what === s); if (u) { const w = to(A.xp[s], u.x); y.push([(E.xp[s] - w) * (pr.get('x' + s) || 0), `XP ${short(T.skills[s])} ${(E.xp[s] / 1e6).toFixed(2)}/${(w / 1e6).toFixed(2)}`]) } }
    const u = X.used.find(u => u.f === f && u.kind === KIND.money), w = to(P.funds(A), u ? u.x : 0); y.push([(P.funds(E) - w) * (pr.get('gp') || 0), `GP ${(P.funds(E) / 1e6).toFixed(1)}/${(w / 1e6).toFixed(1)}`]); console.log('    stock against the program (hours)', y.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])).slice(0, 12).map(z => hrs(z[0]) + ' ' + z[1]).join(' | '))
    if (process.env.WATCH) for (const n of process.env.WATCH.split(',')) { const i = T.items.findIndex(s => s.endsWith(':' + n)), l = []; for (let k = from; k < q.genes.length; k++) { const x = q.genes[k], v = q.snap[k + 1][1].items[i] - q.snap[k][1].items[i], w = mine.has(x) ? gives(x, 'i' + i) : plan.has(x) ? plan.get(x).get('i' + i) || 0 : 0; if (Math.abs(v) + Math.abs(w) > 0.5) l.push([v - w, `${short(x.a || x.k)}${x.c ? '#' + x.c : ''} ${mine.has(x) ? 'own' : made.has(x) ? 'new' : known.has(x) ? 'fixed' : 'repair'} ${hrs(want.get(x) || 0)} -> ${hrs(q.snap[k + 1][0] - q.snap[k][0])} h: ${Math.round(w)} -> ${Math.round(v)}`]) } console.log('    ' + n + ':', l.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])).slice(0, 12).map(y => y[1]).join(' | ')) }
  }

  // where the time goes: blocks of repairs by what they are for, and what blocks of the program take longer or shorter than planned
  const losses = r => {      // hours of every action before and now: in the stretch, and behind it
    const part = (z, k0, k1) => { const m = new Map(); for (let k = k0; k < k1; k++) { const t = z.snap[k + 1][0] - z.snap[k][0]; if (t > 0) { const n = short(z.genes[k].a || z.genes[k].k); m.set(n, (m.get(n) || 0) + t) } } return m }, a = cuts[0], e = cuts[K], at = t => { const k = r.snap.findIndex(z => z[0] >= t - 1); return k < 0 ? r.genes.length : Math.min(k, r.genes.length) }, a2 = at(p.snap[a][0]), z = Math.max(a2, at(p.snap[e][0] + r.T - p.T))
    for (const [n, x, y] of [['before it', part(p, 0, a), part(r, 0, a2)], ['in the stretch', part(p, a, e), part(r, a2, z)], ['behind it', part(p, e, p.genes.length), part(r, z, r.genes.length)]]) { const l = [...new Set([...x.keys(), ...y.keys()])].map(k => [k, (y.get(k) || 0) - (x.get(k) || 0)]).filter(q => Math.abs(q[1]) > 180); console.log('   ' + n, hrs(l.reduce((s, q) => s + q[1], 0)), 'h:', l.sort((q, w) => Math.abs(w[1]) - Math.abs(q[1])).slice(0, 14).map(q => (q[1] > 0 ? '+' : '') + hrs(q[1]) + ' ' + q[0]).join(' | ')) }
  }

  P.strict = known; P.due = Date.now() + (opt.secs || 120) * 1000
  try {
    for (; f < K; f++) {
      const from = first = P.floor = q.genes.length; let had = 0, now = 0
      for (let k = cuts[f]; k < cuts[f + 1]; k++) {
        const x = p.genes[k], sec = secs(k)
        if (x.k !== 'do' || x.a === 'AGI' || isFixed(P, x)) { let y = x; if (x.k === 'do' && x.u[0] === 'sec' && sec < x.u[2] - 1e-3) { if (!(sec > 1e-3)) continue; y = { ...x, u: ['sec', x.u[1], sec, ...x.u.slice(3)] } } known.add(y); q.genes.push(y); continue }      // a fight that ended before its time ends at the same time here
        if (!(sec > 1e-3)) { const a = p.snap[k][1].mxp, b = p.snap[k + 1][1].mxp; if (a.some((v, m) => b[m] > v)) { known.add(x); q.genes.push(x) } continue }      // the pool pays for a mastery without taking time
        const h = free(k) ? share.get(k) : 1; had += sec; now += h * sec; if (h < 0.02) continue      // very short blocks stay: the first tablet of a familiar opens its other marks
        const y = { ...x, u: ['sec', x.u[0] === 'gp' || x.u[0] === 'sec' && x.u[1] ? 1 : 0, sec * h, ...(x.u[0] === 'gp' || x.u[0] === 'empty' ? [] : x.u[0] === 'sec' ? x.u.slice(3) : [x.u[0], x.u[1]])] }; known.add(y); want.set(y, sec * h); mine.set(y, [k, h]); q.genes.push(y)
      }
      if (!go(from) || !steps(from)) break
      // what is left of the new blocks, those that have all they need. The others wait until something asks for what they make
      ending = true
      for (let n = 0, done = new Set(); tasks[f].size && n < 400; n++) {
        const st = q.snap[q.genes.length][1]; let b = null
        for (const [id, t] of tasks[f]) {
          if (done.has(id) || !ready(t, st)) continue; const extra = t.c && t.kind !== KIND.fight ? P.supplies(P.act(t.a), t.c) : []; let h = 1, cost = 0
          for (const [k, v] of t.E) if (v < -1e-6 && k[0] === 'i') { const i = +k.slice(1); if (P.shop.has(i) || P.glove.has(i) || extra.includes(i)) continue; h = Math.min(h, st.items[i] / -v); cost += Math.max(0, -v - st.items[i]) * P.unit[i] }
          const part = h > 0.9 || cost < 0.5 * t.s ? 1 : h, v = part * t.s > 60 ? h : -1; if (v >= 0 && (!b || v > b.v)) b = { id, v, part }
        }
        if (!b) break; const k = q.genes.length; if (b.part < 1) done.add(b.id); if (put(f, b.id, b.part, k) && !go(k)) break
      }
      if (q.snap.length !== q.genes.length + 1) break
      { const k = q.genes.length, l = later; later = []; q.genes.push(...l); if (l.length && !go(k)) break } ending = false
      if (log) report(from, had, now)
    }
    if (f < K) { const w = q.why, x = w && q.genes[w.k]; if (log) console.log('   stopped in phase', f, 'at', hrs(q.snap[q.snap.length - 1][0]), w && w.kind + ' ' + (w.kind === 'item' ? T.items[w.what] : w.what) + ' ' + w.amt, x && JSON.stringify(x).slice(0, 160), 'blocks', q.genes.length); return null }
    last = true; const n = q.genes.length; q.genes.push(...p.genes.slice(cuts[K])); P.estimate(q.snap[n][1]); if (!P.repair(q, Infinity, Math.max(0, n - 1), 2000, true)) { if (log) { const E = q.snap[q.snap.length - 1][1]; console.log('   no goal', q.why.kind, q.why.what, P.goal.xp.filter(([s, x]) => E.xp[s] < x).map(([s, x]) => short(T.skills[s]) + ' ' + Math.round(x - E.xp[s])).join(), P.goal.items.filter(([i, n]) => E.items[i] < n).map(([i, n]) => short(T.items[i]) + ' ' + (n - E.items[i])).join()) } return null }
  } finally { P.mend = m0; if (Object.getPrototypeOf(P).mend === m0) delete P.mend; P.due = due; P.strict = null; P.floor = 0 }
  let r = P.plan(q.genes.slice()); if (!P.repair(r, Infinity, 0, 200, true)) return null; if (log > 1 || log && r.T > p.T) losses(r); r = P.strip(P.settle(r)); if (log) console.log(`   woven: ${hrs(r.T)} h, before ${hrs(p.T)} h, ${r.genes.length} blocks`); return r
}
module.exports = { weave, tasksOf }
