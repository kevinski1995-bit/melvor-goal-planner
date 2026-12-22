'use strict'
/* Plans for goals with many parts: one part after the other, each searched from the state that the parts before it have reached, then everything together.
   node chain.js goal [seconds per part] [seed] [seconds for the whole plan]      the result goes to runs/plans if it is better */
const fs = require('fs'), path = require('path'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), { MODEL } = require('./core.js')
/* one part of a large goal: what it brings for the other parts (experience in their skills, money) counts at the price it has there */
class Part extends Search {
  credit(p) { const w = this.worth_, e = p.snap[p.genes.length]?.[1], b = this.start_; if (!w || !e) return 0; let c = 0; for (const [s, x, y] of w.xp) if (b.xp[s] < x) c += y * (Math.min(e.xp[s], x) - b.xp[s]); if (w.gp) c += w.gp * Math.max(0, this.funds(e) - this.f0); return Math.min(c, 0.5 * p.T) }      // never a reason to do more than the part needs
  score(p) { return p.T + this.block * p.genes.length - this.credit(p) }
  repair(p, limit = Infinity, from, fixes) { return super.repair(p, limit === Infinity ? limit : limit + 1.5 * Math.max(0, this.last_ || 0) + 0.2 * Math.abs(limit), from, fixes) }
  mutate(p) { this.last_ = this.credit(p); return super.mutate(p) }
}
class Chain {
  constructor(T, goal, seed) { this.T = T; this.goal = goal; this.seed = seed; this.S = new Search(T, goal, seed); this.log = 0 }
  /* parts of the goal in steps of levels; a skill that needs others (or all fights) comes in any order: its own search trains what it lacks */
  parts(tiers) {
    const P = this.S, R = P.rng, l = []; let lo = 0
    for (const L of tiers) { const z = []; for (const [s, x] of this.goal.xp) { const y = Math.min(x, L >= 99 ? x : P.X(L) + 1e-6); if (y > lo) z.push([R.next() + this.late(s) * (R.next() < 0.85), s, y]) } z.sort((a, b) => a[0] - b[0]); l.push(...z.map(q => ({ xp: [[q[1], q[2]]] }))) } return l
  }
  late(s) { const P = this.S, n = this.T.skills[s].slice(8); return P.cs.includes(s) ? s === P.STR || s === P.ATT ? 2 : s === P.PRAY || s === P.SLAY || s === P.HP ? 4 : 3 : n === 'Summoning' ? 1.5 : n === 'Township' ? 9 : ['Astrology', 'Agility', 'Thieving'].includes(n) ? 0 : 0.5 }      // fights with what the other skills can make
  piece(st, part, secs, seed, limit = Infinity) {      // best plan for one part from state st: [genes, end state, seconds]
    const g = { xp: [], items: [], gp: 0, mxp: [], buy: this.goal.buy, lost: [], ...part }; const Q = new Part(this.T, g, seed, st); Q.t0 = this.now || 0; Q.f0 = Q.funds(st); if (this.prices) Q.worth_ = { xp: this.goal.xp.filter(z => z[0] !== part.xp?.[0][0] && this.prices[this.T.skills[z[0]]]).map(z => [z[0], z[1], 0.8 * this.prices[this.T.skills[z[0]]]]), gp: this.rest > 3 ? 0.5 * Math.min(Q.cg, 1e-2) : 0 }; if (Q.done(st)) return [[], st, 0]
    for (const [i, q] of this.goal.items) Q.keep[i] = Math.max(q, Q.keep[i]); let p = Q.race(secs, 1500, 12); if (!p) return null; const e = p.snap.at(-1)[1]
    const u = g.xp.length ? ['xp', g.xp[0][0], g.xp[0][1]] : null; const n = p.genes.length - 1; return [p.genes.map((x, k) => x.k === 'do' && (x.u[0] === 'goal' || k === n) && u ? { ...x, u } : x), Q.copy(e), p.T, Q.score(p)]      // the last block stops as soon as the part is done, whatever it was meant for
  }
  /* the cheapest next step first: every skill waits with its next level, the one that costs least time from here is done (costs only fall while others are done,
     so a price from earlier is a good guess and only the cheapest one has to be looked at again) */
  greedy(secs, tiers, noise = 0.3) {
    const T = this.T, P = this.S, R = P.rng, N = [], look = secs / 3; const paid = {}; let st = P.start_, genes = [], t = 0, n = 0
    const next = (s, x) => { const L = tiers.find(L => (L >= 99 ? x : P.X(L) + 1e-6) > st.xp[s] + 1); return L === undefined ? null : { s, x, to: L >= 99 ? x : Math.min(x, P.X(L) + 1e-6), at: -1, cost: 0, f: Math.exp(noise * (R.next() * 2 - 1)) } }
    for (const [s, x] of this.goal.xp) { const z = next(s, x); if (z) N.push(z) }
    while (N.length) {
      this.rest = N.length; this.now = t; N.sort((a, b) => a.cost * (a.cost > 0 ? a.f : 1) - b.cost * (b.cost > 0 ? b.f : 1)); const z = N[0]; if (z.fail > 5) return null
      if (st.xp[z.s] >= z.to - 1) { N.shift(); const y = next(z.s, z.x); if (y) N.push(y); continue }
      if (z.at !== n) { const r = this.piece(st, { xp: [[z.s, z.to]] }, look, this.seed * 1000 + R.int(999)); z.at = n; if (r) { z.cost = r[3]; z.r = r } else { z.cost = z.cost * 2 + 1e6; z.r = null; z.fail = (z.fail || 0) + 1 } continue }
      let r = this.piece(st, { xp: [[z.s, z.to]] }, secs, this.seed * 1000 + R.int(999)); if (!r || z.r && z.r[3] < r[3]) r = z.r; if (!r) { z.at = -1; continue }
      if (this.log) console.log(`${(t / 3600).toFixed(1).padStart(8)} h  ${T.skills[z.s].slice(8)} ${P.level(z.to)}  ${(r[2] / 3600).toFixed(2)} h  ${r[0].length} blocks`)
      if (genes.length) genes.push({ k: 'cut' }); if (z.to >= z.x - 1) paid[T.skills[z.s]] = Math.min(1, r[2] / Math.max(1, z.to - st.xp[z.s])); genes.push(...r[0]); st = r[1]; t += r[2]; n++; N.shift(); const y = next(z.s, z.x); if (y) N.push(y)
    } this.sum = t; this.paid = paid; return genes
  }
  build(secs, tiers, order = this.parts(tiers)) {
    const T = this.T; let st = this.S.start_, genes = [], t = 0; const open = order.slice(); let n = 0
    while (open.length) { this.now = t;
      const part = open.shift(), r = this.piece(st, part, secs, this.seed * 1000 + n++); if (!r) { if ((part.tries = (part.tries || 0) + 1) > 3) return null; open.splice(Math.min(3, open.length), 0, part); continue }
      if (this.log && r[2] > 0) console.log(`${(t / 3600).toFixed(1).padStart(8)} h  ${part.xp ? T.skills[part.xp[0][0]].slice(8) + ' ' + this.S.level(part.xp[0][1]) : JSON.stringify(part)}  ${(r[2] / 3600).toFixed(2)} h  ${r[0].length} blocks`)
      if (genes.length && r[0].length) genes.push({ k: 'cut' }); genes.push(...r[0]); st = r[1]; t += r[2]
    } this.sum = t; return genes
  }
}
module.exports = { Chain }
if (require.main === module) {
  const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), g = process.argv[2], secs = +process.argv[3] || 4, seed = +process.argv[4] || 1, C = new Chain(T, T.goals[g], seed), V = new Conv(T), t0 = Date.now(); C.log = 1
  const tiers = (process.env.TIERS || '99').split(',').map(Number), pf = path.join(__dirname, '../runs/prices.json'); if (process.env.PRICES !== '0' && fs.existsSync(pf)) C.prices = JSON.parse(fs.readFileSync(pf))[g]?.paid; const genes = process.env.ORDER ? C.build(secs, tiers) : C.greedy(secs, tiers); if (!genes) { console.log('no chain'); process.exit() } console.log('prices', JSON.stringify(C.paid)); console.log('chain', (C.sum / 3600).toFixed(1), 'h', genes.length, 'blocks', ((Date.now() - t0) / 1000).toFixed(0), 's')
  const P = C.S; let p = P.plan(genes); if (!P.repair(p, Infinity, 0, 3000)) { console.log('whole plan', P.why || p.why); process.exit() } console.log('whole', (p.T / 3600).toFixed(1), 'h', p.genes.length, 'blocks')
  if (+process.argv[5]) p = P.anneal(p, +process.argv[5], 0.003, 20); const q = P.plan(p.genes); if (!P.repair(q, Infinity, 0, 60)) { console.log('check', q.why); process.exit() }
  const file = path.join(__dirname, '../runs/plans', g + '.json'); let old = null; try { old = JSON.parse(fs.readFileSync(file)) } catch { } console.log(g, (q.T / 3600).toFixed(1), 'h', q.genes.length, 'blocks, stored', old && (old.seconds / 3600).toFixed(1))
  if (!old || q.T < old.seconds - 1e-6) { fs.writeFileSync(file + '.tmp' + process.pid, JSON.stringify({ goal: g, seconds: q.T, genes: q.genes.map(x => V.to(x)), events: V.events(P, q), by: 'js', model: MODEL, time: new Date().toISOString() })); fs.renameSync(file + '.tmp' + process.pid, file); console.log('stored') }
}
