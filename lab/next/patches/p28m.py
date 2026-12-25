import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s; c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)
rep("if (!(t > (x.k === 'buy' ? 5 : 1) * sure)) continue; const e = g[z],", "if (!(t > (x.k === 'buy' ? 5 : 1) * sure)) continue; const id = cut.id, y = same.get(id) || 0; if (y > 2) continue; same.set(id, y + 1); const e = g[z],")
rep("return [t, sum, h => { let a = N; for (const [x, y, v, d] of l) {", "const cut = h => { let a = N; for (const [x, y, v, d] of l) {")
rep("else h[n] = x.u[0] === 'gp' ? { ...x, u: ['gp', x.u[1], x.u[2] - y] } : this.bit(x, d * (1 - f)) } return a }]", "else h[n] = x.u[0] === 'gp' ? { ...x, u: ['gp', x.u[1], x.u[2] - y] } : this.bit(x, d * (1 - f)) } return a }; cut.id = l.map(z => g.indexOf(z[0])).join(); return [t, sum, cut]")
rep("want = new Map(this.goal.mxp), L = []\n", "want = new Map(this.goal.mxp), L = [], same = new Map()      // same: how many moves cut the same blocks already\n")
rep("for (const m of [2, 3, 4, 6, 8]) { const [t, q, cut] = cuts(k, Math.min(R * (m - 1) / m, low[j + 1])); if (", "let last = 0; for (const m of [2, 3, 4, 6, 8]) { const w = Math.min(R * (m - 1) / m, low[j + 1]); if (w < 1.08 * last) break; last = w; const [t, q, cut] = cuts(k, w); if (")
open(f,'w').write(s)
