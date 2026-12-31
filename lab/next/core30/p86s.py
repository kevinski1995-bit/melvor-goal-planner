#!/usr/bin/env python3
"""p86s.py <js folder>: Denkfehler 74: loot that no later step uses took a slot of the bank to the end, even when the plan itself sells it later, or brings many times more of it later. Now only what stays in the end counts (the lowest later stock), and nothing where later blocks bring at least four times as much again"""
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
 "|| h <= low[z] + 1e-3) && (this.loot === Infinity || s >= 0 && !this.stack[i] || !this.stays(i, last[i] < k ? this.lasting(i, h, low[z], gain[z], a) : h))) continue; const q = h < 1 ? h : 1; n += q; if (s >= 0 && (h <= 1 + 1e-6"),
("for (let k = N - 1; k >= 0; k--) { this.lower(pl, k, A, low); if (g[k].k === 'do') out[k] = Math.ceil((raw[k] = this.taken(pl, k, A, last, 0, low)) - 1e-6) } return out",
 "const gain = new Float64Array(A.length); for (let k = N - 1; k >= 0; k--) { this.lower(pl, k, A, low); if (g[k].k === 'do') out[k] = Math.ceil((raw[k] = this.taken(pl, k, A, last, 0, low, gain)) - 1e-6); this.amassed(pl, k, A, gain) } return out"),
("  /* a piece of equipment without a bonus that can be made or found again quickly:",
"""  /* what block k brings of each kind */
  amassed(pl, k, A, gain) { const x = pl.snap[k][1].items, y = pl.snap[k + 1][1].items; for (let z = 0; z < A.length; z++) { const d = y[A[z]] - x[A[z]]; if (d > 0) gain[z] += d } }
  /* h pieces of loot i that no later block uses: how many of them are still there in the end. What the plan sells later on can go now as well, and nothing has to be kept of what later blocks bring at least four times as much of (kko 23.12.: what is easier to get later on may go) */
  lasting(i, h, low, gain, st) { if (this.prize[i] || low < 0) return h; if (gain >= 4 * h) return 0; const f = st.free[i], m = h - this.enough[i], s = f > m ? f : m; return Math.max(low < h ? low : h, h - (s > 0 ? s : 0)) }
  /* a piece of equipment without a bonus that can be made or found again quickly:"""),
])
print('p86s ok')
