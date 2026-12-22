'use strict'
/* Solves the reference goals (js/refgoals.js) with much computing time: many independent ways to a plan, each improved for a while before it is compared with the best one.
   node solve.js <goal> <seconds> [seed] [way]      one try;      node solve.js loop <slot/slots>      tries without end by runs/ref/schedule.json
   Plans go to runs/ref/<goal>.json, every try is one line in runs/ref/tries_<host>.jsonl: what each way brings, and how close independent tries come to each other. */
const fs = require('fs'), path = require('path'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), { Chain } = require('./chain.js'), { modelOf } = require('./core.js'), RG = require('./refgoals.js')
const R_ = path.join(__dirname, '..'), D = path.join(R_, 'runs/ref'), P_ = path.join(R_, 'runs/plans'), rd = f => { try { return JSON.parse(fs.readFileSync(f)) } catch { return null } }
const T = RG.add(JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json')))), C = new Conv(T), HOST = process.env.HOST_ID || require('os').hostname().slice(0, 12)
const load = g => { const a = rd(path.join(D, g + '.json')), b = rd(path.join(P_, g + '.json')); return !a ? b : !b ? a : (b.model || 0) === (a.model || 0) && b.seconds < a.seconds ? b : a }
const save = (g, P, p, how) => {
  const f = path.join(D, g + '.json'), now = rd(f), m = modelOf(T.goals[g]); if (now && now.model === m && now.seconds <= p.T + 1e-6) return false
  fs.mkdirSync(D, { recursive: true }); fs.writeFileSync(f + '.tmp' + process.pid, JSON.stringify({ goal: g, seconds: p.T, genes: p.genes.map(x => C.to(x)), by: how, model: m, time: new Date().toISOString() })); fs.renameSync(f + '.tmp' + process.pid, f); return true
}
const skillsOf = g => new Map(RG.goalOf(T, g).xp), covers = (a, b) => { const A = skillsOf(a), B = skillsOf(b); for (const [s, x] of B) if (!(A.get(s) >= x - 1)) return false; return !T.goals[b].items.length && !T.goals[b].gp && !T.goals[b].mxp.length }
const stored = () => { const o = new Set(); for (const d of [D, P_]) try { for (const f of fs.readdirSync(d)) if (f.endsWith('.json') && T.goals[f.slice(0, -5)]) o.add(f.slice(0, -5)) } catch { } return [...o] }
class Solver {
  constructor(g, seed = 1, root = null) { this.g = g; this.goal = RG.goalOf(T, g); this.P = new Search(T, this.goal, seed, root); this.R = this.P.rng; this.C = new Chain(T, this.goal, seed); this.C.S = this.P; this.seed = seed; this.S = skillsOf(g) }
  play(genes, fixes = 1500, limit = Infinity) { const p = this.P.plan(genes); return this.P.repair(p, limit, 0, fixes) ? p : null }
  read(g) { const d = load(g); if (!d) return null; try { return d.genes.map(x => C.from(x)) } catch { return null } }
  clean(p, n = 4) { for (let k = 0; k < n; k++) { const l = this.P.clean(p); if (l.length >= p.genes.length) break; const q = this.play(l, 60); if (!q || q.T > p.T) break; p = q } return p }
  /* what a block is for: the skill it trains for this goal, or what is made of it later */
  useful(p) {
    const P = this.P, G = p.genes, need = new Uint8Array(P.nI), keep = new Uint8Array(G.length); let any = 0
    for (let k = G.length - 1; k >= 0; k--) { const x = G[k]; if (x.k === 'cut') continue; if (x.k !== 'do') { keep[k] = 1; for (const i of P.geneUses(x)) need[i] = 1; continue } const a = P.act(x.a), s = a.skill, u = x.u, serves = u[0] === 'have' ? need[u[1]] : u[0] === 'xp' ? this.S.has(u[1]) : u[0] === 'goal' || this.S.has(s) || (a.kind === 'combat' && P.T.styles[a.style].gain.some(z => this.S.has(z[0]))) || u[0] === 'marks'; if (serves) { keep[k] = 1; any++; for (const i of P.geneUses(x)) need[i] = 1 } }
    return G.filter((_, k) => keep[k])
  }
  /* a plan for more skills: everything it has built up is there at first; then what this goal does not need goes, skill by skill, the longest ones first, as long as the plan gets shorter.
     So investments that pay only together are found, which single additions never find */
  over(from, secs = this.secs * 0.6) {
    const g = this.read(from); if (!g) return null; const P = this.P, t0 = Date.now(), left = () => Date.now() - t0 < secs * 1000; let best = this.play(g, 600); if (!best) return null; best = this.clean(best); const skill = x => x.k === 'do' && x.a !== 'AGI' && P.act(x.a).kind !== 'combat' ? P.act(x.a).skill : x.k === 'do' ? (x.a === 'AGI' ? P.AGI : -1) : -2
    const take = l => { const q = this.play(l, 400, best.T - 1); if (!q) return false; const c = this.clean(q, 1); if (c.T >= best.T - 1e-6) return false; best = c; return true }
    for (let again = 0; again < 3 && left(); again++) {
      const D = new Map(), T0 = best.T; best.genes.forEach((x, k) => { if (x.k !== 'do') return; const d = best.snap[k + 1][0] - best.snap[k][0], s = x.u[0] === 'xp' && !this.S.has(x.u[1]) ? 'xp' + x.u[1] : skill(x) >= 0 && !this.S.has(skill(x)) ? 'by' + skill(x) : P.act(x.a).kind === 'combat' && ![...P.T.styles[P.act(x.a).style].gain.map(z => z[0]), P.HP, P.PRAY, P.SLAY].some(z => this.S.has(z)) ? 'fight' : null; if (s) D.set(s, (D.get(s) || 0) + d) })
      for (const [s] of [...D].sort((a, b) => b[1] - a[1])) { if (!left()) break; const is = x => x.k === 'do' && (s === 'fight' ? P.act(x.a).kind === 'combat' : s.startsWith('xp') ? x.u[0] === 'xp' && x.u[1] === +s.slice(2) : skill(x) === +s.slice(2)); if (!take(best.genes.filter(x => !is(x)))) for (const f of [0.5, 0.75]) { let t = 0; const L = D.get(s); if (take(best.genes.filter((x, k) => { if (!is(x)) return true; t += best.snap[k + 1][0] - best.snap[k][0]; return t < f * L }))) break } }
      take(this.useful(best)); if (best.T > 0.97 * T0) break
    } return best
  }
  /* plans for some of the skills each, one after the other */
  join(parts) { let l = []; for (const g of parts) { const x = this.read(g); if (!x) return null; if (l.length) l.push({ k: 'cut' }); l.push(...x.map(y => y.k === 'do' && y.u[0] === 'goal' ? { ...y, u: ['xp', ...T.goals[g].xp[0]] } : y)) } const p = this.play(l, 2500); return p && this.clean(p) }
  /* sets of stored goals that make up this one together */
  split() { const R = this.R, l = stored().filter(g => g !== this.g && covers(this.g, g) && [...skillsOf(g)].every(([s, x]) => x >= this.S.get(s) - 1)), left = new Set(this.S.keys()), out = []; while (left.size) { const c = l.filter(g => [...skillsOf(g).keys()].some(s => left.has(s))); if (!c.length) return null; const w = c.map(g => [...skillsOf(g).keys()].filter(s => left.has(s)).length ** 2), g = this.P.weighted(c, w); out.push(g); for (const s of skillsOf(g).keys()) left.delete(s) } for (let i = out.length - 1; i > 0; i--) { const j = R.int(i + 1); [out[i], out[j]] = [out[j], out[i]] } return out }
  start(way) {
    const R = this.R, P = this.P; switch (way) {
      case 'old': { const l = this.read(this.g); return l && this.play(l, 300) }
      case 'fresh': return P.race(this.secs * 0.3, 1500, R.of([6, 12, 24]))
      case 'chain': { const l = this.C.greedy(R.of([1, 2, 3]) * Math.min(1, this.secs / 200), R.of([[99], [50, 99], [40, 70, 99], [70, 99], [60, 85, 99]]), R.of([0, 0.3, 0.8])); return l && this.play(l, 2500) }
      case 'over': { const l = stored().filter(g => g !== this.g && covers(g, this.g) && !T.goals[g].mxp.length); if (!l.length) return null; const g = P.weighted(l, l.map(x => 1 / skillsOf(x).size)); this.from = g; return this.over(g) }
      case 'join': { if (this.S.size < 2) return null; const l = this.split(); if (!l) return null; this.from = l.join('>'); return this.join(l) }
      case 'near': { const [s, x] = this.goal.xp[0], l = stored().filter(g => g !== this.g && T.goals[g].xp.length === 1 && T.goals[g].xp[0][0] === s && T.goals[g].xp[0][1] > 0.1 * x); if (!l.length || this.S.size > 1) return null; const g = R.of(l); this.from = g; const y = this.read(g); return y && this.play(y, 600) }
    } return null
  }
  /* long plans stretch by stretch and with single changes of the whole plan, short ones by annealing */
  improve(p, secs, heat = 0.015) {
    const P = this.P, R = this.R, t0 = Date.now(), left = () => secs - (Date.now() - t0) / 1000
    if (p.genes.length < 90) { while (left() > 1) p = P.anneal(p, Math.min(left(), Math.max(10, secs / 3)), heat *= 0.6); return p }
    while (left() > 1) {
      const r = R.next(); if (r < 0.2) { P.look(p); const t1 = Date.now(); while (Date.now() - t1 < 5000) { const k = P.byTime(p, g => g.k === 'do'), q = k < 0 ? null : P.tune(p, k); if (q) p = q } } else if (r < 0.65) p = this.C.whole(p, Math.min(left(), 8))[0]; else p = this.C.stretch(p, R.of([2, 4, 8]))
    } return p
  }
  solve(secs, way) {
    this.secs = secs; const t0 = Date.now(), before = load(this.g)?.seconds; let p = this.start(way); if (!p) return { g: this.g, way, fail: this.P.why ? `${this.P.why.kind} ${T.items[this.P.why.what] || this.P.why.what}` : 'no start', secs: (Date.now() - t0) / 1000 }
    const s0 = p.T; p = this.improve(p, Math.max(5, secs - (Date.now() - t0) / 1000), way === 'old' ? 0.015 : 0.03); const q = this.play(p.genes, 60); if (!q) return { g: this.g, way, fail: 'check' }
    const better = save(this.g, this.P, q, way); return { g: this.g, way, from: this.from, start: s0, end: q.T, before, better, blocks: q.genes.length, secs: (Date.now() - t0) / 1000 }
  }
}
module.exports = { Solver, load, save, stored, covers, T, C, D }
if (require.main === module) {
  const h = x => x ? (x / 3600).toFixed(2) : '-', say = r => console.log(new Date().toISOString().slice(11, 19), r.g.padEnd(11), (r.way || '').padEnd(6), r.fail ? 'FAIL ' + r.fail : `${h(r.start)} -> ${h(r.end)} h  (best before ${h(r.before)})${r.better ? '  BETTER' : ''}  ${r.blocks} blocks  ${r.secs.toFixed(0)} s ${r.from || ''}`)
  const note = r => { fs.mkdirSync(D, { recursive: true }); fs.appendFileSync(path.join(D, `tries_${HOST}.jsonl`), JSON.stringify({ t: Date.now(), ...r }) + '\n') }
  if (process.argv[2] === 'loop') {
    const [i, n] = (process.argv[3] || '0/1').split('/').map(Number); let seed = (Date.now() % 1e6 | 0) * 64 + i; const turn = () => {
      const S = rd(path.join(D, 'schedule.json')) || { goals: Object.fromEntries([...RG.single, ...Object.keys(RG.SETS)].map(g => [g, 1])), secs: 120 }, l = Object.entries(S.goals).filter(([g]) => RG.goalOf(T, g)); seed = seed * 16807 % 2147483647; const r0 = new Search(T, T.goals[l[0][0]], seed), g = r0.weighted(l.map(z => z[0]), l.map(z => z[1])), many = skillsOf(g).size, W = { ...(load(g) ? { old: 5 } : {}), fresh: many < 4 ? 2 : 0.3, over: 1.5, join: many > 1 ? 2 : 0, near: many > 1 ? 0 : 1, chain: many > 2 ? 1 : 0, ...(S.ways || {}), ...(S.by?.[g] || {}) }, way = r0.weighted(Object.keys(W), Object.values(W))
      const secs = (S.secs || 120) * Math.min(4, Math.max(1, Math.sqrt(many))); let r; try { r = new Solver(g, seed).solve(secs, way) } catch (e) { r = { g, way, fail: e.kind ? 'Short ' + e.kind : String(e.stack).split('\n').slice(0, 3).join(' ') } } say(r); note(r); setTimeout(turn, 10)
    }; turn()
  } else { const g = process.argv[2]; for (const way of (process.argv[5] || 'old').split(',')) { const r = new Solver(g, +process.argv[4] || 1).solve(+process.argv[3] || 60, way); say(r); note(r) } }
}
