# p25b.py <js dir>: two rare faults: chain.js had a method with the name of one of Search (credit); knit joined a step with whatever stood before it after a repair had put something in between
import sys
D=sys.argv[1]
def edit(f,l):
    s=open(D+'/'+f).read()
    for a,b,n in l:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+'/'+f,'w').write(s)
edit('chain.js',[("  credit(p) { const w = this.worth_","  merit(p) { const w = this.worth_",1),("return p.T + this.block * p.genes.length - this.credit(p) }","return p.T + this.block * p.genes.length - this.merit(p) }",1),("  repair(p, limit = Infinity, from, fixes) { return super.repair(p, limit === Infinity ? limit : limit + 1.5 * Math.max(0, this.last_ || 0) + 0.2 * Math.abs(limit), from, fixes) }","  repair(p, limit = Infinity, from, fixes, fresh) { return super.repair(p, limit === Infinity ? limit : limit + 1.5 * Math.max(0, this.last_ || 0) + 0.2 * Math.abs(limit), from, fixes, fresh) }",1),("  mutate(p) { this.last_ = this.credit(p); return super.mutate(p) }","  mutate(p) { this.last_ = this.merit(p); return super.mutate(p) }",1)])
edit('search.js',[("G.forEach((y, k) => { if (!m.has(y) || !o.length) { o.push(y); return } const x = o[o.length - 1]; if (f < 0) f = k - 1;","G.forEach((y, k) => { const x = o[o.length - 1]; if (!m.has(y) || !x || x.k !== 'do' || x.a !== y.a || (x.u[0] === 'sec') !== (y.u[0] === 'sec')) { o.push(y); return } if (f < 0) f = k - 1;",1)])
