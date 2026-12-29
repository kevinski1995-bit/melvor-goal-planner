'use strict'
/* Masteries at 99: which ones are trained directly and which ones the mastery pool pays for.   node spread.js <goal> [seconds] [seed]
   A trained action earns mastery for itself AND for the pool, an action that is at 99 already only for the pool. So a skill that ends with one long block for the pool usually has masteries that are
   cheaper to train directly, as long as their ingredients are cheap. The search changes one block at a time and rarely finds this; here every mastery is tried: trained before the long pool block, or left to the pool. */
const X99 = 13034431, fs = require('fs'), path = require('path')
/* several searches on the same goal, one stored plan: what one of them finds is stored at once, and the others go on from there with their next try. Without this each one works alone and only the best result is kept */
const share = (P, C, g, D, model) => {
  const f = path.join(D, g + '.json'), load = () => { try { return JSON.parse(fs.readFileSync(f)) } catch { return null } }, when = () => { try { return fs.statSync(f).mtimeMs } catch { return 0 } }; let seen = 0, base = Infinity
  P.newest = p => { const t = when(); if (t === seen) return p; seen = t; const d = load(); if (!d || d.model !== model || d.seconds >= Math.min(p.T, base) - 1) return p; base = d.seconds; let q; try { q = P.plan(d.genes.map(x => C.from(x))) } catch { return p } return P.repair(q, Infinity, 0, 60) && q.T < p.T ? P.strip(q) : p }
  P.publish = p => {      // only what also holds when it is played from the start
    let q = P.plan(p.genes.slice()); if (!P.repair(q, Infinity, 0, 60)) return false; q = P.strip(q); const d = load(); if (d && (d.model > model || d.model === model && q.T >= d.seconds - 1e-6)) return false; const t = f + '.tmp' + process.pid
    fs.writeFileSync(t, JSON.stringify({ goal: g, seconds: q.T, genes: q.genes.map(x => C.to(x)), events: C.events(P, q), way: C.way(P, q), by: 'js', model, time: new Date().toISOString() })); for (let n = 0; ; n++) try { fs.renameSync(t, f); break } catch (e) { if (n > 20) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200) }; seen = when(); base = q.T; return true
  }
}
/* several processes work on the same plan (P.newest): each one begins at another place, so that they don't all find the same */
const luck = P => P.newest ? 0.15 + 0.85 * P.rng.next() : 1
/* blocks up to an amount of experience beyond level 99 become blocks up to what the masteries still need: then a change earlier in the plan (another mastery trained, a new upgrade) makes them shorter or longer as it should */
/* Goals that only ask for levels: a block that trains a skill beyond what is still asked of it is there for something else: the experience that its tablets give in Summoning, money, or goods. That becomes its target, so that it gets shorter
   as soon as the same comes from elsewhere. (74 hours of thieving in "all skills 99" only used up tablets, and no tablets in other blocks could ever make them shorter) */
const aims = (P, p) => {
  const T = P.T, N = p.genes.length, need = new Float64Array(P.nS), E = p.snap[N][1]; for (const [s, x] of P.goal.xp) need[s] = Math.max(need[s], Math.min(X99, x)); const asks = l => { for (const q of l || []) if (q[0] === 0) need[q[1]] = Math.max(need[q[1]], Math.min(X99, q[2])) }
  for (const x of p.genes) if (x.k === 'do' && x.a !== 'AGI') { const a = P.act(x.a); asks(a.reqs); if (a.combos) asks(a.combos[x.c || 0]?.reqs) } else if (x.k === 'item' && P.shop.has(x.i)) asks(P.shop.get(x.i)[3]); else if (x.k === 'buy') asks(T.boosts[x.b]?.reqs)
  let q = p; for (const x of p.genes) {
    const k = q.genes.indexOf(x); if (k < 0 || x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'xp') continue; const s = x.u[1], A = q.snap[k][1], B = q.snap[k + 1][1], t = q.snap[k + 1][0] - q.snap[k][0]; if (t < 600 || !(x.u[2] > Math.max(need[s], X99) + 1) || !(B.xp[s] > need[s] + 1)) continue
    const l = []; for (let z = 0; z < P.nS; z++) if (z !== s && B.xp[z] > A.xp[z] + 1 && A.xp[z] < need[z] - 1 && (P.act(x.a).kind === 'combat' || P.xpr(P.act(x.a), P.rec(A, P.tier(A, x.a), x.c || 0, P.gearFor(A, P.tier(A, x.a), x.c || 0, x.u)), z) > 0)) l.push([(Math.min(need[z], B.xp[z]) - A.xp[z]) / need[z], { ...x, u: ['xp', z, Math.min(need[z] + 1e-3, B.xp[z])] }]); l.sort((a, b) => b[0] - a[0])
    if (P.funds(B) > P.funds(A) + 1000 && P.act(x.a).skill !== P.brewer) l.push([0, { ...x, u: ['gp', 0, P.funds(B)] }])
    for (const [, y] of l) { const w = P.clone(q); w.genes[k] = y; const ok = P.repair(w, q.T * 1.002, k, 20); if (process.env.LOG) console.log('aim', k, x.a, (t / 3600).toFixed(1), 'h', x.u.join(), '->', y.u.join(), ok ? ((w.T - q.T) / 3600).toFixed(2) + ' h' : 'no'); if (ok && w.T < q.T + Math.max(60, 0.02 * t)) { q = w; break } }
  } return q
}
const loosen = (P, p) => {
  if (!P.goal.mxp.length) return aims(P, p); const top = p.T * 1.01, turn = (x, k) => { if (x.k !== 'do' || x.u[0] !== 'xp' || x.u[1] === P.AGI || !(x.u[2] > X99) || !P.masteries(x.u[1])) return x; const s = p.snap[k + 1][1], R = P.owed(s, x.u[1]); return { ...x, u: ['pool', x.u[1], Math.max(0, R)] } }
  const q = P.plan(p.genes.map(turn)); if (P.repair(q, p.T * 1.002, 0, 60)) return q
  for (const x of p.genes.slice()) { const k = p.genes.indexOf(x); if (k < 0) continue; const y = turn(x, k); if (y === x) continue; const w = P.clone(p); w.genes[k] = y; const ok = P.repair(w, Math.min(top, p.T * 1.003), k, 30); if (process.env.LOG) console.log('loosen', k, x.a, ok ? ((w.T - p.T) / 3600).toFixed(2) + ' h' : 'no', y.u[2].toExponential(2)); if (ok) p = w }      // one by one where all at once do not fit
  return p
}
/* improves p (a played plan of the search P) for some seconds; found(p) is called after every success */
const spread = (P, p, secs, found = p => P.publish?.(p)) => {
  const end = Date.now() + secs * 1000, T = P.T, R = P.rng, dur = (q, k) => q.snap[k + 1][0] - q.snap[k][0], last = new Map(), stat = { tried: 0, ok: 0, from: p.T }
  const long = x => x.k === 'do' && (x.u[0] === 'pool' || x.u[0] === 'xp' && x.u[2] > X99 && P.masteries(x.u[1]))      // experience beyond level 99 is only good for the pool
  const pools = q => { const m = new Map(); q.genes.forEach((x, k) => { if (long(x) && x.u[1] !== P.AGI) { const o = m.get(x.u[1]) || [0, k]; m.set(x.u[1], [o[0] + dur(q, k), R.next() * (o[2] = (o[2] || 0) + dur(q, k)) < dur(q, k) ? k : o[1], o[2]]) } }); return [...m].filter(z => z[1][0] > 600) }
  let priced = null
  while (Date.now() < end) {
    if (P.newest) p = P.newest(p)
    const L = pools(p); if (!L.length) break; let w = R.next() * L.reduce((s, z) => s + z[1][0], 0), z = L[0]; for (z of L) if ((w -= z[1][0]) < 0) break
    const [F, [, k]] = z, st = p.snap[k][1]; if (priced !== p.genes[k]) { P.estimate(st); priced = p.genes[k] }      // prices of the time of the pool block
    let c = []; const add = (kind, m, i) => { const id = kind + m, l = last.get(id); c.push([l ? (l.d < 0.02 * z[1][0] ? 1 : 0.15) / (1 + l.n) : 3, id, kind, m, i]) }
    T.mskill.forEach((s, m) => { if (s === F && st.mxp[m] < X99 - 1) add('in', m, k) }); p.genes.forEach((x, i) => { if (x.k === 'do' && x.u[0] === 'mxp' && T.mskill[x.u[1]] === F && x.u[2] >= X99 - 1 && dur(p, i) > 60) { add('out', x.u[1], i); add('other', x.u[1], i); add('move', x.u[1], i) } if (x.k === 'do' && x.u[0] === 'xp' && x.u[1] === F && long(x) && dur(p, i) > 600) { add('end', i, i); add('move', 'b' + i, i) } })
    if (!c.length) break; let u = R.next() * c.reduce((s, x) => s + x[0], 0), t = c[0]; for (t of c) if ((u -= t[0]) < 0) break
    const [, id, kind, m, i] = t, q = P.clone(p); let from = i
    if (kind === 'move') { const n = q.genes.length, j = R.next() < 0.3 ? n - 1 : R.next() < 0.75 ? i + R.int(n - i) : R.int(i + 1), x = q.genes.splice(i, 1)[0]; q.genes.splice(j, 0, x); from = Math.min(i, j) }      // later there are more bonuses, earlier the mastery helps longer
    else if (kind === 'end') q.genes[i] = { ...q.genes[i], u: ['pool', F, 0] }; else if (kind === 'out') q.genes.splice(i, 1); else { let y = null; try { y = P.mast(m, 1) } catch { } if (!y) { last.set(id, { n: 9, d: Infinity }); continue } y = { ...y, u: ['mxp', m, X99] }; if (kind === 'in') q.genes.splice(i, 0, y); else q.genes[i] = { ...p.genes[i], ...y } }
    stat.tried++; const o = last.get(id) || { n: 0, d: 0 }, ok = P.repair(q, p.T * 1.03, from, 60), d = ok ? q.T - p.T : Infinity; last.set(id, { n: o.n + 1, d })
    if (ok && P.score(q) < P.score(p) - 1e-3) { stat.ok++; stat[kind] = [(stat[kind] || [0, 0])[0] + 1, (stat[kind] || [0, 0])[1] + (p.T - q.T) / 3600]; p = q; last.delete(id); found(p) }
  }
  return { p, stat }
}
/* An action gives up to ten times as much mastery experience once its own mastery is high, and thieves are caught less often: the first levels are the slowest ones to train. So the surplus of the pool pays them, for the masteries that the plan
   trains itself later on, in the order in which their blocks come, each up to some level (genes 'ord' with an amount). The masteries that only the pool pays get less then, so for some seconds others may be trained instead */
