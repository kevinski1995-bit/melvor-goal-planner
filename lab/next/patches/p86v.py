#!/usr/bin/env python3
"""p86v.py <js folder>: Denkfehler 74 (instead of p86s): loot that nothing needs before later blocks bring at least four times as much again takes no slot (kko 23.12.: what is easier to get later on may go), and of what the plan sells itself later only what stays in the end does. Never seeds, the harvest, dust, Raw Poison Fish and pieces with a bonus. replevin(): the names for the mod (b.anew)"""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('planner.js',[
("  taken(pl, k, A, last, more = 0, low = null) {\n    if (!low) { low = this.floor_.map(x => x); for (let j = pl.genes.length - 1; j >= k; j--) this.lower(pl, j, A, low) }",
"""  taken(pl, k, A, last, more = 0, low = null, gain = null) {
    if (!low) { low = this.floor_.map(x => x); gain = new Float64Array(A.length); for (let j = pl.genes.length - 1; j >= k; j--) { this.lower(pl, j, A, low); if (j > k) this.amassed(pl, j, A, gain) } }"""),
("|| h <= low[z] + 1e-3) && (this.loot === Infinity || s >= 0 && !this.stack[i] || !this.stays(i, h))) continue; const q = h < 1 ? h : 1; n += q; if (s >= 0 && (h <= 1 + 1e-6",
 "|| h <= low[z] + 1e-3) && (this.loot === Infinity || s >= 0 && !this.stack[i] || !this.stays(i, this.lasting(i, h, low[z], gain[z], a)))) continue; const q = h < 1 ? h : 1; n += q; if (s >= 0 && (h <= 1 + 1e-6"),
("for (let k = N - 1; k >= 0; k--) { this.lower(pl, k, A, low); if (g[k].k === 'do') out[k] = Math.ceil((raw[k] = this.taken(pl, k, A, last, 0, low)) - 1e-6) } return out",
 "const gain = new Float64Array(A.length); for (let k = N - 1; k >= 0; k--) { this.lower(pl, k, A, low); if (g[k].k === 'do') out[k] = Math.ceil((raw[k] = this.taken(pl, k, A, last, 0, low, gain)) - 1e-6); this.amassed(pl, k, A, gain) } return out"),
("H = this.hoards(), more = []; {","H = this.hoards(), more = [], gain = new Float64Array(A.length); {"),
("if (k < N) this.lower(pl, k, A, low); const a = pl.snap[k][1], x = a.items,","if (k < N) { this.lower(pl, k, A, low); this.amassed(pl, k, A, gain) } const a = pl.snap[k][1], x = a.items,"),
("(last[i] < k || h <= low[z] + 1e-3) && (s >= 0 && !this.stack[i] || !this.stays(i, h))) continue; const q = h < 1 ? h : 1; n += q\n",
 "(last[i] < k || h <= low[z] + 1e-3) && (s >= 0 && !this.stack[i] || !this.stays(i, this.lasting(i, h, low[z], gain[z], a)))) continue; const q = h < 1 ? h : 1; n += q\n"),
("  /* a piece of equipment without a bonus that can be made or found again quickly:",
"""  /* what block k brings of each kind */
  amassed(pl, k, A, gain) { const x = pl.snap[k][1].items, y = pl.snap[k + 1][1].items; for (let z = 0; z < A.length; z++) { const d = y[A[z]] - x[A[z]]; if (d > 0) gain[z] += d } }
  /* h pieces of loot i that nothing needs before there is more of it: how many of them keep their place. None when later blocks bring at least four times as much anyway, and what the plan sells later on can go now as well */
  lasting(i, h, low, gain, st) { if (this.steady(i) || low < 0) return h; if (gain >= 4 * h) return 0; const f = st.free[i], m = h - this.enough[i], s = f > m ? f : m; return Math.max(low < h ? low : h, h - (s > 0 ? s : 0)) }
  steady(i) { return this.prize[i] || this.leaf[i] || this.crop[i] || !(this.T.again && this.T.again[i] > 0) || this.firms().has(i) || this.hoards()[i] > 0 }
  /* The mod sells such loot only when it is told: [[item, block], ..], the block that brings the kind again. It may go at any time before that */
  replevin(pl) {
    const g = pl.genes, N = g.length, S = pl.snap, out = []; if (this.loot === Infinity || !(S.length > N)) return out; this.room(pl); const A = pl.kinds, last = this.usedAt_, low = Float64Array.from(this.floor_), gain = new Float64Array(A.length), next = new Int32Array(A.length).fill(-1), told = new Set()
    for (let k = N - 1; k >= 0; k--) {
      this.lower(pl, k, A, low); const x = S[k][1].items, y = S[k + 1][1].items
      for (let z = 0; z < A.length; z++) {
        const i = A[z], h = x[i] > y[i] ? x[i] : y[i], n = next[z]; if (n > k && h > 1e-9 && !told.has(i * 1e5 + n) && (last[i] < k || h <= low[z] + 1e-3) && !(this.place[i] >= 0 && !this.stack[i]) && gain[z] >= 4 * h && this.stays(i, h) && !this.steady(i)) { told.add(i * 1e5 + n); out.push([i, n]) }
        if (y[i] > x[i] + 1e-9) next[z] = k
      } this.amassed(pl, k, A, gain)
    } return out
  }
  /* a piece of equipment without a bonus that can be made or found again quickly:"""),
])
print('p86v ok')
