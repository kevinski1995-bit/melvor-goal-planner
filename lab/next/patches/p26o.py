# p26o.py <js dir with p26n>: what the old plan made only later may not be possible yet: what it takes to get there counts too
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
a="return t; t = Math.min(t, n * this.costof(B, i)); return t > 600 ?"; assert s.count(a)==1
b="return t; let c = n * this.costof(B, i); if (c < t && c + 600 < t) { const l = B.cost_.by.get(i), m = l ? l[0] : this.soonest(B, i); if (m >= 0 && B.snap[m][0] > pl.snap[pl.snap.length - 1][0] + 3600) { const a = B.genes[m].a, z = this.src(st, 'item', i).find(y => y[0].key === a); c += z ? this.ulock(st, z[2]) : Infinity } } t = Math.min(t, c); return t > 600 ?"
s=s.replace(a,b)
open(D+'/planner.js','w').write(s)
