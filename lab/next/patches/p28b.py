import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s; c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)
# money that is never needed: counted with the goods that are for sale, and blocks for money that go for a time are cut as well
rep("const N = p.genes.length, by = new Map(), out = []; p.genes.forEach((x, k) => { if (x.k !== 'do' || x.u[0] !== 'have' && x.u[0] !== 'gp') return; const i = x.u[0] === 'gp' ? -1 : x.u[1];",
    "const N = p.genes.length, by = new Map(), out = [], F = []; p.genes.forEach((x, k) => { if (x.k !== 'do' || x.u[0] !== 'have' && x.u[0] !== 'gp' && !(x.u[0] === 'sec' && x.u[1])) return; const i = x.u[0] !== 'have' ? -1 : x.u[1];")
rep("      const val = k => { const s = p.snap[k][1]; return i < 0 ? s.gp : s.items[i] - Math.max(this.keep[i] < 1e17 ? this.keep[i] : 0, this.eqItem[i] || this.gearItem[i] ? 1 : 0) }; let j = N, low = Infinity\n      for", "      const val = k => { const s = p.snap[k][1]; return i < 0 ? F[k] ??= this.funds(s) : s.items[i] - Math.max(this.keep[i] < 1e17 ? this.keep[i] : 0, this.eqItem[i] || this.gearItem[i] ? 1 : 0) }; let j = N, low = Infinity\n      for")
rep("out.push([k, x, d > made * 0.999 ? null : { ...x, u: [x.u[0], x.u[1], x.u[2] - d * 0.9999] }", "out.push([k, x, d > made * 0.999 ? null : { ...x, u: x.u[0] === 'sec' ? ['sec', x.u[1], x.u[2] * (1 - d * 0.9999 / made), ...x.u.slice(3)] : [x.u[0], x.u[1], x.u[2] - d * 0.9999] }")
open(f,'w').write(s)
