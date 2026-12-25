# p25r.py <js dir with p25q>: a block that is there for what its tablets or prayers teach does not go on without them
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
x="if (this.close && !course && ci && !gone && l < 1e9) {"; assert s.count(x)==1
s=s.replace(x,"if (this.close && !course && ci && !gone && l < 1e9 && !(u[0] === 'xp' && u[1] === this.SUM)) {")
x="if (this.close && long < 1e17) { const c = this.without(st, vi, why)"; assert s.count(x)==1
s=s.replace(x,"if (this.close && long < 1e17 && !(u[0] === 'xp' && (u[1] === this.SUM || u[1] === this.PRAY))) { const c = this.without(st, vi, why)")
open(D+'/planner.js','w').write(s)
