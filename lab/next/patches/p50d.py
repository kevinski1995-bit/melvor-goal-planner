# p50d: the play of a plan for less: what the order of the pool (order) says for a skill stays good until something about this skill changes; a gene 'ord' or 'cut' makes no new arrays; the stock that is held back is only compared where something changed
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
r("own: new Uint8Array(b, 0, B), bt: new Uint8Array(b, B, B), mo: s.mo, gp: s.gp, cm: undefined, ok: 0, log: [], ab: b, old: s.old }\n  }","""own: new Uint8Array(b, 0, B), bt: new Uint8Array(b, B, B), mo: s.mo, gp: s.gp, cm: undefined, ok: 0, log: [], ab: b, old: s.old, lax: s.lax }
  }
  /* the same for a block that changes nothing but the order of the pool: every list is that of s */
  again(s) { s.sf = 1; return { bank: s.bank, free: s.free, sf: 1, hold: s.hold, ord: s.ord, xp: s.xp, mxp: s.mxp, pool: s.pool, items: s.items, marks: s.marks, own: s.own, bt: s.bt, mo: s.mo, gp: s.gp, cm: undefined, ok: 0, log: [], ab: s.ab, old: s.old, lax: s.lax } }""")
r("own: new Uint8Array(this.nB), bt: new Uint8Array(this.nB), free: z(this.nI), hold: this.heaped(null), gp: 0, log: [] }","own: new Uint8Array(this.nB), bt: new Uint8Array(this.nB), free: z(this.nI), hold: this.heaped(null), gp: 0, log: [], lax: 1 }")
save(); load('planner.js')
# play
r("for (let i = 0; i < N; i++) if (o[i]) it[i] += o[i]; return t }","for (let i = 0; i < N; i++) if (o[i]) it[i] += o[i]; st.lax = 1; return t }      // lax: some of what is held back may be used up, the next block looks at all of it")
r("""a = s0.items, b = s0.free; for (let c = 0; c < B.length; c++) {
        let A = B[c]; for""","""a = s0.items, b = s0.free; if (st.lax !== 1 && f === b) {      // (what is for sale has not changed, and there is as much as is held back: only what is more or less than before)
        for (let i = 0; i < N; i++) { const h = it[i]; if (h === a[i]) continue; const c = i >> 6, x = f[i], y = H[c][i & 63], d = h - x - (a[i] - b[i]); let z = y; if (d > 0) { if (E[i] === Infinity) z += d } else if (d < 0) z = Math.max(0, z + d); if (z > h) z = h
          if (z !== y) { if (H === B) st.hold = H = B.slice(); if (H[c] === B[c]) H[c] = B[c].slice(); H[c][i & 63] = z } } return t
      }
      st.lax = 0; for (let c = 0; c < B.length; c++) {
        let A = B[c]; for""")
r("t = this.perform(st, t, g, k, limit, out); for (let c = 0, f = st.free; c < B.length; c++) {","t = this.perform(st, t, g, k, limit, out); st.lax = 0; for (let c = 0, f = st.free; c < B.length; c++) {")
r("""  perform(st, t, g, k, limit, out) {
""","""  /* a block that changes only the order of the pool, or nothing at all */
  reordered(s0, t, g, k) {
    const st = this.again(s0); st.cm = s0.cm; st.ok = s0.ok; if (st.lax) { const B = st.hold, it = st.items; let H = B; for (let i = 0; i < this.nI; i++) { const c = i >> 6; if (H[c][i & 63] > it[i]) { if (H === B) st.hold = H = B.slice(); if (H[c] === B[c]) H[c] = B[c].slice(); H[c][i & 63] = it[i] } } st.lax = 0 }
    this.perform(st, t, g, k, Infinity, null); return st
  }
  perform(st, t, g, k, limit, out) {
""")
r("""const st = this.copy(s0); st.cm = s0.cm; st.ok = s0.ok; this.did = 0; this.pre_ = s0; const t2 = this.play(st, t, g[k], k, limit, null); this.shared_(st, s0); pl.snap.push([t2, st]);""",
"""let st, t2 = t; this.did = 0; if (g[k].k === 'ord' || g[k].k === 'cut') st = this.reordered(s0, t, g[k], k); else { st = this.copy(s0); st.cm = s0.cm; st.ok = s0.ok; this.pre_ = s0; t2 = this.play(st, t, g[k], k, limit, null); this.shared_(st, s0) } pl.snap.push([t2, st]);""")
r("m[1] !== g.x : m !== g.m))]; this.did = 1; return t }","m[1] !== g.x : m !== g.m))]; if (!g.l && st.ord !== o) this.handed(o, st.ord, T.mskill[g.m]); this.did = 1; return t }")
# order
r("""    if (!r) { const w = new Map(o.filter(m => m[2] === 2).map(m => [m[0], m[1]])),""","""    if (!r) { const o = st.ord.filter(m => this.T.mskill[m[0] ?? m] === s), w = new Map(o.filter(m => m[2] === 2).map(m => [m[0], m[1]])),""")
r("""  unmastered(st, s) { let R = 0;""","""  /* a new order b instead of a, different only in the skill s: for all others it stays as it was worked out */
  handed(a, b, s) { const c = (this.ord_ ||= new WeakMap()), z = c.get(a), n = z ? new Map(z) : new Map(); n.delete(s); c.set(b, n) }
  unmastered(st, s) { let R = 0;""")
save(); print('ok')
