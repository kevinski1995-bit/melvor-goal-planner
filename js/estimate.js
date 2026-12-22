'use strict'
/* What a goal of levels will take, learned from the solved ones, without any search:  node estimate.js learn      node estimate.js wc99+mine80+att70[,...]
   Two views whose mean is closer than either of them:
   Shares   Every solved plan is split into the time its blocks spend in each skill. In a goal with several skills the time for logs, fish, ores and money that one skill needs counts only as far as the training of the others
            does not bring it anyway; what each of these parts costs in the end is fitted to the solved combinations.
   Mixture  Every solved plan brings experience in more skills than its goal names. The cheapest mixture of solved plans that brings all the experience of the goal (a linear program); what plans made for several skills save beyond
            that (money and upgrades are needed only once) is fitted to the solved combinations.
   runs/ref/library.json holds time, experience and shares of every solved plan, when it reaches which level (`at`: per own skill [experience, part of the whole time]), the fitted numbers and the errors. A goal that takes much longer than the estimate from all the others is not solved well yet: `learn` lists them. */
const fs = require('fs'), path = require('path'), { Solver, load, stored, skillsOf, T, D } = require('./solve.js'), RG = require('./refgoals.js'), nS = T.skills.length, id = n => T.skills.findIndex(s => s.endsWith(':' + n)), LIB = process.env.LIB || path.join(D, 'library.json')
const STYLE = ['Attack', 'Strength', 'Defence', 'Ranged', 'Magic'].map(id), BY = ['Hitpoints', 'Slayer', 'Prayer'].map(id), FIGHT = new Set([...STYLE, ...BY]), X = 1, S1 = 1 + nS, F = 1 + 2 * nS, WIDE = 1 + 3 * nS      // a line of the library: time | experience per skill | seconds per skill of the actions | fights per skill
const plain = g => T.goals[g].xp.length && !T.goals[g].mxp.length && !T.goals[g].items.length && !T.goals[g].gp && !(T.goals[g].buy || []).length, mean = l => l.reduce((s, x) => s + Math.abs(x), 0) / Math.max(1, l.length), median = l => l.map(Math.abs).sort((a, b) => a - b)[l.length >> 1] || 0
const MARKS = [20, 30, 40, 50, 60, 70, 75, 80, 85, 90, 95].map(l => RG.goalOf(T, 'wc' + l).xp[0][1])
const measure = g => {
  const S = new Solver(g, 1), P = S.P, p = S.play(S.read(g), 300); if (!p) return null; const at = {}; for (const [s, x] of skillsOf(g)) { at[s] = []; let k = 0; for (const y of [...MARKS.filter(y => y < x - 1), x - 1]) { while (k < p.snap.length - 1 && p.snap[k][1].xp[s] < y) k++; const [t1, b] = p.snap[k], [t0, a] = p.snap[Math.max(0, k - 1)], d = b.xp[s] - a.xp[s]; at[s].push([Math.round(y), +((t0 + (t1 - t0) * (d > 0 ? Math.min(1, Math.max(0, (y - a.xp[s]) / d)) : 1)) / p.T).toFixed(5)]) } }
  const v = new Array(WIDE).fill(0), e = p.snap[p.genes.length][1]; v[0] = p.T; for (let s = 0; s < nS; s++) v[X + s] = e.xp[s] - P.start_.xp[s]
  p.genes.forEach((x, k) => { if (x.k !== 'do') return; const d = p.snap[k + 1][0] - p.snap[k][0]; if (x.a === 'AGI') { v[S1 + P.AGI] += d; return } const a = P.act(x.a); if (a.kind === 'combat') { const l = T.styles[a.style].gain.map(z => z[0]).filter(s => STYLE.includes(s)); for (const s of l) v[F + s] += d / l.length } else v[S1 + a.skill] += d }); return [v.map(x => Math.round(x)), at]
}
class Library {      // the solved goals without those in `skip`
  constructor(goals, skip = []) { const no = new Set(skip); this.one = new Map(); this.sets = []; for (const [g, v] of Object.entries(goals)) { if (no.has(g)) continue; const S = [...skillsOf(g)]; if (S.length > 1) { this.sets.push([g, v, new Map(S)]); continue } const [s, x] = S[0]; if (!this.one.has(s)) this.one.set(s, []); this.one.get(s).push([x, v]) } for (const l of this.one.values()) l.sort((a, b) => a[0] - b[0]) }
  /* the plan for one skill up to x, between the two solved levels around it */
  single(s, x) { const l = this.one.get(s); if (!l) return null; let n = 0; while (n < l.length && l[n][0] < x - 1) n++; if (n >= l.length) return l[l.length - 1][1]; if (n === 0 || Math.abs(l[n][0] - x) < 2) return l[n][1].map(y => y * Math.min(1, x / l[n][0])); const [x0, a] = l[n - 1], [x1, b] = l[n], f = Math.log(x / x0) / Math.log(x1 / x0); return b.map((y, k) => a[k] > 60 && y > 60 ? a[k] ** (1 - f) * y ** f : a[k] + (y - a[k]) * f) }
}
const START = [1, 0, 1, 0.2, 1, 0.7, 1, 0, 0.5]      // factors if every part cost its full time once
const Shares = {
  features(L, goal) {      // goal: Map skill -> experience
    const S = [...goal.keys()], V = new Map(S.map(s => [s, L.single(s, goal.get(s))])); if ([...V.values()].some(v => !v)) return null; let own = 0, more = 0, once = 0, twice = 0; const fights = s => { let f = 0; for (let a = 0; a < nS; a++) f += V.get(s)[F + a]; return f }
    for (let a = 0; a < nS; a++) { let sum = 0, max = 0; for (const s of S) if (s !== a) { const y = V.get(s)[S1 + a]; sum += y; max = Math.max(max, y) } if (goal.has(a)) { const o = V.get(a)[S1 + a]; own += Math.max(o, sum); more += Math.min(o, sum) } else { once += max; twice += sum - max } }
    let style = 0, top = 0, by = 0, rest = 0; for (const s of S) { const f = fights(s); if (STYLE.includes(s)) { style += f; top = Math.max(top, f) } else if (BY.includes(s)) by = Math.max(by, f); else rest += f } return [own, more, once, twice, top, style - top, Math.max(0, by - style), Math.min(by, style), rest, Math.max(...S.map(s => V.get(s)[0]))]
  },
  at(L, goal, w) { const f = this.features(L, goal); return f && Math.max(f[9], w.reduce((s, x, k) => s + x * f[k], 0)) },      // never less than the longest of its skills alone
  /* factors that fit best in relative terms, held near START by `pull` */
  fit(rows, pull = 0.1) {
    const n = START.length, A = [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => i === j ? pull ** 2 : 0)), b = START.map(x => pull ** 2 * x); for (const [f, t] of rows) for (let i = 0; i < n; i++) { const x = f[i] / t; b[i] += x; for (let j = 0; j < n; j++) A[i][j] += x * f[j] / t }
    for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; for (let k = i + 1; k < n; k++) { const m = A[k][i] / A[i][i]; for (let j = i; j < n; j++) A[k][j] -= m * A[i][j]; b[k] -= m * b[i] } } const w = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i][j] * w[j]; w[i] = s / A[i][i] } return w
  }
}
/* min c x with A x >= b, x >= 0 (all numbers >= 0): simplex on the dual problem, whose variables are the prices. Returns [cost, x, prices] */
const mix = (c, A, b) => {
  const m = c.length, n = b.length, t = A.map((r, i) => { const z = new Float64Array(n + m + 1); r.forEach((v, j) => { z[j] = v }); z[n + i] = 1; z[n + m] = c[i]; return z }), o = new Float64Array(n + m + 1); b.forEach((v, j) => { o[j] = -v }); const base = c.map((_, i) => n + i)
  for (let k = 0; k < 2000; k++) { let q = -1, w = -1e-9; for (let j = 0; j < n + m; j++) if (k < 500 ? o[j] < w : o[j] < -1e-9 && q < 0) { w = o[j]; q = j } if (q < 0) break; let r = -1, best = Infinity; for (let i = 0; i < m; i++) if (t[i][q] > 1e-12) { const x = t[i][n + m] / t[i][q]; if (x < best - 1e-12) { best = x; r = i } } if (r < 0) return null; const d = t[r][q]; for (let j = 0; j <= n + m; j++) t[r][j] /= d; for (const z of [...t.filter((_, i) => i !== r), o]) { const f = z[q]; if (f) for (let j = 0; j <= n + m; j++) z[j] -= f * t[r][j] } base[r] = q }
  const y = new Float64Array(n); base.forEach((j, i) => { if (j < n) y[j] = t[i][n + m] }); return [o[n + m], c.map((_, i) => Math.max(0, o[n + i])), y]
}
const Mixture = {
  /* { t, parts: [name, how much of it, its time], top: the longest part } */
  of(L, goal) {
    const S = [...goal.keys()], col = []; for (const s of S) { const v = L.single(s, goal.get(s)); if (!v) return null; col.push([T.skills[s].slice(8), v]) } for (const [g, v, m] of L.sets) if ([...m].every(([s, x]) => goal.has(s) && x <= goal.get(s) + 1)) col.push([g, v])
    const r = mix(col.map(z => z[1][0] / 3600), col.map(z => S.map(s => Math.min(1, z[1][X + s] / (goal.get(s) * 0.999)))), S.map(() => 1)); if (!r) return null; const parts = col.map((z, i) => [z[0], r[1][i], z[1][0]]).filter(z => z[1] > 1e-6); return { t: r[0] * 3600, parts, top: Math.max(...parts.map(z => z[1] * z[2])) }
  },
  at(L, goal, w) { const m = this.of(L, goal); if (!m) return null; const f = Math.log(m.t / m.top); return m.t * Math.exp(-(w[0] * f + w[1] * f * f)) },
  /* what is saved, as a function of how much is put together: least squares on the logarithm, large deviations count less (some goals are not solved well yet) */
  fit(rows) { let w = [0.05, 0]; for (let k = 0; k < 20; k++) { let a = 0.02, b = 0, c = 0.02, d = 0.02 * 0.05, e = 0; for (const [f, y] of rows) { const r = Math.abs(y - w[0] * f - w[1] * f * f), g = 1 / Math.max(0.04, r); a += g * f * f; b += g * f ** 3; c += g * f ** 4; d += g * f * y; e += g * f * f * y } const q = a * c - b * b; w = [(d * c - b * e) / q, (a * e - b * d) / q] } return w }
}
class Estimate {
  constructor(lib = JSON.parse(fs.readFileSync(LIB)), skip = []) { this.L = new Library(lib.goals, skip); this.w = lib.w }
  at(goal, w = this.w) {
    if (goal.size === 1) { const [s, x] = [...goal][0], v = this.L.single(s, x); return v && v[0] } const a = Shares.at(this.L, goal, w.shares), b = Mixture.at(this.L, goal, w.mixture); if (!a || !b) return null; let t = Math.sqrt(a * b)
    for (const [, v, h] of this.L.sets) { if (h.size >= goal.size && [...goal].every(([s, x]) => (h.get(s) || 0) >= x - 1)) t = Math.min(t, v[0]); else if (h.size <= goal.size && [...h].every(([s, x]) => (goal.get(s) || 0) >= x - 1)) t = Math.max(t, 0.98 * v[0]) } return t      // not longer than a goal that contains it, not shorter than one it contains (which may be solved a little too slowly)
  }
  of(g) { return this.at(skillsOf(g)) }
}
const learn = (say = console.log) => {
  const old = (() => { try { return JSON.parse(fs.readFileSync(LIB)) } catch { return { goals: {} } } })(), goals = {}, at = {}; for (const g of stored()) { if (!plain(g)) continue; const d = load(g); if (!(d.model >= 11)) continue; const o = old.goals[g]; if (o && o.length === WIDE && old.at?.[g] && Math.abs(o[0] - d.seconds) < 1.5) { goals[g] = o; at[g] = old.at[g]; continue } const v = measure(g); if (v) [goals[g], at[g]] = v }
  const test = Object.keys(RG.TEST), many = Object.keys(goals).filter(g => skillsOf(g).size > 1 && goals[g][0] > 180000), L = new Library(goals, test), a = [], b = []; for (const g of many) { if (test.includes(g)) continue; const S = skillsOf(g); a.push([Shares.features(L, S), goals[g][0], g]); const m = Mixture.of(new Library(goals, [g, ...test]), S); b.push([Math.log(m.t / m.top), Math.log(m.t / goals[g][0]), g]) }
  const fits = no => ({ shares: Shares.fit(a.filter(z => z[2] !== no)), mixture: Mixture.fit(b.filter(z => z[2] !== no)) }), err = g => new Estimate({ goals, w: fits(g) }, [g, ...test]).of(g) / goals[g][0] - 1, l = many.map(g => [g, err(g)]).sort((x, y) => x[1] - y[1]), left = l.filter(z => !test.includes(z[0])).map(z => z[1]), other = l.filter(z => test.includes(z[0])).map(z => z[1])
  for (const [g, e] of l) say(`${g.padEnd(14)} ${(goals[g][0] / 3600).toFixed(0).padStart(5)} h, estimate from the others ${((1 + e) * goals[g][0] / 3600).toFixed(0).padStart(5)} h  ${(100 * e).toFixed(1).padStart(6)} %${test.includes(g) ? '  test goal' : ''}`)
  const w = fits(), r = { w: { shares: w.shares.map(x => +x.toFixed(4)), mixture: w.mixture.map(x => +x.toFixed(4)) }, error: +mean(left).toFixed(4), median: +median(left).toFixed(4), test: +mean(other).toFixed(4), time: new Date().toISOString(), goals, at }; fs.writeFileSync(LIB, JSON.stringify(r)); say(`error with the goal itself left out: mean ${(100 * r.error).toFixed(1)} %, median ${(100 * r.median).toFixed(1)} %, ${left.filter(x => Math.abs(x) < 0.1).length} of ${left.length} within 10 % | test goals: mean ${(100 * r.test).toFixed(1)} %`); return r
}
module.exports = { Estimate, learn }
if (require.main === module) { if (process.argv[2] === 'learn') learn(); else { const E = new Estimate(); for (const g of process.argv[2].split(',')) { RG.goalOf(T, g); const S = skillsOf(g), m = S.size > 1 && Mixture.of(E.L, S); console.log(g, 'about', (E.of(g) / 3600).toFixed(1), 'h', m ? '| mixed from ' + m.parts.map(z => `${(100 * z[1]).toFixed(0)} % ${z[0]}`).join(', ') : '') } } }
