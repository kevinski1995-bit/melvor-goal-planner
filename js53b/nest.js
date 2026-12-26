'use strict'
/* A goal never takes longer than a plan for something else that reaches it on the way. Looks through the stored plans of all other goals for the ones that get there soon, cuts them off there and leaves out what this goal does not need.
   node nest.js goal,goal.. [seconds per goal] [seed]      a goal can also be an item (melvorF:Diamond_Bolts); better plans of stored goals go to runs/plans (env OUT: into that folder) */
const { LEVELS } = require('./convert.js'), kept = new Map()      // kept: name -> [seconds of the plan, its way]
/* where the stored plans come from: { names(), read(name) -> plan, info(name) -> { seconds, model, way } }. On a disk: runs/plans (env PLANS); in the game: what comes with the mod */
const disk = () => {
  const fs = require('fs'), path = require('path'), D = process.env.PLANS || path.join(__dirname, '../runs/plans'), read = g => { try { return JSON.parse(fs.readFileSync(path.join(D, g + '.json'))) } catch { return null } }
  const info = g => { let t; try { t = fs.statSync(path.join(D, g + '.json')).mtimeMs } catch { return null } const old = seen.get(D + g); if (old && old.t === t) return old; const d = read(g); if (!d) return null; const z = { t, seconds: d.seconds, model: d.model, way: d.way }; seen.set(D + g, z); return z }
  return { D, read, info, names: () => fs.readdirSync(D).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)) }
}, seen = new Map()
const at = (w, G, P) => { let t = 0; if (G.mxp.length || G.gp || G.buy.length || G.lost.length) return Infinity; for (const [s, x] of G.xp) { const k = LEVELS.findIndex(L => P.X(L) >= x - 1); if (k < 0 || !(w.xp[s][k] >= 0)) return Infinity; t = Math.max(t, w.xp[s][k]) } for (const [i, q] of G.items) { if (q !== 1 || !(w.items[i] >= 0)) return Infinity; t = Math.max(t, w.items[i]) } return t }
/* the plans that reach the goal within `far` times `T` seconds, soonest first: [[seconds, name]] Plans of the model before count, too: right after a change most of them are not made over yet, and the repair makes them fit */
function reach(P, T, C, g, limit, model, shelf) {
  const { Search } = require('./search.js'), G = T.goals[g], out = []
  for (const h of shelf.names()) {
    if (h === g || !T.goals[h]) continue; const d = shelf.info(h); if (!d || Math.floor(d.model) < Math.floor(model) - 1) continue; let w = d.way; if (!w || !w.at) { const old = kept.get(h); if (old && old[0] === d.seconds) w = old[1]; else { try { const Q = new Search(T, T.goals[h], 1), q = Q.plan(shelf.read(h).genes.map(x => C.from(x))); Q.simulate(q); w = C.way(Q, q) } catch { w = { xp: T.skills.map(() => []), items: {} } } kept.set(h, [d.seconds, w]) } }
    const t = at(w, G, P); if (t < limit) out.push([t, h])
  } return out.sort((a, b) => a[0] - b[0])
}
/* plans that do not get there but do much of the training on the way, for goals of any kind. p = some plan for the goal: its experience at the end tells what is needed, its blocks what every skill costs without help. A stored plan is followed until the moment
   from which on the rest (at the costs of p) is shortest: [[seconds until then + rest, name, 0, seconds until then]], best first */
