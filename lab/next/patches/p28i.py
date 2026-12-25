import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
def rep(a,b,n=1):
    global s; c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)
rep("return q > 1e-9 ? q * Math.min(this.unit(j), this.costof(B, j)) : 0 }      // (the price of a pack",
    "return q > 1e-9 ? q * Math.min(this.unit(j), this.costof(B, j), this.bargain(st, j, g, B)) : 0 }, g = this.gpnow(pl)      // (the price of a pack")
rep("    let c = n * this.costof(B, i), t; this.cg_ = this.gpnow(pl); try { t = this.now(st, i, n, B, free) } finally { this.cg_ = undefined }", "    let c = n * this.costof(B, i), t = n * this.bargain(st, i, g, B); this.cg_ = g; try { t = Math.min(t, this.now(st, i, n, B, free)) } finally { this.cg_ = undefined }")
rep("  /* seconds that a GP takes where plan pl is now:",
"""  /* seconds for a piece of item i out of the shop where a GP takes g seconds. Infinity: it is not for sale, or not yet */
  bargain(st, i, g, B, deep = 0) { const z = this.shop.get(i); if (!z || deep > 3 || !z[3].every(q => this.has(st, q))) return Infinity; let t = z[1] * g; for (const [j, x] of z[4]) t += x * (this.mat[j] ? this.mat[j] * g : Math.min(this.unit(j), this.costof(B, j), this.bargain(st, j, g, B, deep + 1))); return t / z[2] }
  /* seconds that a GP takes where plan pl is now:""")
open(f,'w').write(s)
