'use strict'
/* node batch.js <secs per goal> [cores] [goal,goal..]: all goals in rounds, always continuing from the best stored plan (runs/plans). Half of the tries also start fresh. */
const fs = require('fs'), path = require('path'), { fork } = require('child_process')
const D = path.join(__dirname, '../runs/plans'), file = g => path.join(D, g + '.json')
const load = g => { try { return JSON.parse(fs.readFileSync(file(g))) } catch { return null } }
const near = (g, R) => { const m = /^(\D+)(\d+)$/.exec(g); if (!m) return null; const l = fs.readdirSync(D).filter(f => f.endsWith('.json')).map(f => /^(\D+)(\d+)\.json$/.exec(f)).filter(z => z && z[1] === m[1]).map(z => +z[2]).sort((a, b) => a - b), k = l.indexOf(+m[2]), c = [k - 1, k + 1].filter(i => k >= 0 ? i >= 0 && i < l.length : false).map(i => l[i]); return c.length ? m[1] + R.of(c) : null }
/* Kinds of changes take turns for some seconds each. What each one has brought per second lately (for this goal, as a share of the plan) says how often it comes: all of them now and then, what was good much more often. Forgotten with time, since a kind that has run dry can come back after others */
const YIELD = new Map(), turns = (P, p, g, total, kinds, r) => {
  const M = YIELD.get(g) || new Map(), end = Date.now() + total * 1000, slice = Math.max(8, Math.min(75, total / 9)), names = Object.keys(kinds), log = {}; YIELD.set(g, M)
  while (end - Date.now() > 3000) {
    let gain = 0, time = 0; for (const z of M.values()) { gain += z[0]; time += z[1] } const mean = time > 0 ? gain / time : 0, w = names.map(k => { const z = M.get(k); return z ? (z[0] + mean * slice) / (z[1] + slice) : 0 }), top = Math.max(...w), open = names.filter(k => !M.has(k)); let k
    if (open.length) k = P.rng.of(open); else { const v = w.map(x => x + 0.04 * top + 1e-12); let u = P.rng.next() * v.reduce((a, b) => a + b, 0), n = 0; while (n < v.length - 1 && (u -= v[n]) >= 0) n++; k = names[n] }
    const t = Date.now(), T0 = P.beat = p.T, q = kinds[k](P, p, Math.min(slice, (end - t) / 1000)).p, s = (Date.now() - t) / 1000, d = q && q.T < T0 ? (T0 - q.T) / T0 : 0; if (q && q.T <= T0) p = q
    for (const z of M.values()) { const f = 0.5 ** (s / (names.length * 150)); z[0] *= f; z[1] *= f } const z = M.get(k) || [0, 0]; z[0] += d; z[1] += s; M.set(k, z); const o = log[k] ||= [0, 0]; o[0] += d * T0 / 3600; o[1] += s
  } P.beat = Infinity; r.turns = Object.entries(log).sort((a, b) => b[1][0] - a[1][0]).map(([k, [d, s]]) => `${k} ${d.toFixed(2)}/${s.toFixed(0)}`).join(' '); return p
}
if (process.argv[2] === 'worker') {
  const { Search } = require('./search.js'), { Conv } = require('./convert.js'), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T), { modelOf } = require('./core.js')
  process.on('disconnect', () => process.exit())        // the main process is gone
  /* a plan that has just become much shorter: what else could stand on it now? The two goals that promise most are tried at once (js/bases.js) */
  const told = new Map(), early = new Map(), pass = (P, g, p) => {
    const B = require('./bases.js'), has = B.known(T, D), l = [...B.offers(P, T, g, p, has, B.trusts(new Search(T, T.goals.all50, 1), T, has, early), true)].map(([h, [s, k]]) => [s / has.get(h), h, s, k]).filter(z => z[0] < 0.9 && !(told.get(z[1] + ' ' + g) < 1.03 * p.T)).sort((a, b) => a[0] - b[0]).slice(0, 2), out = []
    for (const [, h, s, k] of l) { told.set(h + ' ' + g, p.T); const z = B.attempt(T, C, h, [[s, g, k]], 40); out.push(`${h} ${z.was ? (z.was / 3600).toFixed(1) : '-'} ${z.now ? '-> ' + (z.now / 3600).toFixed(1) : 'stays'}`) } return out
  }
  process.on('message', ({ g, secs, seed }) => {
    const r = { g }, MODEL = modelOf(T.goals[g]); try {
      const P = new Search(T, T.goals[g], seed); let old = load(g); let p = null; if (old) try { old.genes.forEach(x => C.from(x)) } catch { old = null }      // names an action that no longer exists
      const stale = old && old.model !== MODEL; if (stale) secs = Math.max(secs, 30)      // stored under other rules: made to fit, without the ways round that no longer pay, and searched for from nothing as well
      if (old) { const make = () => P.plan(old.genes.map(x => C.from(x))), q = make(), loot = stale && old.model < 17 && T.goals[g].loot < Infinity, long = loot && old.genes.length > 300
        if (loot) { const w = P.adopt(old.genes.map(x => C.from(x)), Math.min(900, Math.max(10, old.genes.length * 0.5))); r.adopt = w ? Math.round(w.T) : 0; if (w) p = w }      // what lies in the bank has a place there from model 17 on: the slots for it are built in as for a running game (a plain repair of all skills 99 came out 4 % longer)
        if (!long || !p) {
          P.firm = stale; if (P.repair(q, p ? p.T : Infinity, 0, stale ? 2000 : 300)) p = q
          if (stale && (!p || p.T > 1.005 * old.seconds)) {      // the new rules ask for more: what is put into the gaps is partly chance, so several ways, greedier ones, with the prices of that time
            const t1 = Date.now(), temp = P.temp; for (let n = 0; n < 8 && (n < 2 || Date.now() - t1 < 1500 * secs); n++) { P.temp = n % 3 ? 30 : 10; const w = make(); if (P.repair(w, p ? p.T : Infinity, 0, 4000, n % 2 === 0) && (!p || w.T < p.T)) p = w } P.temp = temp; P.estimate()
          } P.firm = false; if (!T.goals[g].mxp.length && !q.genes.some(x => x.p)) { const w = P.plan(q.genes.map(x => x.k === 'do' ? { ...x, p: 1 } : x)); if (P.repair(w, Infinity, 0, 300) && (!p || w.T < p.T)) p = w }
        }
        if (stale && p) { const q = P.shunned(p, secs / 3); if (P.score(q) < P.score(p)) p = q; if (p.T > 1.001 * old.seconds) { const w = P.leaner(p, secs / 3); if (P.score(w) < P.score(p)) p = w } } if (!stale) { r.before = old.seconds; if (p) p = require('./spread.js').shelves(P, P.strip(p)); if (p && seed % 8 === 0) p = P.joined(p, secs / 6) } }
      if (!p && (/^item_/.test(g) || T.goals[g].lib)) p = require('./nest.js').quick(P, T, C, g, Math.max(90, secs))      // a single item that takes months: behind what a stored plan has reached, a race from nothing gets it far too late
      const big = /^all/.test(g), fresh = !p || (seed % 2 && (p.T < 3e5 || seed % 8 === 1) || stale) && !big; if (fresh) { const n = secs * (p ? 0.6 : 0.8), f = big ? P.race(n, 3000) : (q => q && P.strive(q, n * 0.6))(P.launch(n * 0.4, 400)); if (f) r.fresh = [Math.round(f.T), Math.round(n), modelOf(T.goals[g])]; if (f && (!p || P.score(f) < P.score(p))) p = f }
      const build = p ? seed % 16 === 1 : seed % 2      // from nothing: rarely better than what is stored once that has been worked on
      const low = T.goals[g].mxp.length && big && build && load(g.replace(/m(_over)?$/, ''))      // masteries: on top of the best plan for the levels alone
      if (low && low.goal !== g) {
        const { Chain } = require('./chain.js'), R = P.rng, l = new Chain(T, T.goals[g], seed).onto(low.genes.map(x => C.from(x)), R.of([1.5, 3, 6]), R.of([0, 0.3, 0.8])); if (l) { const f = P.plan(l); if (P.repair(f, Infinity, 0, 1500)) { r.chain = r.chained = f.T; if (!p || P.score(f) < P.score(p)) p = f } }
      } else if (big && T.goals[g].xp.length > 1 && build) {      // built up skill by skill in a new order; takes longer than secs
        const { Chain } = require('./chain.js'), R = P.rng, c = new Chain(T, T.goals[g], seed), last = Math.max(...T.goals[g].xp.map(z => P.level(z[1]))), tiers = R.of([[], [50], [40, 70], [50, 80], [30, 60, 85], [70], [70, 90], [40, 60, 80, 90]]).filter(L => L < last).concat(99)
        const pf = path.join(D, '../prices.json'), prices = () => { try { return JSON.parse(fs.readFileSync(pf)) } catch { return {} } }, w0 = prices()[g]      // seconds per XP of every skill in the best chain so far
        if (w0 && R.next() < 0.7) { const f = R.of([0.5, 1, 1.25]); c.prices = Object.fromEntries(Object.entries(w0.paid).map(([k, x]) => [k, x * f])) }
        const l = c.greedy(R.of([1, 2, 4]) * (last > 60 ? 1 : 0.5), tiers, R.of([0, 0.3, 0.8])); if (l) { const f = P.plan(l); if (P.repair(f, Infinity, 0, 1500)) { r.chain = f.T; const all = prices(); if (!all[g] || f.T < all[g].sum) { all[g] = { sum: f.T, paid: c.paid }; fs.writeFileSync(pf + '.tmp' + process.pid, JSON.stringify(all)); fs.renameSync(pf + '.tmp' + process.pid, pf) } r.chained = f.T; if (!p || P.score(f) < P.score(p)) p = f } }
      }
      const nb = !big && seed % 4 === 2 && near(g, P.rng); if (nb) {      // the plan for a neighbouring level of the same skill, made to fit
        const { Chain } = require('./chain.js'); let q = null; try { q = P.plan(load(nb).genes.map(x => C.from(x))) } catch { } if (q && P.repair(q, p ? p.T * 1.6 : Infinity, 0, 300)) { const w = P.plan(P.clean(q)); if (P.repair(w, Infinity, 0, 20)) q = w; const c = new Chain(T, T.goals[g], seed); c.S = P; q = c.whole(q, secs * 0.6, 0.7)[0]; r.near = q.T; if (!p || P.score(q) < P.score(p)) p = q }
      }
      if (p && !big && seed % 4 === 0) {      // a plan for something else that gets there on the way, without what is not needed here
        const { nest } = require('./nest.js'), [q, from] = nest(P, T, C, g, p, secs * 0.7); if (q) { r.nest = [q.T, from]; if (P.score(q) < P.score(p)) p = q }
      }
      if (p && !big && seed % 4 === 3 && p.T > 5e5 && !T.goals[g].mxp.length) {      // the same with the plan for another hard goal, as far as it goes
        const { behind } = require('./nest.js'), [q, from] = behind(P, T, C, g, p, Math.max(120, secs)); if (q) { r.behind = [q.T, from]; if (P.score(q) < P.score(p)) p = q }
      }
      if (p && !big && seed % 4 === 1 && p.T > 3e5) {      // a hard goal (dungeon, high level): what a plan for many skills has already reached comes first, then what is not needed goes
        const { Chain } = require('./chain.js'), b = load('all' + P.rng.of([40, 50, 60, 70, 80, 90])); let q = null; try { q = P.plan([...b.genes.map(x => C.from(x)), ...p.genes]) } catch { } if (q && P.repair(q, Infinity, 0, 1500)) { const w = P.plan(P.clean(q)); if (P.repair(w, Infinity, 0, 60)) q = w; const c = new Chain(T, T.goals[g], seed); c.S = P; for (let n = 0, t = Infinity; n < 12 && q.T < 0.98 * t; n++) { t = q.T; q = c.whole(q, Math.max(20, secs * 0.6), 0.8)[0] } r.from = q.T; if (P.score(q) < P.score(p)) p = q }
      }
      if (!p) r.why = P.why ? `${P.why.kind} ${T.items[P.why.what] || P.why.what}` : '?'
      else {
        const save = (chk, now) => { if (now && (now.model > MODEL || now.model === MODEL && chk.T >= now.seconds - 1e-6)) return false; chk = P.strip(chk); fs.writeFileSync(file(g) + '.tmp' + process.pid, JSON.stringify({ goal: g, seconds: chk.T, genes: chk.genes.map(x => C.to(x)), events: C.events(P, chk), way: C.way(P, chk), by: 'js', model: MODEL, time: new Date().toISOString() })); for (let n = 0; ; n++) try { fs.renameSync(file(g) + '.tmp' + process.pid, file(g)); break } catch (e) { if (n > 20) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200) }; return true }
        const again = () => { const now = load(g); return now && now.model === MODEL ? now : null }, stretch = (p, secs) => {      // stretch by stretch, together with the other workers
          const { Chain } = require('./chain.js'), c = new Chain(T, T.goals[g], seed); let base = 0; c.S = P; return c.together(p, secs, () => { const now = again(); if (!now || now.seconds === base) return null; base = now.seconds; return now.genes.map(x => C.from(x)) }, q => { const now = again(); if (now && now.seconds !== base) return false; const f = P.plan(q.genes.slice()); if (!P.repair(f, Infinity, 0, 60)) return false; const k = save(f, now); if (k) base = f.T; return k })      // only what also holds when it is played from the start
        }
        if (p.T > 2e5) {      // long plans: the kinds of changes take turns
          const S = require('./spread.js'), m = T.goals[g].mxp.length > 3; S.share(P, C, g, D, MODEL); let q = S.loosen(P, p); const kinds = { invest: S.invest, trim: S.trim, guards: S.guards, kitchen: S.kitchen, coins: S.coins, looks: S.looks, forgo: S.forgo, omit: (P, p, n) => P.omit(p, n), later: S.later, hoist: (P, p, n) => ({ p: P.hoist(p, n) }), relay: (P, p, n) => ({ p: P.relay(p, n) }), tidy: (P, p, n) => ({ p: P.tidy(p, n) }), sooner: (P, p, n) => ({ p: P.sooner(p, n) }) }; if (p.genes.length <= 300) kinds.strive = (P, p, n) => ({ p: P.strive(p, n) }); if (P.loot < Infinity) kinds.unload = (P, p, n) => ({ p: P.unload(P.devour(p, 0.25 * n), 0.7 * n) }); if (m) Object.assign(kinds, { spread: S.spread, rungs: S.rungs, ladder: S.ladder, rotate: S.rotate, shift: S.shift }); if (p.genes.length > 100) kinds.stretch = (P, p, n) => ({ p: stretch(p, n) }); else kinds.anneal = (P, p, n) => ({ p: P.anneal(p, n, 0.015) })
          q = turns(P, q, g, secs * 4.5, kinds, r); const f = P.plan(q.genes.slice()); if (P.repair(f, Infinity, 0, 60) && P.score(f) < P.score(p)) { p = f; save(f, load(g)) }
        } else if (p.genes.length <= 300) p = P.strive(p, secs * (!fresh ? 1 : old ? 0.4 : 0.2)); else {
          if (p.genes.length > 100 && seed % 3 === 0) { const f = P.hoist(p, secs * 0.5); if (P.score(f) < P.score(p)) { p = f; const h = P.plan(p.genes.slice()); if (P.repair(h, Infinity, 0, 60)) save(h, load(g)) } }      // purchases as early as they pay
          if (p.genes.length > 100) p = stretch(p, secs); else { const n = secs * (!fresh ? 1 : old ? 0.4 : 0.2), f = P.hoist(p, n * 0.25); p = P.score(f) < P.score(p) ? f : p; p = P.forgo(p, n * 0.1).p; p = P.omit(p, n * 0.1).p; p = P.anneal(p, n * 0.55, 0.015); p = P.hoist(p, n * 0.1) }
        }
        const chk = P.plan(p.genes); if (!P.repair(chk, Infinity, 0, 60)) throw P.why || chk.why; r.seconds = chk.T; r.blocks = chk.genes.length; r.tries = P.tries
        save(chk, load(g)); if (chk.T < 0.97 * (old && !stale ? old.seconds : Infinity)) r.passed = pass(P, g, chk)
      }
    } catch (e) { r.why = e.kind ? 'Short ' + e.kind : e.stack.split('\n').slice(0, 3).join(' ') } process.send(r)
  })
} else {
  let secs = +process.argv[2] || 20; const os = require('os'), want = +process.argv[3] || 4, fit = Math.max(2, Math.floor(os.freemem() * 0.9 / 8e8)), cores = Math.min(want, fit),   // about 0.7 GB each: never more than fit into free memory, swapping costs far more
     T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), all = process.argv[4] ? process.argv[4].split(',') : Object.keys(T.goals)  .filter(g => g !== 'hp10'); if (cores < want) console.log(`${cores} instead of ${want} workers: free memory`)
  { const [i, n] = (process.env.SLOT || '0/1').split('/').map(Number), k = Math.floor(all.length * (i < n ? i / n : i * 0.618034 % 1)); all.push(...all.splice(0, k)) }      // several computers: each one starts at another place of the list
  /* a restart (new code) goes on with the goals nobody has looked at here for the longest time, the ones whose plan is of an older model before all others */
  const mark = path.join(os.tmpdir(), `batch-${(process.env.SLOT || '0/1').replace('/', '-')}.json`), done = (() => { try { return JSON.parse(fs.readFileSync(mark)) } catch { return {} } })(), ended = g => { done[g] = Date.now(); try { fs.writeFileSync(mark, JSON.stringify(done)) } catch { } }
  if (!process.argv[4]) {
    const { MODEL } = require('./core.js'), late = new Map(all.map(g => { let m = 0; try { const f = fs.openSync(file(g)), n = fs.fstatSync(f).size, b = Buffer.alloc(Math.min(n, 3000)); fs.readSync(f, b, 0, b.length, n - b.length); fs.closeSync(f); m = +(/"model":\s*([\d.]+)/.exec(b.toString()) || [0, 0])[1] } catch { } return [g, Math.floor(m) < Math.floor(MODEL) ? 1 : 0] }))
    all.sort((a, b) => late.get(b) - late.get(a) || (done[a] || 0) - (done[b] || 0))
    const n = all.filter(g => late.get(g)).length, slot = parseInt(process.env.SLOT || '0'), k = n > 150 ? Math.floor(n * (slot * 0.618034 % 1)) : n ? slot * 5 % n : 0, l = all.splice(0, n); all.unshift(...l.slice(k), ...l.slice(0, k))      // (each machine begins with another one of them)
  }
  let round = 0, q = [], busy = 0, seed = Date.now() % 1e6 | 0
  const log = s => console.log(new Date().toISOString().slice(11, 19), s)
  const once = process.argv[4] && !process.env.LOOP, bigs = process.argv[4] ? [] : ['all99', 'all99m', 'all99', 'all99m_over', ...all.filter(g => /^all/.test(g))]; let nb = 0, still = new Map(), took = new Map(), often = ['all99m', 'all99', 'all90', 'all99m_over', 'all80', 'all99', 'all70', 'all99m', 'all60', 'all99', 'all50', 'all99m_over', 'all40']      // goals that no longer get better come less often, the long ones, where most is left to find, more often
  // on a big machine half of the workers stay with the large goals
  const next = w => { if (w.big && bigs.length) { const g = bigs[nb++ % bigs.length]; busy++; w.g = g; w.send({ g, secs: 300, seed: seed++ + round }); return } if (!q.length) { if (once && ws.some(v => v.g && !v.big)) { w.idle = true; return } if (round) { log(`round ${round - 1} finished`); if (once) process.exit() } q = all.filter(g => round % (1 + Math.min(4, Math.floor((still.get(g) || 0) / 2))) === 0)
    if (!process.argv[4]) { const l = q.filter(g => T.goals[g].lib).sort((x, y) => (done[x] || 0) - (done[y] || 0)); q = q.filter(g => !T.goals[g].lib); l.length = Math.min(l.length, Math.ceil(q.length / 2)); l.forEach((g, k) => q.splice(3 * k + 2, 0, g)) }      // the single things of the library (js/lib.json): one after every two of the others, first those that nobody has looked at here for the longest time
    if (!process.argv[4]) for (let k = 4, n = round * 5; k < q.length; k += 5) q.splice(k, 0, often[n++ % often.length]); log(`round ${round++}: ${q.length} goals, ${secs.toFixed(0)} s each`); if (round > 1) secs = Math.min(secs * 1.5, Math.max(secs, 600)); for (const v of ws) if (v.idle) { v.idle = false; next(v) } } const g = q.shift(); if (!g) { w.idle = true; return } busy++; w.g = g; w.send({ g, secs: /^all/.test(g) ? secs * 6 : took.get(g) > 1e6 ? secs * 3 : secs, seed: seed++ + round }) }
  /* what searches from nothing find, without the stored plan: runs/status/fresh<number>.json = { goal: [[seconds of the plan, seconds of the search, model], ..] }. Tells how sure the stored plans are and what a new goal can expect in short time */
  const seen = path.join(__dirname, '../runs/status', `fresh${process.env.SLOT ? process.env.SLOT.split('/')[0] : 'main'}${process.argv[4] ? 'b' : ''}.json`), found = (() => { try { return JSON.parse(fs.readFileSync(seen)) } catch { return {} } })(); let last = 0
  const alone = r => { const l = found[r.g] ||= []; l.push(r.fresh); if (l.length > 30) l.shift(); if (Date.now() - last < 60000) return; last = Date.now(); try { fs.mkdirSync(path.dirname(seen), { recursive: true }); fs.writeFileSync(seen, JSON.stringify(found)) } catch { } }
  const ws = []; const room = Math.max(1000, Math.min(2700, Math.floor(os.totalmem() / 1e6 / (want + 4.5)))), mk = n => { const w = fork(__filename, ['worker'], { execArgv: ['--max-old-space-size=' + room, '--max-semi-space-size=64', '--single-threaded-gc'] }); ws[n] = w; w.big = cores >= 8 && n % 2 === 1; w.on('message', r => { if (r.fresh) alone(r); busy--; w.g = null; ended(r.g); if (r.seconds) took.set(r.g, r.seconds); still.set(r.g, r.before && r.seconds && r.seconds < r.before * (1 - 1e-4) ? 0 : (still.get(r.g) || 0) + 1); log(`${r.g.padEnd(10)} ${r.before ? (r.before / 3600).toFixed(3) : '-'} -> ${r.seconds ? (r.seconds / 3600).toFixed(3) + ' h ' + r.blocks + ' blocks ' + r.tries + (r.adopt !== undefined ? ` adopt ${(r.adopt / 3600).toFixed(1)}` : '')+ (r.near ? ` near ${(r.near / 3600).toFixed(1)}` : '') + (r.nest ? ` ${r.nest[1]} ${(r.nest[0] / 3600).toFixed(1)}` : '') + (r.behind ? ` behind ${r.behind[1]} ${(r.behind[0] / 3600).toFixed(1)}` : '') + (r.chain ? ` chain ${(r.chain / 3600).toFixed(1)} -> ${(r.chained / 3600).toFixed(1)}` : '') + (r.turns ? ` | ${r.turns}` : '') + (r.passed?.length ? ` | on top of it: ${r.passed.join(', ')}` : '') : 'FAIL ' + r.why}`); next(w) }); w.on('exit', c => { log(`worker died ${w.g} ${c}`); if (w.g) busy--; mk(n); next(ws[n]) }) }
  for (let n = 0; n < cores; n++) mk(n); ws.forEach(next)
  if (cores < want) setInterval(() => {      // after a restart the memory of the old workers is not free yet: the others follow as soon as there is room, slowly, because each one grows for a while
    for (let k = Math.min(3, want - ws.length, Math.floor((os.freemem() - 2.5e9) / 1e9)); k > 0; k--) { const n = ws.length; mk(n); log(`worker ${n + 1} of ${want}`); next(ws[n]) }
  }, 60000)
}
