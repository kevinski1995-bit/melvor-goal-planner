/* which goals each step of a plan serves, and how often the plan jumps between them (prototype, 31.12.) */
const EPS = 1e-6
const edges = (P, p, goals, cache = new WeakMap()) => {
  const T = P.T, S = p.snap, g = p.genes, N = g.length, M = goals.length, nI = P.nI, serve = Array.from({ length: N }, () => new Set()), out = Array.from({ length: N }, () => new Set())      // out[k]: later steps that need step k
  // what each step asks for (hard), recorded while it is played once more
  const asks = g.map(x => cache.get(x) || null); if (asks.includes(null)) { const need = P.need; let l; P.need = function (st, q, k) { l.push(q); return need.call(this, st, q, k) }; try { for (let k = 0; k < N; k++) if (!asks[k]) { l = asks[k] = []; const s = P.copy(S[k][1]); try { P.play(s, S[k][0], g[k], k, Infinity, null) } catch (e) { if (!(e && e.kind)) throw e } cache.set(g[k], l) } } finally { delete P.need } }
  // batches of items, first in first out: [producer, amount]
  const Q = new Map(), first = new Map(); const st0 = S[0][1].items; const goalItems = new Map(); goals.forEach((G, j) => { for (const [i, q] of G.items) { if (!goalItems.has(i)) goalItems.set(i, []); goalItems.get(i).push([j, q]) } })
  for (let i = 0; i < nI; i++) if (st0[i] > 0) Q.set(i, [[-1, st0[i]]])
  for (let k = 0; k < N; k++) {
    const a = S[k][1], b = S[k + 1][1]; if (b.items !== a.items) for (let i = 0; i < nI; i++) { const d = b.items[i] - a.items[i]; if (d === 0) continue; if (d > 0) { let l = Q.get(i); if (!l) Q.set(i, l = []); l.push([k, d]) } else { let r = -d; const l = Q.get(i) || []; while (r > EPS && l.length) { const z = l[0], m = Math.min(z[1], r); if (z[0] >= 0 && z[0] !== k && m > EPS) out[z[0]].add(k); z[1] -= m; r -= m; if (z[1] <= EPS) l.shift() } } }
    for (const i of p.uses[k] || []) if (a.items[i] - b.items[i] < EPS && !(st0[i] >= 1)) { const l = Q.get(i); if (l && l.length && l[0][0] >= 0 && l[0][0] !== k) out[l[0][0]].add(k) }      // worn, not used up: from the first batch
  }
  // goals on items: what brings them until there are enough for good
  for (const [i, l] of goalItems) for (const [j, q] of l) { let e = N; while (e > 0 && S[e][1].items[i] >= q - 1e-3) e--; for (let k = 0; k <= Math.min(e, N - 1); k++) if (S[k][1].items[i] < q - 1e-3 && S[k + 1][1].items[i] > S[k][1].items[i] + EPS) serve[k].add(j) }
  // levels, mastery, marks
  const grow = (get, k, i) => get(S[k + 1][1])[i] > get(S[k][1])[i] + EPS, kinds = { 0: st => st.xp, 1: st => st.mxp, 3: st => st.marks }
  for (let q = 0; q < N; q++) for (const [t, i, x] of asks[q]) { const get = kinds[t]; if (get) { for (let k = q - 1; k >= 0; k--) { if (get(S[k + 1][1])[i] >= x - EPS && get(S[k][1])[i] >= x - EPS) continue; if (grow(get, k, i)) out[k].add(q) } } else if (t === 4) { for (let k = q - 1; k >= 0; k--) if (S[k + 1][1].own[i] > 0 && !(S[k][1].own[i] > 0)) { out[k].add(q); break } } }
  goals.forEach((G, j) => { for (let k = 0; k < N; k++) { const a = S[k][1], b = S[k + 1][1]; for (const [s, x] of G.xp) if (a.xp[s] < x - EPS && b.xp[s] > a.xp[s] + EPS) serve[k].add(j); for (const [m, x] of G.mxp) if (a.mxp[m] < x - EPS && b.mxp[m] > a.mxp[m] + EPS) serve[k].add(j); for (const [s, x] of G.fill || []) if (a.pool[s] < x - EPS && b.pool[s] > a.pool[s] + EPS) serve[k].add(j); for (const o of G.own || []) if (!(a.own[o] > 0) && b.own[o] > 0) serve[k].add(j) } })
  // money: a step for money serves the purchases until the next step for money
  const buys = k => g[k].k !== 'do' && g[k].k !== 'loan', cash = k => g[k].k === 'do' && (g[k].u[0] === 'gp' || g[k].u[0] === 'sec' && g[k].u[1] === 1)
  for (let k = 0; k < N; k++) if (cash(k)) { let any = false; for (let q = k + 1; q < N; q++) { if (buys(q)) { out[k].add(q); any = true } else if (any && cash(q)) break } if (!any) goals.forEach((G, j) => { if (G.gp) serve[k].add(j) }) }
  const direct = serve.map(s => [...s])
  // back from the end
  for (let k = N - 1; k >= 0; k--) { for (const q of out[k]) for (const j of serve[q]) serve[k].add(j); if (!serve[k].size && k + 1 < N && (g[k].k === 'slots' || buys(k))) for (const j of serve[k + 1]) serve[k].add(j) }
  let idle = 0; for (let k = N - 1; k >= 0; k--) if (!serve[k].size) { idle++; if (k + 1 < N) for (const j of serve[k + 1]) serve[k].add(j); else for (let j = 0; j < M; j++) serve[k].add(j) }
  return { serve, out, asks, idle, direct }
}
/* seconds after which each goal is reached */
const reached = (P, p, goals) => goals.map(G => { const st0 = S => { for (const [s, x] of G.xp) if (S.xp[s] + 1e-3 < x) return false; for (const [i, q] of G.items) if (S.items[i] + 1e-3 < q) return false; for (const [m, x] of G.mxp) if (S.mxp[m] + 1e-3 < x) return false; for (const [s, x] of G.fill || []) if (S.pool[s] + 1e-1 < x) return false; for (const o of G.own || []) if (!(S.own[o] > 0)) return false; if (G.gp && P.funds(S) + 1 < G.gp) return false; return true }; let t = null; for (let k = p.genes.length; k >= 0; k--) { if (!st0(p.snap[k][1])) break; t = p.snap[k][0] } return t ?? p.T })
/* the goals in the order in which each needs the least more */
const greedy = (p, serve, M, first = []) => { const N = p.genes.length, dur = k => p.snap[k + 1][0] - p.snap[k][0], done = new Uint8Array(N), order = [], R = new Set(Array.from({ length: M }, (_, j) => j)); while (R.size) { let b = -1, v = Infinity; for (const j of R) { let s = 0; for (let k = 0; k < N; k++) if (!done[k] && serve[k].has(j)) s += dur(k); if (first.includes(j)) s = -1e9 + first.indexOf(j); if (s < v) { v = s; b = j } } R.delete(b); order.push(b); for (let k = 0; k < N; k++) if (serve[k].has(b)) done[k] = 1 } return order }
const labels = (serve, order) => { const pos = []; order.forEach((j, n) => { pos[j] = n }); return serve.map(s => { let v = Infinity; for (const j of s) if (pos[j] < v) v = pos[j]; return v }) }
const jumps = L => { let n = 0; const seen = new Set(); L.forEach((x, k) => { if (!k || x !== L[k - 1]) { if (seen.has(x)) n++; seen.add(x) } }); return n }      // how often it comes back to a goal it had left
module.exports = { edges, reached, greedy, labels, jumps }
/* The goals one after another. For each goal in the order: its steps move in front of what serves only later goals, one group after another from the back; each time the whole plan is played, and it stays only when it takes no longer (tol: seconds in all).
   What a group cannot do without (it would take longer) is found by halving and counts as a step of that goal from then on */
