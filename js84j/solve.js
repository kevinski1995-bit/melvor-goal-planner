'use strict'
/* Solves the reference goals (js/refgoals.js) with much computing time: many independent ways to a plan, each improved for a while before it is compared with the best one.
   node solve.js <goal> <seconds> [seed] [way]      one try;      node solve.js loop <slot/slots>      tries without end by runs/ref/schedule.json
   Plans go to runs/ref/<goal>.json, every try is one line in runs/ref/tries_<host>.jsonl: what each way brings, and how close independent tries come to each other. */
const fs = require('fs'), path = require('path'), { Search } = require('./search.js'), { Conv } = require('./convert.js'), { Chain } = require('./chain.js'), { modelOf } = require('./core.js'), { invest } = require('./spread.js'), RG = require('./refgoals.js')
const R_ = path.join(__dirname, '..'), D = path.join(R_, 'runs/ref'), P_ = path.join(R_, 'runs/plans'), rd = f => { try { return JSON.parse(fs.readFileSync(f)) } catch { return null } }
const T = RG.add(JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json')))), C = new Conv(T), HOST = process.env.HOST_ID || require('os').hostname().slice(0, 12)
const load = g => { const a = rd(path.join(D, g + '.json')), b = rd(path.join(P_, g + '.json')); return !a ? b : !b ? a : (b.model || 0) === (a.model || 0) && b.seconds < a.seconds ? b : a }
const save = (g, P, p, how) => {
  const f = path.join(D, g + '.json'), now = rd(f), m = modelOf(T.goals[g]); if (now && now.model === m && now.seconds <= p.T + 1e-6) return false
  fs.mkdirSync(D, { recursive: true }); fs.writeFileSync(f + '.tmp' + process.pid, JSON.stringify({ goal: g, seconds: p.T, genes: p.genes.map(x => C.to(x)), by: how, model: m, time: new Date().toISOString() })); fs.renameSync(f + '.tmp' + process.pid, f); return true
}
const skillsOf = g => new Map(RG.goalOf(T, g).xp), covers = (a, b) => { const A = skillsOf(a), B = skillsOf(b); for (const [s, x] of B) if (!(A.get(s) >= x - 1)) return false; return !T.goals[b].items.length && !T.goals[b].gp && !T.goals[b].mxp.length }
/* stored plans to start from; SKIP = goals that are left out (for tests: as if they had never been solved), SKIP.old = only plans of the reference goals */
const SKIP = new Set(), stored = () => { const o = new Set(); for (const d of SKIP.old ? [D] : [D, P_]) try { for (const f of fs.readdirSync(d)) if (f.endsWith('.json') && T.goals[f.slice(0, -5)] && !SKIP.has(f.slice(0, -5))) o.add(f.slice(0, -5)) } catch { } return [...o] }
/* a stored plan as a part of another one: blocks that ran for a fixed time get an aim, so that they end sooner (or not run at all) when something is there already */
const AIM = new Map(), aimed = g => {
  const d = load(g); if (!d) return null; const old = AIM.get(g); if (old && old[0] === d.seconds) return old[1]; const P = new Search(T, RG.goalOf(T, g), 1); let p; try { p = P.plan(d.genes.map(x => C.from(x))) } catch { return null } if (!P.repair(p, Infinity, 0, 600)) return null
  const G = p.genes, n = G.length, S = new Map(P.goal.xp), need = new Uint8Array(P.nI), out = G.slice(); for (const [i] of P.goal.items) need[i] = 1
  for (let k = n - 1; k >= 0; k--) {
    const x = G[k], a0 = p.snap[k][1], a1 = p.snap[k + 1][1]; if (x.k === 'do' && (x.u[0] === 'sec' || x.u[0] === 'goal')) {
      const a = P.act(x.a), s = a.kind === 'combat' ? T.styles[a.style].gain.map(z => z[0]).find(s => S.has(s)) ?? a.skill : a.skill; let u = null; if (P.earns(x.u)) u = ['gp', 0, P.funds(a1) * (1 - 1e-9)]; else if (S.has(s) && a1.xp[s] > a0.xp[s] + 1) u = ['xp', s, Math.min(S.get(s), a1.xp[s] * (1 - 1e-9))]
      else { let b = -1, most = 0; for (let i = 0; i < P.nI; i++) if (need[i] && a1.items[i] > a0.items[i] + 1e-6) { const v = (a1.items[i] - a0.items[i]) * Math.min(P.unit(i), 1e6); if (v > most) { most = v; b = i } } if (b >= 0) u = ['have', b, a1.items[b] * (1 - 1e-9)]; else if (a1.xp[s] > a0.xp[s] + 1) u = ['xp', s, a1.xp[s] * (1 - 1e-9)] } if (u) out[k] = { ...x, u }
    } if (x.k !== 'cut' && x.k !== 'ord') for (const i of P.geneUses(x)) need[i] = 1
  }
  const q = P.plan(out), ok = P.repair(q, p.T * 1.01, 0, 60), r = ok ? q.genes.slice() : G.map(x => x.k === 'do' && x.u[0] === 'goal' ? { ...x, u: ['xp', ...P.goal.xp[0]] } : x); AIM.set(g, [d.seconds, r]); return r
}
const LUCK = {}
/* seconds per experience of every skill in its own solved plan: what a block brings for the other skills of the goal counts that much when one skill after the other is searched (a fight for magic brings hitpoints too, a spell does not) */
let WORTH = null; const worth = () => { if (WORTH) return WORTH; WORTH = {}; for (const g of stored()) { const x = T.goals[g].xp; if (x.length === 1 && x[0][1] > 1e7 && !T.goals[g].mxp.length && !T.goals[g].items.length) { const d = load(g); if (d) WORTH[T.skills[x[0][0]]] = d.seconds / x[0][1] } } return WORTH }
class Solver {
  constructor(g, seed = 1, root = null) { this.g = g; this.goal = RG.goalOf(T, g); this.P = new Search(T, this.goal, seed, root); this.R = this.P.rng; this.C = new Chain(T, this.goal, seed); this.C.S = this.P; this.seed = seed; this.S = skillsOf(g); this.C.prices = worth() }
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
  over(from, secs = this.secs * 0.6) { const g = this.read(from), p = g && this.play(g, 600); return p && this.strip(this.clean(p), secs) }
  strip(best, secs) {
    const P = this.P, t0 = Date.now(), left = () => Date.now() - t0 < secs * 1000; const skill = x => x.k === 'do' && x.a !== 'AGI' && P.act(x.a).kind !== 'combat' ? P.act(x.a).skill : x.k === 'do' ? (x.a === 'AGI' ? P.AGI : -1) : -2
    const take = l => { const q = this.play(l, 400, best.T - 1); if (!q) return false; const c = this.clean(q, 1); if (c.T >= best.T - 1e-6) return false; best = c; return true }
    for (let again = 0; again < 3 && left(); again++) {
      const D = new Map(), T0 = best.T; best.genes.forEach((x, k) => { if (x.k !== 'do') return; const d = best.snap[k + 1][0] - best.snap[k][0], s = x.u[0] === 'xp' && !this.S.has(x.u[1]) ? 'xp' + x.u[1] : skill(x) >= 0 && !this.S.has(skill(x)) ? 'by' + skill(x) : P.act(x.a).kind === 'combat' && ![...P.T.styles[P.act(x.a).style].gain.map(z => z[0]), P.HP, P.PRAY, P.SLAY].some(z => this.S.has(z)) ? 'fight' : null; if (s) D.set(s, (D.get(s) || 0) + d) })
      for (const [s] of [...D].sort((a, b) => b[1] - a[1])) { if (!left()) break; const is = x => x.k === 'do' && (s === 'fight' ? P.act(x.a).kind === 'combat' : s.startsWith('xp') ? x.u[0] === 'xp' && x.u[1] === +s.slice(2) : skill(x) === +s.slice(2)); if (!take(best.genes.filter(x => !is(x)))) for (const f of [0.5, 0.75]) { let t = 0; const L = D.get(s); if (take(best.genes.filter((x, k) => { if (!is(x)) return true; t += best.snap[k + 1][0] - best.snap[k][0]; return t < f * L }))) break } }
      take(this.useful(best)); if (best.T > 0.97 * T0) break
    } return best
  }
  /* another skill first, as far as its own plan goes or only a part of it, then the best way from there, then what has not paid goes: finds supplies and money that no single step towards the goal would start with */
  after(secs = this.secs * 0.6) {
    const R = this.R, P = this.P, l = stored().filter(h => h !== this.g && skillsOf(h).size < 4 && !T.goals[h].mxp.length && !T.goals[h].items.length && !T.goals[h].gp && (T.goals[h].xp[0]?.[1] || 0) > 1e6 && [...skillsOf(h).keys()].some(s => !this.S.has(s)) && !covers(h, this.g)); if (!l.length) return null
    const h = P.weighted(l, l.map(h => this.luck('after', h))), G = aimed(h); this.from = h; if (!G) return null; const Q = new Search(T, RG.goalOf(T, h), 1), q = Q.plan(G); if (!Q.repair(q, Infinity, 0, 600)) return null
    const f = R.of([0.25, 0.5, 0.75, 1, 1, 1]) * q.T; let n = 0; while (n < q.genes.length && q.snap[n + 1][0] <= f + 1) n++; const r = this.C.piece(P.copy(q.snap[n][1]), { xp: this.goal.xp }, secs * 0.6, R.int(1e9)); if (!r) return null
    const p = this.play([...q.genes.slice(0, n), { k: 'cut' }, ...r[0]].map(x => x.k === 'do' && x.u[0] === 'goal' ? { ...x, u: ['xp', ...this.goal.xp[0]] } : x), 600); return p && this.strip(this.clean(p), secs * 0.4)
  }
  /* a solved part of the goal, the other skills searched one after the other from where it ends: they live on what the part has left behind (logs, ores, money), which parts solved on their own do not know about */
  on(h, secs, tiers = [99], noise = 0.3) {
    const G = this.cap ? this.capped(h) : aimed(h); if (!G) return null; const Q = new Search(T, RG.goalOf(T, h), 1), q = Q.plan(G); if (!Q.repair(q, Infinity, 0, 600)) return null; this.from = h
    const more = [...this.S.keys()].filter(s => !skillsOf(h).has(s)).length, l = this.C.greedy(secs / (2 * more), tiers, noise, { genes: q.genes, snap: q.snap.map(([t, z]) => [t, this.P.copy(z)]) }), p = l && this.play(l, 2500); return p && this.clean(p)
  }
  /* what a start has brought in earlier tries of all machines: near 1 if it came close to the best plan, near 0 if it was far away, 0.5 if it is new */
  luck(way, from) {
    const now = Date.now(); if (!LUCK.t || now - LUCK.t > 240000) { LUCK.t = now; LUCK.m = new Map(); try { for (const f of fs.readdirSync(D)) if (f.endsWith('.jsonl')) for (const x of fs.readFileSync(path.join(D, f), 'utf8').split('\n')) { let r; try { r = JSON.parse(x) } catch { continue } if (!r.end && !r.fail || r.way !== 'after') continue; const k = r.g + ' ' + r.way + ' ' + r.from; if (!LUCK.m.has(k)) LUCK.m.set(k, []); LUCK.m.get(k).push(r.end || Infinity) } } catch { } }
    const l = LUCK.m.get(this.g + ' ' + way + ' ' + from), b = load(this.g)?.seconds; return !l || !b ? 0.5 : Math.max(0.03, Math.exp(-12 * Math.max(0, Math.min(...l) / b - 1)) / Math.sqrt(l.length))
  }
  /* plans for some of the skills each, one after the other, in the order that turns out best: two parts change places or one moves, as long as there is time */
  join(parts, secs = 0) {
    const R = this.R, t0 = Date.now(), L = parts.map(g => [g, this.cap ? this.capped(g) : aimed(g)]); if (L.some(z => !z[1])) return null
    const one = (l, lim, fixes) => { const o = []; for (const [, x] of l) { if (o.length) o.push({ k: 'cut' }); o.push(...x) } const p = this.play(o, fixes, lim); return p && this.clean(p, 2) }
    let l = L, best = null; for (let n = 0; n < 4 && !best; n++) { best = one(l, Infinity, 2500); if (!best) { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = R.int(i + 1); [l[i], l[j]] = [l[j], l[i]] } } } if (!best) return null
    const seen = new Set([l.map(z => z[0]).join()]), max = [0, 1, 2, 6, 24, 120][l.length] || 1e9; while (l.length > 1 && seen.size < max && Date.now() - t0 < 1000 * secs) {
      const m = l.slice(), i = R.int(m.length), k = R.int(m.length); if (i === k) continue; if (R.next() < 0.5) [m[i], m[k]] = [m[k], m[i]]; else m.splice(k, 0, m.splice(i, 1)[0]); const key = m.map(z => z[0]).join(); if (seen.has(key)) continue; seen.add(key); const p = one(m, best.T - 1, 400); if (p && p.T < best.T) { best = p; l = m }
    } this.from = l.map(z => z[0]).join('>'); return best
  }
  /* sets of stored goals that make up this one together */
  split() {      // a set may bring skills that this goal does not need, if it brings more that it needs: what they cost goes again afterwards
    const R = this.R, l = stored().filter(g => { if (g === this.g || !T.goals[g].xp.length || T.goals[g].mxp.length || T.goals[g].items.length || T.goals[g].gp || covers(g, this.g)) return false; let n = 0; for (const [s, x] of skillsOf(g)) if (this.S.has(s)) { if (!(x >= this.S.get(s) - 1)) return false; n++ } return n > skillsOf(g).size / 2 }), left = new Set(this.S.keys()), out = []; this.extra = false
    while (left.size) { const c = l.filter(g => [...skillsOf(g).keys()].some(s => left.has(s))); if (!c.length) return null; const w = c.map(g => { const k = [...skillsOf(g).keys()].filter(s => left.has(s)), y = k.reduce((t, s) => t + (WORTH?.[T.skills[s]] || 0), 0) * 13034431 / load(g).seconds; return k.length ** 2 / skillsOf(g).size * Math.max(0.2, y) ** 5 }), g = this.P.weighted(c, w); for (const s of skillsOf(g).keys()) { left.delete(s); if (!this.S.has(s)) this.extra = true } out.push(g) } for (let i = out.length - 1; i > 0; i--) { const j = R.int(i + 1); [out[i], out[j]] = [out[j], out[i]] } return out
  }
  start(way) {
    const R = this.R, P = this.P; switch (way) {
      case 'old': { const l = this.read(this.g); return l && this.play(l, 300) }
      case 'fresh': return P.race(this.secs * 0.3, 1500, R.of([6, 12, 24]))
      case 'chain': { const l = this.C.greedy(R.of([1, 2, 3]) * Math.min(1, this.secs / 200), R.of([[99], [50, 99], [40, 70, 99], [70, 99], [60, 85, 99]]), R.of([0, 0.3, 0.8])); return l && this.play(l, 2500) }
      case 'over': { const l = stored().filter(g => g !== this.g && covers(g, this.g) && !T.goals[g].mxp.length && skillsOf(g).size <= Math.max(5, 2 * this.S.size)); if (!l.length) return null;      // from much larger plans too much is left over
         const best = load(this.g)?.seconds || 0, g = P.weighted(l, l.map(x => best ? Math.exp(-6 * Math.max(0, load(x).seconds / best - 1)) + 0.03 : 1 / skillsOf(x).size)); this.from = g; return this.over(g) }      // the ones that hardly take longer than this goal alone
      case 'after': return this.after()
      case 'base': { const l = stored().filter(h => h !== this.g && covers(this.g, h) && skillsOf(h).size < this.S.size && [...skillsOf(h)].every(([s, x]) => x >= this.S.get(s) - 1)); if (!l.length) return null; const h = P.weighted(l, l.map(h => skillsOf(h).size)), p = this.on(h, this.secs * 0.3, R.of([[99], [99], [70, 99]]), R.of([0.2, 0.5, 1])); return p && this.strip(p, this.secs * 0.15) }
      case 'join': { if (this.S.size < 2) return null; const l = this.split(); if (!l) return null; const p = this.join(l, this.secs * 0.25); return p && (this.extra ? this.strip(p, this.secs * 0.15) : p) }
      case 'near': { const [s, x] = this.goal.xp[0], l = stored().filter(g => g !== this.g && T.goals[g].xp.length === 1 && T.goals[g].xp[0][0] === s && T.goals[g].xp[0][1] > 0.1 * x); if (!l.length || this.S.size > 1) return null; const g = R.of(l); this.from = g; const y = this.read(g); return y && this.play(y, 600) }
    } return null
  }
  /* long plans stretch by stretch and with single changes of the whole plan, short ones by annealing */
  improve(p, secs, heat = 0.015) {
    const P = this.P, R = this.R, t0 = Date.now(), left = () => secs - (Date.now() - t0) / 1000
    if (p.genes.length < 90) { while (left() > 1) p = P.anneal(p, Math.min(left(), Math.max(10, secs / 3)), heat *= 0.6); return p }
    if (secs > 40 && R.next() < 0.6) p = invest(P, p, secs / 8).p      // purchases that pay over the whole rest of the plan
    while (left() > 1) {
      const r = R.next(); if (r < 0.2) { P.look(p); const t1 = Date.now(); while (Date.now() - t1 < 5000) { const k = P.byTime(p, g => g.k === 'do'), q = k < 0 ? null : P.tune(p, k); if (q) p = q } } else if (r < 0.65) p = this.C.whole(p, Math.min(left(), 8))[0]; else p = this.C.stretch(p, R.of([2, 4, 8]))
    } return p
  }
  /* long plans: every gain is stored at once, and what others have stored in the meantime is taken over, the own gains put into it */
  shared(p, secs) {
    const g = this.g, m = modelOf(T.goals[g]), t0 = Date.now(); let base = 0; if (secs > 40 && this.R.next() < 0.6) { const q = this.play(invest(this.P, p, secs / 8).p.genes.slice(), 60); if (q && q.T < p.T - 1) { p = q; save(g, this.P, q, 'invest') } } return this.C.together(p, secs - (Date.now() - t0) / 1000, () => { const n = load(g); if (!n || n.model !== m || n.seconds === base) return null; base = n.seconds; return n.genes.map(x => C.from(x)) }, q => { const n = load(g); if (n && n.seconds !== base) return false; const f = this.play(q.genes.slice(), 60); if (!f) return false; const k = save(g, this.P, f, 'old'); if (k) base = f.T; return k }, 0.6, [0.08, 0.8])
  }
  solve(secs, way) {
    this.secs = secs; const t0 = Date.now(), before = load(this.g)?.seconds; let p = this.start(way); if (!p) return { g: this.g, way, from: this.from, fail: this.P.why ? `${this.P.why.kind} ${T.items[this.P.why.what] || this.P.why.what}` : 'no start', secs: (Date.now() - t0) / 1000 }
    const s0 = p.T, rest = Math.max(5, secs - (Date.now() - t0) / 1000); p = way === 'old' && p.genes.length > 250 ? this.shared(p, rest) : this.improve(p, rest, way === 'old' ? 0.015 : 0.03); const q = this.play(p.genes, 60); if (!q) return { g: this.g, way, fail: 'check' }
    const better = save(this.g, this.P, q, way); return { g: this.g, way, from: this.from, start: s0, end: q.T, before, better, blocks: q.genes.length, secs: (Date.now() - t0) / 1000 }
  }
}
module.exports = { SKIP, Solver, load, save, stored, covers, aimed, skillsOf, T, C, D }
if (require.main === module) {
  const h = x => x ? (x / 3600).toFixed(2) : '-', say = r => console.log(new Date().toISOString().slice(11, 19), r.g.padEnd(11), (r.way || '').padEnd(6), r.fail ? 'FAIL ' + r.fail : `${h(r.start)} -> ${h(r.end)} h  (best before ${h(r.before)})${r.better ? '  BETTER' : ''}  ${r.blocks} blocks  ${r.secs.toFixed(0)} s ${r.from || ''}`)
  const note = r => { fs.mkdirSync(D, { recursive: true }); fs.appendFileSync(path.join(D, `tries_${HOST}.jsonl`), JSON.stringify({ t: Date.now(), ...r }) + '\n') }
  if (process.argv[2] === 'loop') {
    const [i, n] = (process.argv[3] || '0/1').split('/').map(Number); let seed = (Date.now() % 1e6 | 0) * 64 + i; const turn = () => {
      const S = rd(path.join(D, 'schedule.json')) || { goals: Object.fromEntries([...RG.single, ...Object.keys(RG.SETS)].map(g => [g, 1])), secs: 120 }, l = Object.entries(S.goals).filter(([g]) => RG.goalOf(T, g)); seed = seed * 16807 % 2147483647; const r0 = new Search(T, T.goals[l[0][0]], seed), g = r0.weighted(l.map(z => z[0]), l.map(z => z[1])), many = skillsOf(g).size, W = { ...(load(g) ? { old: 5 } : {}), fresh: many < 4 ? 2 : 0.3, over: 0.7, join: many > 1 ? 3 : 0, near: many > 1 ? 0 : 0.7, after: many < 3 ? 3 : many < 5 ? 1 : 0, base: many > 1 ? (many < 9 ? 3 : 1) : 0, chain: many > 2 ? 1 : 0, ...(S.ways || {}), ...(S.by?.[g] || {}) }, up = load(g) && stored().some(h => h !== g && covers(h, g) && skillsOf(h).size > many && T.goals[h].mxp.length === 0 && load(h).seconds < 1.08 * load(g).seconds); if (up && W.over) W.over = 3; const way = r0.weighted(Object.keys(W), Object.values(W))
      const secs = (S.secs || 120) * Math.min(4, Math.max(1, Math.sqrt(many))); let r; try { r = new Solver(g, seed).solve(secs, way) } catch (e) { r = { g, way, fail: e.kind ? 'Short ' + e.kind : String(e.stack).split('\n').slice(0, 3).join(' ') } } say(r); note(r); setTimeout(turn, 10)
    }; turn()
  } else { const g = process.argv[2]; for (const way of (process.argv[5] || 'old').split(',')) { const r = new Solver(g, +process.argv[4] || 1).solve(+process.argv[3] || 60, way); say(r); note(r) } }
}