const rungs = (P, p, secs, found = p => P.publish?.(p), log = process.env.LOG) => {
  const end = Date.now() + secs * 1000, T = P.T, R = P.rng, stat = { tried: 0, ok: 0, from: p.T }, dull = new Map(), S = [...new Set(P.goal.mxp.map(z => T.mskill[z[0]]))].filter(s => s !== P.AGI && P.cap[s] > 0)
  while (Date.now() < end) {
    if (P.newest) p = P.newest(p)
    const D = new Map(S.map(s => [s, []])); p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'mxp') return; const s = T.mskill[x.u[1]], t = p.snap[k + 1][0] - p.snap[k][0], st = p.snap[k][1], L = P.level(st.mxp[x.u[1]]); if (D.has(s) && t > 300 && L < 92 && P.trains(P.act(x.a), x.u[1])) D.get(s).push({ k, m: x.u[1], L, t: t * (1 - P.X(L) / P.X(99)) / 4 }) })
    const c = []; for (const [s, l] of D) { const full = p.snap.findIndex(z => z[1].pool[s] >= 0.95 * P.cap[s]); if (full < 0) continue; const o = l.filter(z => z.k > full); if (o.length) c.push([o.reduce((a, z) => a + z.t, 0) / (1 + (dull.get(s) || 0)), s, full, o]) } if (!c.length) break
    let u = R.next() * c.reduce((a, z) => a + z[0], 0), b = c[0]; for (b of c) if ((u -= b[0]) < 0) break; const [, s, full, o] = b, X = R.of([50, 60, 70, 76, 80, 84, 88, 92]); let l = o.filter(z => z.L < X), i = full; dull.set(s, (dull.get(s) || 0) + 1); if (!l.length) continue
    if (R.next() < 0.5) { const n = R.int(l.length), w = 1 + R.int(l.length - n); l = l.slice(n, n + w); if (R.next() < 0.5) i = full + R.int(l[0].k - full) } const one = [...new Map(l.map(z => [z.m, z])).values()], q = P.clone(p), more = []
    if (R.next() < 0.5) {      // the cheapest ones of those that only the pool would pay, in front of the last blocks of the skill
      const own = new Set(D.get(s).map(z => z.m)), A = p.snap[full][1], open = P.masteries(s).filter(z => !own.has(z.m) && A.mxp[z.m] < X99 - 1 && A.xp[s] >= z.need).slice(-6); let j = p.genes.length - 1; while (j > full && !(p.genes[j].k === 'do' && (p.genes[j].u[0] === 'pool' && p.genes[j].u[1] === s || p.genes[j].u[0] === 'mxp' && T.mskill[p.genes[j].u[1]] === s))) j--
      for (let n = 1 + R.int(3); n > 0 && open.length; n--) { const [z] = open.splice(R.int(open.length), 1); let y = null; try { y = P.mast(z.m, 1) } catch { } if (y) { more.push(z.m); one.push({ m: z.m }); q.genes.splice(Math.max(i, l[l.length - 1].k + 1, j), 0, { ...y, u: ['mxp', z.m, X99] }) } }
    } q.genes.splice(i, 0, ...one.reverse().map(z => ({ k: 'ord', m: z.m, x: P.X(X) + 1 })))
    stat.tried++; const c0 = Date.now(); let ok = P.repair(q, S.length > 2 ? p.T : p.T * (1 + Math.min(0.02, 0.002 * one.length)), i, 80), r = q; const t1 = ok ? q.T : 0; if (ok && S.length < 3 && P.score(q) >= P.score(p) - 1e-3) { const beat = P.beat; P.beat = p.T; r = spread(P, q, Math.min(8, Math.max(1, (end - Date.now()) / 1000)), () => { }).p; P.beat = beat }
    if (log) console.log('rungs', P.names[s], 'level', X, one.length, 'masteries', more.length ? 'with ' + more.map(m => T.mids[m].split(':')[1]).join('+') : '', ok ? ((t1 - p.T) / 3600).toFixed(2) + ' -> ' + ((r.T - p.T) / 3600).toFixed(2) + ' h' : q.why?.kind, Date.now() - c0, 'ms'); if (ok && P.score(r) < P.score(p) - 1) { stat.ok++; p = r; dull.delete(s); found(p) }
  } return { p, stat }
}
/* The order in which the pool pays the masteries, as one list (gene 'ord' with a list of [mastery, up to this amount]), all of them in stages: the first levels are the slowest ones to train, and every level adds to what all actions of the skill
   earn. Without it the pool pays one mastery after the other, the slowest one first. The list is changed step by step (annealing): how far all, some or one of them are paid, their order, one more stage, a new list from a later block on */