const serial = (P, p, goals, secs = 5, o = {}) => {
  const t0 = Date.now(), end = t0 + 1000 * secs, T0 = p.T, tol = o.tol ?? 0.5, stat = { why: {}, late: 0, plays: 0, ok: 0, firm: 0, based: 0, ms: 0, full: null }, cache = new WeakMap(), M = goals.length, lo = o.lo || 0, over = P.temp, fund = new WeakMap(), F = st => { let v = fund.get(st); if (v === undefined) fund.set(st, v = P.funds(st)); return v }; P.temp = 16
  const firm = new Map(), isGoal = new Set(P.goal.items.map(z => z[0]))      // firm: gene -> the goal that it serves by what it saves
  /* the steps in the order idx (old numbers). A step that ends at a stock or at an amount of GP makes as much as before: its end moves with what is there at its start */
  const based = (idx, from) => {
    const g = p.genes, S = p.snap, N = g.length, out = g.slice(0, from), I = new Map(); let to = N; while (to > from && idx[to - 1] === to - 1) to--; let gp = false
    if (o.base !== false) for (let n = from; n < to; n++) { const x = g[idx[n]]; if (x.k !== 'do' || x.h || x.s) continue; if (x.u[0] === 'have' && !isGoal.has(x.u[1])) I.set(x.u[1], S[from][1].items[x.u[1]]); else if (x.u[0] === 'gp') gp = true }
    let f = gp ? F(S[from][1]) : 0; for (let n = from; n < to; n++) {
      const k = idx[n], a = S[k][1], b = S[k + 1][1]; let x = g[k]
      if (o.base !== false && x.k === 'do' && !x.h && !x.s) { const i = x.u[1]; if (x.u[0] === 'have' && I.has(i)) { const v = I.get(i) + b.items[i] - a.items[i]; if (I.get(i) < -1 || v < 0.5 && x.u[2] >= 1) return null; if (Math.abs(v - x.u[2]) > 1e-4 * Math.max(1, x.u[2]) && Math.abs(I.get(i) - a.items[i]) > 1e-4) x = { ...x, u: ['have', i, Math.max(1e-6, v), ...x.u.slice(3)] } } else if (x.u[0] === 'gp') { const d = f - F(a); if (Math.abs(d) > 1) x = { ...x, u: ['gp', i, Math.max(1, x.u[2] + d), ...x.u.slice(3)] } } }
      if (x !== g[k]) { stat.based++; if (firm.has(g[k])) firm.set(x, firm.get(g[k])); if (cache.has(g[k])) cache.set(x, cache.get(g[k])) } out.push(x)
      for (const [i, v] of I) { const d = b.items[i] - a.items[i]; if (d !== 0) I.set(i, v + d) } if (gp) f += F(b) - F(a)
    } for (let n = to; n < N; n++) out.push(g[n]); return out
  }
  const play = (idx, lim, quick = false) => { let from = 0; while (from < idx.length && idx[from] === from) from++; stat.plays++; const G = based(idx, from); if (!G) { stat.empty = (stat.empty || 0) + 1; return null } const q = P.clone(p); q.genes = G; let ok = false; try { P.simulate(q, from, lim); ok = q.snap.length > q.genes.length } catch (e) { if (!(e && e.kind)) throw e; const w = e.kind + (e.kind === 'item' ? ' ' + P.T.items[e.what].replace(/^.*?:/, '') : e.kind === 'xp' ? ' ' + P.T.skills[e.what].slice(8) : ''); stat.why[w] = (stat.why[w] || 0) + 1; stat.last = w + ' at ' + e.k + ' ' + (e.amt === undefined ? '' : +(+e.amt).toFixed(1)) ; if (o.mend && !quick && (stat.mends || 0) < (o.most ?? 60) && (e.kind === 'item' || e.kind === 'gp' || e.kind === 'glove' || e.kind === 'bank')) { const n0 = p.genes.length, q2 = P.clone(p); q2.genes = G.slice(); stat.mends = (stat.mends || 0) + 1; const okk = P.repair(q2, lim, from, o.mend) && q2.genes.length <= n0 + (o.grow || 0) && q2.T <= lim; if (o.log) { let sum = 0; if (e.kind === 'item') for (let k = 0; k < n0; k++) sum += Math.max(0, p.snap[k + 1][1].items[e.what] - p.snap[k][1].items[e.what]); else sum = Math.max(...p.snap.map(z => z[1].gp)); o.log(e.kind, e.amt, sum, okk, q.genes, e.k, idx) } if (okk && q2.genes.length <= n0 + (o.grow || 0) && q2.T <= lim) { stat.mended = (stat.mended || 0) + 1; return q2 } } } return ok && q.T <= lim ? q : (ok && stat.late++, null) }
  /* order: the goals in the order in which they get done, L: per step the place of its goal in it. A goal that needs less more than the one that is done first anyway comes before it when all its steps can go there at once; otherwise the next one is the one that is done first */
  const lim = T0 + tol, order = [], pos = new Array(M).fill(Infinity); let E = edges(P, p, goals, cache), L; const lab = () => { E = edges(P, p, goals, cache); L = p.genes.map((x, k) => { let v = firm.has(x) ? firm.get(x) : Infinity; for (const j of E.serve[k]) if (pos[j] < v) v = pos[j]; return v }) }, take = j => { pos[j] = order.length; order.push(j); L = p.genes.map((x, k) => E.serve[k].has(j) && L[k] > pos[j] ? pos[j] : L[k]) }
  L = p.genes.map(x => Infinity); const R = (x, y) => Array.from({ length: Math.max(0, y - x) }, (_, k) => x + k), lead = () => { let c = 0; while (c < L.length && (L[c] < Infinity || c < lo)) c++; return c }
  const bubble = n => {
    let e = L.lastIndexOf(n); while (e > lo && Date.now() < end) {
      let s = e; while (s > lo && L[s - 1] <= n) s--; let a = s; while (a > lo && L[a - 1] > n) a--; if (a === s) break      // [a, s): what serves later goals, [s, e]: steps of this goal
      const g = p.genes, N = g.length, swap = c => [...R(0, c), ...R(s, e + 1), ...R(c, s), ...R(e + 1, N)]; let q = play(swap(a), lim), c = a
      if (!q) { let x = a, y = s, b = null; while (y - x > 1 && Date.now() < end) { const m = (x + y) >> 1, r = play(swap(m), lim); if (r) { y = m; b = r } else x = m } q = b; c = y; firm.set(g[y - 1], n); stat.firm++; if (o.say) { stat.last = ''; const r = play(swap(y - 1), lim + 36000); o.say(n, g[y - 1], g.slice(s, e + 1), r ? '+' + (r.T - p.T).toFixed(0) + ' s' : stat.last) } }      // step y - 1 has to come first
      if (q) { const len = e - s; p = q; stat.ok++; lab(); e = c + len } else L[c - 1] = n
    }
  }
  try {
    const left = new Set(goals.map((_, j) => j)); while (left.size && Date.now() < end) {
      const c = lead(), S = p.snap, N = p.genes.length, more = new Map(), done = reached(P, p, goals); for (const j of left) { let t = 0; for (let k = c; k < N; k++) if (L[k] === Infinity && E.serve[k].has(j)) t += S[k + 1][0] - S[k][0]; more.set(j, t) }
      const l = [...left].sort((a, b) => done[a] - done[b] || more.get(a) - more.get(b)), first = l[0]; let next = null
      for (const j of l.slice(1).filter(j => more.get(j) < more.get(first)).sort((a, b) => more.get(a) - more.get(b)).slice(0, o.tries ?? 4)) { const A = [], B = []; for (let k = c; k < N; k++) (L[k] < Infinity || E.serve[k].has(j) ? A : B).push(k); const q = play([...R(0, c), ...A, ...B], lim, true); stat.early = (stat.early || 0) + 1; if (q) { p = q; next = j; stat.ahead = (stat.ahead || 0) + 1; break } if (Date.now() > end) break }
      if (next !== null) { left.delete(next); pos[next] = order.length; order.push(next); lab(); continue }
      left.delete(first); take(first); const n = pos[first], N0 = p.genes.length, idx = p.genes.map((_, k) => k).sort((a, b) => (a < lo ? -1 : Math.min(L[a], 1e9)) - (b < lo ? -1 : Math.min(L[b], 1e9)) || a - b); if (idx.some((k, n) => k !== n)) { const q = play(idx, lim, true); if (q) { p = q; stat.ok++; lab() } else bubble(n) }
    }
  } finally { P.temp = over }
  for (let j = 0; j < M; j++) if (pos[j] === Infinity) take(j)
  stat.ms = Date.now() - t0; stat.jumps = jumps(L); stat.T = [T0, p.T]; stat.order = order; stat.labels = L; return { p, stat }
}
Object.assign(module.exports, { serial })
