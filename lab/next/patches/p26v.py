# p26v.py <js dir with p26t>: experience that is lost has to be made up for in full, not only as far as the later blocks of the old plan go
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
a="  eased(p, k, s, y) {\n"; assert s.count(a)==1
s=s.replace(a,"  eased(p, k, s, y, lost = false) {      // lost: y less, what the later blocks do not make up for takes as long as the last of them, or as block k itself\n")
a="let v = 0; for (const [n, d, t] of l) { if (n <= k) continue; if (y <= d) return v + t * y / d; v += t; y -= d } return v\n"; assert s.count(a)==1
s=s.replace(a,"""let v = 0, r = 0; for (const [n, d, t] of l) { if (n <= k) continue; if (y <= d) return v + t * y / d; v += t; y -= d; r = t / d } if (!lost) return v
    if (!r) { const g = this.goal.xp.find(z => z[0] === s), N = p.genes.length; if (!g || !(k >= 0 && k < N)) return v; y -= Math.max(0, p.snap[N][1].xp[s] - g[1]); const a = p.snap[k], b = p.snap[k + 1], d = b[1].xp[s] - a[1].xp[s]; if (!(y > 0) || !(d > 0)) return v; r = (b[0] - a[0]) / d } return v + y * r
""")
a="t += this.eased(B, k[1], -1 - i, n); continue }"; assert s.count(a)==1
s=s.replace(a,"t += this.eased(B, k[1], -1 - i, n, true); continue }")
open(D+'/planner.js','w').write(s)
