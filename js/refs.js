'use strict'
/* Reference runs: hard goals solved from scratch many times, each start independent (no stored plan), with different settings.
   node js/refs.js <until HH:MM local> [workers]     results: runs/refs/runs.jsonl (one line per start), runs/refs/<goal>.json (best plan)
   Shows how close independent starts end and which settings reach the best plan fastest. */
const fs = require('fs'), path = require('path'), { fork } = require('child_process')
const D = path.join(__dirname, '../runs/refs'), X99 = 13034431
const GOALS = {      // skill indices as in tables.json
  wcfm99: { label: 'Woodcutting + Firemaking 99', s: [14, 4] },
  msm99: { label: 'Mining + Smithing 99', s: [9, 11] },
  fc99: { label: 'Fishing + Cooking 99', s: [5, 2] },
  asd99: { label: 'Attack + Strength + Defence 99', s: [16, 17, 18] },
  fcfm99: { label: 'Woodcutting + Firemaking + Fishing + Cooking 99', s: [14, 4, 5, 2] }
}
const goal = k => GOALS[k] ? { label: GOALS[k].label, xp: GOALS[k].s.map(s => [s, X99]), items: [], gp: 0, mxp: [], buy: [], lost: [] } : null
if (process.argv[2] === 'worker') {
  const { Search } = require('./search.js'), { Conv } = require('./convert.js'), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T)
  process.on('disconnect', () => process.exit())
  process.on('message', ({ g, secs, seed, race, temp, tries }) => {
    const t0 = Date.now(), G = goal(g) || T.goals[g], r = { g, secs, seed, race, temp, tries }
    try {
      const P = new Search(T, G, seed), curve = []; let p = P.race(secs * race, tries)
      if (p) { curve.push([Math.round((Date.now() - t0) / 1000), p.T]); const left = () => secs - (Date.now() - t0) / 1000; while (left() > 5) { p = P.anneal(p, Math.min(60, left()), temp); curve.push([Math.round((Date.now() - t0) / 1000), p.T]) } }
      if (p) { const chk = P.plan(p.genes); if (!P.repair(chk, Infinity, 0, 60)) throw P.why || chk.why; r.seconds = chk.T; r.blocks = chk.genes.length; r.curve = curve
        const f = path.join(D, g + '.json'); let old = null; try { old = JSON.parse(fs.readFileSync(f)) } catch { } if (!old || chk.T < old.seconds) { fs.writeFileSync(f + '.tmp' + process.pid, JSON.stringify({ goal: g, label: G.label, seconds: chk.T, genes: chk.genes.map(x => C.to(x)), seed, race, temp, tries, secs, time: new Date().toISOString() })); fs.renameSync(f + '.tmp' + process.pid, f) } }
      else r.why = P.why ? String(P.why.kind) : '?'
    } catch (e) { r.why = String(e.stack || e).split('\n').slice(0, 2).join(' ') }
    r.wall = Math.round((Date.now() - t0) / 1000); process.send(r)
  })
} else {
  fs.mkdirSync(D, { recursive: true }); const [hh, mm] = (process.argv[2] || '21:45').split(':').map(Number), end = new Date(); end.setHours(hh, mm, 0, 0)
  const n = +process.argv[3] || 20, out = path.join(D, 'runs.jsonl'), log = s => console.log(new Date().toTimeString().slice(0, 8), s)
  const R = (l, s) => l[s % l.length], SECS = [120, 300, 600], RACE = [0.2, 0.5, 0.8], TEMP = [0.003, 0.015, 0.06], TRIES = [400, 1500]
  const keys = [...Object.keys(GOALS), 'all99']; let seed = 1000, k = 0
  const job = () => { const g = keys[k++ % keys.length], s = seed++; return { g, seed: s, secs: g === 'all99' ? 900 : R(SECS, s), race: R(RACE, s * 7 + 1), temp: R(TEMP, s * 13 + 2), tries: R(TRIES, s * 3) } }
  const mk = i => { const w = fork(__filename, ['worker'], { execArgv: ['--max-old-space-size=' + (i < 4 ? 1700 : 1000), '--single-threaded-gc'] }); w.on('message', r => { fs.appendFileSync(out, JSON.stringify(r) + '\n'); log(`${r.g.padEnd(7)} seed ${r.seed} ${r.secs} s race ${r.race} temp ${r.temp} -> ${r.seconds ? (r.seconds / 3600).toFixed(3) + ' h' : 'FAIL ' + r.why}`); give(w, i) }); w.on('exit', c => { if (Date.now() < end - 60e3) { log('worker died ' + c); mk(i) } }); give(w, i) }
  const give = (w, i) => { let j = job(); if (i >= 4 && j.g === 'all99') j = job(); if (Date.now() + j.secs * 1000 > end) { w.disconnect(); return } w.send(j) }
  for (let i = 0; i < n; i++) mk(i); log(`${n} workers until ${end.toTimeString().slice(0, 5)}`)
}
