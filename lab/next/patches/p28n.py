import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
def rep(a,b,n=1):
    global s; c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)
rep("this.cg_ = this.told_(pl) ? this.gpnow(pl) : undefined; try { k = this.fix(pl, e);", "const T0 = this.temp; if (this.told_(pl)) { this.cg_ = this.gpnow(pl); this.temp = Math.max(T0, this.keen) } try { k = this.fix(pl, e);")      # keen: with real prices there is less to leave to chance
rep("k = this.fix(pl, e) } } finally { this.cg_ = undefined }", "k = this.fix(pl, e) } } finally { this.cg_ = undefined; this.temp = T0 }")
rep("this.temp = 4; this.thrift = 0.15;", "this.temp = 4; this.keen = 12; this.thrift = 0.15;")
open(f,'w').write(s)
