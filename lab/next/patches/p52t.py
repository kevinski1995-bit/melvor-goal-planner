# p52t: a fight for Prayer XP cannot go on without prayers (flag e): the bones for it are missing then. Before, the step stood still, "no" was nothing the repair could mend, and the whole running plan was given up (g998: 10.26 -> 10.82 h)
import sys
d=sys.argv[1]; p=d+'/planner.js'; s=open(p).read()
a="if (g.e && typeof r === 'string') { const c = this.without(st, ci, r); if (c !== ci) { ci = c; continue } }"
assert s.count(a)==1,s.count(a)
s=s.replace(a,"if (g.e && typeof r === 'string' && !(r === 'bones' && u[0] === 'xp' && u[1] === this.PRAY)) { const c = this.without(st, ci, r); if (c !== ci) { ci = c; continue } }")
open(p,'w').write(s); print('p52t ok')
