# p84x (31.12.): `recover` (a running plan that has come out longer than it was) looks at the purchases of slots as well (banks): one that no step asks for any more goes, one that is larger than it has to be gets smaller, one that comes too early comes later
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:90]); s = s.replace(x, y)
s = rd('search.js')
r("L = [q => this.farm === null ? q : this.whilst(q, 1.5), q => this.attire(q, 1.2), q => q.genes.some(x => x.k === 'slots') ? this.shed(q, 1.5) : q,", "L = [q => this.farm === null ? q : this.whilst(q, 1.5), q => this.attire(q, 1.2), q => q.genes.some(x => x.k === 'slots') ? this.banks(q, 1.2) : q, q => q.genes.some(x => x.k === 'slots') ? this.shed(q, 1.5) : q,")
wr('search.js', s)
