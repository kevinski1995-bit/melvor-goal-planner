'use strict'
/* Exchanges in a stretch of a stored plan, found by a linear program (flow.js, engine/parts.py) and made into a plan by weave.js: the best that a few changed hours bring, one after the other. What makes the whole plan shorter stays.
   The search changes one block at a time. An exchange changes many at once, for example tablets in blocks that run anyway in place of blocks that are only there to use them up.
   node js/trade.js <goal> [seconds] [seed]        one stretch of the stored plan (runs/plans), a random one; FROM, TO = hours: this one; PLAN = another file, OUT = where the result goes then
   node js/trade.js loop <i>/<n> [seconds]         one goal after the other, long ones more often. Needs python3 with highspy */
const fs = require('fs'), path = require('path'), { execFileSync, spawnSync } = require('child_process'), D = path.join(__dirname, '../runs/plans'), hrs = t => (t / 3600).toFixed(2)

/* opt: from, to (seconds), phases, tries, end (Date.now), care, least, log, found(plan). Returns the best plan */
const trade = (P, p, opt) => {
  const { model, solve, parts, cutsOf, fixedBlocks, isFixed } = require('./flow.js'), { weave } = require('./weave.js'), R = P.rng, N = p.genes.length, log = opt.log || 0, file = path.join(opt.dir || require('os').tmpdir(), 'trade' + process.pid), at = t => { const k = p.snap.findIndex(z => z[0] >= t); return k < 0 ? N : k }
  const k0 = at(opt.from || 0), k1 = Math.max(k0 + 1, at(opt.to || Infinity)), cuts = cutsOf(P, p, k0, opt.phases || 4, Math.min(N, k1)), stat = { tried: 0, ok: 0, from: p.T, free: 0, lp: 0 }; for (let k = k0; k < cuts[cuts.length - 1]; k++) if (!isFixed(P, p.genes[k])) stat.free += p.snap[k + 1][0] - p.snap[k][0]
  if (log) console.log('phases', cuts.map(k => hrs(p.snap[k][0])).join(' '), 'free', hrs(stat.free)); if (stat.free < 3600) return { p, stat }
  const M = model(P, p, cuts, fixedBlocks(P, p, k0)), X = solve(M, file, 300, null, log > 1 ? log : 0, opt.care ?? 0.2); stat.lp = X.value; if (log) console.log('program', hrs(X.value), 'h', M.cost.length, 'columns'); if (X.value > 0.997 * stat.free) return { p, stat }
  let b = p, kept = false, bad = 0; const base = file + '.base', most = Math.max(1, (stat.free - X.value) / 3600), sizes = [0.02, 0.04, 0.04, 0.08, 0.08, 0.16].map(f => Math.max(0.5, Math.min(24, f * 2 * most)))
  try {
    for (let n = 0; n < (opt.tries || 12) && bad < 7 && Date.now() < opt.end; n++) {
      const delta = R.of(sizes), [Y] = parts(M, file, [{ delta, seed: R.int(1e6), care: opt.least ?? 0.15, base: kept ? base : null }], log > 1 ? log : 0), c0 = Date.now(), q = weave(P, p, Y, { log: log > 1 ? log - 1 : 0, secs: 240 }); stat.tried++
      if (log) console.log(`exchange of ${delta.toFixed(1)} h: program ${hrs(stat.free)} -> ${hrs(Y.value * 3600)} h; plan ${q ? hrs(q.T) + ' h, ' + ((q.T - b.T) / 3600).toFixed(2) + ' h' : 'none'}; ${((Date.now() - c0) / 1000).toFixed(0)} s`)
      if (q && q.T < b.T - 1) { b = q; opt.found?.(q); fs.writeFileSync(base, Buffer.from(Y.x.buffer)); kept = true; bad = 0; stat.ok++ } else bad++
    }
  } finally { for (const f of fs.readdirSync(path.dirname(file))) if (f.startsWith(path.basename(file) + '.')) try { fs.unlinkSync(path.join(path.dirname(file), f)) } catch { } } return { p: b, stat }
}
/* where a stretch of len seconds starts: at random, rather where many hours may be exchanged at all (the best of three) */
const place = (P, p, len) => {
  const { isFixed } = require('./flow.js'), R = P.rng, N = p.genes.length, sum = new Float64Array(N + 1), at = t => { const k = p.snap.findIndex(z => z[0] >= t); return k < 0 ? N : k }; for (let k = 0; k < N; k++) sum[k + 1] = sum[k] + (isFixed(P, p.genes[k]) ? 0 : p.snap[k + 1][0] - p.snap[k][0])
  let b = 0, w = -1; for (let z = 0; z < 3; z++) { const s = Math.max(0, R.next() * (p.T - 0.7 * len) - 0.15 * len), f = sum[at(s + len)] - sum[at(s)]; if (f > w) { w = f; b = s } } return b
}
module.exports = { trade }

