# p50c: a state holds only what is its own: hold in pieces that are never written to and are shared by all states that have the same (a block changes a few of 1'392 numbers), masteries and purchases are those of the state before when a block has not changed them. Every state of a played plan stays alive, so the garbage collector had to copy all of it twice: 28 % of the time in plans of thousands of steps
import sys
d=sys.argv[1]
def load(f):
    global s,p
    p=d+'/'+f; s=open(p,encoding='utf8').read()
def save(): open(p,'w',encoding='utf8').write(s)
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
load('core.js')
r("own: new Uint8Array(this.nB), bt: new Uint8Array(this.nB), free: z(this.nI), hold: z(this.nI), gp: 0, log: [] }","own: new Uint8Array(this.nB), bt: new Uint8Array(this.nB), free: z(this.nI), hold: this.heaped(null), gp: 0, log: [] }")
r("""  /* copy of a state. free is shared until one of the two writes to it (see mine) */
  copy(s) {
    const B = this.nB; let b;""","""  /* stock that is held back (hold) in pieces of 64 numbers. Neither they nor the list of them are ever written to: who changes something makes new ones (play), so that all states share what is the same. l: a plain list, null = nothing */
  heaped(l) {
    if (!l && this.nought_) return this.nought_; const o = []; let zero = null; for (let i = 0; i < this.nI; i += 64) { const a = dbls(null, 64); let any = false; for (let j = 0; l && j < 64 && i + j < this.nI; j++) { a[j] = l[i + j]; any ||= a[j] !== 0 } o.push(any ? a : zero ||= a) }
    if (!l) this.nought_ = o; return o
  }
  heldof(st, i) { return st.hold[i >> 6][i & 63] }
  /* the state st after a block and s0 before it: what is the same is kept only once (they are not written to any more) */
  shared_(st, s0) {
    const a = st.mxp, b = s0.mxp, n = a.length; let i = 0; while (i < n && a[i] === b[i]) i++; if (i === n) st.mxp = b
    if (st.own !== s0.own && s0.ab) { const a = st.own, b = s0.own, c = st.bt, d = s0.bt, n = a.length; let i = 0; while (i < n && a[i] === b[i] && c[i] === d[i]) i++; if (i === n) { st.own = b; st.bt = d; st.ab = s0.ab } }
  }
  /* copy of a state. free is shared until one of the two writes to it (see mine) */
  copy(s) {
    const B = this.nB, h = s.hold; let b;""")
r("hold: s.hold ? twin(s.hold) : dbls(null, this.nI), ord: s.ord,","hold: h && h.length < this.nI ? h : this.heaped(h), ord: s.ord,")
save(); load('planner.js')
r("this.start_.hold ||= this.start_.items.map((x, i) => Math.max(0, x - this.start_.free[i])); for (const k of ['xp', 'mxp', 'pool', 'items', 'marks', 'free', 'hold'])","this.start_.hold ||= this.start_.items.map((x, i) => Math.max(0, x - this.start_.free[i])); if (this.start_.hold.length >= this.nI) this.start_.hold = this.heaped(this.start_.hold); for (const k of ['xp', 'mxp', 'pool', 'items', 'marks', 'free'])")
r("this.lent.fill(0); s.hold.fill(0); return s }","this.lent.fill(0); s.hold = this.heaped(null); return s }")
r("L = this.lent.fill(0); for (let i = 0; i < this.nI; i++) if (s.hold[i] > 0 && this.enough[i] === Infinity && !(end && this.gItem[i])) { let q = Math.min(s.hold[i], s.items[i]);","L = this.lent.fill(0), H = s.hold; for (let c = 0; c < H.length; c++) for (let A = H[c], i = c * 64, n = Math.min(this.nI, i + 64); i < n; i++) if (A[i & 63] > 0 && this.enough[i] === Infinity && !(end && this.gItem[i])) { let q = Math.min(A[i & 63], s.items[i]);")
r("const it = st.items, H = st.hold, E = this.enough, N = this.nI; if (this.apart(g))","const it = st.items, B = st.hold, E = this.enough, N = this.nI; let H = B; if (this.apart(g))")
r("a = s0.items, b = s0.free; for (let i = 0; i < N; i++) { const h = it[i], x = f[i]; if (h !== a[i] || x !== b[i]) { const d = h - x - (a[i] - b[i]); if (d > 0) { if (E[i] === Infinity) H[i] += d } else if (d < 0) H[i] = Math.max(0, H[i] + d) } if (H[i] > h) H[i] = h } return t",
"""a = s0.items, b = s0.free; for (let c = 0; c < B.length; c++) {
        let A = B[c]; for (let i = c * 64, n = Math.min(N, i + 64); i < n; i++) {
          const h = it[i], x = f[i], y = A[i & 63]; let z = y; if (h !== a[i] || x !== b[i]) { const d = h - x - (a[i] - b[i]); if (d > 0) { if (E[i] === Infinity) z += d } else if (d < 0) z = Math.max(0, z + d) } if (z > h) z = h
          if (z !== y) { if (A === B[c]) { if (H === B) st.hold = H = B.slice(); H[c] = A = A.slice() } A[i & 63] = z }
        }
      } return t""")
r("for (let i = 0, f = st.free; i < N; i++) { const h = it[i], d = h - f[i] - b[i]; if (d > 0) { if (E[i] === Infinity) H[i] += d } else if (d < 0) H[i] = Math.max(0, H[i] + d); if (H[i] > h) H[i] = h } return t",
"""for (let c = 0, f = st.free; c < B.length; c++) {
      let A = B[c]; for (let i = c * 64, n = Math.min(N, i + 64); i < n; i++) {
        const h = it[i], y = A[i & 63], d = h - f[i] - b[i]; let z = y; if (d > 0) { if (E[i] === Infinity) z += d } else if (d < 0) z = Math.max(0, z + d); if (z > h) z = h
        if (z !== y) { if (A === B[c]) { if (H === B) st.hold = H = B.slice(); H[c] = A = A.slice() } A[i & 63] = z }
      }
    } return t""")
r("n * q > st.items[c] - st.hold[c] + 1e-6","n * q > st.items[c] - this.heldof(st, c) + 1e-6")
r("Math.max(0, st.items[p] - st.hold[p])","Math.max(0, st.items[p] - this.heldof(st, p))")
r("(own && this.enough[i] === Infinity ? st.hold[i] : 0)","(own && this.enough[i] === Infinity ? this.heldof(st, i) : 0)")
r("Math.max(0, x.items[i] - x.hold[i])","Math.max(0, x.items[i] - this.heldof(x, i))")
r("pl.snap[k][1].hold[i] > 0.3 * amt","this.heldof(pl.snap[k][1], i) > 0.3 * amt")
r("Math.max(0, s.items[j] - s.hold[j])","Math.max(0, s.items[j] - this.heldof(s, j))")
r("if (a.free[i] !== b.free[i] || a.hold[i] !== b.hold[i]) return false; return true }","if (a.free[i] !== b.free[i] || this.heldof(a, i) !== this.heldof(b, i)) return false; return true }")
r("this.pre_ = s0; const t2 = this.play(st, t, g[k], k, limit, null); pl.snap.push([t2, st]);","this.pre_ = s0; const t2 = this.play(st, t, g[k], k, limit, null); this.shared_(st, s0); pl.snap.push([t2, st]);")
assert '.hold[' not in s, [s[m-60:m+40] for m in [s.index('.hold[')]]
save(); print('ok')
