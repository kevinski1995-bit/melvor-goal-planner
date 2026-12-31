#!/usr/bin/env node
'use strict'
/* Which stored plan has a thing first, and after how many of its steps: a start for goals that have no plan of their own. The beginning of that plan gets there in `seconds`, so a search that needs longer can take it (made lean, it is
   shorter still).   node js/firsts.js <out.json> [folder with plans]
   { items: { item: [plan, steps, seconds] }, own: { key of an upgrade: [plan, steps, seconds] }, mast: { mastery: { 50: [plan, steps, seconds], 99: .. } },
     kills: { monster: [plan, steps before its first fight with it, seconds] }, one that no plan ever fights has the entry of a stronger one,
      tasks: { stored plan for several things at once: [[item, 'dung_<name>' or 'skill:<skill>', amount], ..] },
      groups: { stored plan for skills that are trained together (grp_…): [skills, experience of each, seconds it saves against the plans for one skill each] },
     grounds: js/grounds.json with the steps counted in these plans: { items: { item: { pieces: [[plan, steps, seconds in all], ..] } }, gp: { coins: [..] } } }; steps counts the entries of `genes` as they are stored */
const fs = require('fs'), path = require('path'), os = require('os'), D = process.argv[3] || path.join(__dirname, '../runs/plans'), put = (m, key, z) => { if (!m[key] || z[2] < m[key][2]) m[key] = z }
let ground = null; try { ground = JSON.parse(fs.readFileSync(path.join(__dirname, 'grounds.json'))) } catch { }
/* every core plays its share of the plans, then the results are put together (env PART: one share) */
if (!process.env.PART) {
  const n = Math.max(1, Math.min(8, os.cpus().length, Math.floor(os.freemem() / 1.5e9))), out = k => path.join(os.tmpdir(), `firsts_${process.pid}_${k}.json`), all = { items: {}, own: {}, mast: {}, kills: {} }, at = {}; let left = n, plans = 0, bad = 0
  for (let k = 0; k < n; k++) require('child_process').spawn(process.execPath, ['--max-old-space-size=1800', __filename, out(k), D], { env: { ...process.env, PART: `${k}/${n}` }, stdio: ['ignore', 'ignore', 'inherit'] }).on('exit', c => {
    if (c) { console.error('part', k, 'failed'); process.exit(1) } const d = JSON.parse(fs.readFileSync(out(k))); fs.unlinkSync(out(k)); plans += d.n; bad += d.bad; Object.assign(at, d.at); for (const x of ['items', 'own', 'kills']) for (const i in d[x]) put(all[x], i, d[x][i]); for (const m in d.mast) for (const L in d.mast[m]) put(all.mast[m] ||= {}, L, d.mast[m][L])
    if (!--left) { const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))).mon, l = Object.entries(all.kills); for (const m in M) if (/^melvor/.test(m) && !all.kills[m]) for (const [b, z] of l) if (M[b] && M[b].clv >= M[m].clv) put(all.kills, m, z)
      const several = () => { const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), r = {}; for (const g in T.goals) if (/^task_/.test(g) && fs.existsSync(path.join(D, g + '.json'))) { const G = T.goals[g]; r[g] = [...G.items.map(([i, q]) => { const x = T.items[i]; return [x.startsWith('cleared:') ? 'dung_' + x.split(':')[2] : x, q] }), ...G.xp.map(([k, x]) => ['skill:' + T.skills[k], x])] } return r }
      /* skills that are trained together (grp_…): only those that save something against the plans for each skill alone */
      const groups = () => { const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), r = {}, secs = g => { const f = path.join(D, g + '.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)).seconds : Infinity }, one = new Map(); for (const g in T.goals) if (/^[a-z]+\d+$/.test(g)) { const G = T.goals[g]; if (G.xp.length === 1 && !G.items.length && !G.mxp.length && !G.gp && !(G.own || []).length && !(G.fill || []).length && !G.buy.length) { const k = G.xp[0].join('|'), t = secs(g); if (t < (one.get(k) ?? Infinity)) one.set(k, t) } }
        for (const g in T.goals) if (/^grp_/.test(g)) { const G = T.goals[g], t = secs(g); if (!(t < Infinity)) continue; const w = G.xp.reduce((n, z) => n + (one.get(z.join('|')) ?? Infinity), 0) - t; if (w > 0 && w < Infinity) r[g] = [G.xp.map(z => T.skills[z[0]]), G.xp[0][1], Math.round(w)] } return r }
      const sorted = m => Object.fromEntries(Object.entries(m).sort((a, b) => a[0] < b[0] ? -1 : 1)); const turn = o => { const r = {}; for (const q in o) { const l = o[q].filter(z => at[z[0]]).map(z => [z[0], at[z[0]][z[3]], z[2]]); if (l.length) r[q] = l } return r }, g = ground && { items: Object.fromEntries(Object.entries(ground.items).map(([i, o]) => [i, turn(o)]).filter(z => Object.keys(z[1]).length)), gp: turn(ground.gp) }
      fs.writeFileSync(process.argv[2], JSON.stringify({ items: sorted(all.items), own: sorted(all.own), mast: sorted(all.mast), kills: sorted(all.kills), ...g ? { grounds: g } : {}, tasks: several(), groups: groups() })); console.log(`${plans} plans, ${Object.keys(all.items).length} items, ${Object.keys(all.own).length} upgrades, ${Object.keys(all.mast).length} masteries, ${Object.keys(all.kills).length} monsters${bad ? `, ${bad} plans left out` : ''}`) }
  }); return
}
const { Search } = require('./search.js'), { Conv } = require('./convert.js'), [part, parts] = process.env.PART.split('/').map(Number), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T); T.play = true
const items = {}, own = {}, mast = {}, kills = {}, at = {}, asked = new Map(); let n = 0, bad = 0; if (ground) for (const o of [...Object.values(ground.items), ground.gp]) for (const l of Object.values(o)) for (const z of l) asked.set(z[0], (asked.get(z[0]) || new Set()).add(z[3]))
for (const f of fs.readdirSync(D).filter(f => f.endsWith('.json') && !f.endsWith('_over.json')).sort().filter((_, k) => k % parts === part)) {      // (a plan with a larger mastery pool is no beginning for others)
  const d = JSON.parse(fs.readFileSync(path.join(D, f))), G = T.goals[d.goal]; if (!d.genes || !G) continue; const P = new Search(T, G, 1), p = P.plan(d.genes.map(x => C.from(x))); try { P.simulate(p) } catch (e) { bad++; continue } if (p.genes.length !== d.genes.length) { bad++; continue } n++; for (const t of asked.get(d.goal) || []) { const k = p.snap.findIndex(z => z[0] >= t - 1); (at[d.goal] ||= {})[t] = k < 0 ? p.genes.length : k }
  for (let k = 0; k < p.genes.length; k++) {
    const x = p.genes[k], f = x.k === 'do' && x.a !== 'AGI' && P.act(x.a), met = f && f.kind === 'combat' ? f.dung !== undefined ? T.dung[f.dung].mons.map(z => z[0]) : f.mon !== undefined ? [f.mon] : [] : []; for (const m of met) if (/^melvor/.test(m)) put(kills, m, [d.goal, k, Math.round(p.snap[k][0])])
    const a = p.snap[k][1], b = p.snap[k + 1][1], z = [d.goal, k + 1, Math.round(p.snap[k + 1][0])]; for (let i = 0; i < P.nI; i++) if (b.items[i] >= 1 - 1e-9 && a.items[i] < 1 - 1e-9) put(items, T.items[i], z)
    for (let g = 0; g < b.own.length; g++) if (b.own[g] && !a.own[g]) put(own, T.boosts[g].key, z)
    for (const L of [50, 99]) { const x = P.X(L) - 1e-6; for (let m = 0; m < b.mxp.length; m++) if (b.mxp[m] >= x && a.mxp[m] < x) put(mast[T.mids[m]] ||= {}, L, z) }
  }
}
fs.writeFileSync(process.argv[2], JSON.stringify({ items, own, mast, kills, at, n, bad }))
