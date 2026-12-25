# p25u.py <js dir with p25t>: a purchase of slots that nobody has asked for yet when the next one comes stays (it costs the same, only earlier)
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
x="const R = this.room(pl), r = this.raw_, z = this.placing(pl, R); return z && this.give > 0 && !this.placing(pl, R.map((x, k) => x > 0 ? Math.max(1, Math.ceil(r[k] - 1e-6 - this.give)) : 0)) ? null : z"
assert s.count(x)==1
s=s.replace(x,"const R = this.room(pl), r = this.raw_, asked = l => { const z = l && l.filter(q => q[2] !== -2); return z && z.length ? z : null }, z = asked(this.placing(pl, R)); return z && this.give > 0 && !asked(this.placing(pl, R.map((x, k) => x > 0 ? Math.max(1, Math.ceil(r[k] - 1e-6 - this.give)) : 0))) ? null : z      // (a purchase that nobody has asked for yet when the next one comes may stay: together they cost the same. To take it out moved the money, and with it the whole rest of the plan)")
open(D+'/planner.js','w').write(s)