const ladder = (P, p, secs, found = p => P.publish?.(p), log = process.env.LOG) => {
  const t0 = Date.now(), T = P.T, R = P.rng, stat = { tried: 0, ok: 0, from: p.T }, S = [...new Set(P.goal.mxp.map(z => T.mskill[z[0]]))].filter(s => s !== P.AGI && P.cap[s] > 0), wide = S.length > 2; let cur = p; if (!S.length) return { p, stat }
  const at = L => L >= 99 ? X99 : P.X(L) + 1, lv = x => P.level(x - 1), few = (n, w) => R.next() < n ? 1 : 1 + R.int(w)
  while (Date.now() - t0 < 1000 * secs) {
    if (P.newest) { const q = P.newest(p); if (q !== p) cur = p = q } const f = (Date.now() - t0) / 1000 / secs, cold = wide || f > 0.85; if (cold && cur.T > p.T) cur = p
    const g = cur.genes, on = g.map((x, k) => x.k === 'ord' && x.l ? k : -1).filter(k => k >= 0), s = R.of(S), k0 = on.length ? R.of(on) : -1, old = k0 < 0 ? [] : g[k0].l, mine = old.filter(z => T.mskill[z[0]] === s), rest = old.filter(z => T.mskill[z[0]] !== s), all = (P.order(P.start_, s) || []).map(z => z.m); if (!all.length) continue
    let l = null, h = null, from = Math.max(0, k0); const r = R.next(), n = mine.length
    if (!n || r < 0.06) { const x = at(60 + R.int(40)); l = (n ? mine.map(z => z[0]) : all).map(m => [m, x]) }
    else if (r < 0.12) { const one = g.map((x, k) => x.k === 'ord' && !x.l && T.mskill[x.m] === s ? k : -1).filter(k => k >= 0); if (!one.length) continue; const k = R.int(one.length), no = new Set(one.slice(k, k + few(0.6, 6))); h = g.filter((_, j) => !no.has(j)); from = one[k] }
    else if (r < 0.42) { const i = R.int(n), w = few(0.4, 12), d = (R.next() < 0.5 ? -1 : 1) * (1 + R.int(12)); l = mine.map((z, j) => j >= i && j < i + w ? [z[0], at(Math.max(2, Math.min(99, lv(z[1]) + d)))] : z) }
    else if (r < 0.62) { l = mine.slice(); const b = l.splice(R.int(n), few(0.5, 6)); l.splice(R.int(l.length + 1), 0, ...b) }
    else if (r < 0.68) { const i = R.int(n); l = mine.map((z, j) => j === i ? [z[0], X99] : z) }
    else if (r < 0.74) { const i = R.int(n), w = few(0.6, 6); l = mine.filter((_, j) => j < i || j >= i + w) }
    else if (r < 0.9) { if (n > 12 * all.length) continue; const x = at(20 + R.int(75)), i = R.next() < 0.6 ? 0 : R.int(n); l = [...mine.slice(0, i), ...[...new Set(mine.slice(i).map(z => z[0]))].map(m => [m, x]), ...mine.slice(i)] }
    else { if (on.length > 5) continue; const x = at(70 + R.int(30)); from = 1 + R.int(g.length - 1); h = g.slice(); h.splice(from, 0, { k: 'ord', l: [...rest, ...(n && R.next() < 0.5 ? mine : all.map(m => [m, x]))] }) }
    if (!h) { const x = { k: 'ord', l: [...rest, ...l] }; h = g.slice(); if (k0 < 0) h.unshift(x); else h[k0] = x } const q = P.clone(cur); q.genes = h; stat.tried++
    if (!P.repair(q, cur.T + (cold ? -1 : -0.002 * (1 - f) ** 2 * p.T * Math.log(1 - R.next())), from, 120)) continue; cur = q; if (P.score(q) < P.score(p) - 1) { p = q; stat.ok++; found(p) }
  } if (log) console.log('ladder', stat.tried, 'tried', stat.ok, 'better', (stat.from / 3600).toFixed(2), '->', (p.T / 3600).toFixed(2), 'h'); return { p, stat }
}
/* upgrades that are missing or bought too late: what each one would save in the rest of the whole plan, measured on a sample of blocks (no block alone is long enough to pay for the dear ones) */
const invest = (P, p, secs, found = p => P.publish?.(p)) => {
  const end = Date.now() + secs * 1000, T = P.T, R = P.rng, stat = { tried: 0, ok: 0, from: p.T, list: [] }, failed = new Map(), name = g => g < T.boosts.length ? T.boosts[g].key : T.items[g - T.boosts.length]
  while (Date.now() < end) {
    if (P.newest) p = P.newest(p)
    const L = []; let sum = 0; p.genes.forEach((x, k) => { const t = p.snap[k + 1][0] - p.snap[k][0]; if (x.k === 'do' && x.a !== 'AGI' && t > 60) { sum += t; L.push([k, t]) } }); if (!L.length) break
    const n = Math.min(48, L.length), step = sum / n, S = []; let at = R.next() * step, acc = 0; for (const [k, t] of L) { acc += t; let c = 0; while (at < acc) { c++; at += step } if (c) S.push([k, t, c * step / t]) }      // long blocks are certainly in it, each stands for the time around it
    const save = new Map(); let late = false
    S.forEach(([k, t, w], i) => {
      if (Date.now() > end) { late = true; return } const s0 = p.snap[k][1], play = g => { const s = P.copy(s0); if (g >= 0) { if (T.boosts[g].kind === 'agility') P.build(s, g); else s.own[g] = 1; P.sync(s) } try { return P.play(s, 0, p.genes[k], k, Infinity, null) } catch { return Infinity } }, base = play(-1); if (!(base < Infinity)) return
      const key = p.genes[k].a, may = P.act(key).kind === 'combat' ? null : new Set(T.tiers[key].flatMap(n => P.boostList(T.acts[n]))); T.boosts.forEach((b, g) => { if (!b.ok || s0.own[g] || s0.bt[g] & 128 || P.noBuy?.[g] || (may ? !may.has(g) : !b.cm.length)) return; const d = base - play(g); if (d > 1) { if (!save.has(g)) save.set(g, new Float64Array(S.length)); save.get(g)[i] = d * w } })
      const x = p.genes[k], a = P.act(x.a).kind === 'combat' ? null : P.tier(s0, x.a); if (!a || !a.gear.length) return; P.garb = x.w || 1; const c = x.c || 0, b0 = P.rec(s0, a, c, []), fit = s => P.fit(a, P.rec(s, a, c, P.gearFor(s, a, c, x.u)), x.u, b0), v0 = fit(s0)      // clothes and capes: also what they save in materials
      if (v0 > 0) for (const j of new Set(a.gear.map(z => z[0]))) { if (s0.items[j] >= 1 - 1e-9) continue; const s = P.copy(s0); s.items[j] = 1; const v = fit(s), g = T.boosts.length + j; if (!(v > v0 * (1 + 1e-6))) continue; if (!save.has(g)) save.set(g, new Float64Array(S.length)); save.get(g)[i] = t * (1 - v0 / v) * w } P.garb = 0
    }); P.garb = 0; if (late) break
    if (P.permit >= 0 && !(p.snap[0][1].items[P.permit] >= 1)) { const a = new Float64Array(S.length); let i = 0; p.genes.forEach((x, k) => { if (x.k !== 'glove' || p.snap[k][1].items[P.permit] >= 1) return; while (i < S.length - 1 && S[i][0] < k) i++; P.estimate(p.snap[S[i - i % 12][0]][1]); a[i] += 0.1 * P.glove.get(x.i)[1] * P.cg }); save.set(T.boosts.length + P.permit, a) }      // gloves cost 10 % less once the permit is read
    let c = []; const prices = new Map(), price = (g, i) => { if (!prices.has(i)) { P.estimate(p.snap[S[i][0]][1]); prices.set(i, [...T.boosts.map((_, h) => P.price(h)), ...T.items.map((_, j) => P.unit(j))]) } return prices.get(i)[g] }
    for (const [g, a] of save) { let s = 0, best = 0, i0 = 0; for (let i = S.length - 1; i >= 0; i--) { s += a[i]; if (s > best) { best = s; i0 = i } } if (best > 300) c.push([best, g, i0]) }
    c = c.map(([d, g, i]) => [d - Math.min(1e12, price(g, i - i % 12)), d, g, i]).filter(z => (failed.get(z[2]) || 0) < 3).sort((x, y) => y[0] - x[0]).slice(0, 12); if (R.next() < 0.4) for (const g of P.more) if (!p.snap[p.genes.length][1].own[g] && (failed.get(g) || 0) < 3) c.push([0, 0, g, R.int(S.length)]); { const g = T.cut ? T.cut.full : -1, e = p.snap[p.genes.length][1]; if (g >= 0 && T.boosts[g].ok && !e.own[g] && (failed.get(g) || 0) < 3 && T.boosts[g].reqs.every(q => P.has(e, q)) && R.next() < 0.4) c.push([0, 0, g, R.int(S.length)]) } if (!c.length) break; let better = 0      // (more sets of equipment only save places in the bank, which no single block shows)
    for (const [, d, g, i] of c) {
      if (Date.now() > end) break; let best = null; const l = [i, Math.min(S.length - 1, i + R.int(6)), Math.min(S.length - 1, i + R.int(20))]; for (const j of new Set(l)) { const k = S[j][0], q = P.clone(p); const st = p.snap[k][1], it = g - T.boosts.length; stat.tried++; P.estimate(st); let x = { k: 'buy', g }; if (it >= 0) { if (P.shop.has(it)) x = { k: 'item', i: it }; else { const o = P.src(st, 'item', it), b = o.length ? P.choose(st, o, 1) : null; if (!b) continue; x = P.do(b, ['have', it, 1]) } } q.genes.splice(k, 0, x); const t1 = Date.now(), r0 = P.repair(q, best ? best.T : p.T * 1.02, k, 150); if (process.env.LOG) console.log(name(g), 'saves', (d / 3600).toFixed(0), 'price', (price(g, i - i % 12) / 3600).toFixed(1), 'at', k, r0 ? ((q.T - p.T) / 3600).toFixed(1) + ' h' : `${P.why?.kind || q.why?.kind} ${T.items[q.why?.what]}`, q.genes.length - p.genes.length, 'blocks', Date.now() - t1, 'ms'); if (r0 && P.score(q) < P.score(best || p) - 1e-3) best = q }
      if (best) { stat.ok++; better++; stat.list.push(`${name(g)} ${((p.T - best.T) / 3600).toFixed(1)} h`); p = best; found(p); failed.delete(g); break } failed.set(g, (failed.get(g) || 0) + 1)      // what is bought changes the worth of all others
    }
    if (!better && c.length < 3) break
  }
  return { p, stat }
}
/* better equipment for the long fights: whole sets that pay for themselves in all later fights of the kind */
const equip = (P, p, secs, found = p => P.publish?.(p)) => {
  p = steady(P, p)
  const end = Date.now() + secs * 1000, R = P.rng, T = P.T, stat = { tried: 0, ok: 0, from: p.T, list: [] }, dull = new Map()
  while (Date.now() < end) {
    if (P.newest) p = P.newest(p)
    const L = []; p.genes.forEach((x, k) => { if (x.k === 'do' && x.a !== 'AGI' && P.act(x.a).kind === 'combat') { const t = p.snap[k + 1][0] - p.snap[k][0]; if (t > 600) L.push([k, t / (1 + (dull.get(x) || 0)), x]) } }); if (!L.length) break
    let w = R.next() * L.reduce((s, z) => s + z[1], 0), z = L[0]; for (z of L) if ((w -= z[1]) < 0) break; const [k, , x] = z; dull.set(x, (dull.get(x) || 0) + 0.5); P.estimate(p.snap[k][1]); const g = P.arm(p, k); if (!g) continue
    const q = P.clone(p), t1 = Date.now(); q.genes.splice(k, 1, ...g); stat.tried++; const ok = P.repair(q, p.T * 1.02, k, 100)
    if (process.env.LOG) console.log('equip', k, x.a, g.slice(0, -1).map(y => T.items[y.k === 'item' ? y.i : y.u[1]]).join(' '), ok ? ((q.T - p.T) / 3600).toFixed(1) + ' h' : `${q.why?.kind} ${T.items[q.why?.what]}`, q.genes.length - p.genes.length, 'blocks', Date.now() - t1, 'ms')
    if (ok && P.score(q) < P.score(p) - 1e-3) { stat.ok++; stat.list.push(`${g.length - 1} pieces ${((p.T - q.T) / 3600).toFixed(1)} h`); p = q; dull.clear(); found(p) }
  }
  return { p, stat }
}
/* fights for a fixed time end at the experience they reach: better equipment then makes them shorter instead of only bringing more */
const steady = (P, p) => {
  const five = [P.ATT, P.STR, P.DEF, P.RNG, P.MAG], g = p.genes.map((x, k) => { if (x.k !== 'do' || x.u[0] !== 'sec' || x.u[1] || x.a === 'AGI' || P.act(x.a).kind !== 'combat') return x; const a = p.snap[k][1].xp, b = p.snap[k + 1][1].xp, s = five.reduce((m, i) => b[i] - a[i] > b[m] - a[m] ? i : m, five[0]); return b[s] - a[s] > 1 && b[s] < X99 * 1.0001 ? { ...x, u: ['xp', s, b[s]] } : x })
  const q = P.plan(g); return P.repair(q, p.T * 1.002, 0, 60) ? q : p
}
/* Agility: only the obstacles that stand earn mastery themselves, and none once it is at 99, so a finished one should make room for another one that is still open */
const rotate = (P, p, secs, found = p => P.publish?.(p)) => {
  const end = Date.now() + secs * 1000, T = P.T, R = P.rng, A = P.AGI, stat = { tried: 0, ok: 0, from: p.T }, dull = new Map(), mark = T.boosts.map(b => b.kind === 'agility' && b.group.startsWith('agi/') ? T.mids.indexOf(b.key.slice(4)) : -1), slot = g => +T.boosts[g].group.slice(4)
  { const q = P.plan(p.genes.map((x, k) => { if (x.k !== 'do' || x.a !== 'AGI' || x.u[0] !== 'sec' || p.snap[k + 1][0] - p.snap[k][0] < 1e4) return x; const s = p.snap[k + 1][1]; return { ...x, u: ['pool', A, Math.max(0, P.owed(s, A))] } })); if (P.repair(q, p.T * 1.003, 0, 60)) p = q }
  let priced = null
  while (Date.now() < end) {
    if (P.newest) p = P.newest(p)
    const L = []; p.genes.forEach((x, k) => { if (x.k === 'do' && x.a === 'AGI') { const t = p.snap[k + 1][0] - p.snap[k][0]; if (t > 3600) L.push([k, t]) } }); if (!L.length) break
    let w = R.next() * L.reduce((s, z) => s + z[1], 0), z = L[0]; for (z of L) if ((w -= z[1]) < 0) break; const [k] = z, a = p.snap[k][1], b = p.snap[k + 1][1]; if (priced !== p.genes[k]) { P.estimate(a); priced = p.genes[k] }
    const c = []; mark.forEach((m, g) => { if (m < 0 || !(a.bt[g] & 128)) return; const full = a.mxp[m] >= X99 - 1; for (const h of T.obst[slot(g)] || []) if (h !== g && T.boosts[h].ok && !P.noBuy?.[h] && a.mxp[mark[h]] < X99 - 1) { const id = g + '>' + h + (full ? '' : '.'), n = dull.get(id) || 0, pr = P.price(h, a); if (pr < 1e6) c.push([(b.mxp[m] >= X99 - 1 ? 1 : 0.2) / (1 + n * 3) / (3e4 + pr), g, h, m, full, id]) } }); if (!c.length) { p.genes.length && dull.size > 500 && dull.clear(); if (L.length < 2) break; continue }
    let u = R.next() * c.reduce((s, x) => s + x[0], 0), t = c[0]; for (t of c) if ((u -= t[0]) < 0) break; const [, g, h, m, full, id] = t, q = P.clone(p); q.genes.splice(k, 0, ...(full ? [] : [{ k: 'do', a: 'AGI', c: 0, u: ['mxp', m, X99] }]), { k: 'buy', g: h }); stat.tried++
    const ok = P.repair(q, p.T * 1.02, k, 60); if (process.env.LOG) console.log('rotate', k, T.boosts[g].key, '->', T.boosts[h].key, full ? '' : 'at 99', 'price', (P.price(h, a) / 3600).toFixed(1), ok ? ((q.T - p.T) / 3600).toFixed(1) + ' h' : q.why?.kind); dull.set(id, (dull.get(id) || 0) + 1)
    if (ok && P.score(q) < P.score(p) - 1e-3) { stat.ok++; p = q; found(p) }
  }
  return { p, stat }
}
/* blocks that gather more than is ever used, since what they were made for has become shorter: the smallest stock from there on is what was too much */
const trim = (P, p, secs, found = p => P.publish?.(p)) => {
  const end = Date.now() + secs * 1000, T = P.T, stat = { tried: 0, ok: 0, from: p.T }, done = new Set(), id = x => x.a + x.u
  while (Date.now() < end) {
    if (P.newest) p = P.newest(p)
    let b = null; p.genes.forEach((x, k) => {
      if (x.k !== 'do' || x.u[0] !== 'have' || done.has(id(x))) return; const i = x.u[1], t = p.snap[k + 1][0] - p.snap[k][0], q = p.snap[k + 1][1].items[i], q0 = p.snap[k][1].items[i]; if (t < 600 || !(q > q0)) return
      let low = Infinity; for (let j = k + 1; j < p.snap.length; j++) low = Math.min(low, p.snap[j][1].items[i]); const f = Math.min(1, (low - (P.goal.keep?.[i] || (P.keep?.[i] > 0 ? 1 : 0))) / (q - q0)); if (!(f > 0.01)) return; const z = f * t * luck(P); if (!b || z > b[4]) b = [f * t, k, x, q - f * (q - q0), z]
    }); if (!b) break; const [w, k, x, q1] = b, y = { ...x, u: ['have', x.u[1], q1 * (1 + 1e-9)] }; done.add(id(x)); let q = null, ok = false, top = p.T; for (const f of w > 36000 ? [1, 0.6, 0.3] : [1]) { const v = P.clone(p); v.genes[k] = f < 1 ? { ...x, u: ['have', x.u[1], q1 + (p.snap[k + 1][1].items[x.u[1]] - q1) * (1 - f)] } : y; stat.tried++; const o = P.repair(v, top, k, w > 36000 ? 400 : 40); if (o || !q) q = v; if (o) { ok = true; top = v.T } }
    if (process.env.LOG) console.log('trim', k, x.a, T.items[x.u[1]], (w / 3600).toFixed(1), 'h too much', ok ? ((q.T - p.T) / 3600).toFixed(1) + ' h' : q.why?.kind); if (ok && P.score(q) < P.score(p) - 1e-3) { stat.ok++; p = q; found(p) }
  }
  return { p, stat }
}
/* Potions and tablets that are left over: the masteries of Herblore and Summoning alone make millions of them. Every block uses what helps it most, as long as there is some (e = 1), and what gets scarce has a price,
   so that it goes where it saves the most time. The prices come from the plan itself, after every round */
