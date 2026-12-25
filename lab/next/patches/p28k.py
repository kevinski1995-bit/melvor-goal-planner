import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
def rep(a,b,n=1):
    global s; c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)
rep("let c = t; if (c < 3 * best) {", "let c = t; const wait = z[2].length ? this.ulock(st, z[2]) : 0; if (c + wait < 3 * best) {")
rep("if (x > 1e-6 && c < 3 * best) c += this.fairly(pl, st, i, x) } }", "if (x > 1e-6) c += this.lately(pl, st, i, x, g) } }")
rep("if (c < best) best = c; o.push(", "if (c + wait < best) best = c + wait; o.push(")
rep("  /* seconds for a piece of item i out of the shop where a GP takes g seconds.", """  /* seconds for n pieces of item i at this place of a changed plan: out of the shop, the way that the plan of origin made them shortly before, on the side of the quickest block so far, or by the usual prices. What a later part of that plan can do is no help here (fairly) */
  lately(pl, st, i, n, g, deep = 0) {
    const B = pl.from, S = B.snap, N = B.genes.length, t0 = pl.snap[pl.snap.length - 1][0]; let m = this.lat_; if (!m || m.st !== st) { m = this.lat_ = new Map(); m.st = st } const o = m.get(i); if (o !== undefined && o < Infinity) return n * o; if (deep > 6) return Infinity; m.set(i, Infinity)
    const c = B.cost_; let R = c.recs; if (!R) { R = c.recs = new Map(); for (let k = 0; k < N; k++) { const d = S[k + 1][0] - S[k][0]; if (B.genes[k].k !== 'do' || !(d > 10)) continue; const a = S[k][1].items, b = S[k + 1][1].items; for (let j = 0; j < this.nI; j++) { const y = b[j] - a[j]; if (!(y > 1e-3)) continue; const l = R.get(j); if (!l) R.set(j, [[k, d / y]]); else if (d / y < l[l.length - 1][1]) l.push([k, d / y]) } } }      // item -> blocks that brought it more quickly than all before: [block, seconds a piece]
    const shop = this.bargain(st, i, g, B); let p = shop; for (const [k, w] of R.get(i) || []) { if (S[k][0] > t0 + 3600) break; if (w < p) p = w }
    const l = c.by.get(i); if (l) { let k = -1; for (const z of l) if (S[z][0] <= t0 + 3600) k = z; if (k >= 0) { const a = S[k][1], b = S[k + 1][1], y = b.items[i] - a.items[i]; let t = S[k + 1][0] - S[k][0] + Math.max(0, a.gp - b.gp) * g; for (const j of B.uses[k] || []) { const q = a.items[j] - b.items[j]; if (j !== i && q > 1e-9 && t < Infinity) t += this.lately(pl, st, j, q, g, deep + 1) } if (t < Infinity) p = Math.min(shop, t / y) } }      // (with what it used up: that is what it really took)
    const w = this.cg_; this.cg_ = g; try { p = Math.min(p, this.now(st, i, n, B) / n) } finally { this.cg_ = w } m.set(i, p); return n * p
  }
  /* seconds for a piece of item i out of the shop where a GP takes g seconds.""")
open(f,'w').write(s)
