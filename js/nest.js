'use strict'
/* A goal never takes longer than a plan for something else that reaches it on the way. Looks through the stored plans of all other goals for the ones that get there soon, cuts them off there and leaves out what this goal does not need.
   node nest.js goal,goal.. [seconds per goal] [seed]      better plans go to runs/plans (env OUT: into that folder) */
const fs = require('fs'), path = require('path'), D = process.env.PLANS || path.join(__dirname, '../runs/plans'), kept = new Map()      // name -> [seconds of the plan, its way]
const names = () => fs.readdirSync(D).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)), read = g => { try { return JSON.parse(fs.readFileSync(path.join(D, g + '.json'))) } catch { return null } }, { LEVELS } = require('./convert.js')
const at = (w, G, P) => { let t = 0; if (G.mxp.length || G.gp || G.buy.length || G.lost.length) return Infinity; for (const [s, x] of G.xp) { const k = LEVELS.findIndex(L => P.X(L) >= x - 1); if (k < 0 || !(w.xp[s][k] >= 0)) return Infinity; t = Math.max(t, w.xp[s][k]) } for (const [i, q] of G.items) { if (q !== 1 || !(w.items[i] >= 0)) return Infinity; t = Math.max(t, w.items[i]) } return t }
/* the plans that reach the goal within `far` times `T` seconds, soonest first: [[seconds, name, stored plan]] */
function reach(P, T, C, g, limit, model) {
  const { Search } = require('./search.js'), G = T.goals[g], out = []
  for (const h of names()) {
    if (h === g || !T.goals[h]) continue; const d = read(h); if (!d || Math.floor(d.model) !== Math.floor(model)) continue; let w = d.way; if (!w) { const old = kept.get(h); if (old && old[0] === d.seconds) w = old[1]; else { try { const Q = new Search(T, T.goals[h], 1), q = Q.plan(d.genes.map(x => C.from(x))); Q.simulate(q); w = C.way(Q, q) } catch { w = { xp: T.skills.map(() => []), items: {} } } kept.set(h, [d.seconds, w]) } }
    const t = at(w, G, P); if (t < limit) out.push([t, h, d])
  } return out.sort((a, b) => a[0] - b[0])
}
/* p = the plan so far (or null). Returns [plan or null, where it came from] */
function nest(P, T, C, g, p, secs, log = 0) {
  const { Chain } = require('./chain.js'), { modelOf } = require('./core.js'), t0 = Date.now(), l = reach(P, T, C, g, p ? 1.4 * p.T : Infinity, modelOf(T.goals[g])), ch = new Chain(T, T.goals[g], P.rng.int(1e9)); ch.S = P; if (log) console.log(l.length, 'plans get there', l.slice(0, 5).map(z => `${z[1]} ${(z[0] / 3600).toFixed(2)}`).join(', ')); if (!l.length) return [null, '']
  const L = []; for (const [t, h, d] of l) { if (L.length > 5) break; let q = null; try { q = P.plan(d.genes.map(x => C.from(x))) } catch { continue } if (!P.repair(q, 1.2 * t + 600, 0, 40)) continue; const w = P.plan(P.clean(q)); L.push([P.repair(w, Infinity, 0, 60) ? w : q, h]) } let n = L.length, left = () => secs - (Date.now() - t0) / 1000
  for (let r = 0; L.length && left() > 0; r++) {      // the half that gets shorter goes on
    const each = Math.max(0.3, left() / Math.max(1, Math.ceil(Math.log2(n)) + 1 - r) / L.length); for (const z of L) { z[0] = ch.whole(z[0], each * 0.7, 0.85)[0]; const q = P.tighten(z[0]); if (P.score(q) < P.score(z[0])) z[0] = q; z[0] = P.anneal(z[0], each * 0.3, 0.01) } L.sort((a, b) => P.score(a[0]) - P.score(b[0])); if (log) console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`, L.map(z => `${z[1]} ${(z[0].T / 3600).toFixed(2)}`).join(', ')); if (L.length > 1) L.length = Math.ceil(L.length / 2); else if (left() < 1) break
  } return L[0] || [null, '']
}
module.exports = { nest, reach }

if (require.main === module) {
  const { Search } = require('./search.js'), { Conv } = require('./convert.js'), { modelOf } = require('./core.js'), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), C = new Conv(T), [, , gs, secs, seed] = process.argv, out = process.env.OUT || D
  for (const g of gs.split(',')) {
    const P = new Search(T, T.goals[g], +seed || 1), d = read(g); let p = null; if (d) { p = P.plan(d.genes.map(x => C.from(x))); if (!P.repair(p, Infinity, 0, 300)) p = null }
    const [q, from] = nest(P, T, C, g, p, +secs || 30, 1); console.log(g, p ? (p.T / 3600).toFixed(3) : '-', '->', q ? (q.T / 3600).toFixed(3) + ' h from ' + from : 'nothing'); if (!q || p && P.score(q) >= P.score(p)) continue
    let chk = P.plan(q.genes); if (!P.repair(chk, Infinity, 0, 60)) continue; chk = P.strip(chk); fs.writeFileSync(path.join(out, g + '.json'), JSON.stringify({ goal: g, seconds: chk.T, genes: chk.genes.map(x => C.to(x)), events: C.events(P, chk), way: C.way(P, chk), by: 'js', model: modelOf(T.goals[g]), time: new Date().toISOString() }))
  }
}
