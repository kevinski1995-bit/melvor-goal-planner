# p40c: (1) the food of a fight that costs next to nothing is priced as what it takes here and now (a seahorse that the plan has plenty of later needs its bottle first: 6 h of fishing for 1 HP); (2) clearing: a step for money that eats or uses up something becomes one that needs nothing, when that takes hardly longer (thieving for 12 min brought shrimps, a cow and beef with it)
import sys
p=sys.argv[1]+'/planner.js'; s=open(p).read()
a="l = q <= 2e5 ? [[this.fairly(pl, st, i, q), q, null]] : []"
assert s.count(a)==1, s.count(a)
s=s.replace(a,"l = q <= 2e5 ? [[e.hp < 300 ? this.now(st, i, q) : this.fairly(pl, st, i, q), q, null]] : []")
open(p,'w').write(s)
p=sys.argv[1]+'/search.js'; s=open(p).read()
a="try { z = this.loan(p.genes.filter((_, k) => !cut.has(k)), 1500, p, w[0]);"
i=s.index("\n  clearing(p) {"); j=s.index(a,i); assert 0 < j-i < 900, j-i
s=s[:j]+s[j:].replace(a,"""const plain = (x, k) => {      // a step for money that eats or uses something up would ask for such small steps again: one that needs nothing instead, when it takes hardly longer
      if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'gp' || !(p.snap[k][0] < 172800) || this.simple([this.tier(p.snap[k][1], x.a)]) && !(x.c > 0)) return x; const [t, s] = p.snap[k], [t1, e] = p.snap[k + 1], v = this.funds(e) - this.funds(s); let b = null; if (!(v > 0) || t1 - t > 3600) return x
      for (const y of this.src(s, 'gp', 0)) if (this.simple(y) && !(y[3] > 0) && !(b && b[1] <= y[1]) && y[2].every(q => this.has(s, q))) b = y; return b && b[1] * v < t1 - t + most ? this.do(b, x.u, x) : x
    }
    try { z = this.loan(p.genes.map(plain).filter((_, k) => !cut.has(k)), 1500, p, w[0]);""",1)
open(p,'w').write(s); print('p40c ok')
