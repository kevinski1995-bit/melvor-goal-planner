'use strict'
/* The best parts of plans that different computers improved at the same time:  node merge.js [seconds per goal] [goal,goal..]
   Takes the best plan of a goal and makes in it what every other branch has changed since it last got a plan from cloud-runs. Without this only one computer's work on a long plan would survive. Plans that were looked at are remembered in runs/merged_<goal>.json. */
const fs = require('fs'), path = require('path'), { git } = require('./sync.js'), { Search, edits, gist: key } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js'), R = path.join(__dirname, '..'), D = path.join(R, 'runs/plans'), M = g => path.join(R, 'runs/merged_' + g + '.json')
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T), secs = +process.argv[2] || 120, goals = process.argv[3] ? process.argv[3].split(',') : Object.keys(T.goals).filter(g => /^all/.test(g)).reverse()
const load = g => { try { return JSON.parse(fs.readFileSync(path.join(D, g + '.json'))) } catch { return null } }
const unite = (P, p, ...x) => P.unite(p, ...x)
module.exports = { edits, unite, key }
/* versions of a plan that were pushed: { s: the name of its file in git, d: the plan, x: its genes } */
const version = (c, g, model) => { try { const s = git('rev-parse', `${c}:runs/plans/${g}.json`).trim(); return { s, get: () => { const d = JSON.parse(git('cat-file', 'blob', s)); return d.model === model ? { s, d: { seconds: d.seconds }, x: d.genes.map(x => C.from(x)) } : null } } } catch { return null } }
const count = l => { const m = new Map(); for (const x of l) { const k = key(x); m.set(k, (m.get(k) || 0) + 1) } return m }, far = (a, b) => { let d = 0; for (const [k, n] of a) d += Math.abs(n - (b.get(k) || 0)); for (const [k, n] of b) if (!a.has(k)) d += n; return d }
if (require.main === module) {
  const refs = git('for-each-ref', '--format=%(refname:short)', 'refs/remotes/origin').split('\n').filter(r => /\/(cloud-|pc-runs|claude\/project-thread-)/.test(r)), log = s => console.log(new Date().toISOString().slice(11, 19), s), h = x => (x / 3600).toFixed(2), S = require('./spread.js')
  for (const g of goals) try {
    const now = load(g), MODEL = modelOf(T.goals[g]), past = (r, n) => git('log', '-' + n, '--format=%H', r, '--', `runs/plans/${g}.json`).split('\n').filter(Boolean); if (!now) continue; let seen = []; try { seen = JSON.parse(fs.readFileSync(M(g))) } catch { } const had = new Set(seen), t0 = Date.now(), end = t0 + secs * 1000
    const news = new Map(); for (const r of refs) if (!/cloud-runs$/.test(r)) for (const c of past(r, 3)) { const v = version(c, g, MODEL); if (v && !had.has(v.s) && !news.has(v.s)) news.set(v.s, { ...v, r }) } if (!news.size) continue
    const base = [], b0 = new Set(); for (const c of past('origin/cloud-runs', 16)) { const v = version(c, g, MODEL); if (!v || b0.has(v.s)) continue; b0.add(v.s); const z = v.get(); if (z) base.push({ ...z, n: count(z.x) }) }      // what was handed out lately
    const L = []; for (const v of news.values()) { had.add(v.s); if (b0.has(v.s)) continue; const z = v.get(); if (!z || z.d.seconds > now.seconds * 1.03) continue; const n = count(z.x); let b = null, q = Infinity; for (const y of base) { const d = far(y.n, n); if (d < q) { q = d; b = y } } if (b && q > 0) L.push([b.d.seconds - z.d.seconds, z, b, v.r]) } L.sort((a, b) => b[0] - a[0])
    if (L.length) {
      const P = new Search(T, T.goals[g], 1), q0 = P.plan(now.genes.map(x => C.from(x))); if (!P.repair(q0, Infinity, 0, 60)) { log(`${g} not playable`); continue } let p = q0, used = 0; const st = { n: 0, ok: 0 }, by = []
      for (const [w, z, b, r] of L) { if (Date.now() > end) { had.delete(z.s); continue } const a = p.T; p = unite(P, p, b.x, z.x, Math.min(end, Date.now() + Math.max(15000, secs * 250)), st); used++; if (p.T < a - 1) by.push(`${r.slice(-6)} ${h(p.T - a)}`) }      // (what there was no time for is looked at next time)
      const m = p.T; if (p !== q0) { p = S.trim(P, p, secs / 8, () => { }).p; p = P.forgo(p, secs / 16, () => { }).p }      // two finds together often make something superfluous
      const q = P.plan(p.genes.slice()), cur = load(g); let w = null; if (!(cur.model > MODEL) && P.repair(q, Infinity, 0, 60) && q.T < cur.seconds - 1e-6) { w = P.strip(q); fs.writeFileSync(path.join(D, g + '.json.tmpm'), JSON.stringify({ goal: g, seconds: w.T, genes: w.genes.map(x => C.to(x)), events: C.events(P, w), way: C.way(P, w), by: 'js', model: MODEL, time: new Date().toISOString() })); fs.renameSync(path.join(D, g + '.json.tmpm'), path.join(D, g + '.json')) }
      log(`${g} ${used} of ${L.length} plans, ${st.ok} places in ${st.n} looks: ${h(now.seconds)} -> ${h(m)} -> ${h(p.T)} h${w ? '' : ' (a better one is there already)'}, ${((Date.now() - t0) / 1000).toFixed(0)} s | ${by.slice(0, 8).join(', ')}`)
    } fs.writeFileSync(M(g), JSON.stringify([...had].slice(-900)))
  } catch (e) { log(`${g} ${String(e.stack).slice(0, 300)}`) }
}
