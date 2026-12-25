import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
def rep(a,b,n=1):
    global s; c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)
# a plan that takes over the blocks of another one kept what had been worked out for its old blocks (places, prices, what is left over): wrong prices, and once in a while a crash
rep("  slimmer(pl, free = this.fresh_, last = free) {", "  become(pl, q) { for (const k of ['at', 'last_', 'at_', 'eats_', 'cost_', 'fought_', 'moves_', 'goods_', 'over_', 'worded']) delete pl[k]; return Object.assign(pl, q) }      // plan pl becomes what q is; what was worked out for its old blocks goes\n  slimmer(pl, free = this.fresh_, last = free) {")
rep("return false; Object.assign(pl, q); return true }", "return false; this.become(pl, q); return true }")
rep("if (q !== pl) Object.assign(pl, q)", "if (q !== pl) this.become(pl, q)", 2)
rep("if (q.T < pl.T) Object.assign(pl, q)", "if (q.T < pl.T) this.become(pl, q)")
rep("if (deep && pl.T > was.T) Object.assign(pl, was)", "if (deep && pl.T > was.T) this.become(pl, was)")
assert 'Object.assign(pl, q)' in s and s.count('Object.assign(pl, ')==1
open(f,'w').write(s)