const outfit = (P, p, secs, found = p => P.publish?.(p), log = process.env.LOG, calm = false) => {      // calm: also where nothing is in stock yet; then an earlier start of the skills that make it shows what it is worth
  const end = Date.now() + secs * 1000, T = P.T, stat = { tried: 0, ok: 0, from: p.T }, price = new Float64Array(P.nI), bad = new Set(), able = x => x.k === 'do' && x.u[0] !== 'sec' && x.u[0] !== 'empty' && (x.a === 'AGI' ? P.course : P.act(x.a)).combos?.length > 1 && (x.a === 'AGI' || P.act(x.a).kind !== 'combat')
  const pick = q => {      // the best variant of every block at these prices; what is never in stock is not looked at
    const N = q.genes.length, E = q.snap[N][1], most = new Float64Array(P.nI), by = new Map(); let next = -1; for (let k = N; k > 0; k--) { const it = q.snap[k][1].items; for (const i of SUP(P)) if (it[i] > most[i]) most[i] = it[i] }
    for (let k = 0; k < N; k++) {
      const x = q.genes[k], [t, st] = q.snap[k], D = q.snap[k + 1][0] - t; if (!able(x) || D < 60) continue; if (t >= next) { P.estimate(st); next = t + 0.08 * q.T }
      const a = x.a === 'AGI' ? P.course : P.tier(st, x.a); if (x.a === 'AGI' && !P.lap(st)) continue; const gear = P.gearFor(st, a, x.c || 0, x.u); let best = null, was = null
      for (let c = 0; c < a.combos.length; c++) {
        const z = a.combos[c], S = P.supplies(a, c), own = c === (x.c || 0); if (!own && (z.use.length || !S.every(i => most[i] > 10) || !z.reqs.every(r => P.has(E, r)) || bad.has(id(x, c)))) continue; const r = P.rec(st, a, c, gear), v = P.worth(a, r, x.u); if (!(v > 0)) continue
        let w = 1; for (const y of r.neg) { const i = r.it[y]; w -= r.iq[y] * (S.includes(i) ? price[i] : Math.min(1e6, P.mat[i] ? P.mat[i] * P.cg : P.unit(i))) } const y = [w / v * (1 + 1e-6 * S.length), c]; if (own) was = y; if (!best || y[0] < best[0]) best = y
      }
      if (best && was && best[1] !== was[1] && best[0] < was[0] * (1 - 5e-4)) { if (!by.has(a.skill)) by.set(a.skill, []); by.get(a.skill).push([x, { ...x, c: best[1], e: 1 }, D * (1 - best[0] / was[0])]) }
    } return [...by.values()].sort((a, b) => b.reduce((s, z) => s + z[2], 0) - a.reduce((s, z) => s + z[2], 0))
  }, id = (x, c) => x.a + x.u + '|' + c
  /* all of them at once, or one half after the other where that does not work */
  const put = l => {
    if (Date.now() > end) return; const m = new Map(l), q = P.clone(p); let k0 = -1; q.genes = q.genes.map((x, k) => { const y = m.get(x); if (y && k0 < 0) k0 = k; return y || x }); if (k0 < 0) return; stat.tried++
    if (P.repair(q, p.T * 1.01, k0, 60) && P.score(q) < P.score(p) + (calm ? 5 * l.length : -1e-3)) { stat.ok++; if (log) console.log('outfit', l.length, T.skills[P.act(l[0][0].a === 'AGI' ? 'AGI' : l[0][0].a).skill], ((q.T - p.T) / 3600).toFixed(2) + ' h'); p = q; found(p); return }
    if (l.length === 1) { bad.add(id(l[0][0], l[0][1].c)); if (log && l[0][2] > 1800) console.log('   not', l[0][0].a, P.act(l[0][0].a).combos[l[0][1].c].name, (l[0][2] / 3600).toFixed(1), q.why?.kind, T.items[q.why?.what]); return } const h = l.length >> 1; put(l.slice(0, h)); put(l.slice(h))
  }
  for (let r = 0; Date.now() < end; r++) {
    if (P.newest) p = P.newest(p); const L = pick(p), t = p.T; if (!L.length) break; for (const l of L) put(l); if (log) console.log('round', r, L.reduce((s, l) => s + l.length, 0), ((p.T - t) / 3600).toFixed(1) + ' h', 'tried', stat.tried)
    const E = p.snap[p.genes.length][1]; for (const i of SUP(P)) { let most = 0; for (const [, s] of p.snap) if (s.items[i] > most) most = s.items[i]; if (!(most > 0)) continue; if (E.items[i] < 0.02 * most) price[i] = Math.max(price[i] * 1.6, 0.002); else price[i] *= E.items[i] > 0.2 * most ? 0.5 : 0.85 } if (r > 3 && t - p.T < 60) break
  } return { p, stat }
}
/* Blocks for things and money make as much as the plan needed when they were put in. After a bigger change much of it may be left over at the end: all of them at once make that much less, the last ones first */
const tighten = (P, p, rounds = 3) => P.tighten(p, rounds)
/* slots of the bank. First the purchases go right before the block that does not fit any more, all that wait for it as one: money blocks in between keep what was spent earlier until now, so everything plays the same.
   Then other amounts: those that cost the least time over the whole plan (a few more at one of them may save the last one), or as few as the rule allows (P.cushion more than are needed) each time */