if (require.main === module) {
  const [, , g, a, b] = process.argv
  if (g === 'loop') {
    const [i, n] = (a || '0/1').split('/').map(Number), secs = +b || 420, log = s => console.log(new Date().toISOString().slice(11, 19), s), load = f => { try { return JSON.parse(fs.readFileSync(path.join(D, f))) } catch { return null } }
    try { execFileSync('python3', ['-c', 'import highspy'], { stdio: 'ignore' }) } catch { log('python3 with highspy is missing'); process.exit(3) } try { fs.writeFileSync('/proc/self/oom_score_adj', '700') } catch { }      // if the memory runs out, this one goes first, not the search beside it
    const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), big = ['all99', 'all90', 'all99', 'all80', 'all99', 'all70', 'all90', 'all99', 'all60'];      // (all99m and all99m_over take more memory than a machine with 16 GB has left beside the search)
    for (let r = i, z = 0; ; r++) {
      const long = fs.readdirSync(D).filter(f => f.endsWith('.json')).map(f => [f.slice(0, -5), load(f)]).filter(([h, d]) => T.goals[h] && !T.goals[h].lib && d && d.seconds > 3e5 && !/^all/.test(h)).map(z => z[0]), h = r % 3 === 2 && long.length ? long[(i * 7 + z++ * n) % long.length] : big[(r + i * 3) % big.length], d = load(h + '.json'); if (!d) continue
      const t = Date.now(), c = spawnSync('node', ['--max-old-space-size=4000', '--max-semi-space-size=64', __filename, h, String(secs), String((Date.now() % 1e6 | 0) + i)], { encoding: 'utf8', timeout: (secs + 900) * 1000, env: { ...process.env, LOG: '1' } }), e = load(h + '.json')
      log(`${h.padEnd(10)} ${hrs(d.seconds)} -> ${hrs(e.seconds)} h, ${((Date.now() - t) / 1000).toFixed(0)} s | ${(c.stdout || '').trim().split('\n').slice(-1)[0].slice(0, 200)}${c.status ? ' FAIL ' + c.status + ' ' + (c.stderr || '').split('\n').filter(x => /Error|error/.test(x)).slice(0, 2).join(' ').slice(0, 300) : ''}`)
    }
  }
  const { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js'), { share, shelves } = require('./spread.js'), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T), P = new Search(T, T.goals[g], (+b || 1)), R = P.rng, log = +(process.env.LOG || 1), src = process.env.PLAN || path.join(D, g + '.json'), d = JSON.parse(fs.readFileSync(src)), MODEL = modelOf(T.goals[g]); if (d.model !== MODEL) { console.log('stored under other rules'); process.exit(0) }
  let p = P.plan(d.genes.map(x => C.from(x))); P.start_ = P.root(); P.start_.old = P.start_.items.slice(); if (!P.repair(p, Infinity, 0, 60)) { console.log('does not play'); process.exit(1) } p = shelves(P, P.strip(p)); const T0 = p.T, H = 3600, wide = p.T > 1e6 && R.next() < 0.2, len = Math.min(p.T, Math.max(60 * H, p.T * (wide ? 0.4 + 0.3 * R.next() : 0.12 + 0.2 * R.next()))), s = process.env.FROM !== undefined ? +process.env.FROM * H : place(P, p, len), e = process.env.TO ? +process.env.TO * H : process.env.FROM !== undefined ? Infinity : s + len
  const out = process.env.OUT, save = q => { if (out) fs.writeFileSync(out, JSON.stringify({ goal: g, seconds: q.T, genes: q.genes.map(x => C.to(x)), events: C.events(P, q), way: C.way(P, q), by: 'js', model: MODEL, time: new Date().toISOString() })); else P.publish(q) }; if (!out) { share(P, C, g, D, MODEL); if (p.T < d.seconds - 1) P.publish(p) }
  const r = trade(P, p, { from: s, to: e, phases: +(process.env.PHASES || (wide ? 6 : 4)), tries: +(process.env.TRIES || 14), end: Date.now() + (+a || 420) * 1000, care: +(process.env.CARE || R.of([0.2, 0.2, 0.1, 0.05])), least: +(process.env.LEAST || R.of([0.15, 0.15, 0.08, 0.04])), log, found: save })
  console.log(`${hrs(s)} to ${hrs(Math.min(e, T0))} h: ${hrs(T0)} -> ${hrs(r.p.T)} h, free ${hrs(r.stat.free)}, program ${hrs(r.stat.lp)}, ${r.stat.ok} of ${r.stat.tried} exchanges`)
}
