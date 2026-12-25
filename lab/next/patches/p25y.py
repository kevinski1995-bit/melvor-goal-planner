# p25y.py <js dir with p25x>: a training block that works for money for a time wears what it wore for the training (a block by time without a purpose of its own was dressed for money then)
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
a="  forsale(x, d, f) { return [{ ...x, u: ['sec', 1, d * f, ...this.meant(x.u)] },"; assert s.count(a)==1
s=s.replace(a,"  forsale(x, d, f) { let m = this.meant(x.u); if (!m.length) m = x.u[0] === 'pool' || x.u[0] === 'fill' ? ['pool', x.u[1]] : ['xp', this.act(x.a).skill]; return [{ ...x, u: ['sec', 1, d * f, ...m] },")
open(D+'/planner.js','w').write(s)
