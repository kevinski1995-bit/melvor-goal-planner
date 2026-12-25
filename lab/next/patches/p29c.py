# p29c.py <js dir>: 1. a way whose materials have to be made first is a chain of further steps, each of which asks for more: FEE seconds for every such material in a changed plan
#                    2. the part of a time block that works for money and ends early because its own material is used up gets no longer by asking for more time
import sys
d = sys.argv[1] + '/'; f = d + 'planner.js'; s = open(f).read()
a = "if (x > 1e-6) c += this.lately(pl, st, i, x, g) } }"
assert s.count(a) == 1
s = s.replace(a, "if (x > 1e-6) c += this.lately(pl, st, i, x, g) + (this.mat[i] || this.shop.has(i) && !this.shop.get(i)[4].length ? 0 : FEE) } }")
a = "less = same ? q / (pl.snap[p + 1][0] - pl.snap[p][0])"
assert s.count(a) == 1
b = "if (y.k !== 'do' || y.h || y.a === 'AGI' || this.apart(y) || !this.mains(y.a).has(i) || !(pl.snap[p + 1][1].items[i] > pl.snap[p][1].items[i] + 1e-6)) continue"
assert s.count(b) == 1
s = s.replace(b, b + "\n          if (p > (this.floor || 0) && g[p - 1].h && g[p - 1].a === y.a && g[p - 1].u[0] === 'sec' && pl.snap[p][0] - pl.snap[p - 1][0] < 0.98 * g[p - 1].u[2]) break      // (the part before it that works for money ended early: what was made for money of its own material is used up, more time brings nothing)")
a = "const NEAR = +process.env.NEAR || 0.5"
assert s.count(a) == 1
s = s.replace(a, "const FEE = +(process.env.FEE ?? 0)\n" + a)
open(f, 'w').write(s)
