#!/usr/bin/env python3
"""p86a.py <js folder>: the goals of the player one after another (kko 31.12. 19:31 CET), as far as that costs no time. `finals`: one object per goal of the player (as goalOf makes them), set by the worker.
lineage: which goals each step of a plan serves; attained: when each goal is reached; serial: the steps in the order of the goals, every change is played and stays only when the plan takes no longer."""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('core.js',[("      this.pieced_ = this.unpieced_ = this.seeded_ =","      this.hear_ = this.finals = this.series_ = this.pieced_ = this.unpieced_ = this.seeded_ =")])
sub('planner.js',[("  need(st, q, k) { const [t, i, x] = q; if (this.has(st, q)) return;","  need(st, q, k) { const [t, i, x] = q; if (this.hear_) this.hear_.push(q); if (this.has(st, q)) return;")])
sub('search.js',[("  quickpay(p, secs = 1, hours = 24, more = 60) {",r'''  serial(p, secs = 2) {
    const G = this.finals, M = G ? G.length : 0, N0 = p.genes.length; if (M < 2 || N0 < 3 || !(p.snap.length > N0)) return p
    const t0 = Date.now(), end = t0 + 1000 * secs, lim = p.T + 0.5, X = this.series_ ||= { asks: new Map(), firm: new WeakMap() }, firm = X.firm, was = [this.temp, this.due, this.slims], fund = new WeakMap(), F = s => { let v = fund.get(s); if (v === undefined) fund.set(s, v = this.funds(s)); return v }
    const lo = this.fore ? this.fore[0] : 0, stat = this.serial_ = { from: p.T, to: p.T, plays: 0, moves: 0, firm: 0, mends: 0, ms: 0, open: false }, own = this.gItem, R = (x, y) => Array.from({ length: Math.max(0, y - x) }, (_, k) => x + k); let S = this.lineage(p), L = new Array(N0).fill(Infinity), full = 0; const at = new Array(M).fill(Infinity); let n = 0
    // the steps in the order idx (their old numbers). A step that ends at a stock or at an amount of GP makes as much as before: its end moves with what is there at its start. null: something would run out
    const shifted = (idx, from) => {
      const g = p.genes, Q = p.snap, N = g.length, out = g.slice(0, from), I = new Map(); let to = N, gp = false; while (to > from && idx[to - 1] === to - 1) to--
      for (let m = from; m < to; m++) { const x = g[idx[m]]; if (x.k !== 'do' || x.h || x.s) continue; if (x.u[0] === 'have') { if (!own[x.u[1]]) I.set(x.u[1], Q[from][1].items[x.u[1]]) } else if (x.u[0] === 'gp') gp = true }
      let f = gp ? F(Q[from][1]) : 0; for (let m = from; m < to; m++) {
        const k = idx[m], a = Q[k][1], b = Q[k + 1][1]; let x = g[k]; if (x.k === 'do' && !x.h && !x.s) {
          const i = x.u[1]; if (x.u[0] === 'have' && I.has(i)) { const h = I.get(i), v = h + b.items[i] - a.items[i]; if (h < -1 || v < 0.5 && x.u[2] >= 1) return null; if (Math.abs(v - x.u[2]) > 1e-4 * Math.max(1, x.u[2]) && Math.abs(h - a.items[i]) > 1e-4) x = { ...x, u: ['have', i, Math.max(1e-6, v), ...x.u.slice(3)] } }
          else if (x.u[0] === 'gp') { const d = f - F(a); if (Math.abs(d) > 1) x = { ...x, u: ['gp', i, Math.max(1, x.u[2] + d), ...x.u.slice(3)] } }
        } if (x !== g[k] && firm.has(g[k])) firm.set(x, firm.get(g[k])); out.push(x); for (const [i, v] of I) { const d = b.items[i] - a.items[i]; if (d !== 0) I.set(i, v + d) } if (gp) f += F(b) - F(a)
      } for (let m = to; m < N; m++) out.push(g[m]); return out
    }
    const made = i => { let v = 0; for (let k = 0; k < p.genes.length; k++) { const d = p.snap[k + 1][1].items[i] - p.snap[k][1].items[i]; if (d > 0) v += d } return v }
    const play = (idx, mend) => {
      let from = 0; while (from < idx.length && idx[from] === from) from++; if (from === idx.length) return p; const g = shifted(idx, from); if (!g) return null; let q = this.clone(p); q.genes = g.slice(); stat.plays++
      try { this.simulate(q, from, lim); return q.snap.length > q.genes.length && q.T <= lim ? q : null } catch (e) { if (!(e instanceof Short)) throw e; if (!mend || stat.mends >= 12 || e.kind !== 'item' || !(e.amt < 3 || e.amt < 0.003 * made(e.what))) return null }
      stat.mends++; q = this.clone(p); q.genes = g; return this.repair(q, lim, from, 8) && q.genes.length <= p.genes.length && q.T <= lim ? q : null      // (very little is missing: a step before it makes that much more. No new steps)
    }
    let seen = p; const mark = () => { if (seen !== p) { S = this.lineage(p); seen = p } L = p.genes.map((x, k) => { const f = firm.get(x); let v = f === undefined ? Infinity : at[f]; for (const j of S[k]) if (at[j] < v) v = at[j]; return v }) }, take = q => { p = q; stat.moves++; mark() }
    // the steps of goal n in one piece: from the back, one group after another moves in front of what serves only later goals. The step it cannot do without (or the plan would take longer) is found by halving; it counts as a step of that goal from then on
    const gather = (n, j) => {
      let e = L.lastIndexOf(n); while (e > lo && Date.now() < end) {
        let s = e; while (s > lo && L[s - 1] <= n) s--; let a = s; while (a > lo && L[a - 1] > n) a--; if (a === s) break
        const g = p.genes, N = g.length, swap = c => [...R(0, c), ...R(s, e + 1), ...R(c, s), ...R(e + 1, N)]; let q = play(swap(a), true), c = a
        if (!q) { let x = a, y = s; while (y - x > 1 && Date.now() < end) { const m = (x + y) >> 1, r = play(swap(m), true); if (r) { y = m; q = r } else x = m } c = y; firm.set(g[y - 1], j); stat.firm++ }
        if (q) { const l = e - s; take(q); e = c + l } else L[c - 1] = n
      }
    }
    this.temp = 16; this.due = Math.min(was[1] || Infinity, end + 500); this.slims = false; try {
      const left = new Set(G.keys()); while (left.size && Date.now() < end) {
        // next is the goal that is reached first anyway, unless one that needs less can be done right away: then all its steps come at once
        const N = p.genes.length, Q = p.snap, done = this.attained(p), more = new Map(); let c = 0; while (c < N && (L[c] < Infinity || c < lo)) c++; for (const j of left) { let t = 0; for (let k = c; k < N; k++) if (L[k] === Infinity && S[k].has(j)) t += Q[k + 1][0] - Q[k][0]; more.set(j, t) }
        const l = [...left].sort((a, b) => done[a] - done[b] || more.get(a) - more.get(b)), first = l[0]; let next = -1
        for (const j of l.slice(1).filter(j => more.get(j) < more.get(first)).sort((a, b) => more.get(a) - more.get(b)).slice(0, 4)) { const A = [], B = []; for (let k = c; k < N; k++) (L[k] < Infinity || S[k].has(j) ? A : B).push(k); const q = play([...R(0, c), ...A, ...B], false); if (q) { left.delete(j); at[j] = n++; next = j; if (q !== p) take(q); else mark(); break } if (Date.now() > end) break }
        if (next >= 0) continue; left.delete(first); at[first] = n++; mark(); const idx = R(0, p.genes.length).sort((a, b) => (a < lo ? -1 : Math.min(L[a], 1e9)) - (b < lo ? -1 : Math.min(L[b], 1e9)) || a - b), q = play(idx, false); if (q) { if (q !== p) take(q) } else gather(n - 1, first)
      } stat.open = left.size > 0
    } finally { [this.temp, this.due, this.slims] = was } stat.to = p.T; stat.ms = Date.now() - t0; return p
  }
  /* Which goals of the player (finals) each step of plan p serves, one set of their numbers per step: it brings the goal itself nearer; a later step that serves it uses what this one brings (first in, first out), wears it or asks for the level, mastery, marks or
     upgrade; a step for money serves the purchases up to the next one, and a purchase that nothing names the step behind it */
  lineage(p) {
    const Q = p.snap, g = p.genes, N = g.length, G = this.finals, nI = this.nI, E = 1e-6, serve = g.map(() => new Set()), to = g.map(() => new Set()), X = this.series_ ||= { asks: new Map(), firm: new WeakMap() }, first = Q[0][1].items, stock = new Map()
    const asks = g.map((x, k) => { const id = [x.k, x.a, x.c, x.g, x.i, x.f, x.d, x.w].join(); let l = X.asks.get(id); if (l) return l; X.asks.set(id, l = []); this.hear_ = l; try { this.play(this.copy(Q[k][1]), Q[k][0], x, k, Infinity, null) } catch (e) { if (!(e instanceof Short)) throw e } finally { this.hear_ = undefined } return l })
    for (let i = 0; i < nI; i++) if (first[i] > 0) stock.set(i, [[-1, first[i]]])
    for (let k = 0; k < N; k++) {
      const a = Q[k][1].items, b = Q[k + 1][1].items; if (a !== b) for (let i = 0; i < nI; i++) {
        const d = b[i] - a[i]; if (d === 0) continue; let l = stock.get(i); if (d > 0) { if (!l) stock.set(i, l = []); l.push([k, d]); continue } if (!l) continue
        let r = -d; while (r > E && l.length) { const z = l[0], m = Math.min(z[1], r); if (z[0] >= 0 && z[0] !== k && m > E) to[z[0]].add(k); z[1] -= m; r -= m; if (z[1] <= E) l.shift() }
      } for (const i of p.uses[k] || []) if (a[i] - b[i] < E && !(first[i] >= 1)) { const l = stock.get(i); if (l && l.length && l[0][0] >= 0 && l[0][0] !== k) to[l[0][0]].add(k) }      // (worn: from the first ones)
    }
    for (let q = 0; q < N; q++) for (const [t, i, x] of asks[q]) { const f = t === 0 ? 'xp' : t === 1 ? 'mxp' : t === 3 ? 'marks' : null; if (f) { for (let k = q - 1; k >= 0; k--) { const a = Q[k][1][f][i], b = Q[k + 1][1][f][i]; if (a < x - E && b > a + E) to[k].add(q) } } else if (t === 4) for (let k = q - 1; k >= 0; k--) if (Q[k + 1][1].own[i] > 0 && !(Q[k][1].own[i] > 0)) { to[k].add(q); break } }
    G.forEach((G, j) => {
      const up = (f, i, x) => { let e = N; while (e > 0 && Q[e][1][f][i] >= x - 1e-3) e--; for (let k = 0; k <= Math.min(e, N - 1); k++) { const a = Q[k][1][f][i]; if (a < x - 1e-3 && Q[k + 1][1][f][i] > a + E) serve[k].add(j) } }      // all that brings it, until there is enough for good
      for (const [s, x] of G.xp) up('xp', s, x); for (const [i, q] of G.items) up('items', i, q); for (const [m, x] of G.mxp) up('mxp', m, x); for (const [s, x] of G.fill || []) up('pool', s, x); for (const o of G.own || []) for (let k = 0; k < N; k++) if (!(Q[k][1].own[o] > 0) && Q[k + 1][1].own[o] > 0) serve[k].add(j)
    })
    const buys = x => x.k !== 'do' && x.k !== 'loan', pays = x => x.k === 'do' && (x.u[0] === 'gp' || x.u[0] === 'sec' && x.u[1] === 1); for (let k = 0; k < N; k++) if (pays(g[k])) { let any = false; for (let q = k + 1; q < N; q++) if (buys(g[q])) { to[k].add(q); any = true } else if (any && pays(g[q])) break; if (!any) G.forEach((G, j) => { if (G.gp > 0) serve[k].add(j) }) }
    for (let k = N - 1; k >= 0; k--) { for (const q of to[k]) for (const j of serve[q]) serve[k].add(j); if (!serve[k].size) { if (k + 1 < N) for (const j of serve[k + 1]) serve[k].add(j); else G.forEach((_, j) => serve[k].add(j)) } }
    return serve
  }
  /* seconds after which each goal of the player (finals) is reached for good */
  attained(p) {
    const N = p.genes.length, Q = p.snap; return this.finals.map(G => { const is = s => G.xp.every(([i, x]) => s.xp[i] + 1e-3 >= x) && G.items.every(([i, q]) => s.items[i] + 1e-3 >= q) && G.mxp.every(([m, x]) => s.mxp[m] + 1e-3 >= x) && (G.fill || []).every(([i, x]) => s.pool[i] + 0.1 >= x) && (G.own || []).every(o => s.own[o] > 0) && !(G.gp > 0 && this.funds(s) + 1 < G.gp); let k = N; if (!is(Q[N][1])) return p.T; while (k > 0 && is(Q[k - 1][1])) k--; return Q[k][0] })
  }
  quickpay(p, secs = 1, hours = 24, more = 60) {''')])
s=open(J+'/search.js').read()
s=s.replace("  serial(p, secs = 2) {\n","""  /* The goals of the player one after another (kko 31.12. 19:31 CET), as far as that costs no time: the steps of the goal that is reached first come first, then what the next one needs besides, and so on. What is moved is played with the whole plan, and it stays only
     when that takes no longer. So a step for a later goal comes early only where it saves time: a tool, a bonus, material or money for both */
  serial(p, secs = 2) {
""",1)
open(J+'/search.js','w').write(s)
