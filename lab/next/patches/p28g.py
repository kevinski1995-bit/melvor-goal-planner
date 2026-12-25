import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s; c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)
rep("h => { const y = h.indexOf(g[j]), z = h.indexOf(x), o = []; for (let e = 0; e < m; e++) o.push({ ...x, n: e < m - 1 ? a + u / m : x.n - u * (m - 1) / m }, e < m - 1 || g[j].u[0] === 'sec' ? this.bit(g[j], d / m) : g[j]); h.splice(y, 1, ...o);",
    "h => { const at = p.at ||= new Map(g.map((x, n) => [x, n])), y = h.indexOf(g[j]), z = h.indexOf(x), o = []; for (let e = 0; e < m; e++) { const part = e < m - 1 || g[j].u[0] === 'sec' ? this.bit(g[j], d / m) : g[j]; at.set(part, j); o.push({ ...x, n: e < m - 1 ? a + u / m : x.n - u * (m - 1) / m }, part) } h.splice(y, 1, ...o);")      # at: for the repair every part is the block it was cut from
rep("h => { const y = h.indexOf(e); h.splice(y + 1, 0, ...mv.map(o => ({ ...o }))); const a = h.indexOf(x); for (const o of mv) h.splice(h.indexOf(o), 1); return Math.min(a, cut(h)) }",
    "h => { const a = h.indexOf(x); for (const o of mv) h.splice(h.indexOf(o), 1); h.splice(h.indexOf(e) + 1, 0, ...mv); return Math.min(a, cut(h)) }")
open(f,'w').write(s)
