# p26w.py <js dir with p26v>: what lies here and the later blocks count on (slayer coins above all) is no gift for packs from the shop
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
def one(a,b):
    global s
    assert s.count(a)==1, (s.count(a), a[:80]); s=s.replace(a,b)
one("  recipe(st, i, n = 1) { const [, gp, q, rq, cost] = this.shop.get(i), m = n / q, b = Math.max(1, m), f = m / b; return gp * this.cg * m + (1 + cost.reduce((s, [j, x]) => s + Math.max(0, x * b - st.items[j]) * this.unit(j), 0) + this.ulock(st, rq)) * f }      // seconds for n pieces, what is there already costs nothing",
    "  recipe(st, i, n = 1, free = null) { const [, gp, q, rq, cost] = this.shop.get(i), m = n / q, b = Math.max(1, m), f = m / b; return gp * this.cg * m + (1 + cost.reduce((s, [j, x]) => s + (free ? free(j, x * b) : Math.max(0, x * b - st.items[j]) * this.unit(j)), 0) + this.ulock(st, rq)) * f }      // seconds for n pieces, what is there already costs nothing. free(j, x): the seconds for x of its price j")
one("  now(st, i, n, B = null) {","  now(st, i, n, B = null, free = null) {")
one("let t = this.shop.has(i) ? this.recipe(st, i, n) : BIG;","let t = this.shop.has(i) ? this.recipe(st, i, n, free) : BIG;")
one("t = Math.min(t, this.recipe(st, p, Math.ceil(n / x)));","t = Math.min(t, this.recipe(st, p, Math.ceil(n / x), free));")
one("  fairly(pl, st, i, n) { const B = this.close && pl.from; let t = this.now(st, i, n, B && B.snap.length > B.genes.length ? B : null); if (!B || !(B.snap.length > B.genes.length)) return t; let c = n * this.costof(B, i);",
    """  fairly(pl, st, i, n) {
    const B = this.close && pl.from; if (!B || !(B.snap.length > B.genes.length)) return this.now(st, i, n); let held; const free = (j, x) => { held ||= this.heldby(pl, pl.snap.length - 1, i); const q = x - Math.max(0, st.items[j] - (held.get(j) || 0)); return q > 1e-9 ? q * Math.min(this.unit(j), this.costof(B, j)) : 0 }      // (the price of a pack: what the later blocks count on is no gift)
    let t = this.now(st, i, n, B, free), c = n * this.costof(B, i);""")
open(D+'/planner.js','w').write(s)