const shelves = (P, p) => { const q = shelve(P, p); return q === p ? p : P.strip(q) }
const shelve = (P, p) => {
  const pr = P.slotp, C = P.cushion, better = (q, r, by) => P.score(q) < P.score(r) - by; if (!p.genes.some(x => x.k === 'slots')) return p
  const asks = p => { const R = P.room(p), first = []; let M = p.snap[0][1].bank; const ask = p.genes.map((x, k) => { const s = p.snap[k][1]; return R[k] > 0 ? R[k] - P.slots(s) + s.bank : 0 }); ask.forEach((a, k) => { while (M < a) first[M++] = k }); return { ask, first, M } }      // first[b]: the block that no longer fits with b slots
  const place = (p, buy) => {      // buy: block -> slots bought before it
    const g = p.genes, G = [], b0 = p.snap[0][1].bank; let had = b0, got = b0; g.forEach((x, k) => {      // had, got: slots bought until now in the old and in the new plan
      const more = pr[had] - pr[got]; if (buy.has(k)) { const n = buy.get(k), d = pr[n] - pr[got] - more, y = G[G.length - 1]; if (n > got) { if (d && y && y.k === 'do' && y.u[0] === 'gp' && y.u[2] + d > 1) G[G.length - 1] = { ...y, u: ['gp', y.u[1], y.u[2] + d] }; G.push({ k: 'slots', n }); got = n } }
      if (x.k === 'slots') { had = Math.max(had, x.n); return } const e = pr[had] - pr[got]; G.push(e > 0 && x.k === 'do' && x.u[0] === 'gp' ? { ...x, u: ['gp', x.u[1], x.u[2] + e] } : x)
    }); return { ...P.clone(p), genes: G }
  }
  for (let i = 0, { ask } = asks(p); i < p.genes.length; i++) {      // i: the first purchase that no block has asked for yet
    const g = p.genes, b = p.snap[i][1].bank; if (g[i].k !== 'slots' || p.snap[i + 1][1].bank <= b) continue; let k = i; while (k < g.length && ask[k] <= b) k++; if (k === i + 1 && k < g.length) { i = k; continue }
    if (k === g.length) { let q = P.clone(p); q.genes = g.filter((x, j) => j < i || x.k !== 'slots'); if (P.repair(q, p.T * 1.0002 + 60, i, 12)) { q = P.tighten(q); if (!better(p, q, 1e-3)) p = q } break }      // nothing ever asks for them
    const l = []; for (let j = i; j < k; j++) { const e = pr[p.snap[j][1].bank] - pr[b], x = g[j]; if (x.k !== 'slots') l.push(e > 0 && x.k === 'do' && x.u[0] === 'gp' ? { ...x, u: ['gp', x.u[1], x.u[2] + e] } : x) }
    const q = P.clone(p); q.genes.splice(i, k - i, ...l, { k: 'slots', n: p.snap[k][1].bank }); if (P.repair(q, p.T * 1.0002 + 60, i, 12) && !better(p, q, 1)) { p = q; ask = asks(p).ask; i += l.length } else i = k
  }
  const a = asks(p); if (a.M <= p.snap[0][1].bank || !p.genes.some(x => x.k === 'slots')) return p
  const b0 = p.snap[0][1].bank, { ask, first, M } = a, was = P.priced(), rate = []; let z = null; for (let b = b0; b < M; b++) { const [t, s] = p.snap[first[b]]; if (!z || t > 1.2 * z[0] + 600) { P.estimate(s); z = [t, P.cg] } rate[b] = z[1] } P.priced(was)
  const V = [], next = []; for (let b = M - 1; b >= b0; b--) { V[b] = Infinity; const a = ask[first[b]] + C; for (let n = a; n <= Math.max(a, M); n++) { const v = (pr[n] - pr[b]) * rate[b] + (n < M ? V[n] : 0); if (v < V[b]) { V[b] = v; next[b] = n } } }
  const now = p.genes.filter(x => x.k === 'slots').map(x => x.n).join(), seen = new Set([now]); let best = p; for (const f of [b => next[b], b => ask[first[b]] + C]) {
    const buy = new Map(); for (let b = b0; b < M;) { const n = f(b); buy.set(first[b], n); b = n } const key = [...buy.values()].join(); if (seen.has(key)) continue; seen.add(key)
    let q = place(p, buy); if (!P.repair(q, p.T * 1.03 + 1800, 0, 300)) continue; q = P.tighten(q); if (better(q, best, 1e-3)) best = q
  } return best
}
/* A stretch of the plan goes to another place: tablets, potions, money and upgrades help everything that comes after them. What is missing there is made first, what is done already falls away */
const shift = (P, p, secs, found = p => P.publish?.(p), log = process.env.LOG) => {
  const end = Date.now() + secs * 1000, T = P.T, R = P.rng, stat = { tried: 0, ok: 0, from: p.T }, HERB = T.skills.indexOf('melvorD:Herblore'), of = x => x.k !== 'do' ? -1 : x.a === 'AGI' ? P.AGI : P.act(x.a).kind === 'combat' ? -2 : P.act(x.a).skill
  while (Date.now() < end) {
    if (P.newest) p = P.newest(p); const g = p.genes, at = t => { let lo = 0, hi = g.length; while (lo < hi) { const m = (lo + hi) >> 1; if (p.snap[m][0] < t) lo = m + 1; else hi = m } return lo }, only = R.next() < 0.6 ? R.of([P.SUM, P.SUM, HERB, HERB, P.AGI, T.skills.indexOf('melvorD:Astrology')]) : null
    let i = at(R.next() * p.T); if (only !== null) { const l = []; g.forEach((x, k) => { if (of(x) === only && p.snap[k + 1][0] - p.snap[k][0] > 3600) l.push(k) }); if (l.length) i = R.of(l) } if (i >= g.length) continue
    const s = of(g[i]), slack = R.next() < 0.5 ? 0 : 10 ** (2 + 3 * R.next()); let j = i + 1, i0 = i; const fits = k => of(g[k]) === s || p.snap[k + 1][0] - p.snap[k][0] < slack, lim = 3600 * 10 ** (0.5 + 2 * R.next())      // the blocks around it of the same skill, with the short ones between them
    while (j < g.length && fits(j) && p.snap[j + 1][0] - p.snap[i0][0] < lim) j++; while (i0 > 0 && fits(i0 - 1) && p.snap[j][0] - p.snap[i0 - 1][0] < lim) i0--; if (j - i0 > 0.5 * g.length) continue
    const t0 = p.snap[i0][0], k = at(R.next() < 0.75 ? t0 * R.next() : p.snap[j][0] + (p.T - p.snap[j][0]) * R.next()); if (k >= i0 && k <= j) continue
    let q = P.clone(p); const l = q.genes.splice(i0, j - i0), d = k > j ? k - l.length : k; q.genes.splice(d, 0, ...l); stat.tried++; const c0 = Date.now(), ok = P.repair(q, p.T * 1.06, Math.min(i0, d), 80); const t1 = q.T; if (ok) q = tighten(P, q); if (log > 1 || log && ok && q.T < p.T - 60) console.log('shift', s < 0 ? s : T.skills[s], l.length, 'blocks', ((p.snap[j][0] - t0) / 3600).toFixed(1), 'h from', (t0 / 3600).toFixed(0), 'to', (p.snap[k][0] / 3600).toFixed(0), ok ? ((t1 - p.T) / 3600).toFixed(2) + ' -> ' + ((q.T - p.T) / 3600).toFixed(2) + ' h' : q.why?.kind, Date.now() - c0, 'ms')
    if (ok && P.score(q) < P.score(p) - 1e-3) { stat.ok++; p = q; found(p) }
  } return { p, stat }
}
/* What goes much faster later in the plan (tools, gear, levels, constellations) waits for it: the whole block or its last half goes to where it takes less time. The blocks in between keep their share of the pool, goods wait at most until
   somebody needs them, and what else was needed in between is made anew */
