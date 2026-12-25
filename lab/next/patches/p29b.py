import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
a="&& this.rng.next() < (this.fresh_ ? 0 : this.thrift)) { g.splice(k, 1); return k }      // or do without it, if nothing asks for it again"
b="&& this.rng.next() < (this.fresh_ || this.close ? 0 : this.thrift)) { g.splice(k, 1); return k }      // or do without it, if nothing asks for it again: only while a new plan is made, a plan that was good with it would lose hours for a few thousand GP (an obstacle of the course left out: 9 h of Agility)"
assert s.count(a)==1; s=s.replace(a,b); open(f,'w').write(s)
