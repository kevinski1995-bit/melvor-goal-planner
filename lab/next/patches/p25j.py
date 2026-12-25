# p25j.py <js dir with p25i>: a repair adds only a little more than what is missing (the more often the same block asks again, the more)
import sys
D=sys.argv[1]
def edit(f,l):
    s=open(D+'/'+f).read()
    for a,b,n in l:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+'/'+f,'w').write(s)
edit('planner.js',[
("Math.min((g[p].u[2] > 1e4 ? 0.1 : 0.02) * g[p].u[2], amt + 600 * 3 ** Math.min(6, this.same_) / Math.max(1e-9, this.unit(i)))","Math.min((g[p].u[2] > 1e4 ? 0.1 : 0.02) * g[p].u[2], amt + (pl.from ? this.spill : 600) * 3 ** Math.min(6, this.same_) / Math.max(1e-9, this.unit(i)))",1),
("this.t0 = 0      // t0:","this.t0 = 0; this.spill = process.env.SPILL ? +process.env.SPILL : 600      // t0:",1),
])