const later = (P, p, secs, found = p => P.publish?.(p), log = process.env.LOG) => {
  const end = Date.now() + secs * 1000, T = P.T, stat = { tried: 0, ok: 0, from: p.T }, done = new Map(), tag = x => x.a + '|' + x.u[0] + x.u[1]
  const list = p => {      // [seconds saved, gene, part of it, gene it goes in front of]
    const N = p.genes.length, at = [], out = []; let next = 0; for (let j = 1; j < N; j++) if (p.snap[j][0] >= next) { at.push([j, P.copy(p.snap[j][1])]); next = p.snap[j][0] + p.T / 50 }
    p.genes.forEach((x, k) => {
      const [t, st] = p.snap[k], D = p.snap[k + 1][0] - t; if (x.k !== 'do' || D < 1200 || x.h || x.a === 'AGI' || !['mxp', 'pool', 'have', 'xp'].includes(x.u[0])) return; const a0 = P.tier(st, x.a); if (a0.kind === 'combat' || a0.kind === 'agility') return
      const val = s => { const a = P.tier(s, x.a); return P.worth(a, P.rec(s, a, x.c || 0, P.gearFor(s, a, x.c || 0, x.u)), x.u) }, v0 = val(p.snap[k + 1][1]); if (!(v0 > 0)) return      // (at the levels the block itself has reached: only what others bring counts)
      for (const f of [1, 0.5]) {
        let to = N; if (x.u[0] === 'have') { const i = x.u[1], q = f * (p.snap[k + 1][1].items[i] - st.items[i]); to = k + 1; while (to < N && p.snap[to + 1][1].items[i] >= q) to++ }
        const g = at.filter(z => z[0] > k + 1 && z[0] <= to).map(z => [f * D * (1 - v0 / val(z[1])), z[0]]), top = g.reduce((s, z) => Math.max(s, z[0]), 0); if (top < 120) continue; const near = g.find(z => z[0] > 0.6 * top), best = g.find(z => z[0] > 0.97 * top); out.push([near[0], x, f, p.genes[near[1]]]); if (best !== near) out.push([best[0], x, f, p.genes[best[1]]])
      }
    }); for (const z of out) z.push(z[0] * luck(P)); return out.sort((a, b) => b[4] - a[4])
  }
  let l = list(p), n = 0; while (Date.now() < end) {
    if (P.newest) { const q = P.newest(p); if (q !== p) { p = q; l = list(p); n = 0 } }
    while (n < l.length && (done.get(tag(l[n][1]) + l[n][2]) || 0) > 1) n++; if (n >= l.length) break; const [w, x, f, y] = l[n++], k = p.genes.indexOf(x), j = p.genes.indexOf(y), id = tag(x) + f; if (k < 0 || j <= k + 1) continue; done.set(id, (done.get(id) || 0) + 1)
    const q = P.clone(p), A = p.snap[k][1], B = p.snap[k + 1][1], J = p.snap[j][1], s = P.act(x.a).skill, u = x.u[0], own = P.masteries(s) ? f * (P.owed(A, s) - P.owed(B, s)) : 0, part = (a, b) => a + (b - a) * (1 - f); let z = x
    if (u === 'pool') z = { ...x, u: ['pool', s, P.owed(J, s)] }; else if (u === 'have') z = { ...x, u: ['have', x.u[1], J.items[x.u[1]]] }
    for (let i = k + 1; i < j; i++) { const o = q.genes[i]; if (own > 0 && o.k === 'do' && o.u[0] === 'pool' && o.u[1] === s) q.genes[i] = { ...o, u: ['pool', s, o.u[2] + own] } }
    q.genes.splice(j, 0, z); if (f === 1) q.genes.splice(k, 1); else q.genes[k] = { ...x, u: [u, x.u[1], u === 'pool' ? part(P.owed(A, s), P.owed(B, s)) : u === 'mxp' ? part(A.mxp[x.u[1]], B.mxp[x.u[1]]) : u === 'xp' ? part(A.xp[x.u[1]], B.xp[x.u[1]]) : part(A.items[x.u[1]], B.items[x.u[1]])] }
    stat.tried++; const c0 = Date.now(), due = P.due; P.due = Math.min(end + 2000, c0 + 4000); const ok = P.repair(q, p.T * 1.001, k, 60); P.due = due; if (log > 1 || log && ok && q.T < p.T - 60) console.log('later', k, '->', j, `(${(p.snap[k][0] / 3600).toFixed(0)} -> ${(p.snap[j][0] / 3600).toFixed(0)} h)`, x.a, u, f, `hoped ${(w / 3600).toFixed(1)} h`, ok ? ((q.T - p.T) / 3600).toFixed(2) + ' h' : q.why?.kind + ' ' + (T.items[q.why?.what] || q.why?.what), Date.now() - c0, 'ms')
    if (ok && P.score(q) < P.score(p) - 1e-3) { stat.ok++; p = q; done.delete(id); found(p); l = list(p); n = 0 }
  } return { p, stat }
}
/* slayer coins that nothing asks for any more buy bundles of supplies: first what the money blocks would have to earn (from the first one on), then what single blocks make or gather. All at once, and one by one where that does not fit */
const coins = (P, p, secs, found = p => P.publish?.(p)) => {
  const end = Date.now() + secs * 1000, T = P.T, C = T.coins, stat = { tried: 0, ok: 0, from: p.T }; if (!P.wares.length) return { p, stat }
  const cost = i => P.shop.get(i)[4][0][1], worth = i => P.packs.get(i).reduce((s, [j, q]) => s + q * P.sell[j], 0), can = (st, i) => P.shop.get(i)[3].every(z => P.has(st, z))
  const list = (p, sale) => {      // [block, bundle, how many] for this plan
    const n = p.genes.length, at = p.snap.map(z => z[1].items[C] - (sale ? z[1].hold[C] : 0)), out = []; let min = at.slice(); for (let k = n - 1; k >= 0; k--) min[k] = Math.min(min[k], min[k + 1])
    p.genes.forEach((x, k) => {
      if (x.k !== 'do' || min[k] < 1000) return; const s = p.snap[k][1]; let i = -1, m = 0
      if (sale) { if (x.u[0] !== 'gp') return; for (const j of P.wares) if (can(s, j) && cost(j) <= min[k] && (i < 0 || worth(j) / cost(j) > worth(i) / cost(i))) i = j; if (i >= 0) m = Math.min(Math.floor(min[k] / cost(i)), Math.ceil((x.u[2] - P.funds(s)) / worth(i))) }
      else { if (x.u[0] !== 'have') return; const l = P.bundles(x.u[1]).filter(z => P.wares.includes(z[0]) && can(s, z[0]) && cost(z[0]) <= min[k]).sort((a, b) => cost(a[0]) / a[1] - cost(b[0]) / b[1])[0]; if (!l) return; i = l[0]; m = Math.min(Math.floor(min[k] / cost(i)), Math.ceil((x.u[2] - s.items[x.u[1]]) / l[1])) }
      if (i < 0 || !(m > 0)) return; out.push([k, i, m]); const c = m * cost(i); for (let j = k; j <= n; j++) min[j] -= c; for (let j = k - 1; j >= 0; j--) min[j] = Math.min(min[j], min[j + 1])
    }); return out
  }
  const put = (p, l, sale) => { const g = [], more = new Map(); let z = 0; p.genes.forEach((x, k) => { while (z < l.length && l[z][0] === k) { const [, i, m] = l[z++], b = Math.round(p.snap[k][1].items[i]) + (more.get(i) || 0) + m; more.set(i, (more.get(i) || 0) + m); g.push({ k: 'item', i, n: b, ...(sale ? { s: 1 } : {}) }) } g.push(x.k === 'item' && more.has(x.i) && P.packs.has(x.i) ? { ...x, n: (x.n || 1) + more.get(x.i) } : x) }); return P.plan(g) }
  for (const sale of [1, 0]) for (let r = 0; r < 4 && Date.now() < end; r++) {
    const l = list(p, sale); if (!l.length) break; const go = l => { stat.tried++; const q = put(p, l, sale); if (!P.repair(q, p.T, 0, 60) || !(P.score(q) < P.score(p) - 1e-3)) return false; p = q; stat.ok++; found(p); return true }
    if (go(l)) continue; let any = 0; for (const z of l.sort((a, b) => b[2] * cost(b[1]) - a[2] * cost(a[1])).slice(0, 12)) if (Date.now() < end && go([z])) { any = 1; break } if (!any) break
  }
  const seen = new Set(), key = x => x.a + '|' + (x.c || 0) + '|' + x.u      // fights in which prayer points cost nothing any more, because the bones come in bundles: with the prayers that are best then
  while (Date.now() < end) {
    const n = p.genes.length; let min = Infinity, b = null, t0 = 900; for (let k = n; k >= 0; k--) { min = Math.min(min, p.snap[k][1].items[C]); const x = p.genes[k]; if (!x || x.k !== 'do' || x.a === 'AGI' || P.act(x.a).kind !== 'combat' || !['xp', 'have', 'sec'].includes(x.u[0]) || seen.has(key(x))) continue; const s = p.snap[k][1], t = p.snap[k + 1][0] - p.snap[k][0]; if (t > t0 && [...P.packs.keys()].some(i => can(s, i) && 5 * cost(i) <= min)) { b = k; t0 = t } } if (b === null) break
    const x = p.genes[b], s = p.snap[b][1]; seen.add(key(x)); P.estimate(s); P.cb = Math.min(P.cb, 1e-4); const a = P.act(x.a), a9 = x.u[0] === 'sec' ? P.fightsOf({ st: s, lvA: P.levels(s), eq: P.worn(s), acts: new Map(), kits: { melee: [[P.worn(s), P.worn(s).k, []]] }, extra: {} }, a).map(z => [a, z[1] / Math.max(1e-12, P.worth(a, z[0], x.u)), z[2], z[3]]) : P.src(s, x.u[0] === 'xp' ? 'xp' : 'item', x.u[1]), l = a9.filter(z => z[0].kind === 'combat' && z[2].every(q => P.has(s, q))).sort((y, z) => y[1] - z[1]).slice(0, 4)
    for (const z of l) { if (z[0].key === x.a && (z[3] || 0) === (x.c || 0) || Date.now() > end) continue; const q = P.clone(p); q.genes[b] = { ...P.do(z, x.u), ...(x.h ? { h: 1 } : {}) }; stat.tried++; if (P.repair(q, p.T, b, 60) && P.score(q) < P.score(p) - 1e-3) { stat.ok++; p = q; found(p); break } }
  } return { p, stat }
}
/* Changes that spare food or make some on the side: the food is gathered long before, so what is spared only shows once less of it is gathered. The longest blocks first; change gives the blocks for block b, or null */
const spare = (P, p, secs, found, is, change) => {
  const end = Date.now() + secs * 1000, stat = { tried: 0, ok: 0, from: p.T }, seen = new Set(), key = x => x.a + '|' + (x.c || 0) + '|' + x.u
  while (Date.now() < end) {
    let b = -1, t0 = 0; p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI' || !is(P.act(x.a)) || seen.has(key(x))) return; const t = p.snap[k + 1][0] - p.snap[k][0]; if (!(t > 600)) return; const z = t * luck(P); if (z > t0) { t0 = z; b = k } }); if (b < 0) break
    seen.add(key(p.genes[b])); const w = change(p, b); if (!w) continue; const q = P.clone(p); q.genes.splice(b, 1, ...w); stat.tried++; if (!P.repair(q, p.T * 1.01 + 600, b, 60)) continue
    const r = tighten(P, q); if (P.score(r) < P.score(p) - 1e-3) { stat.ok++; p = r; found(p) }
  } return { p, stat }
}
/* what the gear of a block is chosen for (planner.js fit): tried for all blocks of the same action at once, those first where materials and by-products promise the most */
const looks = (P, p, secs, found = p => P.publish?.(p)) => {
  const end = Date.now() + secs * 1000, stat = { tried: 0, ok: 0, from: p.T }, seen = new Set(), name = (x, w) => x.a + '|' + (x.c || 0) + '|' + x.u[0] + '|' + (x.w || 0) + '>' + w
  while (Date.now() < end) {
    const L = new Map(); for (let k = 0; k < p.genes.length; k++) {
      const x = p.genes[k], t = p.snap[k + 1][0] - p.snap[k][0]; if (x.k !== 'do' || x.a === 'AGI' || t < 30 || P.act(x.a).kind === 'combat') continue; const s = p.snap[k][1], a = P.tier(s, x.a), c = x.c || 0; if (!a.gear.length) continue
      const b0 = P.rec(s, a, c, []), of = w => { P.garb = w; const g = P.gearFor(s, a, c, x.u); P.garb = 0; return g }, g0 = of(x.w || 0), i0 = g0.map(z => z[0]).join(), val = (g, w) => { P.garb = w; const v = P.fit(a, P.rec(s, a, c, g), x.u, b0); P.garb = 0; return v }
      for (const w of [0, 1, 2, 3]) { if (w === (x.w || 0) || w === 2 && !(x.u[0] === 'xp' && a.m >= 0)) continue; const n = name(x, w); if (seen.has(n)) continue; const g = of(w); if (g.map(z => z[0]).join() === i0) continue; const m = w === 2 ? 2 : 1, v0 = val(g0, m), v = val(g, m); let z = L.get(n); if (!z) L.set(n, z = [0, [], w]); z[1].push(k); if (v > 0) z[0] += t * (w === 2 ? 0.3 : 1) * (1 - v0 / v) }
    }
    for (const z of L.values()) z[3] = z[0] * luck(P); const l = [...L].sort((a, b) => b[1][3] - a[1][3]); if (!l.length) break; let better = false
    for (const [n, [d, ks, w]] of l) {
      if (Date.now() > end || better && P.rng.next() < 0.2) break; seen.add(n); const q = P.clone(p); let first = -1; for (const k of ks) { const { w: _, ...y } = q.genes[k] || {}; if (y.k !== 'do' || y !== y) continue; if (first < 0) first = k; q.genes[k] = w ? { ...y, w } : y }
      stat.tried++; if (!P.repair(q, p.T * 1.01 + 600, first, 60)) continue; const r = tighten(P, q); if (process.env.LOG) console.log(n, ks.length, 'blocks, hoped for', (d / 3600).toFixed(2), 'h, got', ((p.T - r.T) / 3600).toFixed(2)); if (P.score(r) < P.score(p) - 1e-3) { stat.ok++; p = r; found(p); better = true; break }
    } if (!better) break
  } return { p, stat }
}
/* armour, prayers and potions for thieves, and dishes for the other places of the kitchen */
const forgo = (P, p, secs, found = p => P.publish?.(p)) => P.forgo(p, secs, found)
const guards = (P, p, secs, found = p => P.publish?.(p)) => spare(P, p, secs, found, a => a.hit > 0, (p, b) => P.guard(p, b))
const kitchen = (P, p, secs, found = p => P.publish?.(p)) => spare(P, p, secs, found, a => a.kind === 'cooking', (p, b) => { const w = P.aside(p, b), { sd, ...x } = p.genes[b]; return w && [...w.buy, w.sd ? { ...x, sd: w.sd } : x] })
const SUP = P => P.sup_ ||= [...new Set([...P.T.acts, P.course].flatMap(a => a.kind === 'combat' || !a.combos ? [] : a.combos.flatMap(z => [...z.tabs.map(q => q[0]), ...z.cons.map(q => q[0]), ...(z.pot ? [z.pot[0]] : [])])))]
module.exports = { shelves, aims, coins, guards, forgo, kitchen, looks, tighten, shift, later, outfit, share, trim, rotate, steady, spread, rungs, ladder, invest, loosen, equip }
if (require.main === module) {
  const { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js'), D = process.env.PLANS || path.join(__dirname, '../runs/plans'), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T)
  const g = process.argv[2] || 'all99m', secs = +process.argv[3] || 60, P = new Search(T, T.goals[g], +process.argv[4] || 1 + Date.now() % 1e6), f = path.join(D, g + '.json'), load = () => JSON.parse(fs.readFileSync(f)), d = load(); let p = P.plan(d.genes.map(x => C.from(x)))
  P.start_ = P.root(); P.start_.old = P.start_.items.slice(); if (!P.repair(p, Infinity, 0, 60)) { console.log(g, 'not playable'); process.exit(1) }
  share(P, C, g, D, modelOf(T.goals[g])); p = loosen(P, p); const v = process.env.INVEST === '0' ? { p, stat: { list: [], tried: 0 } } : invest(P, p, secs / 2), c = trim(P, v.p, secs / 4), o = rotate(P, c.p, secs / 4), w = guards(P, o.p, secs / 6), z = kitchen(P, w.p, secs / 8), y = coins(P, z.p, secs / 4), e = process.env.EQUIP ? equip(P, y.p, secs / 4) : { p: y.p, stat: { list: [] } }, r = spread(P, e.p, secs / 2), q = P.plan(r.p.genes); if (!P.repair(q, Infinity, 0, 60)) { console.log(g, 'not repeatable'); process.exit(1) }
  P.publish(q)
  if (e.stat.list.length) console.log('   equipment', e.stat.list.join(', '), 'of', e.stat.tried)
  if (c.stat.ok) console.log('   less gathered', ((c.stat.from - c.p.T) / 3600).toFixed(1), 'h')
  if (w.stat.ok) console.log('   thieves spare food', w.stat.ok, 'of', w.stat.tried, ((w.stat.from - w.p.T) / 3600).toFixed(1), 'h')
  if (z.stat.ok) console.log('   dishes on the side', z.stat.ok, 'of', z.stat.tried, ((z.stat.from - z.p.T) / 3600).toFixed(1), 'h')
  if (y.stat.ok) console.log('   slayer coins', y.stat.ok, 'of', y.stat.tried)
  if (o.stat.ok) console.log('   obstacles', o.stat.ok, 'of', o.stat.tried)
  if (v.stat.list.length) console.log('  ', v.stat.list.join(', '), 'of', v.stat.tried)
  console.log(new Date().toISOString().slice(11, 19), 'spread', g, `${(p.T / 3600).toFixed(1)} -> ${(r.stat.from / 3600).toFixed(1)} -> ${(q.T / 3600).toFixed(1)} h, ${r.stat.ok} of ${r.stat.tried} changes`, Object.entries(r.stat).filter(z => z[1].length).map(z => `${z[0]} ${z[1][0]}x ${z[1][1].toFixed(1)} h`).join(', '))
}
