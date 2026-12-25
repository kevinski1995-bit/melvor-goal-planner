# p26l.py <js dir with p26k>: costof: things that are made while training have a price, too (the quickest block that brings them, all of its time); makeroom: a poor source is not made longer, the plan's best one comes in; recast: what the old way brought for later blocks counts
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub("const v = c.of.get(i); if (v !== undefined) return v; const l = c.by.get(i); if (!l || deep > 8) return Infinity; c.of.set(i, Infinity); let t = 0, y = 0\n",
    """const v = c.of.get(i); if (v !== undefined) return v; if (deep > 8) return Infinity; let l = c.by.get(i); if (!l) { const n = this.soonest(B, i); if (n < 0) { c.of.set(i, Infinity); return Infinity } l = [n] } c.of.set(i, Infinity); let t = 0, y = 0
""")
sub("/* What a piece of item i took in plan B, in seconds: the blocks made for it with what they used up (at the same kind of price) and spent. Infinity where it only ever came on the side */",
    "/* What a piece of item i took in plan B, in seconds: the blocks made for it with what they used up (at the same kind of price) and spent; without such blocks the one that brings it most quickly, as if it did nothing else. Infinity: never made */")
a="  /* seconds for n pieces of item i now; a changed plan"; assert s.count(a)==1
s=s.replace(a,"""  /* the block of plan B that brings item i most quickly, -1: none does */
  soonest(B, i) {
    const N = B.genes.length, S = B.snap, c = B.cost_; let m = c.quick; if (!m) { m = c.quick = new Int32Array(this.nI).fill(-1); const r = new Float64Array(this.nI); for (let n = 0; n < N; n++) { const d = S[n + 1][0] - S[n][0], x = B.genes[n]; if (x.k !== 'do' || !(d > 10)) continue; const a = S[n][1].items, b = S[n + 1][1].items; for (let j = 0; j < m.length; j++) { const y = b[j] - a[j]; if (y > 1e-3 && y / d > r[j]) { r[j] = y / d; m[j] = n } } } } return m[i]
  }
"""+a)
sub("const l = own < Infinity && (this.costof(B, i), B.cost_.by.get(i));", "this.costof(B, i); const l = B.cost_.by.get(i);")
sub("let own = this.costof(pl, i), how = null\n        if (p <= k) {", "let own = this.costof(pl, i), how = null; if (p > k) { const l = pl.cost_.by.get(i) || [], rate = n => (S[n + 1][0] - S[n][0]) / (S[n + 1][1].items[i] - S[n][1].items[i]); if (l.some(n => !(rate(p) < 2 * rate(n)))) p = k }\n        if (p <= k) {")
sub("const own = this.tier(st, x.a); let best = null, low = 0.7 *", """const at = B.at ||= new Map(B.genes.map((x, n) => [x, n])), jo = at.get(x), later = []; if (jo !== undefined) { const a = B.snap[jo][1].items, b = B.snap[jo + 1][1].items, e = B.snap[N][1].items; if (!B.last_) { B.last_ = new Map(); for (let n = 0; n < N; n++) for (const i of B.uses[n] || []) B.last_.set(i, n) } for (const [i, n] of B.last_) if (n > jo && !(kind === 'have' && i === to)) { const y = b[i] - a[i] - e[i]; if (y > 1e-6) later.push([i, y, this.fairly(pl, st, i, y) / y]) } }      // what it brought on the side for blocks behind it
    const lost = f => { let s = 0; for (const [i, y, q] of later) s += q * Math.max(0, y - f(i)); return s }, own = this.tier(st, x.a); let best = null, low = 0.7 *""")
sub("s += this.mat[i] ? m * this.mat[i] * wage : this.fairly(pl, st, i, m) } return s }", "s += this.mat[i] ? m * this.mat[i] * wage : this.fairly(pl, st, i, m) } return a.key === x.a ? s : s + lost(i => Math.max(0, this.item(r, i)) * t) }")
sub("if (m > 0) s += this.fairly(pl, st, i, m) } if (s < low) { low = s; how = z } }", "if (m > 0) s += this.fairly(pl, st, i, m) } s += lost(i => f * Math.max(0, b.items[i] - a.items[i])); if (s < low) { low = s; how = z } }")
open(D+'/planner.js','w').write(s)
