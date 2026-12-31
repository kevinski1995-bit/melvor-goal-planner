# p85c (31.12.): Denkfehler 59: at the end of a long plan some 45 kinds of things lie in the bank that no step uses any more, and that would take over half an hour to collect again, so they are not sold (the rule of kko). Every one of them takes a slot of 5M GP. Now shed knows them too: so much of one is used up in a step for
# experience before the purchase that the rest may be sold (rest within the half hour), where that takes less than the slot
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:90]); s = s.replace(x, y)
s = rd('search.js')
r("""  /* places in the bank that are there for them after all: they stay (their gene 'anew' goes) */""", """  /* Kinds that lie in the bank from some block on until the end, because no step uses them any more, and that take too long to collect again to be sold (stays): so much of one is used up in a step for experience, right before the next purchase of slots, that the rest is there again within the limit and may be sold
     when a place is needed. For offload, like carried: [[item, first block, end, seconds, part of a place in each block, [block, step]], ..] */
  idling(p, D) {
    const out = [], T = this.T, B = this.bills(D), again = T.again || [], firm = this.firms(), S = p.snap, G = p.genes, N = G.length, end = Date.now() + 400; if (!B.length || !(this.loot < Infinity)) return out; const at = new Map()
    const E = T.eaten_ ||= (() => { const m = new Map(); for (const a of T.acts) if (a.kind !== 'combat') for (const [i] of a.inp || []) { if (!m.has(i)) m.set(i, []); m.get(i).push(a) } return m })()
    for (const i of p.kinds) {
      const h = S[N][1].items[i]; if (!E.has(i) || !(h > 1) || !(again[i] > 0) || this.place[i] >= 0 && !this.stack[i] || this.prize[i] || firm.has(i) || this.gItem[i] || this.farm !== null && this.leaf[i] || !this.stays(i, h)) continue
      let b = N; while (b > 0 && S[b - 1][1].items[i] <= S[b][1].items[i] + 1e-9) b--; const z = B.find(x => x[0] >= b && x[3] > 900), k = z ? z[0] : b, n = h - 0.95 * this.loot / again[i]; if (k >= N || !(n > 0) || !(n <= S[k][1].items[i])) continue      // (from block b on it only gets more)
      if (!at.has(k)) at.set(k, []); at.get(k).push([i, n]) }
    for (const [k, l] of [...at].sort((a, b) => b[1].length - a[1].length)) {
      if (Date.now() > end) break; const st = S[k][1], todo = new Map(); this.glance(p, k); for (let j = k; j < N; j++) { const x = G[j]; if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'xp') continue; const s = x.u[1], d = S[j + 1][1].xp[s] - S[j][1].xp[s]; if (!todo.has(s) && d > 1) todo.set(s, [(S[j + 1][0] - S[j][0]) / d, x.u[2]]) }
      for (const [i, n] of l) {
        let best = null; for (const a of E.get(i)) {
          if (this.tier(st, a.key) !== a || !(a.reqs || []).every(q => this.has(st, q))) continue; const s = a.skill, q = this.rec(st, a, 0, this.gearFor(st, a, 0, ['xp', s, 1e9])), u = q ? -this.item(q, i) : 0, d = 1.03 * n / u; if (!(u > 0) || !(d < 7200)) continue
          let w = 1; for (const m of q.neg) if (q.it[m] !== i) w -= q.iq[m] * Math.max(0, Math.min(1e6, this.ci[q.it[m]]))
          if ((a.out || []).some(([o]) => { const h = S[N][1].items[o], y = Math.max(0, this.item(q, o)) * d; return y > 0 && this.stays(o, h + y) && !(h > 1e-9 && this.stays(o, h)) })) continue      // (what comes of it would lie there instead)
          const t = todo.get(s), net = d * w - (t ? Math.min(this.xpr(a, q, s) * d, Math.max(0, t[1] - st.xp[s])) * t[0] : 0); if (net < 7200 && (!best || net < best[0])) best = [net, this.do(a, ['sec', 0, d, 'xp', s])]
        } if (best) out.push([i, k, N, Math.max(0, best[0]), new Float64Array(N - k).fill(1), [k, best[1]]]) }
    } return out
  }
  /* places in the bank that are there for them after all: they stay (their gene 'anew' goes) */""")
r("""const L = this.carried(p), D = this.dues(p); if (!L.length || !D.need) break; const W = this.offload(D, L, mite)""", """const D = this.dues(p), L = this.carried(p); if (D.need) L.push(...this.idling(p, D)); if (!L.length || !D.need) break; const W = this.offload(D, L, mite)""")
r("""const at = new Map(); for (const x of l) { const [i, , u] = L[x]; if (!at.has(u)) at.set(u, []);""", """const at = new Map(); for (const x of l) { const [i, , u, , , y] = L[x]; if (y) { if (!at.has(y[0])) at.set(y[0], []); at.get(y[0]).push(y[1]); continue } if (!at.has(u)) at.set(u, []);""")
wr('search.js', s)