function starts(P, T, g, p, limit, model, shelf) {
  const N = p.genes.length, e = p.snap[N][1], b = P.start_, nS = T.skills.length, cost = new Float64Array(nS), out = [], X = LEVELS.map(L => P.X(L)); let all = 0
  p.genes.forEach((x, k) => { if (x.k !== 'do') return; const s = x.u[0] === 'xp' ? x.u[1] : x.a === 'AGI' ? P.AGI : P.act(x.a).skill, d = p.snap[k + 1][0] - p.snap[k][0], u = x.u[0]; if (u === 'xp' || u === 'goal' || p.snap[k + 1][1].xp[s] > 1.1 * p.snap[k][1].xp[s]) { cost[s] += d; all += d } }); if (!(all > 0)) return out
  const some = b.xp.some((x, s) => x > 1 && s !== P.HP); const need = []; for (let s = 0; s < nS; s++) if (cost[s] > 0.002 * all && e.xp[s] > b.xp[s]) need.push([s, e.xp[s], cost[s] / (e.xp[s] - b.xp[s])])
  for (const h of shelf.names()) {
    if (h === g || !T.goals[h]) continue; const d = shelf.info(h); if (!d || !d.way || !d.way.at || Math.floor(d.model) < Math.floor(model) - 1) continue; const W = d.way.xp, times = new Set(); for (const [s, x] of need) for (let k = 0; k < W[s].length; k++) { times.add(W[s][k]); if (X[k] >= x) break }
    let best = null; for (const t of times) { let r = 0, all = 1, had = 0; if (some) for (let s = 0; s < nS; s++) { let y = 0; for (let k = 0; k < W[s].length && W[s][k] <= t; k++) y = X[k]; all += y; had += Math.min(y, b.xp[s]) } const t1 = t * (1 - had / all); for (const [s, x, c] of need) { let y = b.xp[s]; for (let k = 0; k < W[s].length && W[s][k] <= t; k++) y = Math.max(y, X[k]); if (y < x) r += (x - y) * c } if (!best || t1 + r < best[0]) best = [t1 + r, h, 0, t] } if (best && best[0] < limit) out.push(best)
  } return out.sort((x, y) => x[0] - y[0])
}
/* what the actions that give the goal ask for: a list of [skill, experience] for each of them. The prices of a new character say little about fights that cannot be won for a long time, or about recipes far up */
function asks(P, T) {
  const G = P.goal, out = [], add = rq => { const l = rq.filter(q => q[0] === 0 && q[2] > P.start_.xp[q[1]]).map(q => [q[1], q[2]]); if (l.length) out.push(l) }; P.sources(P.live(P.start_), 'gp', 0)
  for (const [i, q] of G.items) if (P.start_.items[i] < q) { for (const z of P.src_.item.get(i) || []) add(z[2]); for (const a of P.byItem.get(i) || []) add(a.reqs) } for (const [m, x] of G.mxp) if (P.start_.mxp[m] < x) for (const a of T.acts) if (a.m === m && a.reqs) add(a.reqs); for (const g of G.own || []) add(T.boosts[g].reqs)
  return out
}
/* the stored plans that get there: [[seconds until then, name, seconds of the whole plan]], the shortest plan first */
function able(P, T, model, shelf) {
  const R = asks(P, T), out = [], K = LEVELS.map(L => P.X(L)); if (!R.length) return out
  for (const h of shelf.names()) { const d = T.goals[h] && shelf.info(h); if (!d || !d.way || !d.way.xp || Math.floor(d.model) < Math.floor(model) - 1) continue; let t = Infinity; for (const l of R) { let u = 0; for (const [s, x] of l) { const k = K.findIndex(y => y >= x - 1), v = k < 0 ? undefined : d.way.xp[s][k]; u = Math.max(u, v >= 0 ? v : Infinity) } t = Math.min(t, u) } if (t < Infinity) out.push([t, h, d.seconds]) }
  return out.sort((a, b) => a[2] - b[2])
}
/* the goal behind blocks x (a whole stored plan or its beginning), what is missing put in with the prices of that time; null if that is not done within s seconds or gets longer than `most` */
const onto = (P, x, s, most = Infinity, fresh = true) => { const e = x.findIndex(y => y.k === 'do' && y.u[0] === 'goal'), q = P.plan(e < 0 ? x : x.slice(0, e)), due = P.due; P.due = Date.now() + 1000 * s; try { if (P.repair(q, most, 0, 3000, fresh)) return q; P.why = q.why; return null } finally { P.due = due } }
/* p = the plan so far; more: other plans for the goal that run with it, [[plan, name]]. Returns [plan or null, where it came from] */
function nest(P, T, C, g, p, secs, log = 0, shelf = disk(), more = []) {
  const { modelOf } = require('./core.js'), t0 = Date.now(), M = modelOf(P.goal), known = !!T.goals[g], l = known ? reach(P, T, C, g, 1.4 * p.T, M, shelf) : [], b = starts(P, T, g, p, 1.3 * p.T, M, shelf), name = z => `${z[1]}${z[3] ? '@' + (z[3] / 3600).toFixed(1) : ''} ${(z[0] / 3600).toFixed(2)}`
  if (log) console.log(l.length, 'plans get there', l.slice(0, 5).map(name).join(', '), '|', b.length, 'on the way', b.slice(0, 6).map(name).join(', '))
  const L = [], seen = new Set(), add = (q, h) => { const w = P.plan(P.clean(q)); L.push([P.repair(w, Infinity, 0, 60) ? w : q, h]); seen.add(h) }, blocks = h => { try { return shelf.read(h).genes.map(x => C.from(x)) } catch { return null } }, left = () => secs - (Date.now() - t0) / 1000
  for (const [t, h] of l) { if (L.length > 3) break; const x = blocks(h), q = x && P.plan(x); if (q && P.repair(q, 1.2 * t + 600, 0, 40)) add(q, h) }
  for (const [q, h] of more) if (q !== p) add(q, h)
  const G = P.goal, rest = st => { P.estimate(st); let t = 0; for (const [i, q] of G.items) if (st.items[i] < q) t += P.now(st, i, q - st.items[i]); for (const [s, x] of G.xp) if (st.xp[s] < x) t += P.train_t(st, s, x); for (const [m, x] of G.mxp) if (st.mxp[m] < x) t += P.mastime(st, m, x); return t + Math.max(0, G.gp - st.gp) * P.cg }, sure = (r, t0, t) => r < 1e12 ? t + r : t0      // (no way is known from there without other gear or levels: then what the costs of p say)
  let n = 0; const B = [], few = secs < 40; for (const [est, h, , t] of b) {      // the rest once more, with the prices of that moment (up to a second each: not when time is short)
    if (B.length > (few ? 7 : 29) || left() < 0.8 * secs) break; if (seen.has(h)) continue; const x = blocks(h); if (!x) continue; const e = x.findIndex(y => y.k === 'do' && y.u[0] === 'goal'); if (e >= 0) x.length = e; const q = P.plan(x); P.upto = t - 1; try { P.simulate(q) } catch { } finally { P.upto = Infinity } let k = q.snap.findIndex(z => z[0] >= t - 1); if (k < 0) k = q.snap.length - 1; if (k > 0) B.push([few ? est : sure(rest(q.snap[k][1]), est, q.snap[k][0]), h, x.slice(0, k), t])
  } if (!few) P.estimate(); B.sort((x, y) => x[0] - y[0]); if (log) console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s, with the rest`, B.slice(0, 8).map(name).join(', '))
  for (const [, h, x, t] of B) {      // then the blocks of p, which only do what is missing, or nothing but what the repair puts in
    if (n > 5 || left() < 0.6 * secs) break; let w = null; for (const tail of [p.genes, []]) { const q = P.plan([...x, ...tail]); if (P.repair(q, w ? w.T : 1.7 * p.T, 0, 400) && (!w || q.T < w.T)) w = q } if (w) { add(w, h + '@' + (t / 3600).toFixed(1)); n++ }
  }
  if (!L.length) return [null, '']; L.push([p, '']); n = L.length;      // (p itself runs with them)
  L.sort((a, b) => P.score(a[0]) - P.score(b[0])); if (log) console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`, L.map(z => `${z[1]} ${(z[0].T / 3600).toFixed(2)}`).join(', '))
  for (let r = 0; left() > 0; r++) {      // the half that gets shorter goes on
    const each = Math.max(0.3, left() / Math.max(1, Math.ceil(Math.log2(n)) + 1 - r) / L.length); for (const z of L) { z[0] = P.whole(z[0], each * 0.7, 0.85)[0]; const q = P.tighten(z[0]); if (P.score(q) < P.score(z[0])) z[0] = q; z[0] = P.anneal(z[0], each * 0.3, 0.01); if (L.length < 3) z[0] = P.hoist(z[0], each * 0.3) } L.sort((a, b) => P.score(a[0]) - P.score(b[0])); if (log) console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`, L.map(z => `${z[1]} ${(z[0].T / 3600).toFixed(2)}`).join(', ')); if (L.length > 1) L.length = Math.ceil(L.length / 2); else if (left() < 1) break
  } return L[0]
}
/* the last resort when nothing is found from the start: behind a stored plan that gets far (all skills to 90, 99, ..), where every fight can be won that can be won at all. Long, but a plan. Then behind shorter ones of the same kind, as long as there is time */
function rescue(P, T, C, g, secs, model, shelf = disk(), must = true) {
  const t0 = Date.now(), have = new Set(shelf.names()), open = new Map(); let best = null, from = '', n = 0, late = 0; const go = (h, most) => {      // most: seconds for this one; late: how many ran out of time; open: the plans that did, they go on from there
    if (h === g || h === from || !have.has(h) || !T.goals[h]) return false; const d = shelf.info(h); if (!d || Math.floor(d.model) < Math.floor(model) - 1 || best && d.seconds > 0.95 * best.T) return false; const was = open.get(h), x = was ? [] : shelf.read(h).genes.map(z => C.from(z)), e = x.findIndex(y => y.k === 'do' && y.u[0] === 'goal'); if (e >= 0) x.length = e
    const p = was || P.plan(x), due = P.due, left = secs - (Date.now() - t0) / 1000; if ((n++ && (best || !must)) && left < 1) return false; P.due = Date.now() + 1000 * (best || !must ? Math.min(left, most) : most); try { if (P.repair(p, best ? 0.98 * best.T : Infinity, was ? Math.min(p.why.k, p.snap.length - 1) : 0, 3000, true)) { best = p; from = h; return true } open.delete(h); if (Date.now() > P.due && p.why) { late++; open.set(h, p) } return false } finally { P.due = due }      // (must: there is no plan at all, so the search for one may take as long as it needs)
  }
  for (let most = 30, r = 0; !best && r < 9; most *= 2, r++) { late = 0; for (const h of ['dung_Impending_Darkness', 'all99', 'dung_Into_the_Mist', 'all90']) if (go(h, most)) break; if (!late && r > 1) break }      // the one that has everything first: some plan as soon as possible. How long a repair takes differs a lot, by chance too: all of them for a short time, then once more for longer
  if (best) { if (must) secs = Math.max(secs, 1.7 * (Date.now() - t0) / 1000); for (const h of ['all90', 'dung_Into_the_Mist', 'all99', 'all70', 'all50', 'all80', 'all60', 'all40']) go(h, 40) } return best
}
/* a plan for any goal in short time: a search from nothing, then with what the stored plans have for it, twice. g = name of the goal if it is a stored one; more: beginnings that are known to get there ([[blocks, name, seconds]]); fair: secs is meant for a plan of 55 hours, a shorter one takes less time and a longer one more */
function quick(P, T, C, g, secs, log = 0, shelf = disk(), more = [], fair = false) {
  const { modelOf } = require('./core.js'), M = modelOf(P.goal), t0 = Date.now(), H = 3600, left = () => secs - (Date.now() - t0) / 1000, tops = [], say = s => { if (log) console.log(`  ${((Date.now() - t0) / 1000).toFixed(0)} s ${s}`) }; const race = (s, n, late = 1) => { const due = P.due; P.due = late ? Date.now() + 1300 * s + 500 : 0; try { return P.race(s, n) } finally { P.due = due } }      // (a first plan that keeps growing is given up)
  let p = race(secs * 0.15, 400); say(p ? 'from nothing ' + (p.T / H).toFixed(2) : 'nothing'); if (fair) secs *= p ? Math.max(0.3, Math.min(1.5, (p.T / 2e5) ** 0.5)) : 1.5; const top = (x, h, fresh) => { const q = onto(P, x, Math.max(4, 0.12 * secs), p ? 1.5 * p.T : Infinity, fresh); say(`behind ${h} ${q ? (q.T / H).toFixed(2) : '-'}`); if (q) { tops.push([q, h]); if (!p || P.score(q) < P.score(p)) p = q } return !!q }
  for (const [x, h, s] of more) if (left() > 0.6 * secs && !(p && s > 1.5 * p.T)) top(x.map(y => ({ ...y })), h, false)
  if (!p || p.T > 1e5) { let n = 0; for (const [, h, s] of able(P, T, M, shelf)) { if (n > 2 || p && s > 1.2 * p.T || left() < 0.55 * secs) break; if (h !== g && top(shelf.read(h).genes.map(z => C.from(z)), h, true)) n++ } }      // what the goal asks for is there at the end of these: the blocks nobody needs for it go later
  const all = shelf.info('all90'); if (!p || all && p.T > 1.2 * all.seconds) { const r = rescue(P, T, C, g, left() * 0.5, M, shelf, !p); if (r && (!p || r.T < p.T)) p = P.forgo(r, Math.max(0.2 * left(), 0.15 * (Date.now() - t0) / 1000)).p } p ||= race(secs * 0.15, 2000, 0); if (!p) return null      // (a first plan that takes far longer than all skills to 90 is worth no more than none)
  for (const f of [0.5, 0.7]) { if (left() < 1) break; const [q, from] = nest(P, T, C, g, p, left() * f, log > 1 ? log : 0, shelf, f < 0.6 ? tops : []); say(`${(p.T / H).toFixed(2)} -> ${q ? (q.T / H).toFixed(2) + ' ' + from : '-'}`); if (q && P.score(q) < P.score(p)) p = q; p = P.forgo(p, Math.max(0.1, left() * 0.4)).p; say(`leaner ${(p.T / H).toFixed(2)}`) } return P.hoist(p, Math.max(0.1, left()))
}
/* Behind the stored plan for another hard goal: an area that has to be opened, gear for a strong enemy, the levels of a dungeon. The search never changes what a plan is built on by itself: most items of the Unhallowed Wasteland stood on the
   plan for the last event until they were set behind Into the Mist or Cursed Hands, which took a third off. What gets p there much later and is a big part of the way itself comes first (the smaller one of the two), and nothing that
   would still lack too much: the experience at the costs of p, and the blocks of p for things. Then the steps p takes from there on or nothing but what the repair puts in. Every version of a plan once for every goal. Returns [plan or null, name, how many were tried] */
const tried = new Set(), ends = new Map()
function behind(P, T, C, g, p, secs, log = 0, shelf = disk()) {
  const { Search } = require('./search.js'), t0 = Date.now(), left = () => secs - (Date.now() - t0) / 1000, w = C.way(P, p), l = [], key = (h, s) => [g, h, Math.round(s)].join(), H = 3600, blocks = h => { const x = shelf.read(h).genes.map(z => C.from(z)), e = x.findIndex(y => y.k === 'do' && y.u[0] === 'goal'); if (e >= 0) x.length = e; return x }; let best = null, from = '', n = 0
  const N = p.genes.length, nS = T.skills.length, end = p.snap[N][1], cost = new Float64Array(nS), other = [], gain = Array.from(end.xp, (x, s) => x - P.start_.xp[s])      // what every skill costs in p, and its blocks for things
  for (let k = 0; k < N; k++) { const x = p.genes[k]; if (x.k !== 'do') continue; const s = x.a === 'AGI' ? P.AGI : P.act(x.a).skill, d = p.snap[k + 1][0] - p.snap[k][0], y = p.snap[k + 1][1].xp[s] - p.snap[k][1].xp[s]; if (x.u[0] === 'xp' || y > 0.1 * p.snap[k][1].xp[s]) cost[s] += d; else other.push([d, x.u[0] === 'have' ? x.u[1] : -1, x.u[2]]) }
  const last = (h, s) => { const old = ends.get(h); if (old && old.s === s) return old; let z = { s, xp: null }; try { const Q = new Search(T, T.goals[h], 1), q = Q.plan(blocks(h)); try { Q.simulate(q) } catch (e) { if (!e.kind) throw e } const e = q.snap[q.snap.length - 1][1]; if (q.snap.length > q.genes.length) z = { s, xp: Float64Array.from(e.xp), items: Float32Array.from(e.items) } } catch { } ends.set(h, z); return z }
  for (const h of shelf.names()) {
    if (h === g || !T.goals[h]) continue; const d = shelf.info(h); if (!d || !(d.seconds < 0.97 * p.T && d.seconds > 0.03 * p.T) || tried.has(key(h, d.seconds))) continue; const t = at(w, T.goals[h], P); if (!(t < Infinity ? t - d.seconds > 0.03 * p.T : /^(dung|item)_|^all[5-9]\d$/.test(h) && !(T.goals[h].mxp || []).length)) continue; if (left() < 0.6 * secs && l.length > 3) break
    const e = last(h, d.seconds); if (!e.xp) continue; let r = d.seconds; for (let s = 0; s < nS; s++) if (cost[s] > 0 && e.xp[s] < end.xp[s]) r += cost[s] * Math.min(1, (end.xp[s] - e.xp[s]) / Math.max(1, gain[s])); for (const [d, i, q] of other) r += d * (i < 0 ? 0.5 : 1 - Math.min(1, e.items[i] / Math.max(1, q))); if (r < 1.2 * p.T) l.push([r, h, t, d.seconds, Math.min(t < Infinity ? t - d.seconds : 0.5 * d.seconds, d.seconds)])
  } l.sort((a, b) => b[4] - a[4]); if (log) console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s,`, l.length, 'plans to build on:', l.slice(0, 8).map(z => `${z[1]} ${(z[3] / H).toFixed(0)}${z[2] < Infinity ? ' instead of ' + (z[2] / H).toFixed(0) : ''}, in all ${(z[0] / H).toFixed(0)}`).join('; '))
  for (const [, h, t, s] of l) {
    if (left() < (n ? 0.45 : 0.25) * secs) break; tried.add(key(h, s)); n++; let mine = null; const t1 = Date.now(), all = Math.min(left(), Math.max(60, 0.55 * secs)), rest = () => Math.min(left(), all - (Date.now() - t1) / 1000); let x; try { x = blocks(h) } catch { continue } const k = t < Infinity ? p.snap.findIndex(z => z[0] >= t - 1) : 0, say = []
    for (const tail of [p.genes.slice(Math.max(0, k)), []]) {
      const q = P.plan([...x.map(y => ({ ...y })), ...tail.map(y => ({ ...y }))]), due = P.due; P.due = Date.now() + 1000 * Math.max(5, 0.3 * all); let ok = false; try { ok = P.repair(q, 1.3 * p.T, 0, 3000, !tail.length) } finally { P.due = due }
      let z = null; if (ok) { const c = P.plan(P.clean(q)); z = P.repair(c, Infinity, 0, 60) && c.T <= q.T ? c : q; if (!mine || z.T < mine.T) mine = z } say.push(z ? (z.T / H).toFixed(1) : 'no ' + (q.why ? q.why.kind : '?'))
    }
    if (mine) { mine = P.forgo(mine, rest() * 0.4).p; mine = P.omit(mine, rest() * 0.5).p; if (P.loot < Infinity) mine = P.unload(mine, rest() * 0.2); if (rest() > 2) mine = P.forgo(mine, rest()).p; say.push('then ' + (mine.T / H).toFixed(1)); if (!best || mine.T < best.T) { best = mine; from = h } }      // the hours that a base saves show only then: what comes out longer at first is often the shorter one in the end
    if (log) console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s, behind ${h}:`, say.join(', '))
  } return [best, from, n]
}
/* the steps of the whole stored plan d of the goal h with the end that its last one really had (planner.js, shut): a plan is over as soon as its goal is there, so that step may ask for far more, and with other steps behind it, it would really go on that long */
const closed = (T, C, h, d, P) => { if (!P.shut || !T.goals[h]) return null; try { const Q = new P.constructor(T, T.goals[h], 1); Q.loot = d.loot ?? T.goals[h].loot ?? 1800; const q = Q.plan(d.genes.map(z => C.from(z))); return Q.repair(q, Infinity, 0, 0) ? Q.shut(q).map(z => C.to(z)) : null } catch { return null } }
/* The goal behind other stored plans or their beginnings: l = [[seconds in all by the estimate, name, blocks]], best first (js/bases.js). What is missing is put in with the prices of that time; a second version has the steps of p (the plan so
   far, if any) behind it, which only do what is left. Then what nobody needs for this goal goes. Returns [plan or null, name] */
function stand(P, T, C, g, p, l, secs, log = 0, shelf = disk()) {
  const plain = (x, G) => { if (x.k !== 'do' || x.u[0] !== 'goal') return x; const u = G.xp.length + G.mxp.length + G.items.length !== 1 || G.gp ? null : G.xp.length ? ['xp', ...G.xp[0]] : G.mxp.length ? ['mxp', ...G.mxp[0]] : ['have', ...G.items[0]]; return u && { ...x, u } }      // the last block runs until the goal of that plan is there
  const t0 = Date.now(), left = () => secs - (Date.now() - t0) / 1000, H = 3600, L = [], neat = q => { const c = P.plan(P.clean(q)); return P.repair(c, Infinity, 0, 60) && c.T <= q.T ? c : q }, lean = (q, s) => { q = P.forgo(q, s * 0.35).p; q = P.omit(q, s * 0.35).p; if (P.loot < Infinity) q = P.unload(q, s * 0.1); return P.forgo(q, s * 0.2).p }
  for (const [est, h, k] of l) {
    if (L.length && left() < 0.55 * secs) break; const d = shelf.read(h); if (!d) continue; const x = (k >= d.genes.length && closed(T, C, h, d, P) || d.genes).slice(0, k).map(z => plain(C.from(z), T.goals[h])).filter(z => z), say = []
    for (const tail of p && p.genes.length < 500 ? [[], p.genes] : [[]]) { const q = onto(P, [...x.map(y => ({ ...y })), ...tail.map(y => ({ ...y }))], Math.max(5, 0.12 * secs), p ? 1.6 * p.T : Infinity, !tail.length); if (q) L.push([neat(q), h]); say.push(q ? (L[L.length - 1][0].T / H).toFixed(1) : `no ${P.why ? `${P.why.kind} ${P.why.kind === 'item' ? T.items[P.why.what] : ''} at ${P.why.k}` : ''}`) } if (log) console.log(`  ${((Date.now() - t0) / 1000).toFixed(0)} s behind ${h}@${k} (${(est / H).toFixed(1)}):`, say.join(', '))
  } if (!L.length) return [null, '']; L.sort((a, b) => a[0].T - b[0].T); L.length = Math.min(L.length, 4)
  for (let r = 0; ; r++) { const each = left() * (L.length > 1 ? 0.5 : 0.9) / L.length; for (const z of L) z[0] = lean(z[0], Math.max(0.5, each)); L.sort((a, b) => a[0].T - b[0].T); if (log) console.log(`  ${((Date.now() - t0) / 1000).toFixed(0)} s leaner`, L.map(z => `${z[1]} ${(z[0].T / H).toFixed(1)}`).join(', ')); if (L.length < 2) break; L.length = Math.ceil(L.length / 2) } return L[0]
}
module.exports = { nest, reach, starts, asks, able, quick, rescue, behind, stand }

if (require.main === module) {
  const fs = require('fs'), path = require('path'), { D, read } = disk(), { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js'), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T), [, , gs, secs, seed] = process.argv, out = process.env.OUT || D
  for (const g of gs.split(',')) {
    const it = T.items.indexOf(g), G = T.goals[g] || (it < 0 ? null : { label: g, xp: [], items: [[it, 1]], gp: 0, mxp: [], buy: [], lost: [] }); if (!G) { console.log(g, 'is no goal'); continue } const P = new Search(T, G, +seed || 1), d = T.goals[g] && read(g); let p = null; if (d) { p = P.plan(d.genes.map(x => C.from(x))); if (!P.repair(p, Infinity, 0, 300)) p = null } if (!p) p = P.race((+secs || 30) * 0.25); if (!p) { console.log(g, 'no plan'); continue }
    const [q, from] = nest(P, T, C, g, p, +secs || 30, +process.env.LOG || 1); console.log(g, p ? (p.T / 3600).toFixed(3) : '-', '->', q ? (q.T / 3600).toFixed(3) + ' h from ' + from : 'nothing'); if (!T.goals[g] || !q || P.score(q) >= P.score(p)) continue
    let chk = P.plan(q.genes); if (!P.repair(chk, Infinity, 0, 60)) continue; chk = P.strip(chk); fs.writeFileSync(path.join(out, g + '.json'), JSON.stringify({ goal: g, seconds: chk.T, genes: chk.genes.map(x => C.to(x)), events: C.events(P, chk), way: C.way(P, chk), by: 'js', model: modelOf(G), time: new Date().toISOString() }))
  }
}
