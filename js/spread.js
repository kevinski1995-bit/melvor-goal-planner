'use strict'
/* Masteries at 99: which ones are trained directly and which ones the mastery pool pays for.   node spread.js <goal> [seconds] [seed]
   A trained action earns mastery for itself AND for the pool, an action that is at 99 already only for the pool. So a skill that ends with one long block for the pool usually has masteries that are
   cheaper to train directly, as long as their ingredients are cheap. The search changes one block at a time and rarely finds this; here every mastery is tried: trained before the long pool block, or left to the pool. */
const X99 = 13034431, fs = require('fs'), path = require('path')
/* several searches on the same goal, one stored plan: what one of them finds is stored at once, and the others go on from there with their next try. Without this each one works alone and only the best result is kept */
const share = (P, C, g, D, model) => {
  const f = path.join(D, g + '.json'), load = () => { try { return JSON.parse(fs.readFileSync(f)) } catch { return null } }, when = () => { try { return fs.statSync(f).mtimeMs } catch { return 0 } }; let seen = 0, base = Infinity
  P.newest = p => { const t = when(); if (t === seen) return p; seen = t; const d = load(); if (!d || d.model !== model || d.seconds >= Math.min(p.T, base) - 1) return p; base = d.seconds; let q; try { q = P.plan(d.genes.map(x => C.from(x))) } catch { return p } return P.repair(q, Infinity, 0, 60) && q.T < p.T ? q : p }
  P.publish = p => {      // only what also holds when it is played from the start
    const q = P.plan(p.genes.slice()); if (!P.repair(q, Infinity, 0, 60)) return false; const d = load(); if (d && d.model === model && q.T >= d.seconds - 1e-6) return false; const t = f + '.tmp' + process.pid
    fs.writeFileSync(t, JSON.stringify({ goal: g, seconds: q.T, genes: q.genes.map(x => C.to(x)), events: C.events(P, q), by: 'js', model, time: new Date().toISOString() })); for (let n = 0; ; n++) try { fs.renameSync(t, f); break } catch (e) { if (n > 20) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200) }; seen = when(); base = q.T; return true
  }
}
/* blocks up to an amount of experience beyond level 99 become blocks up to what the masteries still need: then a change earlier in the plan (another mastery trained, a new upgrade) makes them shorter or longer as it should */
const loosen = (P, p) => {
  if (!P.goal.mxp.length) return p; const top = p.T * 1.01, turn = (x, k) => { if (x.k !== 'do' || x.u[0] !== 'xp' || x.u[1] === P.AGI || !(x.u[2] > X99) || !P.masteries(x.u[1])) return x; const s = p.snap[k + 1][1], R = P.unmastered(s, x.u[1]) - s.pool[x.u[1]]; return { ...x, u: ['pool', x.u[1], Math.max(0, R)] } }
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
/* upgrades that are missing or bought too late: what each one would save in the rest of the whole plan, measured on a sample of blocks (no block alone is long enough to pay for the dear ones) */
const invest = (P, p, secs, found = p => P.publish?.(p)) => {
  const end = Date.now() + secs * 1000, T = P.T, R = P.rng, stat = { tried: 0, ok: 0, from: p.T, list: [] }, failed = new Map(), name = g => g < T.boosts.length ? T.boosts[g].key : T.items[g - T.boosts.length]
  while (Date.now() < end) {
    if (P.newest) p = P.newest(p)
    const L = []; let sum = 0; p.genes.forEach((x, k) => { const t = p.snap[k + 1][0] - p.snap[k][0]; if (x.k === 'do' && x.a !== 'AGI' && t > 60) { sum += t; L.push([k, t]) } }); if (!L.length) break
    const n = Math.min(48, L.length), step = sum / n, S = []; let at = R.next() * step, acc = 0; for (const [k, t] of L) { acc += t; let c = 0; while (at < acc) { c++; at += step } if (c) S.push([k, t, c * step / t]) }      // long blocks are certainly in it, each stands for the time around it
    const save = new Map(); let late = false
    S.forEach(([k, t, w], i) => {
      if (Date.now() > end) { late = true; return } const s0 = p.snap[k][1], play = g => { const s = P.copy(s0); if (g >= 0) s.own[g] = 1; try { return P.play(s, 0, p.genes[k], k, Infinity, null) } catch { return Infinity } }, base = play(-1); if (!(base < Infinity)) return
      T.boosts.forEach((b, g) => { if (!b.ok || s0.own[g] || P.noBuy?.[g]) return; const d = base - play(g); if (d > 1) { if (!save.has(g)) save.set(g, new Float64Array(S.length)); save.get(g)[i] = d * w } })
    }); if (late) break
    let c = []; const prices = new Map(), price = (g, i) => { if (!prices.has(i)) { P.estimate(p.snap[S[i][0]][1]); prices.set(i, [...T.boosts.map((_, h) => P.price(h)), ...T.items.map((_, j) => P.unit(j))]) } return prices.get(i)[g] }
    for (const [g, a] of save) { let s = 0, best = 0, i0 = 0; for (let i = S.length - 1; i >= 0; i--) { s += a[i]; if (s > best) { best = s; i0 = i } } if (best > 300) c.push([best, g, i0]) }
    c = c.map(([d, g, i]) => [d - Math.min(1e12, price(g, i - i % 12)), d, g, i]).filter(z => (failed.get(z[2]) || 0) < 3).sort((x, y) => y[0] - x[0]).slice(0, 12); if (!c.length) break; let better = 0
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
  { const q = P.plan(p.genes.map((x, k) => { if (x.k !== 'do' || x.a !== 'AGI' || x.u[0] !== 'sec' || p.snap[k + 1][0] - p.snap[k][0] < 1e4) return x; const s = p.snap[k + 1][1]; return { ...x, u: ['pool', A, Math.max(0, P.unmastered(s, A) - s.pool[A])] } })); if (P.repair(q, p.T * 1.003, 0, 60)) p = q }
  let priced = null
  while (Date.now() < end) {
    if (P.newest) p = P.newest(p)
    const L = []; p.genes.forEach((x, k) => { if (x.k === 'do' && x.a === 'AGI') { const t = p.snap[k + 1][0] - p.snap[k][0]; if (t > 3600) L.push([k, t]) } }); if (!L.length) break
    let w = R.next() * L.reduce((s, z) => s + z[1], 0), z = L[0]; for (z of L) if ((w -= z[1]) < 0) break; const [k] = z, a = p.snap[k][1], b = p.snap[k + 1][1]; if (priced !== p.genes[k]) { P.estimate(a); priced = p.genes[k] }
    const c = []; mark.forEach((m, g) => { if (m < 0 || !a.own[g]) return; const full = a.mxp[m] >= X99 - 1; for (const h of T.obst[slot(g)] || []) if (h !== g && T.boosts[h].ok && !P.noBuy?.[h] && a.mxp[mark[h]] < X99 - 1) { const id = g + '>' + h + (full ? '' : '.'), n = dull.get(id) || 0, pr = P.price(h); if (pr < 1e6) c.push([(b.mxp[m] >= X99 - 1 ? 1 : 0.2) / (1 + n * 3) / (3e4 + pr), g, h, m, full, id]) } }); if (!c.length) { p.genes.length && dull.size > 500 && dull.clear(); if (L.length < 2) break; continue }
    let u = R.next() * c.reduce((s, x) => s + x[0], 0), t = c[0]; for (t of c) if ((u -= t[0]) < 0) break; const [, g, h, m, full, id] = t, q = P.clone(p); q.genes.splice(k, 0, ...(full ? [] : [{ k: 'do', a: 'AGI', c: 0, u: ['mxp', m, X99] }]), { k: 'buy', g: h }); stat.tried++
    const ok = P.repair(q, p.T * 1.02, k, 60); if (process.env.LOG) console.log('rotate', k, T.boosts[g].key, '->', T.boosts[h].key, full ? '' : 'at 99', 'price', (P.price(h) / 3600).toFixed(1), ok ? ((q.T - p.T) / 3600).toFixed(1) + ' h' : q.why?.kind); dull.set(id, (dull.get(id) || 0) + 1)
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
      let low = Infinity; for (let j = k + 1; j < p.snap.length; j++) low = Math.min(low, p.snap[j][1].items[i]); const f = Math.min(1, (low - (P.goal.keep?.[i] || (P.keep?.[i] > 0 ? 1 : 0))) / (q - q0)); if (f > 0.01 && (!b || f * t > b[0])) b = [f * t, k, x, q - f * (q - q0)]
    }); if (!b) break; const [w, k, x, q1] = b, y = { ...x, u: ['have', x.u[1], q1 * (1 + 1e-9)] }; done.add(id(x)); let q = null, ok = false, top = p.T; for (const f of w > 36000 ? [1, 0.6, 0.3] : [1]) { const v = P.clone(p); v.genes[k] = f < 1 ? { ...x, u: ['have', x.u[1], q1 + (p.snap[k + 1][1].items[x.u[1]] - q1) * (1 - f)] } : y; stat.tried++; const o = P.repair(v, top, k, w > 36000 ? 400 : 40); if (o || !q) q = v; if (o) { ok = true; top = v.T } }
    if (process.env.LOG) console.log('trim', k, x.a, T.items[x.u[1]], (w / 3600).toFixed(1), 'h too much', ok ? ((q.T - p.T) / 3600).toFixed(1) + ' h' : q.why?.kind); if (ok && P.score(q) < P.score(p) - 1e-3) { stat.ok++; p = q; found(p) }
  }
  return { p, stat }
}
module.exports = { share, trim, rotate, steady, spread, invest, loosen, equip }
if (require.main === module) {
  const { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js'), D = process.env.PLANS || path.join(__dirname, '../runs/plans'), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T)
  const g = process.argv[2] || 'all99m', secs = +process.argv[3] || 60, P = new Search(T, T.goals[g], +process.argv[4] || 1 + Date.now() % 1e6), f = path.join(D, g + '.json'), load = () => JSON.parse(fs.readFileSync(f)), d = load(); let p = P.plan(d.genes.map(x => C.from(x)))
  P.start_ = P.root(); if (!P.repair(p, Infinity, 0, 60)) { console.log(g, 'not playable'); process.exit(1) }
  share(P, C, g, D, modelOf(T.goals[g])); p = loosen(P, p); const v = process.env.INVEST === '0' ? { p, stat: { list: [], tried: 0 } } : invest(P, p, secs / 2), c = trim(P, v.p, secs / 4), o = rotate(P, c.p, secs / 4), e = process.env.EQUIP ? equip(P, o.p, secs / 4) : { p: o.p, stat: { list: [] } }, r = spread(P, e.p, secs / 2), q = P.plan(r.p.genes); if (!P.repair(q, Infinity, 0, 60)) { console.log(g, 'not repeatable'); process.exit(1) }
  P.publish(q)
  if (e.stat.list.length) console.log('   equipment', e.stat.list.join(', '), 'of', e.stat.tried)
  if (c.stat.ok) console.log('   less gathered', ((c.stat.from - c.p.T) / 3600).toFixed(1), 'h')
  if (o.stat.ok) console.log('   obstacles', o.stat.ok, 'of', o.stat.tried)
  if (v.stat.list.length) console.log('  ', v.stat.list.join(', '), 'of', v.stat.tried)
  console.log(new Date().toISOString().slice(11, 19), 'spread', g, `${(p.T / 3600).toFixed(1)} -> ${(r.stat.from / 3600).toFixed(1)} -> ${(q.T / 3600).toFixed(1)} h, ${r.stat.ok} of ${r.stat.tried} changes`, Object.entries(r.stat).filter(z => z[1].length).map(z => `${z[0]} ${z[1][0]}x ${z[1][1].toFixed(1)} h`).join(', '))
}
