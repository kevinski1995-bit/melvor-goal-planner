import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s; c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)
rep("  thrifty(p, M) {\n    const g = p.genes, N = g.length, S = p.snap, L = [],",
"""  thrifty(p, M) {
    const g = p.genes, N = g.length, S = p.snap, want = new Map(this.goal.mxp), L = []
    M = M.map(([k, v, d]) => { const a = this.act(g[k].a), s = S[k][1], e = S[k + 1][1]; if (a.m >= 0 && s.mxp[a.m] < want.get(a.m)) return [k, v, d, 0]; let c = d; s.xp.forEach((x, z) => { if (e.xp[z] > x) c -= this.eased(p, k, z, e.xp[z] - x, true) }); return [k, v, d, c] })      // here the last number is what a block costs without the experience it brings, all of which has to be made up for
    const""")
open(f,'w').write(s)
