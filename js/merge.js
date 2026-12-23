'use strict'
/* The best parts of plans that different computers improved at the same time:  node merge.js [seconds per goal] [goal,goal..]
   Takes the best plan of a goal and tries every place where the plan of another branch differs. Without this only one computer's work on a long plan would survive. Compared plans are remembered in runs/merged_<goal>.json. */
const fs = require('fs'), path = require('path'), { git } = require('./sync.js'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js'), R = path.join(__dirname, '..'), D = path.join(R, 'runs/plans'), M = g => path.join(R, 'runs/merged_' + g + '.json')
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T), secs = +process.argv[2] || 120, goals = process.argv[3] ? process.argv[3].split(',') : Object.keys(T.goals).filter(g => /^all/.test(g)).reverse()
const load = g => { try { return JSON.parse(fs.readFileSync(path.join(D, g + '.json'))) } catch { return null } }, key = g => JSON.stringify([g.k, g.a, g.c, g.g, g.i, g.n, g.u, g.m, g.x, g.l, g.e, g.f, g.h, g.s, g.q, g.d, g.sd, g.w])
/* the places where B differs from A: [from, to, instead], the longest common sequence stays */
const hunks = (A, B) => {
  const a = A.map(key), b = B.map(key), n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1])
  const out = []; let i = 0, j = 0; while (i < n || j < m) { if (i < n && j < m && a[i] === b[j]) { i++; j++; continue } const i0 = i, j0 = j; while ((i < n || j < m) && !(i < n && j < m && a[i] === b[j])) if (j >= m || i < n && L[i + 1][j] >= L[i][j + 1]) i++; else j++; out.push([i0, i, B.slice(j0, j)]) } return out
}
const merge = (g, plan, others, end) => {
  const P = new Search(T, T.goals[g], 1), read = d => { const q = P.plan(d.genes.map(x => C.from(x))); return P.repair(q, Infinity, 0, 60) ? q : null }; let p = read(plan); if (!p) return null; const T0 = p.T, tried = new Set(); let n = 0, ok = 0
  for (const o of others) {
    const b = read(o); if (!b) continue; if (b.T < p.T) p = b; const B = (b === p ? read(plan) : b).genes, H = hunks(p.genes, B), todo = []; H.forEach((h, k) => { todo.push([k, k]); if (k + 1 < H.length && H[k + 1][0] - h[1] < 4) todo.push([k, k + 1]) }); const base = p.genes.slice(), keep = new Map()
    const at = k => { let s = H[k][0]; for (const [i, d] of keep) if (i < k) s += d; return s }        // where the place is now
    for (const [k0, k1] of todo) {
      if (Date.now() > end) break; if (keep.has(k0) || keep.has(k1)) continue; const i = at(k0), len = H[k1][1] - H[k0][0], mid = k1 > k0 ? base.slice(H[k0][1], H[k1][0]) : [], w = P.clone(p); w.genes.splice(i, len, ...H[k0][2], ...mid, ...(k1 > k0 ? H[k1][2] : [])); 
      const id = base.slice(H[k0][0], H[k1][1]).map(key).join() + '>' + H[k0][2].concat(mid, k1 > k0 ? H[k1][2] : []).map(key).join() + '@' + (H[k0][0] ? key(base[H[k0][0] - 1]) : ''); if (tried.has(id)) continue; n++; tried.add(id)        // many branches share the same older place
      if (!P.repair(w, p.T - 1, Math.max(0, i - 1), 15) || P.score(w) >= P.score(p) - 1e-6) continue; ok++; const d = w.genes.length - p.genes.length; p = w; for (let k = k0; k <= k1; k++) keep.set(k, k === k0 ? d : 0)
    }
  } const chk = P.plan(p.genes); return P.repair(chk, Infinity, 0, 60) ? { q: chk, P, T0, n, ok } : null
}
module.exports = { hunks, merge }
if (require.main === module) {
  const refs = git('for-each-ref', '--format=%(refname:short)', 'refs/remotes/origin').split('\n').filter(r => /\/(cloud-|pc-runs|claude\/project-thread-)/.test(r))
  for (const g of goals) try {
    const now = load(g), MODEL = modelOf(T.goals[g]); if (!now) continue; let seen = []; try { seen = JSON.parse(fs.readFileSync(M(g))) } catch { } const had = new Set(seen), found = new Map()
    for (const r of refs) for (const c of git('log', '-3', '--format=%H', r, '--', `runs/plans/${g}.json`).split('\n').filter(Boolean)) { let s; try { s = git('rev-parse', `${c}:runs/plans/${g}.json`).trim() } catch { continue } if (had.has(s) || found.has(s)) continue; const d = JSON.parse(git('cat-file', 'blob', s)); if (d.model === MODEL && d.seconds < now.seconds * 1.02) found.set(s, d); else had.add(s) }
    const l = [...found].filter(([, d]) => d.seconds !== now.seconds).sort((a, b) => a[1].seconds - b[1].seconds).slice(0, 60); if (l.length) {
      const r = merge(g, now, l.map(z => z[1]), Date.now() + secs * 1000), cur = load(g); if (r && r.q.T < cur.seconds - 1e-6) { fs.writeFileSync(path.join(D, g + '.json.tmpm'), JSON.stringify({ goal: g, seconds: r.q.T, genes: r.q.genes.map(x => C.to(x)), events: C.events(r.P, r.q), way: C.way(r.P, r.q), by: 'js', model: MODEL, time: new Date().toISOString() })); fs.renameSync(path.join(D, g + '.json.tmpm'), path.join(D, g + '.json')) }
      console.log(new Date().toISOString().slice(11, 19), g, `${l.length} plans, ${r ? `${(r.T0 / 3600).toFixed(3)} -> ${(r.q.T / 3600).toFixed(3)} h, best other ${(l[0][1].seconds / 3600).toFixed(3)}, ${r.ok} of ${r.n} places` : 'not playable'}`)
    }
    for (const [s] of found) had.add(s); fs.writeFileSync(M(g), JSON.stringify([...had].slice(-600)))
  } catch (e) { console.log(g, String(e.stack).slice(0, 300)) }
}
