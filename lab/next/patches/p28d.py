import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s; c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)
rep("if (S[z][1].items[i] - S[z + 1][1].items[i] > 0.85 * n) { j = z; break }", "if (S[z][1].items[i] - S[z + 1][1].items[i] > 0.5 * n) { j = z; break }")
rep("const d = S[j + 1][0] - S[j][0]; for (const m of [2, 3, 4, 6, 8]) {", "const d = S[j + 1][0] - S[j][0], u = S[j][1].items[i] - S[j + 1][1].items[i]; for (const m of [2, 3, 4, 6, 8]) {")
rep("o = [], one = { ...x, n: a + (x.n - a) / m }; for (let e = 0; e < m; e++) o.push(e ? { ...one } : one, e < m - 1 || g[j].u[0] === 'sec' ? this.bit(g[j], d / m) : g[j])",
    "o = []; for (let e = 0; e < m; e++) o.push({ ...x, n: e < m - 1 ? a + u / m : x.n - u * (m - 1) / m }, e < m - 1 || g[j].u[0] === 'sec' ? this.bit(g[j], d / m) : g[j])")
open(f,'w').write(s)
