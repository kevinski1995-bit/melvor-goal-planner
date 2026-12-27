#!/usr/bin/env node
'use strict'
/* Ground for goals of any size: for 10, 100, .. pieces of a thing (or that much money) the stored plan, and how many of its steps, from which on collecting them is done soonest in all. The way to the first piece (js/firsts.js) says little about
   a hundred of them: for those it can pay to become strong first. Estimated with the prices of that moment; a search that starts from there finds its own way.
   node js/grounds.js find <part/parts> <out.json.gz> [plan,plan]      node js/grounds.js join <out.json> <file.gz> ..
   { items: { item: { pieces: [[plan, steps, seconds in all, seconds at that step], ..up to three] } }, gp: { coins: [[..], ..] } }; steps counts the entries of `genes` as they are stored. js/firsts.js puts the steps right for the plans of today */
const fs = require('fs'), path = require('path'), zlib = require('zlib'), [, , what, ...arg] = process.argv, H = 3600, D = process.env.PLANS || path.join(__dirname, '../runs/plans'), COUNTS = [10, 100, 1000, 10000], COINS = [1e6, 1e7, 1e8, 1e9]
const put = (m, a, q, z) => { const o = m[a] ||= {}; if (!o[q] || z[2] < o[q][2]) o[q] = z }
if (what === 'join') {      // the best three plans of every amount, as long as they are not half as long again as the best one
  const all = { items: {}, gp: {} }, from = {}, add = (m, a, q, z) => { const o = m[a] ||= {}; (o[q] ||= []).push(z) }; for (const f of arg.slice(1)) { const d = JSON.parse(zlib.gunzipSync(fs.readFileSync(f))); for (const i in d.items) for (const q in d.items[i]) add(all.items, i, q, d.items[i][q]); for (const q in d.gp) add(all, 'gp', q, d.gp[q]); for (const i in d.from) for (const q in d.from[i]) from[i + q] = d.from[i][q] }
  const best = l => l.sort((a, b) => a[2] - b[2]).filter((z, k) => k < 3 && z[2] < 1.5 * l[0][2]); let n = 0, m = 0
  for (const i in all.items) { for (const q in all.items[i]) { m++; const l = best(all.items[i][q]); if (l[0][2] < 0.9 * (from[i + q] ?? 1e18)) { n++; all.items[i][q] = l } else delete all.items[i][q] } if (!Object.keys(all.items[i]).length) delete all.items[i] }      // (from: straight from the start)
  for (const q in all.gp) all.gp[q] = best(all.gp[q]); fs.writeFileSync(arg[0], JSON.stringify(all)); console.log(Object.keys(all.items).length, 'items,', n, 'of', m, 'amounts are done sooner from a stored plan'); process.exit()
}
const { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js'), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T), [i0, n] = (arg[0] || '0/1').split('/').map(Number), gear = new Set(T.eq.map(e => e.i)), t0 = Date.now()
const L = arg[2] ? arg[2].split(',') : Object.keys(T.goals).filter(g => !T.goals[g].lib && !g.endsWith('_over')).sort().filter((_, k) => k % n === i0), I = T.items.map((x, i) => i).filter(i => /^(melvor|currency)/.test(T.items[i]) && !gear.has(i)), out = { items: {}, gp: {}, from: {} }
if (!L.length) process.exit(); T.play = true      // (every point gets its own prices)
for (const g of L) {
  let d; try { d = JSON.parse(fs.readFileSync(path.join(D, g + '.json'))) } catch { continue } const G = T.goals[g]; if (Math.floor(d.model) < Math.floor(modelOf(G))) continue; const P = new Search(T, G, 1); if (T.loot === undefined) P.loot = G.loot ?? 1800; const p = P.plan(d.genes.map(x => C.from(x))); try { P.simulate(p) } catch (e) { continue }
  const N = p.genes.length, top = Math.min(p.T, 500 * H), at = new Set([0]); for (const h of [5, 10, 15, 20, 30, 40, 55, 70, 90, 120, 160, 220, 300, 400, 500]) if (h * H < 0.97 * p.T) at.add(p.snap.findIndex(z => z[0] >= h * H)); if (p.T <= top) at.add(N)
  for (const k of at) {
    const [t, st] = p.snap[k]; if (!k && Object.keys(out.from).length) continue; P.estimate(st); for (const i of I) { let last = 0; for (const q of COUNTS) { const r = st.items[i] >= q ? 0 : P.now(st, i, q - st.items[i]); if (!(t + r < 5e7) || last && t + r < last) break; last = t + r; if (!k) (out.from[T.items[i]] ||= {})[q] = Math.round(r); put(out.items, T.items[i], q, [g, k, Math.round(t + r), Math.round(t)]) } }
    for (const q of COINS) { const r = Math.max(0, q - st.gp) * P.cg; put({ gp: out.gp }, 'gp', q, [g, k, Math.round(t + r), Math.round(t)]) }
  } console.log(g, (p.T / H).toFixed(1), at.size, 'points', ((Date.now() - t0) / 1000).toFixed(0) + ' s')
}
for (const i in out.items) for (const q in out.items[i]) if (!(out.items[i][q][2] > H) || !out.items[i][q][1]) delete out.items[i][q]
fs.writeFileSync(arg[1], zlib.gzipSync(JSON.stringify(out), { level: 9 })); console.log('done')
